const GEMINI_URL = 'https://kuran-asistan.netlify.app/.netlify/functions/gemini';

const state = {
  recorder: null,
  stream: null,
  chunks: [],
  blobUrl: '',
  blob: null,
  targetAudio: null,
};

function stopTargetAudio() {
  if (state.targetAudio) {
    state.targetAudio.pause();
    state.targetAudio.currentTime = 0;
    state.targetAudio = null;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function everyAyahUrl(surahNumber, ayahNumber) {
  return `https://everyayah.com/data/Alafasy_128kbps/${String(surahNumber).padStart(3, '0')}${String(ayahNumber).padStart(3, '0')}.mp3`;
}

function playEveryAyah(surahNumber, ayahNumber, statusElement) {
  stopTargetAudio();
  state.targetAudio = new Audio(everyAyahUrl(surahNumber, ayahNumber));
  if (statusElement) statusElement.textContent = 'Gerçek hafız tilaveti dinletiliyor…';
  state.targetAudio.onended = () => {
    if (statusElement) statusElement.textContent = 'Ayet tilaveti tamamlandı.';
  };
  state.targetAudio.onerror = () => {
    if (statusElement) statusElement.textContent = 'Ayet ses dosyası yüklenemedi. İnternet bağlantınızı kontrol edin.';
  };
  state.targetAudio.play().catch(() => {
    if (statusElement) statusElement.textContent = 'Ayet sesi tarayıcı tarafından başlatılamadı.';
  });
}

function playLetterSound(character, statusElement) {
  stopTargetAudio();
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(character)}`;
  state.targetAudio = new Audio(url);
  if (statusElement) statusElement.textContent = 'Harf telaffuzu dinletiliyor…';
  state.targetAudio.onended = () => {
    if (statusElement) statusElement.textContent = 'Telaffuzu dinledin. Şimdi mikrofonla söyle.';
  };
  state.targetAudio.onerror = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(character);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.55;
      window.speechSynthesis.speak(utterance);
    }
  };
  state.targetAudio.play().catch(() => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(character);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.55;
      window.speechSynthesis.speak(utterance);
    }
  });
}

function stopRecorder() {
  if (state.recorder?.state !== 'inactive') state.recorder.stop();
  state.stream?.getTracks().forEach((track) => track.stop());
  state.stream = null;
}

function finishRecording(statusElement) {
  return new Promise((resolve) => {
    if (!state.recorder || state.recorder.state === 'inactive') {
      if (statusElement) statusElement.textContent = 'Kayıt durduruldu.';
      resolve(Boolean(state.blob));
      return;
    }
    const recorder = state.recorder;
    const originalOnStop = recorder.onstop;
    recorder.onstop = (event) => {
      if (originalOnStop) originalOnStop(event);
      if (statusElement) statusElement.textContent = 'Kayıt kaydedildi; analiz başlıyor…';
      resolve(Boolean(state.blob));
    };
    stopRecorder();
  });
}

async function startRecording(statusElement) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    if (statusElement) statusElement.textContent = 'Bu tarayıcı mikrofon kaydını desteklemiyor.';
    return false;
  }
  stopTargetAudio();
  stopRecorder();
  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = '';
  state.blob = null;
  state.chunks = [];

  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const types = ['audio/ogg;codecs=opus', 'audio/ogg', 'audio/webm;codecs=opus', 'audio/webm'];
    const mimeType = types.find((type) => MediaRecorder.isTypeSupported(type));
    state.recorder = new MediaRecorder(state.stream, mimeType ? { mimeType } : undefined);
    state.recorder.ondataavailable = (event) => {
      if (event.data.size > 0) state.chunks.push(event.data);
    };
    state.recorder.onstop = () => {
      if (!state.chunks.length) {
        if (statusElement) statusElement.textContent = 'Kayıt alınamadı. Tekrar deneyin.';
        return;
      }
      const mime = state.recorder.mimeType || 'audio/webm';
      state.blob = new Blob(state.chunks, { type: mime });
      state.blobUrl = URL.createObjectURL(state.blob);
    };
    state.recorder.start();
    if (statusElement) statusElement.textContent = 'Kayıt başladı; okutmayı tamamlayınca durdur.';
    return true;
  } catch (error) {
    console.warn('Mikrofon kaydı başlatılamadı.', error);
    if (statusElement) statusElement.textContent = 'Mikrofon izni verilmedi veya cihaz erişilemedi.';
    return false;
  }
}

function stopRecording(statusElement) {
  stopRecorder();
  if (statusElement) statusElement.textContent = 'Kayıt durduruldu.';
}

function replayRecording(statusElement) {
  if (!state.blobUrl) {
    if (statusElement) statusElement.textContent = 'Önce mikrofonla ses kaydı yapın.';
    return;
  }
  stopTargetAudio();
  const audio = new Audio(state.blobUrl);
  audio.onended = () => {
    if (statusElement) statusElement.textContent = 'Ses kaydın tamamlandı.';
  };
  audio.play().catch(() => {
    if (statusElement) statusElement.textContent = 'Ses kaydı oynatılamadı.';
  });
}

function speakExactText(text, statusElement) {
  stopTargetAudio();
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    if (statusElement) statusElement.textContent = 'Bu tarayıcı sesli telaffuzu desteklemiyor.';
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.55;
  utterance.onend = () => {
    if (statusElement) statusElement.textContent = 'Yalnızca ekrandaki örnek tamamlandı.';
  };
  window.speechSynthesis.speak(utterance);
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function analyzeWithGemini(prompt, durationHint = '') {
  if (!state.blob) throw new Error('Ses kaydı bulunamadı.');
  const base64 = await blobToBase64(state.blob);
  const mimeType = state.blob.type || 'audio/webm';
  const body = {
    contents: [{
      role: 'user',
      parts: [
        { text: `${prompt}\nAnaliz süresi/ipucu: ${durationHint}\nYanıtın sadece JSON nesnesi olsun. approved alanı boolean, accuracy ve pronunciation puanları 0-100 sayı, words dizisi, feedback ve recommendedModule alanlarını kullan.` },
        { inlineData: { mimeType, data: base64 } },
      ],
    }],
  };
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Gemini köprüsü HTTP ${response.status}`);
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Gemini analiz sonucu okunamadı.');
  return JSON.parse(match[0]);
}

function awardGeneralPoints(amount, message) {
  const rewardsKey = 'kuran-asistani-rewards-v1';
  let rewards;
  try {
    rewards = JSON.parse(localStorage.getItem(rewardsKey) || '{}');
  } catch (error) {
    rewards = {};
  }
  rewards.points = Number.isSafeInteger(rewards.points) && rewards.points >= 0 ? rewards.points + amount : amount;
  try {
    localStorage.setItem(rewardsKey, JSON.stringify(rewards));
  } catch (error) {
    console.warn('AI puanı kaydedilemedi.', error);
  }
  document.querySelectorAll('[data-total-points]').forEach((element) => {
    element.textContent = String(rewards.points);
  });
  const notice = document.querySelector('#learning-toast') || document.querySelector('#toast');
  if (notice) {
    notice.textContent = message;
    notice.classList.add('is-visible');
    window.setTimeout(() => notice.classList.remove('is-visible'), 3200);
  }
}

function celebrate(message) {
  const confetti = document.querySelector('#kids-confetti');
  if (confetti) {
    confetti.classList.remove('is-celebrating');
    confetti.replaceChildren();
    for (let index = 0; index < 18; index += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      confetti.append(piece);
    }
    void confetti.offsetWidth;
    confetti.classList.add('is-celebrating');
  }
  awardGeneralPoints(0, message);
}

window.KuranAI = {
  GEMINI_URL,
  everyAyahUrl,
  playEveryAyah,
  playLetterSound,
  startRecording,
  stopRecording,
  finishRecording,
  replayRecording,
  stopTargetAudio,
  stopRecorder,
  speakExactText,
  analyzeWithGemini,
  awardGeneralPoints,
  celebrate,
};

window.addEventListener('pagehide', () => {
  stopTargetAudio();
  stopRecorder();
});

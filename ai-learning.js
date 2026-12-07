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

const LETTER_AUDIO_PROFILES = {
  'ا': { base: 160, formants: [730, 1090], noise: 0.04, duration: 0.62 },
  'ب': { base: 95, formants: [390, 1700], noise: 0.58, duration: 0.28 },
  'ت': { base: 170, formants: [420, 2200], noise: 0.42, duration: 0.22 },
  'ث': { base: 180, formants: [850, 2600], noise: 0.72, duration: 0.38 },
  'ج': { base: 125, formants: [500, 1500], noise: 0.48, duration: 0.30 },
  'ح': { base: 118, formants: [720, 2100], noise: 0.68, duration: 0.42 },
  'خ': { base: 108, formants: [760, 1900], noise: 0.72, duration: 0.42 },
  'د': { base: 150, formants: [520, 1700], noise: 0.38, duration: 0.24 },
  'ذ': { base: 175, formants: [900, 2500], noise: 0.55, duration: 0.38 },
  'ر': { base: 145, formants: [650, 1450], noise: 0.20, vibrato: 24, duration: 0.38 },
  'ز': { base: 155, formants: [820, 2450], noise: 0.52, duration: 0.34 },
  'س': { base: 185, formants: [760, 2850], noise: 0.70, duration: 0.38 },
  'ش': { base: 195, formants: [1250, 3200], noise: 0.74, duration: 0.38 },
  'ص': { base: 105, formants: [600, 1800], noise: 0.66, emphatic: true, duration: 0.44 },
  'ض': { base: 100, formants: [620, 1750], noise: 0.62, emphatic: true, duration: 0.44 },
  'ط': { base: 115, formants: [580, 2100], noise: 0.45, emphatic: true, duration: 0.30 },
  'ظ': { base: 102, formants: [850, 2400], noise: 0.58, emphatic: true, duration: 0.42 },
  'ع': { base: 112, formants: [580, 1300], noise: 0.22, guttural: true, duration: 0.44 },
  'غ': { base: 105, formants: [600, 1600], noise: 0.62, guttural: true, duration: 0.44 },
  'ف': { base: 155, formants: [980, 2800], noise: 0.68, duration: 0.34 },
  'ق': { base: 88, formants: [530, 1450], noise: 0.66, emphatic: true, duration: 0.34 },
  'ك': { base: 132, formants: [480, 1750], noise: 0.58, duration: 0.30 },
  'ل': { base: 128, formants: [520, 1600], noise: 0.20, duration: 0.32 },
  'م': { base: 118, formants: [320, 1100], noise: 0.12, nasal: true, duration: 0.40 },
  'ن': { base: 150, formants: [430, 1450], noise: 0.18, nasal: true, duration: 0.38 },
  'ه': { base: 145, formants: [700, 1900], noise: 0.50, duration: 0.34 },
  'و': { base: 92, formants: [340, 1050], noise: 0.08, duration: 0.55 },
  'ي': { base: 210, formants: [330, 2500], noise: 0.08, duration: 0.55 },
};

let letterAudioContext = null;

function playLetterSound(character, statusElement) {
  stopTargetAudio();
  if (!window.AudioContext && !window.webkitAudioContext) {
    if (statusElement) statusElement.textContent = 'Bu tarayıcı Web Audio harf sesini desteklemiyor.';
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    letterAudioContext ||= new AudioContextClass();
    if (letterAudioContext.state === 'suspended') letterAudioContext.resume();
    const profile = LETTER_AUDIO_PROFILES[character];
    if (!profile) {
      if (statusElement) statusElement.textContent = 'Bu harf için ses profili bulunamadı.';
      return;
    }

    const now = letterAudioContext.currentTime;
    const duration = profile.duration;
    const master = letterAudioContext.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(profile.emphatic ? 0.16 : 0.12, now + 0.025);
    master.gain.setValueAtTime(profile.emphatic ? 0.16 : 0.12, now + duration * 0.72);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    master.connect(letterAudioContext.destination);

    const voice = letterAudioContext.createOscillator();
    voice.type = profile.guttural ? 'triangle' : profile.nasal ? 'sine' : 'sawtooth';
    voice.frequency.setValueAtTime(profile.base, now);
    if (profile.vibrato) {
      const lfo = letterAudioContext.createOscillator();
      const lfoGain = letterAudioContext.createGain();
      lfo.frequency.value = profile.vibrato;
      lfoGain.gain.value = 8;
      lfo.connect(lfoGain);
      lfoGain.connect(voice.frequency);
      lfo.start(now);
      lfo.stop(now + duration);
    }

    const filter = letterAudioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = profile.formants[0];
    filter.Q.value = 2.2;
    voice.connect(filter);
    filter.connect(master);
    voice.start(now);
    voice.stop(now + duration);

    if (profile.noise > 0.02) {
      const frameCount = Math.ceil(letterAudioContext.sampleRate * duration);
      const buffer = letterAudioContext.createBuffer(1, frameCount, letterAudioContext.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < frameCount; index += 1) {
        data[index] = (Math.random() * 2 - 1) * (1 - index / frameCount);
      }
      const source = letterAudioContext.createBufferSource();
      source.buffer = buffer;
      const noiseFilter = letterAudioContext.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = profile.formants[profile.emphatic ? 0 : 1];
      noiseFilter.Q.value = 1.6;
      const noiseGain = letterAudioContext.createGain();
      noiseGain.gain.value = profile.noise;
      source.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(master);
      source.start(now);
    }

    if (statusElement) statusElement.textContent = 'Harf telaffuzu Web Audio ile çalınıyor.';
    window.setTimeout(() => {
      if (statusElement) statusElement.textContent = 'Telaffuzu dinledin. Şimdi mikrofonla söyle.';
    }, duration * 1000);
  } catch (error) {
    console.warn('Harf sesi üretilemedi.', error);
    if (statusElement) statusElement.textContent = 'Harf sesi açılamadı. Mikrofonla söyleyebilirsiniz.';
  }
}

function stopRecorder() {
  if (state.recorder?.state !== 'inactive') state.recorder.stop();
  state.stream?.getTracks().forEach((track) => track.stop());
  state.stream = null;
}

function finishRecording(statusElement) {
  return new Promise((resolve) => {
    if (!state.recorder || state.recorder.state === 'inactive') {
      if (!state.blob) {
        showUserError(statusElement, 'Ses kaydı bulunamadı. Lütfen tekrar mikrofonla okuyun.');
        resolve(false);
      } else {
        if (statusElement) statusElement.textContent = 'Kayıt kaydedildi; analiz başlıyor…';
        resolve(true);
      }
      return;
    }

    const recorder = state.recorder;
    const finishTimeout = window.setTimeout(() => {
      showUserError(statusElement, 'Ses kaydı sonlandırılamadı. Mikrofona tekrar izin verip yeniden deneyin.');
      resolve(false);
    }, 5000);

    recorder.onstop = () => {
      window.clearTimeout(finishTimeout);
      if (!state.chunks.length) {
        showUserError(statusElement, 'Mikrofon kaydı alınamadı. Mikrofon kullanım iznini ve cihazı kontrol edin.');
        resolve(false);
        return;
      }
      const mime = recorder.mimeType || state.chunks[0]?.type || 'audio/webm';
      state.blob = new Blob(state.chunks, { type: mime });
      state.blobUrl = URL.createObjectURL(state.blob);
      if (statusElement) statusElement.textContent = 'Kayıt kaydedildi; analiz başlıyor…';
      resolve(true);
    };

    try {
      recorder.stop();
    } catch (error) {
      window.clearTimeout(finishTimeout);
      showUserError(statusElement, 'Ses kaydı durdurulamadı. Sayfayı yenileyip tekrar deneyin.');
      resolve(false);
    }
    state.stream?.getTracks().forEach((track) => track.stop());
    state.stream = null;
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
    const messages = {
      NotAllowedError: 'Mikrofon izni verilmedi. Tarayıcı adres çubuğundaki mikrofon simgesinden izin verin.',
      PermissionDeniedError: 'Mikrofon izni reddedildi. Tarayıcı ayarlarından bu site için mikrofonu açın.',
      NotFoundError: 'Bu cihazda kullanılabilir bir mikrofon bulunamadı.',
      NotReadableError: 'Mikrofon başka bir uygulama tarafından kullanılıyor. Mikrofonu kullanan uygulamayı kapatıp tekrar deneyin.',
      SecurityError: 'Mikrofon için güvenli HTTPS veya localhost bağlantısı gerekir.',
    };
    showUserError(statusElement, messages[error.name] || 'Mikrofon başlatılamadı. İzinleri, cihazı ve internet bağlantısını kontrol edin.');
    return false;
  }
}

function showUserError(statusElement, message) {
  if (statusElement) {
    statusElement.textContent = `Hata: ${message}`;
  }
  const toast = document.querySelector('#learning-toast') || document.querySelector('#toast');
  if (toast) {
    toast.textContent = `Hata: ${message}`;
    toast.classList.add('is-visible');
    window.setTimeout(() => toast.classList.remove('is-visible'), 4200);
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
  let response;
  try {
    response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new Error('Gemini köprüsüne bağlanılamadı. İnternet bağlantınızı ve Netlify API adresini kontrol edin.');
  }
  if (!response.ok) throw new Error(`Gemini köprüsü şu HTTP hatasını verdi: ${response.status}.`);
  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error('Gemini köprüsünden geçersiz yanıt geldi.');
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Gemini sonucu JSON biçiminde gelmedi. Lütfen tekrar deneyin.');
  try {
    return JSON.parse(match[0]);
  } catch (error) {
    throw new Error('Gemini analiz sonucu çözümlenemedi. Lütfen tekrar deneyin.');
  }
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
  showUserError,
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

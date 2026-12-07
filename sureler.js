const surahs = window.KuranSureleri;
const navigation = document.querySelector('#surah-navigation');
const surahText = document.querySelector('#surah-text');
const playButton = document.querySelector('#play-surah');
const stopButton = document.querySelector('#stop-surah');
const playerStatus = document.querySelector('#surah-player-status');
let selectedSurah = surahs[0];
let playbackVersion = 0;
let isPlayingSurah = false;

const surahNumbers = {
  fatiha: 1, fil: 105, kureys: 106, maun: 107, kevser: 108,
  kafirun: 109, nasr: 110, tebbet: 111, ihlas: 112, felak: 113, nas: 114,
};

function getSurahNumber(surah = selectedSurah) {
  return surahNumbers[surah.id];
}

function makePracticeButton(className, text, action, surahNumber, ayahNumber) {
  const button = makeElement('button', className, text);
  button.type = 'button';
  button.dataset.aiAction = action;
  if (surahNumber) button.dataset.surahNumber = String(surahNumber);
  if (ayahNumber) button.dataset.ayahNumber = String(ayahNumber);
  return button;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createWordLine(text, label) {
  const line = makeElement('div', 'surah-arabic-line');
  line.setAttribute('dir', 'rtl');
  line.setAttribute('lang', 'ar');
  line.setAttribute('aria-label', label);

  text.split(/\s+/).forEach((word, index) => {
    const button = makeElement('button', 'surah-word', word);
    button.type = 'button';
    button.dataset.word = word;
    button.setAttribute('lang', 'ar');
    button.setAttribute('aria-label', `Kelime ${index + 1}: ${word}. Sesli dinlemek için dokun.`);
    line.append(button);
  });
  return line;
}

function addReadingAndMeaning(container, verse) {
  const reading = makeElement('p', 'surah-reading');
  const readingLabel = makeElement('span', 'surah-text-label', 'Türkçe okunuş');
  const readingText = makeElement('span', 'surah-reading-text', verse.reading);
  reading.append(readingLabel, readingText);

  const meaning = makeElement('p', 'surah-meaning');
  const meaningLabel = makeElement('span', 'surah-text-label', 'Anlamı');
  const meaningText = makeElement('span', 'surah-meaning-text', verse.meaning);
  meaning.append(meaningLabel, meaningText);
  container.append(reading, meaning);
}

function renderBasmala() {
  if (!selectedSurah.basmala) return;
  const intro = makeElement('section', 'surah-basmala');
  intro.append(makeElement('p', 'surah-intro-label', 'Sure başında okunan besmele'));
  const line = createWordLine(selectedSurah.basmala.arabic, 'Besmele');
  line.classList.add('surah-intro-line');
  intro.append(line);
  addReadingAndMeaning(intro, selectedSurah.basmala);
  surahText.append(intro);
}

function renderVerses() {
  selectedSurah.verses.forEach((verse, index) => {
    const verseSection = makeElement('section', 'surah-verse');
    verseSection.dataset.verseIndex = String(index);
    const line = createWordLine(verse.arabic, `Ayet ${index + 1}`);
    verseSection.append(line);
    verseSection.append(makeElement('span', 'surah-verse-number', String(index + 1)));
    addReadingAndMeaning(verseSection, verse);

    const ayahNumber = index + 1;
    const surahNumber = getSurahNumber();
    const actions = makeElement('div', 'surah-ayah-actions');
    actions.append(
      makePracticeButton('button button-soft', 'Sureyi/Ayeti Dinle', 'listen-ayah', surahNumber, ayahNumber),
      makePracticeButton('button button-soft', 'Kendi Sesimi Dinle', 'replay-self'),
      makePracticeButton('button button-primary', 'Ezberi Sesli Oku', 'memorize-ayah', surahNumber, ayahNumber),

    );
    verseSection.append(actions);
    surahText.append(verseSection);
  });
}

function renderSurahNavigation() {
  navigation.replaceChildren();
  surahs.forEach((surah, index) => {
    const button = makeElement('button', 'surah-picker-button');
    button.type = 'button';
    button.dataset.surahId = surah.id;
    button.setAttribute('aria-pressed', String(surah.id === selectedSurah.id));
    button.append(
      makeElement('span', 'surah-picker-number', String(index + 1)),
      makeElement('span', 'surah-picker-name', surah.name),
      makeElement('span', 'surah-picker-count', `${surah.verses.length} ayet`),
    );
    navigation.append(button);
  });
}

function renderSurah() {
  document.querySelector('#selected-surah-name').textContent = selectedSurah.name;
  document.querySelector('#selected-surah-meaning').textContent = selectedSurah.meaning;
  document.querySelector('#selected-surah-reference').textContent = selectedSurah.reference;
  surahText.replaceChildren();
  renderBasmala();
  renderVerses();
  renderSurahNavigation();
  playerStatus.textContent = `${selectedSurah.name} suresi · ${selectedSurah.verses.length} ayet`;

  const aiControls = document.querySelector('#surah-ai-controls');
  aiControls.replaceChildren();
  aiControls.append(
    makePracticeButton('button button-soft', 'Sureyi/Ayeti Dinle', 'listen-surah', getSurahNumber(), 1),
    makePracticeButton('button button-soft', 'Kendi Sesimi Dinle', 'replay-self'),
    makePracticeButton('button button-primary', 'Ezberi Sesli Oku', 'memorize-surah', getSurahNumber(), 1),
  );

  let profile = null;
  try { profile = JSON.parse(localStorage.getItem('kuran-asistan-profile-v1') || 'null'); } catch (error) {}
  if (profile && profile.unlockedStage !== 'Sure Ezberleri') {
    aiControls.querySelectorAll('[data-ai-action]').forEach((button) => {
      if (button.dataset.aiAction === 'memorize-surah') button.disabled = true;
    });
    surahText.querySelectorAll('[data-ai-action="memorize-ayah"]').forEach((button) => {
      button.disabled = true;
    });
  }
}

function clearPlaybackHighlights() {
  document.querySelectorAll('.surah-word.is-speaking, .surah-verse.is-playing, .surah-basmala.is-playing')
    .forEach((element) => element.classList.remove('is-speaking', 'is-playing'));
}

function stopPlayback(updateStatus = true) {
  const wasPlaying = isPlayingSurah;
  playbackVersion += 1;
  isPlayingSurah = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  clearPlaybackHighlights();
  playButton.disabled = false;
  stopButton.disabled = true;
  if (updateStatus && wasPlaying) playerStatus.textContent = 'Sure dinletisi durduruldu.';
}

function getSpeechSynthesis() {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    playerStatus.textContent = 'Bu tarayıcı sesli okumayı desteklemiyor.';
    return null;
  }
  return window.speechSynthesis;
}

function speakWord(word, button) {
  const speech = getSpeechSynthesis();
  if (!speech) return;
  stopPlayback(false);
  const version = playbackVersion;
  button.classList.add('is-speaking');
  playerStatus.textContent = 'Kelime ar-SA sesiyle okunuyor…';
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.75;
  utterance.onend = () => {
    if (version !== playbackVersion) return;
    button.classList.remove('is-speaking');
    playerStatus.textContent = 'Kelime dinletisi tamamlandı.';
  };
  utterance.onerror = () => {
    if (version !== playbackVersion) return;
    button.classList.remove('is-speaking');
    playerStatus.textContent = 'Kelime seslendirilemedi; cihazda ar-SA sesi olmayabilir.';
  };
  speech.speak(utterance);
}

function playbackSegments() {
  const segments = [];
  if (selectedSurah.basmala) {
    segments.push({
      text: selectedSurah.basmala.arabic,
      element: surahText.querySelector('.surah-basmala'),
    });
  }
  selectedSurah.verses.forEach((verse, index) => {
    segments.push({
      text: verse.arabic,
      element: surahText.querySelector(`[data-verse-index="${index}"]`),
    });
  });
  return segments;
}

function speakSegment(segments, index, version) {
  if (version !== playbackVersion || !isPlayingSurah) return;
  if (index >= segments.length) {
    isPlayingSurah = false;
    playButton.disabled = false;
    stopButton.disabled = true;
    playerStatus.textContent = `${selectedSurah.name} suresi tamamlandı.`;
    const bonus = window.KuranAsistani?.awardSurahCompletion?.(selectedSurah.id);
    if (!bonus) {
      playerStatus.textContent += ' Puan sistemi yüklenemedi.';
    } else {
      if (bonus.awarded && bonus.kidsAwarded) {
        playerStatus.textContent += bonus.saved ? ' +10 puan ve +20 XP kazandın!' : ' İlerleme bu cihazda kaydedilemedi.';
      } else if (bonus.awarded) {
        playerStatus.textContent += bonus.saved ? ' +10 puan kazandın!' : ' Puan bu cihazda kaydedilemedi.';
      } else if (bonus.kidsAwarded) {
        playerStatus.textContent += bonus.saved ? ' +20 XP kazandın!' : ' XP bu cihazda kaydedilemedi.';
      } else {
        playerStatus.textContent += ' Bu sure için tamamlama puanını daha önce aldın.';
      }
    }
    return;
  }

  const segment = segments[index];
  segment.element?.classList.add('is-playing');
  playerStatus.textContent = `${selectedSurah.name} · ${segment.element?.classList.contains('surah-basmala') ? 'Besmele' : `Ayet ${index - Number(Boolean(selectedSurah.basmala)) + 1}`} okunuyor…`;
  const utterance = new SpeechSynthesisUtterance(segment.text);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.75;
  utterance.onend = () => {
    if (version !== playbackVersion) return;
    segment.element?.classList.remove('is-playing');
    speakSegment(segments, index + 1, version);
  };
  utterance.onerror = () => {
    if (version !== playbackVersion) return;
    stopPlayback(false);
    playerStatus.textContent = 'Sure okunamadı; cihazda ar-SA sesi olup olmadığını kontrol edin.';
  };
  window.speechSynthesis.speak(utterance);
}

function playSurah() {
  const speech = getSpeechSynthesis();
  if (!speech) return;
  window.KuranAsistani?.prepareKidsAudio?.();
  stopPlayback(false);
  isPlayingSurah = true;
  playButton.disabled = true;
  stopButton.disabled = false;
  playerStatus.textContent = `${selectedSurah.name} suresi başlıyor…`;
  speakSegment(playbackSegments(), 0, playbackVersion);
}

navigation.addEventListener('click', (event) => {
  const button = event.target.closest('[data-surah-id]');
  if (!button) return;
  const surah = surahs.find((item) => item.id === button.dataset.surahId);
  if (!surah) return;
  let profile = null;
  try { profile = JSON.parse(localStorage.getItem('kuran-asistan-profile-v1') || 'null'); } catch (error) {}
  if (profile && profile.unlockedStage !== 'Sure Ezberleri') {
    playerStatus.textContent = 'Sure ezber aşaması kilitli. Zorunlu seviye testi veya Elifba/Tecvid aşamalarını tamamlayın.';
    return;
  }
  stopPlayback(false);
  selectedSurah = surah;
  renderSurah();
});

surahText.addEventListener('click', (event) => {
  const word = event.target.closest('[data-word]');
  if (!word) return;
  document.querySelectorAll('.surah-word.is-selected').forEach((item) => item.classList.remove('is-selected'));
  word.classList.add('is-selected');
  speakWord(word.dataset.word, word);
});

playButton.addEventListener('click', playSurah);
stopButton.addEventListener('click', () => stopPlayback());

surahText.addEventListener('click', handleSurahAiAction);
document.querySelector('#surah-ai-controls').addEventListener('click', handleSurahAiAction);

async function handleSurahAiAction(event) {
  const button = event.target.closest('[data-ai-action]');
  if (!button) return;
  const action = button.dataset.aiAction;

  if (action === 'listen-ayah') {
    const ayahIndex = Number(button.dataset.ayahNumber) - 1;
    const exactText = selectedSurah.verses[ayahIndex]?.arabic;
    window.KuranAI?.stopTargetAudio?.();
    window.KuranAI?.speakExactText?.(exactText || '', playerStatus);
  } else if (action === 'listen-surah') {
    const exactText = selectedSurah.verses.map((verse) => verse.arabic).join(' ');
    window.KuranAI?.stopTargetAudio?.();
    window.KuranAI?.speakExactText?.(exactText, playerStatus);
  } else if (action === 'replay-self') {
    window.KuranAI?.replayRecording?.(playerStatus);
  } else if (action === 'stop-self') {
    window.KuranAI?.stopRecording?.(playerStatus);
  } else if (action === 'memorize-ayah' || action === 'memorize-surah') {
    const surahNumber = Number(button.dataset.surahNumber);
    const ayahNumber = Number(button.dataset.ayahNumber);
    const verseText = action === 'memorize-ayah'
      ? selectedSurah.verses[Math.max(0, ayahNumber - 1)]?.arabic
      : selectedSurah.verses.map((verse) => verse.arabic).join(' ');
    const started = await window.KuranAI?.startRecording?.(playerStatus);
    if (!started) return;
    button.textContent = 'Kaydını Durdur ve Gemini ile Kontrol Et';
    button.dataset.aiAction = 'finish-memorize';
    button.dataset.verifySurah = String(surahNumber);
    button.dataset.verifyAyah = String(ayahNumber);
    button.dataset.verifyText = verseText || '';
    button.dataset.verifyMode = action;
  } else if (action === 'finish-memorize') {
    const ready = await window.KuranAI.finishRecording(playerStatus);
    if (!ready) return;
    playerStatus.textContent = 'Kayıt Gemini tarafından değerlendiriliyor…';
    try {
      const targetText = button.dataset.verifyText;
      const result = await window.KuranAI.analyzeWithGemini(
        `Şu Kur'an metnini ezber okuması olarak değerlendir: "${targetText}". Kelime doğruluğu ve telaffuz puanlarını 0-100 ver. Hesaplanan doğruluk, kelime doğruluğu ve telaffuz puanlarının tamamı en az 85 değilse approved false ve hatalı kelimeleri feedback içinde göster. En az 85 üzerinde yalnızca approved true yap.`,
      );
      const accuracy = Number(result.accuracy || 0);
      const pronunciation = Number(result.pronunciation || 0);
      const approved = result.approved === true && accuracy >= 85 && pronunciation >= 85;
      if (!approved) {
        playerStatus.textContent = `Ezber onaylanmadı (gereken eşik %85): ${result.feedback || 'Hatalı kelimeleri tekrar çalışıp yeniden okuyun.'}`;
        button.dataset.aiAction = button.dataset.verifyMode || 'memorize-surah';
        button.textContent = 'Ezberi Tekrar Sesli Oku';
        return;
      }

      if (button.dataset.verifyMode === 'memorize-surah') {
        try {
          const tracking = JSON.parse(localStorage.getItem('kuran-asistani-hatim-tracking-v1') || '{}');
          tracking.memorizedSurahs = Array.isArray(tracking.memorizedSurahs) ? tracking.memorizedSurahs : [];
          if (!tracking.memorizedSurahs.includes(selectedSurah.id)) tracking.memorizedSurahs.push(selectedSurah.id);
          localStorage.setItem('kuran-asistani-hatim-tracking-v1', JSON.stringify(tracking));
        } catch (error) {
          console.warn('Ezber kaydı saklanamadı.', error);
        }
      }

      window.KuranAI.awardGeneralPoints(10, 'Maşallah! Ezber onaylandı: +10 puan kazandın!');
      window.KuranAI.celebrate('Ezberlendi! Tebrikler, çalışma başarılı oldu.');
      window.KuranAsistani?.awardSurahCompletion?.(selectedSurah.id);
      playerStatus.textContent = 'Ezberlendi! Ezber onayı ve puan kaydedildi.';
      button.textContent = 'Ezberlendi';
    } catch (error) {
      console.error(error);
      playerStatus.textContent = 'Gemini doğrulaması yapılamadı. İnternet veya API köprüsü bağlantısını kontrol edin.';
    }
  }
}
renderSurah();
window.addEventListener('pagehide', () => stopPlayback(false));

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.warn('Çevrimdışı sureler etkinleştirilemedi.', error);
    });
  });
}

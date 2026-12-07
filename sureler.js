const surahs = window.KuranSureleri;
const navigation = document.querySelector('#surah-navigation');
const surahText = document.querySelector('#surah-text');
const playButton = document.querySelector('#play-surah');
const stopButton = document.querySelector('#stop-surah');
const playerStatus = document.querySelector('#surah-player-status');
let selectedSurah = surahs[0];
let playbackVersion = 0;
let isPlayingSurah = false;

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
renderSurah();
window.addEventListener('pagehide', () => stopPlayback(false));

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.warn('Çevrimdışı sureler etkinleştirilemedi.', error);
    });
  });
}

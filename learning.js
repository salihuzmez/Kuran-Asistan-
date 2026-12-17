const REWARDS_KEY = 'kuran-asistani-rewards-v1';
const DAILY_VISIT_POINTS = 5;
const LETTER_DISCOVERY_POINTS = 2;
const POINTS_PER_STAR = 50;
const SURAH_COMPLETION_POINTS = 10;
const LETTER_EXPERIENCE_POINTS = 10;
const SURAH_EXPERIENCE_POINTS = 20;
const READING_EXPERIENCE_POINTS = 15;
const DAILY_EXPERIENCE_POINTS = 5;
const SURAH_BONUS_IDS = new Set([
  'fatiha', 'fil', 'kureys', 'maun', 'kevser', 'kafirun',
  'nasr', 'tebbet', 'ihlas', 'felak', 'nas',
]);
const KIDS_LEVELS = [
  { level: 1, title: 'Elifba Kaşifi', minXP: 0 },
  { level: 2, title: 'Harf Ustası', minXP: 50 },
  { level: 3, title: 'Sure Hafızı', minXP: 120 },
  { level: 4, title: 'Kur’an Yıldızı', minXP: 220 },
];
const KIDS_BADGES = [
  { id: 'first-letter', title: 'İlk Harf Yıldızı', description: 'İlk harfini keşfettin.', icon: '🌟', earned: (state) => state.kidsTasks.some((task) => task.startsWith('letter:')) },
  { id: 'streak-three', title: '3 Günlük Seri Kahramanı', description: 'Üç gün üst üste uygulamaya geldin.', icon: '🔥', earned: (state) => state.streak >= 3 },
  { id: 'fatiha-champion', title: 'Fatiha Şampiyonu', description: 'Fâtiha suresini baştan sona dinledin.', icon: '🏅', earned: (state) => state.kidsTasks.includes('surah:fatiha') },
  { id: 'voice-reader', title: 'Sesli Okuma Yıldızı', description: 'İlk sesli okuma görevini bitirdin.', icon: '🎙️', earned: (state) => state.kidsTasks.some((task) => task.startsWith('voice:')) },
  { id: 'letter-collection', title: 'Elifba Tamamlandı', description: '28 harfin hepsini keşfettin.', icon: '📚', earned: (state) => state.kidsTasks.filter((task) => task.startsWith('letter:')).length >= arabicLetters.length },
  { id: 'surah-explorer', title: 'Sure Kaşifi', description: 'Üç farklı sureyi tamamladın.', icon: '🧭', earned: (state) => state.kidsTasks.filter((task) => task.startsWith('surah:')).length >= 3 },
];

const arabicLetters = [
  { character: 'ا', name: 'Elif', sound: 'a / e', tip: 'Elif, üstündeki veya altındaki işarete göre a ya da e sesiyle okunabilir.' },
  { character: 'ب', name: 'Be', sound: 'b', tip: 'Dudaklarını birleştirerek b sesini çıkar.' },
  { character: 'ت', name: 'Te', sound: 't', tip: 'Türkçedeki t sesine benzer; dil ucunu üst dişlerin arkasına yaklaştır.' },
  { character: 'ث', name: 'Se', sound: 'peltek s', tip: 'Dil ucunu üst dişlerin arasına hafifçe getirerek nefesli bir s sesi çıkar.' },
  { character: 'ج', name: 'Cim', sound: 'c', tip: 'Türkçedeki cam kelimesinin başındaki c sesine benzer.' },
  { character: 'ح', name: 'Ha', sound: 'boğazdan h', tip: 'Nefesi boğazın orta kısmından, titreştirmeden çıkar.' },
  { character: 'خ', name: 'Hı', sound: 'h / kh', tip: 'Hafif hırıltılı sesi boğazın üst kısmından çıkar.' },
  { character: 'د', name: 'Dal', sound: 'd', tip: 'Türkçedeki d sesine benzer; dil ucunu üst dişlerin arkasına değdir.' },
  { character: 'ذ', name: 'Zel', sound: 'peltek z', tip: 'Dil ucunu üst dişlerin arasına hafifçe getirerek z sesini çıkar.' },
  { character: 'ر', name: 'Ra', sound: 'r', tip: 'Dil ucunu kısa bir dokunuşla titreştirerek r sesini söyle.' },
  { character: 'ز', name: 'Ze', sound: 'z', tip: 'Türkçedeki z sesine benzer.' },
  { character: 'س', name: 'Sin', sound: 's', tip: 'Türkçedeki ince s sesine benzer.' },
  { character: 'ش', name: 'Şın', sound: 'ş', tip: 'Türkçedeki ş sesine benzer.' },
  { character: 'ص', name: 'Sad', sound: 'kalın s', tip: 'S sesini dilin arka kısmını yükselterek daha dolgun çıkar.' },
  { character: 'ض', name: 'Dad', sound: 'kalın d', tip: 'D sesini dilin yan kenarını üst azı dişlere yaklaştırarak çıkar.' },
  { character: 'ط', name: 'Tı', sound: 'kalın t', tip: 'T sesini dilin arka kısmını yükselterek daha dolgun çıkar.' },
  { character: 'ظ', name: 'Zı', sound: 'kalın, peltek z', tip: 'Dil ucunu üst dişlerin arasına getirerek dolgun bir z sesi çıkar.' },
  { character: 'ع', name: 'Ayn', sound: 'boğazdan sesli harf', tip: 'Türkçede tam karşılığı yoktur; boğazın orta kısmından çıkarılır.' },
  { character: 'غ', name: 'Gayn', sound: 'boğazdan yumuşak ğ', tip: 'Boğazın üst kısmından titreşimli, yumuşak bir ses çıkar.' },
  { character: 'ف', name: 'Fe', sound: 'f', tip: 'Üst dişlerini alt dudağına hafifçe değdirerek f sesini çıkar.' },
  { character: 'ق', name: 'Kaf', sound: 'kalın k', tip: 'K sesini dilin arka kısmını yumuşak damağa yaklaştırarak çıkar.' },
  { character: 'ك', name: 'Kef', sound: 'k', tip: 'Türkçedeki ince k sesine benzer.' },
  { character: 'ل', name: 'Lam', sound: 'l', tip: 'Dil ucunu üst dişlerin arkasına değdirerek l sesini söyle.' },
  { character: 'م', name: 'Mim', sound: 'm', tip: 'Dudaklarını birleştirerek m sesini çıkar.' },
  { character: 'ن', name: 'Nun', sound: 'n', tip: 'Dil ucunu üst dişlerin arkasına değdirerek n sesini çıkar.' },
  { character: 'ه', name: 'He', sound: 'hafif h', tip: 'Nefesi boğazdan yumuşakça vererek h sesini söyle.' },
  { character: 'و', name: 'Vav', sound: 'v / u', tip: 'Harekeli olduğunda v; uzatma harfi olduğunda u veya û sesi verebilir.' },
  { character: 'ي', name: 'Ya', sound: 'y / i', tip: 'Harekeli olduğunda y; uzatma harfi olduğunda i veya î sesi verebilir.' },
];

window.KuranAsistani = {
  letters: arabicLetters.map(({ character, name }) => ({ character, name })),
  awardSurahCompletion,
  awardKidsPractice,
  prepareKidsAudio,
};

const defaultRewards = {
  streak: 0,
  lastVisitDate: '',
  points: 0,
  learnedLetters: [],
  completedSurahs: [],
  kidsXP: 0,
  kidsBadges: [],
  kidsTasks: [],
  kidsLastVisitDate: '',
};

function readRewards() {
  try {
    const stored = JSON.parse(localStorage.getItem(REWARDS_KEY) || '{}');
    return {
      streak: Number.isSafeInteger(stored.streak) && stored.streak >= 0 ? stored.streak : 0,
      lastVisitDate: typeof stored.lastVisitDate === 'string' ? stored.lastVisitDate : '',
      points: Number.isSafeInteger(stored.points) && stored.points >= 0 ? stored.points : 0,
      learnedLetters: Array.isArray(stored.learnedLetters)
        ? stored.learnedLetters.filter((letter) => arabicLetters.some((item) => item.character === letter))
        : [],
      completedSurahs: Array.isArray(stored.completedSurahs)
        ? stored.completedSurahs.filter((surahId) => SURAH_BONUS_IDS.has(surahId))
        : [],
      kidsXP: Number.isSafeInteger(stored.kidsXP) && stored.kidsXP >= 0 ? stored.kidsXP : 0,
      kidsBadges: Array.isArray(stored.kidsBadges)
        ? stored.kidsBadges.filter((badgeId) => KIDS_BADGES.some((badge) => badge.id === badgeId))
        : [],
      kidsTasks: Array.isArray(stored.kidsTasks) ? stored.kidsTasks.filter((task) => typeof task === 'string') : [],
      kidsLastVisitDate: typeof stored.kidsLastVisitDate === 'string' ? stored.kidsLastVisitDate : '',
    };
  } catch (error) {
    console.warn('Ödül bilgileri okunamadı; yeni bir kayıt başlatılıyor.', error);
    return { ...defaultRewards };
  }
}

let rewards = readRewards();
let noticeTimeout;
let celebrationTimeout;
let successAudioContext;
let activeLetter = null;
let letterListenRequired = false;

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function saveRewards() {
  try {
    localStorage.setItem(REWARDS_KEY, JSON.stringify(rewards));
    return true;
  } catch (error) {
    console.warn('Ödül bilgileri bu cihazda kaydedilemedi.', error);
    return false;
  }
}

function awardSurahCompletion(surahId) {
  if (!SURAH_BONUS_IDS.has(surahId)) {
    console.warn('Bilinmeyen sure için tamamlama puanı isteniyor.', surahId);
    return { awarded: false, saved: false };
  }

  const awarded = !rewards.completedSurahs.includes(surahId);
  if (awarded) {
    rewards.completedSurahs.push(surahId);
    rewards.points += SURAH_COMPLETION_POINTS;
  }
  const kidsAward = isKidsContext()
    ? awardKidsExperience(`surah:${surahId}`, SURAH_EXPERIENCE_POINTS)
    : { awarded: false, saved: true };
  const saved = saveRewards();
  renderRewards();
  if (awarded && !kidsAward.awarded) {
    showLearningNotice(saved
      ? `Sureyi tamamladın! +${SURAH_COMPLETION_POINTS} puan kazandın.`
      : 'Sure tamamlandı ancak puanlar bu cihazda kaydedilemedi.');
  }
  return { awarded, kidsAwarded: kidsAward.awarded, saved: saved && kidsAward.saved };
}

function showLearningNotice(message) {
  const notice = document.querySelector('#learning-toast') || document.querySelector('#toast');
  if (!notice) return;
  notice.textContent = message;
  notice.classList.add('is-visible');
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => notice.classList.remove('is-visible'), 2800);
}

function renderRewards() {
  document.querySelectorAll('[data-streak-count]').forEach((element) => {
    element.textContent = String(rewards.streak);
  });
  document.querySelectorAll('[data-star-count]').forEach((element) => {
    element.textContent = String(Math.floor(rewards.points / POINTS_PER_STAR));
  });
  document.querySelectorAll('[data-total-points]').forEach((element) => {
    element.textContent = String(rewards.points);
  });
}

function isKidsContext() {
  if (document.querySelector('.audience-page-kids')) return true;
  return /(?:^|[?&])audience=kids(?:&|$)/.test(window.location?.search || '');
}

function getKidsLevel(xp) {
  let current = KIDS_LEVELS[0];
  for (const level of KIDS_LEVELS) {
    if (xp >= level.minXP) current = level;
  }
  const next = KIDS_LEVELS.find((level) => level.level === current.level + 1);
  const range = next ? next.minXP - current.minXP : 1;
  return {
    current,
    next,
    progress: next ? Math.min(100, ((xp - current.minXP) / range) * 100) : 100,
  };
}

function renderKidsProgress() {
  if (!document.querySelector('#kids-game-panel')) return;

  const level = getKidsLevel(rewards.kidsXP);
  document.querySelector('#kids-level-name').textContent = level.current.title;
  document.querySelector('#kids-level-number').textContent = String(level.current.level);
  document.querySelector('#kids-xp-total').textContent = String(rewards.kidsXP);
  const progressBar = document.querySelector('#kids-level-progress');
  progressBar.setAttribute('aria-valuenow', String(Math.round(level.progress)));
  document.querySelector('#kids-level-fill').style.width = `${level.progress}%`;
  document.querySelector('#kids-next-level').textContent = level.next
    ? `Sonraki seviyeye ${level.next.minXP - rewards.kidsXP} XP daha`
    : 'En yüksek seviyeye ulaştın!';

  const badgeGrid = document.querySelector('#kids-badge-grid');
  badgeGrid.replaceChildren();
  KIDS_BADGES.forEach((badge) => {
    const unlocked = rewards.kidsBadges.includes(badge.id);
    const card = document.createElement('article');
    card.className = `kids-badge ${unlocked ? 'is-unlocked' : 'is-locked'}`;
    card.setAttribute('aria-label', `${badge.title}, ${unlocked ? 'kazanıldı' : 'kilitli'}`);
    const icon = document.createElement('span');
    icon.className = 'kids-badge-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = badge.icon;
    const title = document.createElement('strong');
    title.textContent = badge.title;
    const description = document.createElement('small');
    description.textContent = badge.description;
    card.append(icon, title, description);
    if (!unlocked) {
      const lock = document.createElement('span');
      lock.className = 'kids-badge-lock';
      lock.setAttribute('aria-hidden', 'true');
      lock.textContent = '🔒';
      card.append(lock);
    }
    badgeGrid.append(card);
  });
  document.querySelector('#kids-badge-count').textContent = `${rewards.kidsBadges.length} / ${KIDS_BADGES.length} rozet`;
}

function checkKidsBadges() {
  if (!isKidsContext()) return [];
  const unlocked = [];
  KIDS_BADGES.forEach((badge) => {
    if (!rewards.kidsBadges.includes(badge.id) && badge.earned(rewards)) {
      rewards.kidsBadges.push(badge.id);
      unlocked.push(badge);
    }
  });
  return unlocked;
}

function playSuccessMelody() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;

  try {
    successAudioContext ||= new AudioContextConstructor();
    const playNotes = () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const start = successAudioContext.currentTime;
      notes.forEach((frequency, index) => {
        const oscillator = successAudioContext.createOscillator();
        const gain = successAudioContext.createGain();
        const time = start + index * 0.12;
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.12, time + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
        oscillator.connect(gain);
        gain.connect(successAudioContext.destination);
        oscillator.start(time);
        oscillator.stop(time + 0.25);
      });
    };

    if (successAudioContext.state === 'suspended') {
      successAudioContext.resume().then(playNotes).catch((error) => {
        console.warn('Başarı melodisi başlatılamadı.', error);
      });
    } else {
      playNotes();
    }
  } catch (error) {
    console.warn('Başarı sesi bu cihazda çalınamadı.', error);
  }
}

function prepareKidsAudio() {
  if (!isKidsContext()) return;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;
  try {
    successAudioContext ||= new AudioContextConstructor();
    if (successAudioContext.state === 'suspended') {
      successAudioContext.resume().catch((error) => {
        console.warn('Başarı sesi için ses bağlamı açılamadı.', error);
      });
    }
  } catch (error) {
    console.warn('Başarı sesi hazırlanamadı.', error);
  }
}

function showKidsConfetti() {
  let layer = document.querySelector('#kids-confetti');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'kids-confetti';
    layer.className = 'kids-confetti';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
  }

  const colors = ['#e9a1a1', '#e8c66c', '#88bd9b', '#a8a0d4', '#78b9c9'];
  layer.replaceChildren();
  layer.classList.add('is-celebrating');
  for (let index = 0; index < 32; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.setProperty('--confetti-rotate', `${Math.random() * 720}deg`);
    layer.append(piece);
  }
  window.clearTimeout(celebrationTimeout);
  celebrationTimeout = window.setTimeout(() => {
    layer.classList.remove('is-celebrating');
    layer.replaceChildren();
  }, 1800);
}

function speakKidsCongratulations(message) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    showLearningNotice(`${message} (Sesli tebrik bu cihazda desteklenmiyor.)`);
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.95;
  utterance.onerror = (error) => {
    console.warn('Sesli tebrik okunamadı.', error);
    showLearningNotice('Tebrik mesajı ekranda görünüyor; bu cihaz sesli okumayı desteklemiyor olabilir.');
  };
  window.speechSynthesis.speak(utterance);
}

function celebrateKids(message) {
  showKidsConfetti();
  playSuccessMelody();
  showLearningNotice(message);
  speakKidsCongratulations(message);
}

function awardKidsExperience(taskId, amount) {
  if (!isKidsContext() || rewards.kidsTasks.includes(taskId)) {
    return { awarded: false, saved: true };
  }

  const previousLevel = getKidsLevel(rewards.kidsXP).current.level;
  rewards.kidsTasks.push(taskId);
  rewards.kidsXP += amount;
  const newBadges = checkKidsBadges();
  const currentLevel = getKidsLevel(rewards.kidsXP).current;
  const leveledUp = currentLevel.level > previousLevel;
  const saved = saveRewards();
  renderRewards();
  renderKidsProgress();

  let message;
  if (newBadges.length) {
    message = `Harikasın, yeni bir rozet kazandın! ${newBadges[0].title}.`;
  } else if (leveledUp) {
    message = `Harikasın, seviye atladın! Artık ${currentLevel.title} oldun!`;
  } else {
    message = `Harikasın! Görevi tamamladın ve ${amount} XP kazandın!`;
  }
  if (!saved) message += ' İlerlemen bu cihazda kaydedilemedi.';
  celebrateKids(message);
  return { awarded: true, saved, leveledUp, badges: newBadges };
}

function recordKidsDailyExperience() {
  if (!isKidsContext()) return;
  const today = localDateKey(new Date());
  if (rewards.kidsLastVisitDate === today) return;

  const previousLevel = getKidsLevel(rewards.kidsXP).current.level;
  rewards.kidsLastVisitDate = today;
  rewards.kidsXP += DAILY_EXPERIENCE_POINTS;
  const newBadges = checkKidsBadges();
  const currentLevel = getKidsLevel(rewards.kidsXP).current;
  const saved = saveRewards();
  renderKidsProgress();
  if (newBadges.length || currentLevel.level > previousLevel) {
    const message = newBadges.length
      ? `Harikasın, yeni bir rozet kazandın! ${newBadges[0].title}.`
      : `Günlük girişinle seviye atladın! Artık ${currentLevel.title} oldun!`;
    celebrateKids(saved ? message : `${message} İlerlemen bu cihazda kaydedilemedi.`);
  } else {
    showLearningNotice(saved ? `Bugünkü maceran için +${DAILY_EXPERIENCE_POINTS} XP!` : 'Günlük XP bu cihazda kaydedilemedi.');
  }
}

function awardKidsPractice(targetId, accuracy) {
  if (accuracy < 80) return { awarded: false, saved: true };
  return awardKidsExperience(`voice:${targetId}`, READING_EXPERIENCE_POINTS);
}

function recordDailyVisit() {
  const today = localDateKey(new Date());
  if (rewards.lastVisitDate === today) {
    renderRewards();
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  rewards.streak = rewards.lastVisitDate === localDateKey(yesterday) ? rewards.streak + 1 : 1;
  rewards.lastVisitDate = today;
  rewards.points += DAILY_VISIT_POINTS;
  const saved = saveRewards();
  renderRewards();
  showLearningNotice(saved ? `Günlük giriş ödülün: +${DAILY_VISIT_POINTS} puan!` : 'Günlük ödül bu cihazda kaydedilemedi.');
}

function createLetterCards() {
  const grid = document.querySelector('#letter-grid');
  if (!grid || grid.hasAttribute('data-elifba-direct-grid')) return;
  grid.replaceChildren();

  arabicLetters.forEach((letter, index) => {
    const complete = rewards.learnedLetters.includes(letter.character);
    const firstIncompleteIndex = arabicLetters.findIndex((item) => !rewards.learnedLetters.includes(item.character));
    const locked = firstIncompleteIndex !== -1 && index > firstIncompleteIndex;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'letter-card';
    card.dataset.letterIndex = String(index);
    card.classList.toggle('is-complete', complete);
    card.classList.toggle('is-current', !complete && index === firstIncompleteIndex);
    card.classList.toggle('is-locked', locked);
    card.setAttribute('aria-label', `${letter.name} harfi, ${complete ? 'tamamlandı' : locked ? 'kilitli' : 'çalışılabilir'}`);

    const character = document.createElement('span');
    character.className = 'letter-character';
    character.setAttribute('lang', 'ar');
    character.setAttribute('dir', 'rtl');
    character.textContent = letter.character;

    const name = document.createElement('span');
    name.className = 'letter-name';
    name.textContent = letter.name;

    card.append(character, name);
    grid.append(card);
  });
}

function openLetter(letter) {
  const dialog = document.querySelector('#letter-dialog');
  const letterIndex = arabicLetters.findIndex((item) => item.character === letter.character);
  const firstIncompleteIndex = arabicLetters.findIndex((item) => !rewards.learnedLetters.includes(item.character));
  if (letterIndex > firstIncompleteIndex && firstIncompleteIndex !== -1) {
    showLearningNotice('Önce sarı çerçeveli sıradaki harfi tamamlamalısın.');
    return;
  }
  activeLetter = letter;
  letterListenRequired = false;
  document.querySelector('#selected-letter').textContent = letter.character;
  document.querySelector('#letter-name').textContent = `${letter.name} harfi`;
  document.querySelector('#letter-pronunciation').textContent = `Okunuşu: ${letter.sound}.`;
  document.querySelector('#letter-tip').textContent = letter.tip;

  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  const status = document.querySelector('#letter-ai-status');
  const listen = document.querySelector('#letter-listen');
  const record = document.querySelector('#letter-record');
  const stop = document.querySelector('#letter-stop');
  const replay = document.querySelector('#letter-replay');
  if (status) status.textContent = 'Telaffuz hazır. Dinleyebilir veya hemen söyleyebilirsiniz.';
  if (listen) listen.disabled = false;
  if (record) {
    record.disabled = false;
    record.dataset.phase = '';
    record.textContent = 'Mikrofona Bas ve Söyle';
  }
  if (stop) {
    stop.disabled = true;
    stop.hidden = false;
  }
  if (replay) replay.disabled = true;
  letterListenRequired = true;
  if (replay) replay.disabled = true;
  letterListenRequired = true;
}

function closeLetterDialog() {
  window.KuranAI?.stopRecorder?.();
  window.KuranAI?.stopTargetAudio?.();
  const record = document.querySelector('#letter-record');
  const stop = document.querySelector('#letter-stop');
  const replay = document.querySelector('#letter-replay');
  if (record) {
    record.disabled = false;
    record.dataset.phase = '';
    record.textContent = 'Mikrofona Bas ve Söyle';
  }
  if (stop) stop.disabled = true;
  if (replay) replay.disabled = true;
  const dialog = document.querySelector('#letter-dialog');
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

createLetterCards();
recordDailyVisit();
recordKidsDailyExperience();
if (isKidsContext()) {
  const unlocked = checkKidsBadges();
  if (unlocked.length) celebrateKids(`Harikasın, yeni bir rozet kazandın! ${unlocked[0].title}.`);
  renderKidsProgress();
}

document.querySelector('#letter-grid')?.addEventListener('click', (event) => {
  const card = event.target.closest('[data-letter-index]');
  if (!card) return;
  const letterIndex = Number(card.dataset.letterIndex);
  const letter = arabicLetters[letterIndex];
  if (!letter) return;
  const firstIncompleteIndex = arabicLetters.findIndex((item) => !rewards.learnedLetters.includes(item.character));
  if (letterIndex > firstIncompleteIndex && firstIncompleteIndex !== -1) {
    showLearningNotice('Önce sarı çerçeveli sıradaki harfi tamamlamalısın.');
    return;
  }
  openLetter(letter);
});

document.querySelectorAll('[data-close-letter]').forEach((button) => {
  button.onclick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    closeLetterDialog();
  };
});

document.querySelector('#letter-dialog')?.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeLetterDialog();
});

const letterListenButton = document.querySelector('#letter-listen');
if (letterListenButton) {
  letterListenButton.disabled = false;
  letterListenButton.onclick = () => {
    if (!activeLetter) return;
    const status = document.querySelector('#letter-ai-status');
    window.KuranAI?.playLetterSound?.(activeLetter.character, status);
    letterListenRequired = true;
  };
}

async function analyzeLetterRecording(record, status) {
  if (!activeLetter || !record) return;

  record.disabled = true;
  record.textContent = 'Gemini Kontrol Ediliyor…';

  const ready = await window.KuranAI.finishRecording(status);
  if (!ready) {
    record.disabled = false;
    record.dataset.phase = '';
    record.textContent = 'Mikrofona Bas ve Söyle';
    return;
  }

  const replay = document.querySelector('#letter-replay');
  if (replay) replay.disabled = false;

  try {
    const result = await window.KuranAI.analyzeWithGemini(
      `Arapça "${activeLetter.character}" (${activeLetter.name}) harfinin telaffuzunu değerlendir. Sesi hedef harfle doğru ses, mahreç ve uzunluk açısından karşılaştır. accuracy 0-100, pronunciation 0-100; approved alanını doğruluk en az 70 ise true yap. Hatalıysa feedback alanında kısa Türkçe yönlendirme ver.`,
    );
    const accuracy = Number(result.accuracy || 0);
    const pronunciation = Number(result.pronunciation || 0);
    const approved = result.approved === true || accuracy >= 70;

    if (!approved) {
      status.textContent = `Tekrar çalış: doğruluk %${accuracy}. ${result.feedback || 'Harfı daha yavaş ve net söyleyin.'}`;
      record.disabled = false;
      record.dataset.phase = '';
      record.textContent = 'Tekrar Oku';
      return;
    }

    if (!rewards.learnedLetters.includes(activeLetter.character)) {
      rewards.learnedLetters.push(activeLetter.character);
      rewards.points += LETTER_DISCOVERY_POINTS;
      saveRewards();
      createLetterCards();
      renderRewards();
      if (isKidsContext()) awardKidsExperience(`letter:${activeLetter.character}`, LETTER_EXPERIENCE_POINTS);
    }

    window.KuranAI.celebrate(`${activeLetter.name} harfi tamamlandı! +${LETTER_DISCOVERY_POINTS} puan.`);
    status.textContent = `Maşallah! Doğruluk %${accuracy}. 2 saniye içinde sıradaki harfe geçiliyor.`;
    record.disabled = true;
    record.textContent = 'Harfi Tamamladın';

    const completedCharacter = activeLetter.character;
    window.setTimeout(() => {
      closeLetterDialog();
      const completedIndex = arabicLetters.findIndex((letter) => letter.character === completedCharacter);
      const nextLetter = arabicLetters[completedIndex + 1];
      if (nextLetter) openLetter(nextLetter);
    }, 2000);
  } catch (error) {
    console.error(error);
    status.textContent = 'Gemini doğrulaması yapılamadı. İnternet bağlantısını kontrol edip tekrar deneyin.';
    record.disabled = false;
    record.dataset.phase = '';
    record.textContent = 'Tekrar Oku';
  }
}

const letterReplayButton = document.querySelector('#letter-replay');
if (letterReplayButton) {
  letterReplayButton.onclick = () => {
    window.KuranAI?.replayRecording?.(document.querySelector('#letter-ai-status'));
  };
}

const letterRecordButton = document.querySelector('#letter-record');
if (letterRecordButton) letterRecordButton.disabled = false;
if (letterRecordButton) letterRecordButton.onclick = async (event) => {
  if (!activeLetter) return;
  const button = event.currentTarget;
  const status = document.querySelector('#letter-ai-status');
  if (button.dataset.phase === 'finish') return;
  if (!letterListenRequired) letterListenRequired = true;
  const started = await window.KuranAI?.startRecording?.(status);
  if (!started) return;
  const replay = document.querySelector('#letter-replay');
  if (replay) replay.disabled = true;
  button.disabled = true;
  button.dataset.phase = 'finish';

  let remaining = 4;
  status.textContent = `Dinliyorum, harfi söyleyin… ${remaining}`;
  const countdown = window.setInterval(() => {
    remaining -= 1;
    status.textContent = remaining > 0
      ? `Dinliyorum, harfi söyleyin… ${remaining}`
      : 'Kayıt durduruluyor, Gemini kontrol ediyor…';
  }, 1000);

  window.setTimeout(async () => {
    window.clearInterval(countdown);
    await analyzeLetterRecording(button, status);
  }, 4000);
};
document.querySelector('#letter-dialog')?.addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closeLetterDialog();
});

window.addEventListener('pagehide', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

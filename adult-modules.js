const tajwidRules = [
  {
    id: 'med',
    title: 'Med (Uzatma)',
    tag: 'Sesi uzatma',
    description: 'Med harfi (ا، و، ي), kendinden önceki uygun harekeye göre sesi uzatır. Aslî med genellikle iki hareke uzatılır.',
    examples: ['قَالَ', 'يَقُولُ'],
    pronunciation: 'Kâle · yekûlü',
  },
  {
    id: 'tenvin',
    title: 'Tenvin',
    tag: 'İki üstün · iki esre · iki ötre',
    description: 'Kelime sonundaki çift hareke, kelimeye n sesi ekler. Sonraki harfe göre okunuşu değişebilir.',
    examples: ['كِتَابٌ', 'كِتَابًا', 'كِتَابٍ'],
    pronunciation: 'Kitâbün · kitâben · kitâbin',
  },
  {
    id: 'izhar',
    title: 'İzhar',
    tag: 'Açık okuma',
    description: 'Nun sakine veya tenvinden sonra boğaz harflerinden (ء ه ع ح غ خ) biri gelirse nun sesi açıkça okunur.',
    examples: ['مِنْ هَادٍ', 'أَنْعَمْتَ'],
    pronunciation: 'Min hâdin · enamte',
  },
  {
    id: 'idgam',
    title: 'İdgam',
    tag: 'Birleştirerek okuma',
    description: 'Nun sakine veya tenvinden sonra ي ر م ل و ن harflerinden biri gelince ses sonraki harfe katılır; gunne durumu harfe göre değişir.',
    examples: ['مِنْ رَبِّهِمْ', 'مَنْ يَعْمَلْ'],
    pronunciation: 'Mir rabbihim · men ya’mel',
  },
  {
    id: 'iklab',
    title: 'İklab',
    tag: 'Dönüştürerek okuma',
    description: 'Nun sakine veya tenvinden sonra ب gelirse nun sesi, gunne ile gizli bir mim sesine dönüşür.',
    examples: ['مِنْ بَعْدِ', 'سَمِيعٌ بَصِيرٌ'],
    pronunciation: 'Mim ba’di · semîum basîr',
  },
  {
    id: 'ihfa',
    title: 'İhfa',
    tag: 'Gizleyerek okuma',
    description: 'Nun sakine veya tenvinden sonra izhar ve idgam harfleri dışındaki ihfa harfleri gelince nun sesi gunne ile gizlenir.',
    examples: ['مِنْ شَرِّ', 'أَنْفُسَكُمْ'],
    pronunciation: 'Min şerri · enfuseküm',
  },
  {
    id: 'kalkale',
    title: 'Kalkale',
    tag: 'Yankılı ses',
    description: 'ق ط ب ج د harflerinden biri sakin olduğunda ses, özellikle duruşta, hafif yankı verilerek çıkarılır.',
    examples: ['يَجْعَلْ', 'الْفَلَقْ'],
    pronunciation: 'Yec’al · el-felek',
  },
];

const memorizationSurahs = [
  { id: 'fatiha', name: 'Fâtiha' },
  { id: 'fil', name: 'Fîl' },
  { id: 'kureys', name: 'Kureyş' },
  { id: 'maun', name: 'Mâûn' },
  { id: 'kevser', name: 'Kevser' },
  { id: 'kafirun', name: 'Kâfirûn' },
  { id: 'nasr', name: 'Nasr' },
  { id: 'tebbet', name: 'Tebbet' },
  { id: 'ihlas', name: 'İhlâs' },
  { id: 'felak', name: 'Felak' },
  { id: 'nas', name: 'Nâs' },
];

const TRACKING_KEY = 'kuran-asistani-hatim-tracking-v1';
const defaultTracking = { completedJuz: [], memorizedSurahs: [] };
let trackingLoadError = false;
let trackingNoticeTimeout;

function readTracking() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRACKING_KEY) || '{}');
    return {
      completedJuz: Array.isArray(saved.completedJuz)
        ? [...new Set(saved.completedJuz.filter((juz) => Number.isInteger(juz) && juz >= 1 && juz <= 30))]
        : [],
      memorizedSurahs: Array.isArray(saved.memorizedSurahs)
        ? [...new Set(saved.memorizedSurahs.filter((id) => memorizationSurahs.some((surah) => surah.id === id)))]
        : [],
    };
  } catch (error) {
    trackingLoadError = true;
    console.warn('Hatim ve ezber kayıtları okunamadı.', error);
    return { ...defaultTracking };
  }
}

let tracking = readTracking();

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function saveTracking() {
  try {
    localStorage.setItem(TRACKING_KEY, JSON.stringify(tracking));
    return true;
  } catch (error) {
    console.warn('Hatim ve ezber ilerlemesi kaydedilemedi.', error);
    return false;
  }
}

function renderTracking() {
  const total = 30 + memorizationSurahs.length;
  const completed = tracking.completedJuz.length + tracking.memorizedSurahs.length;
  const percentage = Math.round((completed / total) * 100);
  document.querySelector('#hatim-progress-value').textContent = `${percentage}%`;
  document.querySelector('#hatim-progress-count').textContent = `${completed} / ${total} görev`;
  document.querySelector('#hatim-progress').setAttribute('aria-valuenow', String(percentage));
  document.querySelector('#hatim-progress-fill').style.width = `${percentage}%`;
  document.querySelector('#juz-count').textContent = `${tracking.completedJuz.length} / 30`;
  document.querySelector('#memorized-surah-count').textContent = `${tracking.memorizedSurahs.length} / ${memorizationSurahs.length}`;

  const juzGrid = document.querySelector('#juz-grid');
  juzGrid.replaceChildren();
  for (let juz = 1; juz <= 30; juz += 1) {
    const complete = tracking.completedJuz.includes(juz);
    const button = createElement('button', `juz-button${complete ? ' is-complete' : ''}`, String(juz));
    button.type = 'button';
    button.dataset.juz = String(juz);
    button.setAttribute('aria-pressed', String(complete));
    button.setAttribute('aria-label', `Cüz ${juz}${complete ? ', tamamlandı' : ', tamamlanmadı'}`);
    juzGrid.append(button);
  }

  const surahList = document.querySelector('#memorized-surah-list');
  surahList.replaceChildren();
  memorizationSurahs.forEach((surah) => {
    const complete = tracking.memorizedSurahs.includes(surah.id);
    const button = createElement('button', `memorized-surah-button${complete ? ' is-complete' : ''}`);
    button.type = 'button';
    button.dataset.surahId = surah.id;
    button.setAttribute('aria-pressed', String(complete));
    button.append(
      createElement('span', 'memorized-surah-check', complete ? '✓' : ''),
      createElement('span', 'memorized-surah-name', surah.name),
    );
    surahList.append(button);
  });
}

function updateSaveStatus(saved) {
  const status = document.querySelector('#hatim-save-status');
  if (saved) {
    trackingLoadError = false;
    status.textContent = 'İlerleme bu cihazda kaydedildi.';
  } else {
    status.textContent = 'İlerleme kaydedilemedi; tarayıcı depolama iznini kontrol edin.';
  }
}

function updateTracking(action) {
  const saved = saveTracking();
  renderTracking();
  updateSaveStatus(saved);
  if (!saved) return;
  const notice = document.querySelector('#learning-toast');
  if (notice) {
    notice.textContent = action;
    notice.classList.add('is-visible');
    window.clearTimeout(trackingNoticeTimeout);
    trackingNoticeTimeout = window.setTimeout(() => notice.classList.remove('is-visible'), 2800);
  }
}

function renderTajwidCards() {
  const grid = document.querySelector('#tecvid-grid');
  tajwidRules.forEach((rule) => {
    const button = createElement('button', 'tecvid-card');
    button.type = 'button';
    button.dataset.ruleId = rule.id;
    button.setAttribute('aria-pressed', 'false');
    button.append(
      createElement('span', 'tecvid-card-tag', rule.tag),
      createElement('strong', 'tecvid-card-title', rule.title),
      createElement('span', 'tecvid-card-description', rule.description),
    );

    const example = createElement('span', 'tecvid-examples');
    example.setAttribute('lang', 'ar');
    example.setAttribute('dir', 'rtl');
    rule.examples.forEach((word) => example.append(createElement('span', 'tecvid-example', word)));
    button.append(example, createElement('span', 'tecvid-card-reading', rule.pronunciation));
    grid.append(button);
  });
}

document.querySelector('#juz-grid').addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-juz]') : null;
  if (!button) return;
  const juz = Number(button.dataset.juz);
  tracking.completedJuz = tracking.completedJuz.includes(juz)
    ? tracking.completedJuz.filter((item) => item !== juz)
    : [...tracking.completedJuz, juz];
  updateTracking(`Cüz ${juz} çizelgen güncellendi.`);
});

document.querySelector('#memorized-surah-list').addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-surah-id]') : null;
  if (!button) return;
  const surahId = button.dataset.surahId;
  const surah = memorizationSurahs.find((item) => item.id === surahId);
  tracking.memorizedSurahs = tracking.memorizedSurahs.includes(surahId)
    ? tracking.memorizedSurahs.filter((item) => item !== surahId)
    : [...tracking.memorizedSurahs, surahId];
  updateTracking(`${surah.name} ezber çizelgen güncellendi.`);
});

document.querySelector('#tecvid-grid').addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-rule-id]') : null;
  if (!button) return;
  const rule = tajwidRules.find((item) => item.id === button.dataset.ruleId);
  if (!rule) return;

  document.querySelectorAll('.tecvid-card').forEach((card) => {
    const selected = card === button;
    card.classList.toggle('is-active', selected);
    card.setAttribute('aria-pressed', String(selected));
  });
  const status = document.querySelector('#tecvid-status');
  status.textContent = `${rule.title}: ${rule.pronunciation}`;
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    status.textContent += ' · Bu tarayıcı sesli okumayı desteklemiyor.';
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(rule.examples.join(' '));
  utterance.lang = 'ar-SA';
  utterance.rate = 0.75;
  utterance.onerror = () => {
    status.textContent = `${rule.title} örneği seslendirilemedi; cihazda ar-SA sesi olmayabilir.`;
  };
  window.speechSynthesis.speak(utterance);
});

renderTajwidCards();
renderTracking();
if (trackingLoadError) {
  document.querySelector('#hatim-save-status').textContent = 'Önceki kayıt okunamadı; yeni işaretlemeler kaydedildiğinde burada tutulacak.';
}

window.addEventListener('pagehide', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

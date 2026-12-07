const STORAGE_KEY = 'kuran-asistani-progress-v1';

const defaultProgress = {
  completedLessons: 0,
  completedDays: [],
  minutesLearned: 0,
  lessonPercent: 0,
};

const lessons = {
  harfler: {
    title: 'Arapça harfleri tanıyalım',
    description: 'Elif, be ve te harfleriyle tanış. Harflerin şekillerini incele ve seslerini dinleyerek tekrar et.',
    arabic: 'ا&nbsp; ب&nbsp; ت',
  },
  tecvid: {
    title: 'Güzel okumayı keşfet',
    description: 'Kur’an okurken harflerin hakkını vermeyi öğren. Bugün mahreçlere ve sakin okumaya ilk adımı at.',
    arabic: 'تَرْتِيل',
  },
  ezber: {
    title: 'Kısa surelerle pratik yap',
    description: 'Kısa sureleri dinleyerek, tekrar ederek ve anlamı üzerinde düşünerek ezberlemeye başla.',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
  },
};

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...defaultProgress,
      ...saved,
      completedDays: Array.isArray(saved.completedDays) ? saved.completedDays : [],
    };
  } catch (error) {
    console.warn('Öğrenme ilerlemesi okunamadı; yeni bir ilerleme kaydı başlatılıyor.', error);
    return { ...defaultProgress };
  }
}

let progress = readProgress();
let toastTimeout;

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn('Öğrenme ilerlemesi bu cihazda kaydedilemedi.', error);
    showToast('İlerlemen bu cihazda kaydedilemedi.');
  }
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function renderProgress() {
  document.querySelector('#completed-count').textContent = String(progress.completedLessons);
  document.querySelector('#minutes-count').textContent = `${progress.minutesLearned} dk`;

  const percent = Math.min(100, Math.max(0, progress.lessonPercent));
  document.querySelector('#lesson-progress-label').textContent = `${percent}%`;
  document.querySelector('#lesson-progress-fill').style.width = `${percent}%`;
  const progressBar = document.querySelector('#lesson-progress');
  progressBar.setAttribute('aria-valuenow', String(percent));

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekDays = progress.completedDays.filter((day) => new Date(`${day}T00:00:00`) >= weekStart);
  document.querySelector('#week-count').textContent = String(Math.min(weekDays.length, 5));
  document.querySelectorAll('.week-dots span').forEach((dot, index) => {
    dot.classList.toggle('is-done', index < Math.min(weekDays.length, 5));
  });
}

function openLesson(key = 'harfler') {
  const lesson = lessons[key] || lessons.harfler;
  document.querySelector('#dialog-title').textContent = lesson.title;
  document.querySelector('#dialog-description').textContent = lesson.description;
  document.querySelector('.dialog-arabic').innerHTML = lesson.arabic;
  document.querySelector('#lesson-dialog').showModal();
}

document.querySelectorAll('[data-open-lesson]').forEach((button) => {
  button.addEventListener('click', () => openLesson(button.dataset.lesson));
});

document.querySelectorAll('[data-navigate]').forEach((button) => {
  button.addEventListener('click', () => {
    const destination = button.dataset.navigate;
    if (destination) window.location.assign(destination);
  });
});

document.querySelector('#dialog-close').addEventListener('click', () => {
  document.querySelector('#lesson-dialog').close();
});

document.querySelector('#lesson-dialog').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

document.querySelector('#complete-lesson').addEventListener('click', () => {
  progress.completedLessons += 1;
  progress.minutesLearned += 10;
  progress.lessonPercent = Math.min(100, progress.lessonPercent + 25);
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (!progress.completedDays.includes(dateKey)) progress.completedDays.push(dateKey);
  saveProgress();
  renderProgress();
  document.querySelector('#lesson-dialog').close();
  showToast('Maşallah! Dersini tamamladın. 🌿');
});

document.querySelector('#audio-button').addEventListener('click', () => {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    showToast('Bu tarayıcı sesli okumayı desteklemiyor.');
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance('وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا');
  utterance.lang = 'ar-SA';
  utterance.rate = 0.75;
  utterance.onerror = () => showToast('Sesli okuma başlatılamadı.');
  window.speechSynthesis.speak(utterance);
});

const installButton = document.querySelector('#install-button');
let installPrompt;

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  const choice = await installPrompt.userChoice;
  if (choice.outcome === 'accepted') showToast('Kur’an Asistanı ana ekranına eklendi.');
  installPrompt = undefined;
  installButton.hidden = true;
});

window.addEventListener('appinstalled', () => {
  installButton.hidden = true;
  showToast('Kur’an Asistanı ana ekranına eklendi.');
});

const todayLabel = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
document.querySelector('#today-label').textContent = todayLabel.toLocaleUpperCase('tr-TR');
renderProgress();
window.addEventListener('pagehide', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  window.KuranAI?.stopRecorder?.();
  window.KuranAI?.stopTargetAudio?.();
});

const levelTestButton = document.querySelector('#start-level-test');
if (levelTestButton) {
  levelTestButton.addEventListener('click', async () => {
    const status = document.querySelector('#level-test-status');
    const resultPanel = document.querySelector('#level-test-result');

    if (levelTestButton.dataset.phase === 'finish') {
      const ready = await window.KuranAI.finishRecording(status);
      if (!ready) return;
      status.textContent = 'Okuman Gemini tarafından analiz ediyor…';
      try {
        const result = await window.KuranAI.analyzeWithGemini(
          'Harekeli test ayetini değerlendir: "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا". Kelime doğruluğunu, okuma hızını, mahreç/telaffuzu ve genel Kur\u0027an okuma seviyesini tespit et. recommendedModule alanını Tecvid Uygulamaları, Hızlı Okuma ve Mahreç veya Sure Ezberleri seçeneklerinden seç. approved alanını metin analizinin geçerli olmasıyla true yap; feedback alanına kısa Türkçe açıklama yaz.',
        );
        const recommended = typeof result.recommendedModule === 'string' ? result.recommendedModule : 'Tecvid Uygulamaları';
        resultPanel.hidden = false;
        resultPanel.textContent = `Önerilen başlangıç: ${recommended}. ${result.feedback || ''}`;
        status.textContent = 'Seviye analiziniz hazır.';
        levelTestButton.dataset.phase = '';
        levelTestButton.textContent = 'Testi Tekrarla';

        const destination = recommended.includes('Sure')
          ? './sureler.html'
          : recommended.includes('Hızlı')
            ? './yetiskinler.html#reading-practice'
            : './yetiskinler.html#tecvid-title';
        window.setTimeout(() => window.location.assign(destination), 1800);
      } catch (error) {
        console.error(error);
        status.textContent = 'Seviye testi Gemini köprüsünde değerlendirilemedi.';
      }
      return;
    }

    status.textContent = 'Test metni: İdâ câe nasrullahi vel-feth... ayeti açıkça okutun.';
    const started = await window.KuranAI?.startRecording?.(status);
    if (!started) return;
    levelTestButton.dataset.phase = 'finish';
    levelTestButton.textContent = 'Kaydı Durdur ve Seviyemi Analiz Et';
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.warn('Çevrimdışı kullanım etkinleştirilemedi.', error);
    });
  });
}

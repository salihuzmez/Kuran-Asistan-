const PROFILE_KEY = 'kuran-asistan-profile-v1';
const STAGES = ['Elifba', 'Harekeler ve Birleştirme', 'Tecvid Uygulamaları', 'Sure Ezberleri'];

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
  } catch (error) {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function stageProfile(recommendedStage) {
  const index = Math.max(0, STAGES.indexOf(recommendedStage));
  return {
    completedStages: STAGES.slice(0, index),
    unlockedStage: STAGES[index] || 'Elifba',
  };
}

function redirectForProfile(profile) {
  const audiencePage = profile.audience === 'children' ? './cocuklar.html' : './yetiskinler.html';
  if (profile.unlockedStage === 'Sure Ezberleri') {
    window.location.assign('./sureler.html');
  } else if (profile.unlockedStage === 'Harekeler ve Birleştirme' || profile.unlockedStage === 'Tecvid Uygulamaları') {
    window.location.assign(`${audiencePage}${profile.audience === 'adults' ? '#tecvid-title' : ''}`);
  } else {
    window.location.assign(audiencePage);
  }
}

function createOnboarding() {
  document.querySelectorAll('.onboarding-overlay').forEach((oldOverlay) => oldOverlay.remove());
  document.querySelectorAll('[data-old-onboarding-overlay], .backdrop, .overlay-backdrop').forEach((oldOverlay) => oldOverlay.remove());
  document.querySelectorAll('dialog[open]').forEach((dialog) => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });
  document.body.classList.remove('onboarding-active');

  if (readProfile()) return;

  const overlay = document.createElement('div');
  overlay.className = 'onboarding-overlay is-open';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `
    <section class="onboarding-panel">
      <div class="onboarding-mark" aria-hidden="true">۞</div>
      <p class="eyebrow">KUR’AN ASİSTANI</p>
      <h1>Öğrenme yolunu birlikte belirleyelim</h1>
      <div class="onboarding-step" id="onboarding-audience">
        <h2>Sizi nasıl adlandırabiliriz?</h2>
        <p>Arayüzü ve teşvikleri yaşınıza göre ayarlayacağız.</p>
        <div class="onboarding-options">
          <button type="button" data-audience="children"><strong>Çocuk</strong><span>Oyun, yıldız ve rozetlerle öğren</span></button>
          <button type="button" data-audience="adults"><strong>Yetişkin</strong><span>Kendi temponla, sistemli ilerle</span></button>
        </div>
      </div>
      <div class="onboarding-step" id="onboarding-knowledge" hidden>
        <h2>Kur’an-ı Kerim okumayı biliyor musunuz?</h2>
        <p>Seçiminize göre uygun başlangıç aşamasını belirleyeceğiz.</p>
        <div class="onboarding-options">
          <button type="button" data-knows="no"><strong>Bilmiyorum / Yeni Başlıyorum</strong><span>İlk harften başlayalım</span></button>
          <button type="button" data-knows="yes"><strong>Biliyorum</strong><span>Zorunlu sesli seviye testi yapalım</span></button>
        </div>
      </div>
      <div class="onboarding-step" id="onboarding-test" hidden>
        <h2>Zorunlu Kısa Okuma Testi</h2>
        <p class="onboarding-test-text" lang="ar" dir="rtl">إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا</p>
        <p>Metni sakin, tane tane ve tamamını doğru şekilde seslendirin.</p>
        <div class="onboarding-options onboarding-test-actions">
          <button class="button button-primary" type="button" id="onboarding-record">Mikrofona Bas ve Oku</button>
          <button class="button button-soft" type="button" id="onboarding-finish" disabled>Kaydı Durdur ve Gemini ile Analiz Et</button>
        </div>
        <p class="onboarding-status" id="onboarding-status" role="status" aria-live="polite"></p>
      </div>
    </section>`;

  document.body.append(overlay);
  document.body.classList.add('onboarding-active');

  let audience = '';
  const audienceStep = overlay.querySelector('#onboarding-audience');
  const knowledgeStep = overlay.querySelector('#onboarding-knowledge');
  const testStep = overlay.querySelector('#onboarding-test');

  overlay.querySelectorAll('[data-audience]').forEach((button) => {
    button.addEventListener('click', () => {
      audience = button.dataset.audience;
      audienceStep.hidden = true;
      knowledgeStep.hidden = false;
    });
  });

  overlay.querySelectorAll('[data-knows]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (button.dataset.knows === 'no') {
        const profile = {
          audience,
          level: 'Yeni Başlangıç',
          ...stageProfile('Elifba'),
        };
        saveProfile(profile);
        document.body.classList.remove('onboarding-active');
        overlay.classList.remove('is-open');
        overlay.hidden = true;
        overlay.remove();
        redirectForProfile(profile);
        return;
      }

      knowledgeStep.hidden = true;
      testStep.hidden = false;
      const recordButton = overlay.querySelector('#onboarding-record');
      const finishButton = overlay.querySelector('#onboarding-finish');
      const status = overlay.querySelector('#onboarding-status');

      recordButton.onclick = async () => {
        if (recordButton.disabled) return;
        recordButton.disabled = true;
        finishButton.disabled = true;
        try {
          const started = await window.KuranAI?.startRecording?.(status);
          if (!started) {
            recordButton.disabled = false;
            return;
          }
          finishButton.disabled = false;
          status.textContent = 'Mikrofon kaydı başladı. Metni sesli okuyup kaydı durdurun.';
        } catch (error) {
          console.error(error);
          window.KuranAI?.showUserError?.(status, 'Mikrofon kaydı başlatılamadı. HTTPS/localhost ve mikrofon iznini kontrol edin.');
          recordButton.disabled = false;
        }
      };

      finishButton.onclick = async () => {
        if (finishButton.disabled) return;
        finishButton.disabled = true;
        let ready = false;
        try {
          ready = await window.KuranAI.finishRecording(status);
        } catch (error) {
          console.error(error);
          window.KuranAI?.showUserError?.(status, 'Ses kaydı durdurulamadı. Tekrar deneyin.');
        }
        if (!ready) {
          recordButton.disabled = false;
          return;
        }
        status.textContent = 'Gemini okuma doğruluğunuzu, akıcılığınızı ve tecvidinizi analiz ediyor…';
        try {
          const result = await window.KuranAI.analyzeWithGemini(
            'Bu kısa harekeli Kur’an metnini okuma seviyesi testi olarak değerlendir: kelime doğruluğu, telaffuz/mahreç, tecvid ve akıcılık puanlarını 0-100 ver. recommendedStage alanını Harekeler ve Birleştirme, Tecvid Uygulamaları veya Sure Ezberleri seçeneklerinden seç. approved alanı en az 80 doğruluk ve 70 telaffuzsa true yap; feedback kısa Türkçe yaz.',
          );
          const accuracy = Number(result.accuracy || 0);
          const pronunciation = Number(result.pronunciation || 0);
          const recommended = STAGES.includes(result.recommendedStage)
            ? result.recommendedStage
            : (accuracy >= 85 && pronunciation >= 85 ? 'Sure Ezberleri' : accuracy >= 70 ? 'Tecvid Uygulamaları' : 'Harekeler ve Birleştirme');
          const profile = {
            audience,
            level: recommended,
            ...stageProfile(recommended),
            testAccuracy: accuracy,
            testPronunciation: pronunciation,
          };
          saveProfile(profile);
          status.textContent = `Seviyen belirlendi: ${recommended}`;
          document.body.classList.remove('onboarding-active');
          overlay.classList.remove('is-open');
          overlay.hidden = true;
          overlay.remove();
          window.setTimeout(() => redirectForProfile(profile), 900);
        } catch (error) {
          console.error(error);
          window.KuranAI?.showUserError?.(status, 'Seviye testi Gemini ile tamamlanamadı. İnternet bağlantısını ve Netlify API köprüsünü kontrol edip tekrar deneyin.');
          recordButton.disabled = false;
          finishButton.disabled = false;
        }
      };
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') event.preventDefault();
  });
}

window.KuranOnboarding = { readProfile, saveProfile, stageProfile, STAGES };
createOnboarding();

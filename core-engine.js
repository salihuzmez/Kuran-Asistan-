(function () {
  if (window.__KURAN_CORE_LOADED__) return;
  window.__KURAN_CORE_LOADED__ = true;

  const GEMINI_URL = "/.netlify/functions/gemini";

  const HARF_BILGI = {
    "ا": { dosya: "alif", ad: "Elif harfi", okunus: "a / e", aciklama: "Elif, üstündeki veya altındaki harekeye göre ince 'e' ya da kalın 'a' sesiyle okunur." },
    "ب": { dosya: "baa", ad: "Be harfi", okunus: "b", aciklama: "Türkçedeki 'b' sesine benzer; iki dudağın birbirine hafifçe değdirilmesiyle çıkar." },
    "ت": { dosya: "taa", ad: "Te harfi", okunus: "t", aciklama: "İnce bir sestir; dil ucunun üst ön dişlerin köküne dokundurulmasıyla çıkar." },
    "ث": { dosya: "thaa", ad: "Se harfi", okunus: "s (peltek)", aciklama: "Peltek bir harftir; dil ucu üst ön dişlerin ucuna hafifçe değdirilerek okunur." },
    "ج": { dosya: "jeem", ad: "Cim harfi", okunus: "c", aciklama: "Türkçedeki 'c' sesine benzer; dil ortasının üst damağa dokunmasıyla net çıkar." },
    "ح": { dosya: "haa", ad: "Ha harfi", okunus: "h (boğazdan)", aciklama: "Boğazın ortasından hafif hırıltısız ve temiz bir nefes vererek çıkarılan ince sestir." },
    "خ": { dosya: "khaa", ad: "Hı harfi", okunus: "h (kalın/hırıltılı)", aciklama: "Boğazın üst kısmından kalın ve hafif hırıltılı olarak çıkarılan harftir." },
    "د": { dosya: "daal", ad: "Dal harfi", okunus: "d", aciklama: "Türkçedeki 'd' sesine benzer; ince bir sestir." },
    "ذ": { dosya: "dhaal", ad: "Zel harfi", okunus: "z (peltek)", aciklama: "Peltek bir harftir; dil ucu üst ön dişlerin ucuna değdirilerek çıkarılır." },
    "ر": { dosya: "raa", ad: "Ra harfi", okunus: "r", aciklama: "Harekesine göre kalın veya ince okunan 'r' sesidir." },
    "ز": { dosya: "zaay", ad: "Ze harfi", okunus: "z", aciklama: "Türkçedeki keskin 'z' sesine benzer; ince bir harftir." },
    "س": { dosya: "seen", ad: "Sin harfi", okunus: "s", aciklama: "Türkçedeki 's' sesine benzer; ince ve ıslıklı bir sestir." },
    "ش": { dosya: "sheen", ad: "Şın harfi", okunus: "ş", aciklama: "Türkçedeki 'ş' sesine benzer; ince bir harftir." },
    "ص": { dosya: "saad", ad: "Sad harfi", okunus: "s (kalın)", aciklama: "Dil kökünün yukarı kalkmasıyla kalın olarak çıkarılan 's' sesidir." },
    "ض": { dosya: "daad", ad: "Dad harfi", okunus: "d (kalın)", aciklama: "Dilin yan kenarının üst azı dişlerine yaslanmasıyla çıkan kalın sestir." },
    "ط": { dosya: "taa2", ad: "Tı harfi", okunus: "t (kalın)", aciklama: "Kalın olarak telaffuz edilen 't' sesidir." },
    "ظ": { dosya: "dhaa2", ad: "Zı harfi", okunus: "z (kalın ve peltek)", aciklama: "Dil ucu üst dişlerin ucuna değdirilerek kalın çıkarılan peltek sestir." },
    "ع": { dosya: "ayn", ad: "Ayn harfi", okunus: "a / e (boğazdan)", aciklama: "Boğazın ortası hafifçe sıkılarak derinden çıkarılan sestir." },
    "غ": { dosya: "ghayn", ad: "Ğayn harfi", okunus: "ğ (kalın)", aciklama: "Boğazın üst kısmından kalın ve yumuşak 'ğ' şeklinde çıkarılır." },
    "ف": { dosya: "faa", ad: "Fe harfi", okunus: "f", aciklama: "Üst dişlerin alt dudağın iç kısmına değmesiyle çıkar." },
    "ق": { dosya: "qaaf", ad: "Kaf harfi", okunus: "k (kalın/boğazdan)", aciklama: "Dil kökünün küçük dile doğru kalkmasıyla kalın çıkarılan 'k' sesidir." },
    "ك": { dosya: "kaaf", ad: "Kef harfi", okunus: "k (ince)", aciklama: "Türkçedeki ince 'k' sesine benzer." },
    "ل": { dosya: "laam", ad: "Lam harfi", okunus: "l", aciklama: "Türkçedeki 'l' sesine benzer; ince bir harftir." },
    "م": { dosya: "meem", ad: "Mim harfi", okunus: "m", aciklama: "Dudakların birleşmesiyle çıkarılan 'm' sesidir." },
    "ن": { dosya: "noon", ad: "Nun harfi", okunus: "n", aciklama: "Dil ucunun üst diş etlerine değmesiyle çıkan 'n' sesidir." },
    "ه": { dosya: "haa2", ad: "He harfi", okunus: "h (yumuşak)", aciklama: "Göğüsten yumuşak ve rahat bir nefesle çıkarılan ince 'h' sesidir." },
    "و": { dosya: "waaw", ad: "Vav harfi", okunus: "v / u", aciklama: "Dudakların ileri doğru yuvarlanmasıyla çıkarılan sestir." },
    "ي": { dosya: "yaa", ad: "Ye harfi", okunus: "y / i", aciklama: "Dil ortasının üst damağa yaklaşmasıyla çıkarılan ince sestir." }
  };

  let activeAudio = null;
  let lastRecordedUrl = null;
  let isRecording = false;
  let lastClickedHarfBtn = null;

  const style = document.createElement("style");
  style.textContent = `
    @keyframes kuranCelebrate {
      0% { transform: scale(0.85); opacity: 0; }
      50% { transform: scale(1.05); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes kuranActivePulse {
      0%, 100% { box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.35), 0 6px 16px rgba(245, 158, 11, 0.25); }
      50% { box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.55), 0 8px 20px rgba(245, 158, 11, 0.4); }
    }
    .kuran-celebrate-anim {
      animation: kuranCelebrate 0.55s ease-out forwards;
      box-shadow: 0 0 24px rgba(52, 168, 83, 0.45) !important;
    }
    .kuran-harf-done {
      background: linear-gradient(135deg, #e8f8ee 0%, #d1f2de 100%) !important;
      border: 2.5px solid #2e9e5b !important;
      color: #14532d !important;
      opacity: 1 !important;
      filter: none !important;
      pointer-events: auto !important;
      cursor: pointer !important;
      box-shadow: 0 4px 12px rgba(46, 158, 91, 0.22) !important;
      position: relative;
    }
    .kuran-harf-done::after {
      content: "✓";
      position: absolute;
      top: 4px;
      right: 6px;
      font-size: 12px;
      font-weight: 800;
      color: #15803d;
      background: #ffffff;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 1px 4px rgba(0,0,0,0.15);
    }
    .kuran-harf-current {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%) !important;
      border: 3px solid #f59e0b !important;
      color: #78350f !important;
      opacity: 1 !important;
      filter: none !important;
      pointer-events: auto !important;
      cursor: pointer !important;
      transform: scale(1.03);
      animation: kuranActivePulse 2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(style);

  function normalizeHarf(txt) {
    const clean = (txt || "").replace(/[\u064B-\u065F\u0670\s✓]/g, "");
    const m = clean.match(/[\u0600-\u06FF]/);
    if (!m) return "";
    const ch = m[0];
    if ("أإآ".includes(ch)) return "ا";
    if (ch === "ة") return "ه";
    if (ch === "ى") return "ي";
    return ch;
  }

  function getCompletedList() {
    try {
      return JSON.parse(localStorage.getItem("kuran_completed_harfler") || "[]").map(normalizeHarf).filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function markHarfCompleted(harfText) {
    const norm = normalizeHarf(harfText);
    if (!norm) return;
    const list = getCompletedList();
    if (!list.includes(norm)) {
      list.push(norm);
      localStorage.setItem("kuran_completed_harfler", JSON.stringify(list));
    }
  }

  function getAllHarfButtons() {
    return Array.from(document.querySelectorAll("button, [role='button'], .harf-card, [class*='letter'], [class*='harf'], [data-letter], [data-harf]")).filter(el => {
      if (el.closest("[role='dialog'], .modal, [class*='modal'], [class*='dialog']")) return false;
      const t = (el.textContent || "").trim();
      return t.length > 0 && t.length <= 28 && /[\u0600-\u06FF]/.test(t);
    });
  }

  function clearStuckOverlays() {
    document.body.style.pointerEvents = "auto";
    document.documentElement.style.pointerEvents = "auto";
    const visibleModals = Array.from(document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], [class*='dialog']")).filter(m => {
      const st = getComputedStyle(m);
      return st.display !== "none" && st.visibility !== "hidden" && m.offsetHeight > 50;
    });
    if (visibleModals.length === 0) {
      document.body.style.overflow = "";
      document.querySelectorAll("[class*='overlay'], [class*='backdrop'], .modal-backdrop").forEach(ov => {
        const st = getComputedStyle(ov);
        if (st.position === "fixed" && !ov.querySelector("main") && !ov.querySelector("header")) {
          ov.style.display = "none";
          ov.style.pointerEvents = "none";
        }
      });
    }
  }

  function unlockPastAndCurrentHarfler() {
    clearStuckOverlays();
    const completed = getCompletedList();
    const harfButtons = getAllHarfButtons();

    let firstIncompleteIdx = harfButtons.findIndex(btn => {
      const norm = normalizeHarf(btn.textContent);
      return norm && !completed.includes(norm);
    });
    if (firstIncompleteIdx === -1 && harfButtons.length > 0) firstIncompleteIdx = 0;

    harfButtons.forEach((btn, idx) => {
      const norm = normalizeHarf(btn.textContent);
      const isDone = completed.includes(norm);
      const isCurrent = idx === firstIncompleteIdx;

      if (isDone || isCurrent) {
        btn.disabled = false;
        btn.removeAttribute("disabled");
        btn.removeAttribute("aria-disabled");
        btn.classList.remove("locked", "disabled", "opacity-50", "cursor-not-allowed");
        btn.style.pointerEvents = "auto";
        btn.style.opacity = "1";
        btn.style.filter = "none";
        btn.style.cursor = "pointer";
        btn.style.position = "relative";
        btn.style.zIndex = "10";

        if (isDone) {
          btn.classList.add("kuran-harf-done");
          btn.classList.remove("kuran-harf-current");
        } else {
          btn.classList.add("kuran-harf-current");
          btn.classList.remove("kuran-harf-done");
        }
      }
    });

    document.querySelectorAll("button").forEach(btn => {
      const t = (btn.textContent || "").trim();
      if (/kaydı durdur/i.test(t)) {
        btn.style.display = "none";
      } else if (btn.closest("[role='dialog'], .modal, [class*='modal']")) {
        btn.disabled = false;
        btn.removeAttribute("disabled");
        btn.style.pointerEvents = "auto";
        btn.style.opacity = "1";
      }
    });
  }

  function stopAllAudio() {
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio = null;
      }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function closeOnlyModal(btn) {
    stopAllAudio();
    const modal = btn.closest("[role='dialog'], .modal, [class*='modal'], [class*='dialog']");
    if (modal) {
      modal.style.display = "none";
      modal.classList.remove("active", "open", "show");
      const parent = modal.parentElement;
      if (parent && parent !== document.body && getComputedStyle(parent).position === "fixed") {
        parent.style.display = "none";
        parent.classList.remove("active", "open", "show");
      }
    }
    clearStuckOverlays();
    unlockPastAndCurrentHarfler();
  }

  function openHarfCardDirectly(harfBtn) {
    stopAllAudio();
    const norm = normalizeHarf(harfBtn.textContent) || "ا";
    const info = HARF_BILGI[norm] || { dosya: "alif", ad: norm + " harfi", okunus: "-", aciklama: "Harfi dinleyip mikrofona basarak tekrar edin." };

    // Sayfadaki mevcut modalı bul veya yoksa oluştur
    const modals = Array.from(document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], [class*='dialog']"));
    let targetModal = modals.find(m => m.innerText.includes("Telaffuzu Dinle") || m.innerText.includes("ELİFBA") || m.innerText.includes("Mikrofona"));

    if (targetModal) {
      const oldBox = targetModal.querySelector(".ai-live-status-box");
      if (oldBox) oldBox.remove();

      // Üst kapsayıcı gizliyse görünür yap
      let p = targetModal.parentElement;
      while (p && p !== document.body) {
        if (getComputedStyle(p).display === "none") {
          p.style.display = "flex";
          p.style.pointerEvents = "auto";
        }
        p = p.parentElement;
      }

      targetModal.style.display = "block";
      targetModal.style.visibility = "visible";
      targetModal.style.opacity = "1";
      targetModal.style.pointerEvents = "auto";
      targetModal.classList.add("active", "open", "show");

      // Büyük Arapça harfi güncelle
      const arEls = Array.from(targetModal.querySelectorAll("*")).filter(el => el.children.length === 0 && /[\u0600-\u06FF]/.test(el.textContent));
      if (arEls.length > 0) {
        arEls.sort((a, b) => (parseFloat(getComputedStyle(b).fontSize) || 14) - (parseFloat(getComputedStyle(a).fontSize) || 14));
        arEls[0].textContent = norm;
      }

      // Başlığı güncelle ("Be harfi" vb.)
      const titleEl = Array.from(targetModal.querySelectorAll("h1, h2, h3, h4, [class*='title'], [class*='name']")).find(el => /harfi/i.test(el.textContent));
      if (titleEl) titleEl.textContent = info.ad;

      // Okunuş bilgisini güncelle
      const okunusEl = Array.from(targetModal.querySelectorAll("*")).find(el => el.children.length === 0 && /okunuşu:/i.test(el.textContent));
      if (okunusEl) okunusEl.textContent = "Okunuşu: " + info.okunus;

      // Açıklama kutusunu güncelle
      const descEl = Array.from(targetModal.querySelectorAll("*")).find(el => el.children.length === 0 && el.textContent.trim().length > 25 && !/telaffuz|mikrofona|dinleyebilir|kendi sesimi/i.test(el.textContent));
      if (descEl) descEl.textContent = info.aciklama;

      // Durum yazısını sıfırla
      const hintEl = Array.from(targetModal.querySelectorAll("*")).find(el => el.children.length === 0 && /telaffuz hazır|dinliyorum|çalınıyor/i.test(el.textContent));
      if (hintEl) hintEl.textContent = "Telaffuz hazır. Dinleyebilir veya hemen söyleyebilirsiniz.";

      unlockPastAndCurrentHarfler();
    }
  }

  function getCardContainer(el) {
    return el.closest("[role='dialog'], .modal, [class*='modal'], [class*='dialog'], section") || document.body;
  }

  function findArabicTarget(container) {
    const candidates = Array.from(container.querySelectorAll("*")).filter(el => {
      if (el.children.length > 0) return false;
      const t = (el.textContent || "").trim();
      return t.length > 0 && t.length <= 120 && /[\u0600-\u06FF]/.test(t);
    });
    if (!candidates.length) return "ا";
    candidates.sort((a, b) => (parseFloat(getComputedStyle(b).fontSize) || 14) - (parseFloat(getComputedStyle(a).fontSize) || 14));
    return candidates[0].textContent.trim();
  }

  function ensureStatusBox(container, referenceBtn) {
    let box = container.querySelector(".ai-live-status-box");
    if (!box) {
      box = document.createElement("div");
      box.className = "ai-live-status-box";
      box.style.cssText = "margin:12px auto;padding:12px 14px;border-radius:12px;background:#f4f7f5;border:1px solid #cde0d5;color:#1b4332;font-size:14px;font-weight:500;text-align:center;max-width:440px;line-height:1.45;transition:all 0.3s ease;";
      const parent = referenceBtn.parentElement || container;
      parent.parentNode.insertBefore(box, parent);
    }
    return box;
  }

  function playSingleExample(targetText, statusBox) {
    stopAllAudio();
    const norm = normalizeHarf(targetText);
    const clean = (targetText || "").replace(/[\u064B-\u065F\u0670\s]/g, "");
    if (clean.length === 1 && HARF_BILGI[norm]) {
      const file = HARF_BILGI[norm].dosya;
      activeAudio = new Audio(`./audio/harfler/${file}.mp3?v=9`);
      statusBox.textContent = `🔊 Harf telaffuzu çalınıyor: ${HARF_BILGI[norm].ad} (${norm})`;
      activeAudio.play().catch(() => {
        statusBox.textContent = "Ses oynatılamadı, mikrofona basıp doğrudan söyleyebilirsiniz.";
      });
      return;
    }
    const encoded = encodeURIComponent(targetText);
    activeAudio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encoded}`);
    statusBox.textContent = `🔊 Ekrandaki örnek okunuyor: ${targetText}`;
    activeAudio.play().catch(() => {
      statusBox.textContent = "Örnek ses çalınamadı, mikrofona basıp okuyabilirsiniz.";
    });
  }

  function openNextHarfAutomatically(currentContainer, currentHarf) {
    const harfButtons = getAllHarfButtons();
    const normCurrent = normalizeHarf(currentHarf);
    let currentIndex = -1;
    if (lastClickedHarfBtn && harfButtons.includes(lastClickedHarfBtn)) {
      currentIndex = harfButtons.indexOf(lastClickedHarfBtn);
    } else {
      currentIndex = harfButtons.findIndex(b => normalizeHarf(b.textContent) === normCurrent);
    }

    const nextBtn = currentIndex >= 0 && currentIndex + 1 < harfButtons.length ? harfButtons[currentIndex + 1] : null;
    if (nextBtn) {
      unlockPastAndCurrentHarfler();
      lastClickedHarfBtn = nextBtn;
      openHarfCardDirectly(nextBtn);
      setTimeout(() => {
        const newModal = document.querySelector("[role='dialog'], .modal, [class*='modal']");
        if (newModal) {
          newModal.classList.remove("kuran-celebrate-anim");
          void newModal.offsetWidth;
          newModal.classList.add("kuran-celebrate-anim");
        }
      }, 60);
    }
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function sendToGemini(blob, transcript, targetText, statusBox, container) {
    statusBox.style.background = "#eef4ff";
    statusBox.style.borderColor = "#90caf9";
    statusBox.style.color = "#0d47a1";
    statusBox.textContent = "⏳ 4 saniyelik kayıt tamamlandı! Yapay zeka puanlıyor...";

    try {
      const base64Audio = await blobToBase64(blob);
      const mimeType = (blob.type || "audio/webm").split(";")[0];
      const prompt = `Sen uzman bir Kur'an-ı Kerim ve Elifba öğretmenisin. Öğrenci ekrandaki şu Arapça harfi/örneği okumaya çalıştı: "${targetText}".
Tarayıcı ses tanıma metni (varsa): "${transcript || "yok"}".
Ekteki 4 saniyelik ses kaydını dikkatle dinle ve 0 ile 100 arasında bir doğruluk puanı ver.
KURAL:
- Doğruluk oranı %70 veya üzerindeyse cevabının en başına mutlaka [BASARILI] ve puanını (örneğin [BASARILI] %85) yaz, ardından kısa tebrik mesajını yaz.
- Doğruluk oranı %70'in altındaysa veya ses duyulmuyorsa cevabının en başına [TEKRAR] yaz, hatasını nazikçe söyle ve tekrar denemesini iste.
Sadece Türkçe ve kısa cevap ver.`;

      const res = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Audio } }
            ]
          }]
        })
      });

      const data = await res.json();
      const reply = data?.text || data?.reply || data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      if (!reply) {
        statusBox.style.background = "#fce8e6";
        statusBox.textContent = "⚠️ Yapay zeka yanıt veremedi, lütfen tekrar deneyin.";
        return;
      }

      const scoreMatch = reply.match(/%\s*(\d{1,3})|(\d{1,3})\s*%/);
      const numericScore = scoreMatch ? parseInt(scoreMatch[1] || scoreMatch[2], 10) : 0;
      const passed = reply.includes("[BASARILI]") || numericScore >= 70;
      const cleanText = reply.replace("[BASARILI]", "").replace("[TEKRAR]", "").trim();

      if (passed) {
        markHarfCompleted(targetText);
        unlockPastAndCurrentHarfler();
        container.classList.remove("kuran-celebrate-anim");
        void container.offsetWidth;
        container.classList.add("kuran-celebrate-anim");

        statusBox.style.background = "#e6f4ea";
        statusBox.style.borderColor = "#34a853";
        statusBox.style.color = "#137333";
        statusBox.innerHTML = `🎉✨ <strong>Tebrikler! (%70+ Başarı Sağlandı)</strong><br>${cleanText}<br><small>⏳ Sıradaki harfe geçiliyor...</small>`;

        setTimeout(() => {
          openNextHarfAutomatically(container, targetText);
        }, 2000);
      } else {
        statusBox.style.background = "#fce8e6";
        statusBox.style.borderColor = "#ea4335";
        statusBox.style.color = "#c5221f";
        statusBox.innerHTML = `🔄 <strong>Tekrar Deneyelim (%70 Altı):</strong> ${cleanText}`;
      }
    } catch (err) {
      statusBox.style.background = "#fce8e6";
      statusBox.textContent = "⚠️ Bağlantı hatası: " + err.message;
    }
  }

  async function recordFourSeconds(btn, container, statusBox, targetText) {
    if (isRecording) return;
    stopAllAudio();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      isRecording = true;
      const origLabel = btn.textContent;
      const chunks = [];
      let transcript = "";

      let recog = null;
      try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR) {
          recog = new SR();
          recog.lang = "ar-SA";
          recog.continuous = false;
          recog.onresult = ev => {
            transcript = Array.from(ev.results).map(r => r[0].transcript).join(" ");
          };
          recog.start();
        }
      } catch (e) {}

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      recorder.onstop = () => {
        isRecording = false;
        stream.getTracks().forEach(t => t.stop());
        try { if (recog) recog.stop(); } catch (e) {}
        btn.textContent = origLabel;
        btn.style.backgroundColor = "";

        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        lastRecordedUrl = URL.createObjectURL(blob);
        sendToGemini(blob, transcript, targetText, statusBox, container);
      };

      recorder.start();
      let kalan = 4;
      btn.style.backgroundColor = "#c5221f";
      btn.style.color = "#ffffff";
      btn.textContent = `🎙️ Dinliyorum (${kalan} sn)...`;
      statusBox.style.background = "#fff8e1";
      statusBox.style.borderColor = "#fbbc04";
      statusBox.style.color = "#7a4f01";
      statusBox.textContent = `🎙️ Şimdi "${targetText}" harfini söyleyin... (${kalan} saniye kaldı)`;

      const timer = setInterval(() => {
        kalan -= 1;
        if (kalan > 0) {
          btn.textContent = `🎙️ Dinliyorum (${kalan} sn)...`;
          statusBox.textContent = `🎙️ Şimdi "${targetText}" harfini söyleyin... (${kalan} saniye kaldı)`;
        } else {
          clearInterval(timer);
          if (recorder.state !== "inactive") recorder.stop();
        }
      }, 1000);

    } catch (err) {
      isRecording = false;
      statusBox.textContent = "❌ Mikrofon açılamadı: " + err.message;
    }
  }

  document.addEventListener("click", function (e) {
    const harfCard = e.target.closest(".kuran-harf-done, .kuran-harf-current");
    if (harfCard && !harfCard.closest("[role='dialog'], .modal, [class*='modal']")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      lastClickedHarfBtn = harfCard;
      openHarfCardDirectly(harfCard);
      return;
    }

    const btn = e.target.closest("button, [role='button'], [class*='close'], span, a");
    if (!btn) return;
    const label = (btn.textContent || "").trim();
    const container = getCardContainer(btn);

    if (/^[x×✕✖]$/i.test(label) || (btn.id || "").toLowerCase().includes("close") || (btn.className || "").toLowerCase().includes("close") || (btn.getAttribute("aria-label") || "").toLowerCase().includes("kapat")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeOnlyModal(btn);
      return;
    }

    if (/telaffuzu dinle|doğrusunu dinle|örneği dinle|sureyi dinle|ayeti dinle/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const target = findArabicTarget(container);
      const statusBox = ensureStatusBox(container, btn);
      playSingleExample(target, statusBox);
      return;
    }

    if (/mikrofona bas|sesli oku|mikrofonla uygula/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const target = findArabicTarget(container);
      const statusBox = ensureStatusBox(container, btn);
      recordFourSeconds(btn, container, statusBox, target);
      return;
    }

    if (/kendi sesimi dinle|tekrar dinle|geri dinle/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const statusBox = ensureStatusBox(container, btn);
      if (lastRecordedUrl) {
        stopAllAudio();
        activeAudio = new Audio(lastRecordedUrl);
        statusBox.textContent = "🎧 Kendi ses kaydınız çalınıyor...";
        activeAudio.play();
      } else {
        statusBox.textContent = "ℹ️ Önce mikrofona basıp 4 saniye içinde okuyun.";
      }
      return;
    }
  }, true);

  setInterval(unlockPastAndCurrentHarfler, 600);
})();

// KOORDINAT BAZLI KESIN HARF TIKLAMA VE KENDI KARTINI ACMA KATMANI
(function () {
  function openStandaloneHarfCard(harfBtn) {
    const raw = (harfBtn.textContent || "").replace(/[✓\s]/g, "");
    const m = raw.match(/[\u0600-\u06FF]/);
    const ch = m ? m[0] : "ب";

    // Mevcut herhangi bir modal açıksa önce kapat
    document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], #kuran-dynamic-modal").forEach(el => {
      el.style.display = "none";
    });

    const harfData = {
      "ا": ["Elif harfi", "a / e", "Elif, üstündeki veya altındaki harekeye göre ince 'e' ya da kalın 'a' sesiyle okunur."],
      "ب": ["Be harfi", "b", "Türkçedeki 'b' sesine benzer; iki dudağın birbirine hafifçe değdirilmesiyle çıkar."],
      "ت": ["Te harfi", "t", "İnce bir sestir; dil ucunun üst ön dişlerin köküne dokundurulmasıyla çıkar."],
      "ث": ["Se harfi", "s (peltek)", "Peltek bir harftir; dil ucu üst ön dişlerin ucuna hafifçe değdirilerek okunur."],
      "ج": ["Cim harfi", "c", "Türkçedeki 'c' sesine benzer; dil ortasının üst damağa dokunmasıyla net çıkar."],
      "ح": ["Ha harfi", "h (boğazdan)", "Boğazın ortasından hafif hırıltısız ve temiz bir nefes vererek çıkarılan ince sestir."],
      "خ": ["Hı harfi", "h (kalın)", "Boğazın üst kısmından kalın ve hafif hırıltılı olarak çıkarılan harftir."],
      "د": ["Dal harfi", "d", "Türkçedeki 'd' sesine benzer; ince bir sestir."],
      "ذ": ["Zel harfi", "z (peltek)", "Peltek bir harftir; dil ucu üst ön dişlerin ucuna değdirilerek çıkarılır."],
      "ر": ["Ra harfi", "r", "Harekesine göre kalın veya ince okunan 'r' sesidir."],
      "ز": ["Ze harfi", "z", "Türkçedeki keskin 'z' sesine benzer; ince bir harftir."],
      "س": ["Sin harfi", "s", "Türkçedeki 's' sesine benzer; ince ve ıslıklı bir sestir."],
      "ش": ["Şın harfi", "ş", "Türkçedeki 'ş' sesine benzer; ince bir harftir."],
      "ص": ["Sad harfi", "s (kalın)", "Dil kökünün yukarı kalkmasıyla kalın olarak çıkarılan 's' sesidir."],
      "ض": ["Dad harfi", "d (kalın)", "Dilin yan kenarının üst azı dişlerine yaslanmasıyla çıkan kalın sestir."],
      "ط": ["Tı harfi", "t (kalın)", "Kalın olarak telaffuz edilen 't' sesidir."],
      "ظ": ["Zı harfi", "z (kalın/peltek)", "Dil ucu üst dişlerin ucuna değdirilerek kalın çıkarılan peltek sestir."],
      "ع": ["Ayn harfi", "a / e (boğazdan)", "Boğazın ortası hafifçe sıkılarak derinden çıkarılan sestir."],
      "غ": ["Ğayn harfi", "ğ (kalın)", "Boğazın üst kısmından kalın ve yumuşak 'ğ' şeklinde çıkarılır."],
      "ف": ["Fe harfi", "f", "Üst dişlerin alt dudağın iç kısmına değmesiyle çıkar."],
      "ق": ["Kaf harfi", "k (kalın)", "Dil kökünün küçük dile doğru kalkmasıyla kalın çıkarılan 'k' sesidir."],
      "ك": ["Kef harfi", "k (ince)", "Türkçedeki ince 'k' sesine benzer."],
      "ل": ["Lam harfi", "l", "Türkçedeki 'l' sesine benzer; ince bir harftir."],
      "م": ["Mim harfi", "m", "Dudakların birleşmesiyle çıkarılan 'm' sesidir."],
      "ن": ["Nun harfi", "n", "Dil ucunun üst diş etlerine değmesiyle çıkan 'n' sesidir."],
      "ه": ["He harfi", "h (yumuşak)", "Göğüsten yumuşak ve rahat bir nefesle çıkarılan ince 'h' sesidir."],
      "و": ["Vav harfi", "v / u", "Dudakların ileri doğru yuvarlanmasıyla çıkarılan sestir."],
      "ي": ["Ye harfi", "y / i", "Dil ortasının üst damağa yaklaşmasıyla çıkarılan ince sestir."]
    };

    const [ad, okunus, aciklama] = harfData[ch] || [ch + " harfi", "-", "Harfi dinleyip mikrofona basarak tekrar edin."];

    let overlay = document.getElementById("kuran-dynamic-modal");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "kuran-dynamic-modal";
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(overlay);
    }

    overlay.style.display = "flex";
    overlay.innerHTML = `
      <div role="dialog" class="modal kuran-celebrate-anim" style="background:#f8faf8;border-radius:24px;max-width:460px;width:100%;padding:28px 24px;position:relative;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.28);font-family:inherit;">
        <button type="button" aria-label="Kapat" style="position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;border:none;background:#e2e8e0;color:#1e293b;font-size:18px;font-weight:bold;cursor:pointer;">✕</button>
        <div style="display:inline-block;padding:4px 12px;border-radius:99px;background:#dcfce7;color:#166534;font-size:11px;font-weight:700;letter-spacing:0.06em;margin-bottom:14px;">ELİFBA KARTI</div>
        <div style="font-size:68px;line-height:1.15;color:#14532d;font-weight:700;margin:6px 0;">${ch}</div>
        <h2 style="font-size:24px;font-weight:700;color:#1e293b;margin:4px 0;">${ad}</h2>
        <div style="font-size:15px;color:#475569;margin-bottom:14px;">Okunuşu: <strong>${okunus}</strong></div>
        <div style="background:#eef5f0;border-radius:12px;padding:12px;font-size:14px;color:#334155;margin-bottom:16px;line-height:1.45;">${aciklama}</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;">
          <button type="button" style="padding:12px 18px;border-radius:12px;border:1.5px solid #cbd5e1;background:#ffffff;color:#1e293b;font-weight:600;cursor:pointer;">Telaffuzu Dinle</button>
          <button type="button" style="padding:12px 20px;border-radius:12px;border:none;background:#2e7d5b;color:#ffffff;font-weight:600;cursor:pointer;">Mikrofona Bas ve Söyle</button>
        </div>
        <div style="margin-top:10px;">
          <button type="button" style="padding:8px 14px;border-radius:10px;border:none;background:transparent;color:#475569;font-size:13px;font-weight:600;cursor:pointer;">Kendi Sesimi Dinle</button>
        </div>
      </div>
    `;
  }

  // Fare tıklaması koordinat bazlı olarak açık/aktif harf kutusunun içine denk gelirse doğrudan aç
  document.addEventListener("pointerdown", function (e) {
    if (e.target.closest("#kuran-dynamic-modal, [role='dialog'], .modal")) return;
    const cards = Array.from(document.querySelectorAll(".kuran-harf-done, .kuran-harf-current"));
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openStandaloneHarfCard(card);
        return;
      }
    }
  }, true);
})();

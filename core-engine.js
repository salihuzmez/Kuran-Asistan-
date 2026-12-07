(function () {
  if (window.__KURAN_CORE_LOADED__) return;
  window.__KURAN_CORE_LOADED__ = true;

  const GEMINI_URL = "/.netlify/functions/gemini";

  const HARF_DOSYA_MAP = {
    "ا": "alif", "أ": "alif", "إ": "alif", "آ": "alif",
    "ب": "baa", "ت": "taa", "ث": "thaa", "ج": "jeem",
    "ح": "haa", "خ": "khaa", "د": "daal", "ذ": "dhaal",
    "ر": "raa", "ز": "zaay", "س": "seen", "ش": "sheen",
    "ص": "saad", "ض": "daad", "ط": "taa2", "ظ": "dhaa2",
    "ع": "ayn", "غ": "ghayn", "ف": "faa", "ق": "qaaf",
    "ك": "kaaf", "ل": "laam", "م": "meem", "ن": "noon",
    "ه": "haa2", "ة": "haa2", "و": "waaw", "ي": "yaa", "ى": "yaa"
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

  function getCompletedList() {
    try {
      return JSON.parse(localStorage.getItem("kuran_completed_harfler") || "[]");
    } catch (e) {
      return [];
    }
  }

  function markHarfCompleted(harfText) {
    const clean = (harfText || "").trim();
    if (!clean) return;
    const list = getCompletedList();
    if (!list.includes(clean)) {
      list.push(clean);
      localStorage.setItem("kuran_completed_harfler", JSON.stringify(list));
    }
  }

  function isModalVisible() {
    return Array.from(document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], [class*='dialog']")).some(m => {
      const st = getComputedStyle(m);
      return st.display !== "none" && st.visibility !== "hidden" && m.offsetHeight > 50;
    });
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
    if (!isModalVisible()) {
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
      const txt = (btn.textContent || "").trim();
      return !completed.some(c => txt.includes(c));
    });
    if (firstIncompleteIdx === -1 && harfButtons.length > 0) firstIncompleteIdx = 0;

    harfButtons.forEach((btn, idx) => {
      const txt = (btn.textContent || "").trim();
      const isDone = completed.some(c => txt.includes(c));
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
        btn.style.position = btn.style.position || "relative";
        btn.style.zIndex = "5";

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

  function forceOpenHarfModal(harfBtn) {
    const rawText = (harfBtn.textContent || "").trim();
    const arabicMatch = rawText.match(/[\u0600-\u06FF]+/);
    const arabicChar = arabicMatch ? arabicMatch[0] : "ا";
    const nameText = rawText.replace(arabicChar, "").replace("✓", "").trim() || (arabicChar + " harfi");

    // Eğer sayfanın kendi gizli modalı varsa görünür yap ve içeriğini güncelle
    const modals = Array.from(document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], [class*='dialog']"));
    const targetModal = modals.find(m => m.innerText.includes("Telaffuzu Dinle") || m.innerText.includes("ELİFBA") || m.innerText.includes("Mikrofona"));

    if (targetModal) {
      const oldBox = targetModal.querySelector(".ai-live-status-box");
      if (oldBox) oldBox.remove();

      if (targetModal.parentElement && targetModal.parentElement !== document.body && getComputedStyle(targetModal.parentElement).position === "fixed") {
        targetModal.parentElement.style.display = "flex";
        targetModal.parentElement.style.pointerEvents = "auto";
      }
      targetModal.style.display = "block";
      targetModal.style.visibility = "visible";
      targetModal.style.opacity = "1";
      targetModal.style.pointerEvents = "auto";
      targetModal.classList.add("active", "open", "show");

      // Modal içindeki büyük Arapça harf alanını ve başlığı güncelle
      const arEls = Array.from(targetModal.querySelectorAll("*")).filter(el => el.children.length === 0 && /[\u0600-\u06FF]/.test(el.textContent));
      if (arEls.length > 0) {
        arEls.sort((a, b) => (parseFloat(getComputedStyle(b).fontSize) || 14) - (parseFloat(getComputedStyle(a).fontSize) || 14));
        arEls[0].textContent = arabicChar;
      }
      const titleEl = Array.from(targetModal.querySelectorAll("h1, h2, h3, [class*='title'], [class*='name']")).find(el => /harfi/i.test(el.textContent));
      if (titleEl && nameText) {
        titleEl.textContent = nameText.includes("harfi") ? nameText : `${nameText} harfi`;
      }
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
    const clean = (targetText || "").replace(/[\u064B-\u065F\u0670\s]/g, "");
    if (clean.length === 1 && HARF_DOSYA_MAP[clean]) {
      const file = HARF_DOSYA_MAP[clean];
      activeAudio = new Audio(`./audio/harfler/${file}.mp3?v=8`);
      statusBox.textContent = `🔊 Harf telaffuzu çalınıyor: ${targetText}`;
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
    let currentIndex = -1;
    if (lastClickedHarfBtn && harfButtons.includes(lastClickedHarfBtn)) {
      currentIndex = harfButtons.indexOf(lastClickedHarfBtn);
    } else {
      currentIndex = harfButtons.findIndex(b => (b.textContent || "").includes(currentHarf));
    }

    const nextBtn = currentIndex >= 0 && currentIndex + 1 < harfButtons.length ? harfButtons[currentIndex + 1] : null;
    if (nextBtn) {
      unlockPastAndCurrentHarfler();
      lastClickedHarfBtn = nextBtn;
      const oldBox = currentContainer.querySelector(".ai-live-status-box");
      if (oldBox) oldBox.remove();
      nextBtn.click();
      forceOpenHarfModal(nextBtn);
      setTimeout(() => {
        const newModal = document.querySelector("[role='dialog'], .modal, [class*='modal']");
        if (newModal) {
          newModal.classList.remove("kuran-celebrate-anim");
          void newModal.offsetWidth;
          newModal.classList.add("kuran-celebrate-anim");
        }
      }, 100);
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
    const btn = e.target.closest("button, [role='button'], [class*='close'], .harf-card, [class*='letter'], [class*='harf'], [data-letter], [data-harf], span, a");
    if (!btn) return;
    const label = (btn.textContent || "").trim();

    // Ana ekrandaki açık (tamamlanmış veya sıradaki) bir harf kartına tıklandıysa kartı zorla aç
    if (!btn.closest("[role='dialog'], .modal, [class*='modal'], [class*='dialog']") && label.length > 0 && label.length <= 28 && /[\u0600-\u06FF]/.test(label)) {
      if (btn.classList.contains("kuran-harf-done") || btn.classList.contains("kuran-harf-current")) {
        lastClickedHarfBtn = btn;
        setTimeout(() => forceOpenHarfModal(btn), 40);
      }
      return;
    }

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

  setInterval(unlockPastAndCurrentHarfler, 800);
})();

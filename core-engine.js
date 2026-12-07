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

  function hideStopButtons(root) {
    (root || document).querySelectorAll("button").forEach(btn => {
      const t = (btn.textContent || "").trim();
      if (/kaydı durdur/i.test(t)) {
        btn.style.display = "none";
      } else {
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

  function getCardContainer(el) {
    return el.closest("[role='dialog'], .modal, .card, [class*='modal'], [class*='card'], [class*='dialog'], section") || document.body;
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
      box.style.cssText = "margin:12px auto;padding:12px 14px;border-radius:10px;background:#f4f7f5;border:1px solid #cde0d5;color:#1b4332;font-size:14px;font-weight:500;text-align:center;max-width:440px;line-height:1.45;";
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
      activeAudio = new Audio(`./audio/harfler/${file}.mp3?v=4`);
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
    statusBox.textContent = "⏳ 4 saniyelik kayıt tamamlandı! Yapay zeka dinliyor ve denetliyor...";

    try {
      const base64Audio = await blobToBase64(blob);
      const mimeType = (blob.type || "audio/webm").split(";")[0];
      const prompt = `Sen uzman bir Kur'an-ı Kerim ve Elifba öğretmenisin. Öğrenci ekrandaki şu Arapça harfi/örneği okumaya çalıştı: "${targetText}".
Tarayıcı ses tanıma metni (varsa): "${transcript || "yok"}".
Ekteki 4 saniyelik ses kaydını dikkatle dinle ve öğrencinin telaffuzunu değerlendir:
- Eğer harfi veya kelimeyi doğru okuduysa cevabının en başına [BASARILI] yaz, ardından kısa tebrik mesajı ve puanını (%85-%100) yaz.
- Eğer yanlış okuduysa, hiç ses gelmediyse veya farklı bir harf söylediyse cevabının en başına [TEKRAR] yaz, hatasını nazikçe söyle ve tekrar denemesini iste.
Cevabın kısa, net ve tamamen Türkçe olsun.`;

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
        const errDetail = data?.error?.message || data?.error || "Sunucu boş yanıt döndürdü";
        statusBox.style.background = "#fce8e6";
        statusBox.style.borderColor = "#ea4335";
        statusBox.style.color = "#c5221f";
        statusBox.textContent = `⚠️ Yapay zeka yanıt veremedi (${errDetail}). Tekrar deneyin.`;
        return;
      }

      const passed = reply.includes("[BASARILI]");
      const cleanText = reply.replace("[BASARILI]", "").replace("[TEKRAR]", "").trim();
      statusBox.style.background = passed ? "#e6f4ea" : "#fce8e6";
      statusBox.style.borderColor = passed ? "#34a853" : "#ea4335";
      statusBox.style.color = passed ? "#137333" : "#c5221f";
      statusBox.innerHTML = `${passed ? "🎉 <strong>Onaylandı:</strong> " : "🔄 <strong>Tekrar Deneyin:</strong> "}${cleanText}`;

      if (passed) {
        const nextBtn = Array.from(container.querySelectorAll("button")).find(b =>
          /sonraki|devam|tamamla|başla/i.test(b.textContent)
        );
        if (nextBtn) {
          nextBtn.disabled = false;
          nextBtn.style.display = "inline-block";
        }
      }
    } catch (err) {
      statusBox.style.background = "#fce8e6";
      statusBox.style.borderColor = "#ea4335";
      statusBox.style.color = "#c5221f";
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

      // Destekliyorsa paralel olarak SpeechRecognition da çalıştır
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
        hideStopButtons(container);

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
    const btn = e.target.closest("button, [role='button'], [class*='close'], span, a");
    if (!btn) return;
    const label = (btn.textContent || "").trim();
    const container = getCardContainer(btn);

    if (/^[x×✕✖]$/i.test(label) || btn.id.toLowerCase().includes("close") || btn.className.toLowerCase().includes("close") || (btn.getAttribute("aria-label") || "").toLowerCase().includes("kapat")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      stopAllAudio();
      const modal = btn.closest("[role='dialog'], .modal, [class*='modal'], [class*='overlay'], [class*='backdrop'], [class*='dialog']") || btn.parentElement?.parentElement;
      if (modal) {
        modal.style.display = "none";
        modal.classList.remove("active", "open", "show");
      }
      document.querySelectorAll("[class*='overlay'], [class*='backdrop'], .modal").forEach(el => {
        if (getComputedStyle(el).position === "fixed") el.style.display = "none";
      });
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

  setInterval(() => hideStopButtons(document), 1000);
})();

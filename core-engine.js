// MERKEZI SES, MIKROFON, GEMINI ANALIZ VE KILITLI ASAMA MOTORU
(function () {
  if (window.__KURAN_CORE_LOADED__) return;
  window.__KURAN_CORE_LOADED__ = true;

  const GEMINI_URL = "https://kuran-asistan.netlify.app/.netlify/functions/gemini";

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
  let mediaRecorder = null;
  let mediaStream = null;
  let audioChunks = [];
  let lastRecordedUrl = null;
  let lastRecordedBlob = null;
  let activeRecordBtn = null;

  function stopAllMedia() {
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio = null;
      }
    } catch (e) {}
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    try {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }
    } catch (e) {}
  }

  function unlockButtons(root) {
    (root || document).querySelectorAll("button").forEach(btn => {
      btn.disabled = false;
      btn.removeAttribute("disabled");
      btn.style.pointerEvents = "auto";
      btn.style.opacity = "1";
    });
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
    if (!candidates.length) return "";
    candidates.sort((a, b) => {
      const fsA = parseFloat(window.getComputedStyle(a).fontSize) || 14;
      const fsB = parseFloat(window.getComputedStyle(b).fontSize) || 14;
      return fsB - fsA;
    });
    return candidates[0].textContent.trim();
  }

  function ensureStatusBox(container, referenceBtn) {
    let box = container.querySelector(".ai-live-status-box");
    if (!box) {
      box = document.createElement("div");
      box.className = "ai-live-status-box";
      box.style.cssText = "margin:12px auto;padding:10px 14px;border-radius:10px;background:#f4f7f5;border:1px solid #cde0d5;color:#1b4332;font-size:14px;font-weight:500;text-align:center;max-width:440px;line-height:1.45;";
      const parent = referenceBtn.parentElement || container;
      parent.parentNode.insertBefore(box, parent);
    }
    return box;
  }

  function playSingleExample(targetText, statusBox) {
    stopAllMedia();
    const clean = (targetText || "").replace(/[\u064B-\u065F\u0670\s]/g, "");
    if (clean.length === 1 && HARF_DOSYA_MAP[clean]) {
      const file = HARF_DOSYA_MAP[clean];
      activeAudio = new Audio(`./audio/harfler/${file}.mp3?v=3`);
      if (statusBox) statusBox.textContent = `🔊 Harf telaffuzu çalınıyor: ${targetText}`;
      activeAudio.play().catch(err => {
        if (statusBox) statusBox.textContent = "Ses oynatılamadı, mikrofonla doğrudan okuyabilirsiniz.";
      });
      return;
    }

    // Kısa kelime / tecvid / ayet örneği için yalnızca ekrandaki metni okuyan tekil ses
    const encoded = encodeURIComponent(targetText);
    activeAudio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encoded}`);
    if (statusBox) statusBox.textContent = `🔊 Ekrandaki örnek okunuyor: ${targetText}`;
    activeAudio.play().catch(() => {
      if (statusBox) statusBox.textContent = "Örnek ses çalınamadı, mikrofona basıp okuyabilirsiniz.";
    });
  }

  async function analyzeAudioWithGemini(blob, targetText, statusBox, container) {
    if (statusBox) statusBox.textContent = "⏳ Yapay zeka okuyuşunuzu dinliyor ve analiz ediyor...";
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
      try {
        const base64Data = reader.result.split(",")[1];
        const mimeType = blob.type || "audio/webm";
        const prompt = `Sen uzman bir Kur'an-ı Kerim ve tecvid öğretmenisin. Öğrenci ekrandaki şu Arapça harfi/kelimeyi/ayeti okumaya çalıştı: "${targetText}". Ekteki ses kaydını dikkatle dinle.
1) Öğrenci doğru okuduysa cevabının en başına [BASARILI] yaz, ardından puanını (örneğin %90) ve kısa tebrik mesajını yaz.
2) Öğrenci yanlış okuduysa, eksik okuduysa veya ses anlaşılmıyorsa cevabının en başına [TEKRAR] yaz, hatasını nazikçe açıkla ve tekrar denemesini iste.
Sadece Türkçe ve net cevap ver.`;

        const response = await fetch(GEMINI_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } }
              ]
            }]
          })
        });

        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (!text) {
          statusBox.textContent = "⚠️ Yapay zeka yanıtı alınamadı. 'Kendi Sesimi Dinle' ile kaydınızı kontrol edip tekrar deneyin.";
          return;
        }

        const passed = text.includes("[BASARILI]");
        const cleanReply = text.replace("[BASARILI]", "").replace("[TEKRAR]", "").trim();
        statusBox.style.background = passed ? "#e6f4ea" : "#fce8e6";
        statusBox.style.borderColor = passed ? "#34a853" : "#ea4335";
        statusBox.style.color = passed ? "#137333" : "#c5221f";
        statusBox.innerHTML = `${passed ? "🎉 <strong>Tebrikler! Aşama Onaylandı:</strong> " : "🔄 <strong>Tekrar Deneyelim:</strong> "}${cleanReply}`;

        if (passed) {
          // Onaylandıysa varsa sonraki aşama / devam butonunu aç
          const nextBtn = Array.from(container.querySelectorAll("button")).find(b =>
            /sonraki|devam|tamamla|başla/i.test(b.textContent)
          );
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.style.display = "inline-block";
          }
          // Zorunlu seviye testindeyse testi kapatıp ana ekrana geçir
          if (container.innerText.includes("Zorunlu Kısa Okuma Testi") || container.innerText.includes("Öğrenme yolunu birlikte belirleyelim")) {
            localStorage.setItem("kuran_onboarding_done", "true");
            localStorage.setItem("kuran_ai_level", cleanReply);
            setTimeout(() => {
              const overlay = container.closest("[class*='overlay'], [class*='modal']") || container;
              overlay.style.display = "none";
            }, 2500);
          }
        }
      } catch (err) {
        statusBox.textContent = "⚠️ Bağlantı hatası oluştu: " + err.message;
      }
    };
  }

  async function startRecording(btn, container, statusBox, targetText) {
    stopAllMedia();
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      mediaRecorder = mime ? new MediaRecorder(mediaStream, { mimeType: mime }) : new MediaRecorder(mediaStream);
      audioChunks = [];

      mediaRecorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        if (mediaStream) {
          mediaStream.getTracks().forEach(t => t.stop());
          mediaStream = null;
        }
        lastRecordedBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        lastRecordedUrl = URL.createObjectURL(lastRecordedBlob);
        if (activeRecordBtn) {
          activeRecordBtn.textContent = "Mikrofona Bas ve Söyle";
          activeRecordBtn.style.backgroundColor = "";
          activeRecordBtn = null;
        }
        unlockButtons(container);
        analyzeAudioWithGemini(lastRecordedBlob, targetText, statusBox, container);
      };

      mediaRecorder.start();
      activeRecordBtn = btn;
      btn.textContent = "⏹️ Kaydı Durdur ve Gönder";
      btn.style.backgroundColor = "#c5221f";
      btn.style.color = "#ffffff";
      unlockButtons(container);
      statusBox.style.background = "#fff8e1";
      statusBox.style.borderColor = "#fbbc04";
      statusBox.style.color = "#7a4f01";
      statusBox.textContent = "🎙️ Dinliyorum... Ekrandaki örneği sesli okuyup 'Kaydı Durdur' butonuna basın.";
    } catch (err) {
      statusBox.textContent = "❌ Mikrofon açılamadı (" + err.message + "). Tarayıcı adres çubuğundan mikrofon izni verin.";
    }
  }

  // Tüm tıklamaları en üst seviyede (capture phase) yakala ve çakışmaları önle
  document.addEventListener("click", function (e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    const label = (btn.textContent || "").trim();
    const container = getCardContainer(btn);
    unlockButtons(container);

    // 1. KAPATMA (X) BUTONU
    if (label === "X" || label === "×" || btn.getAttribute("aria-label")?.toLowerCase().includes("kapat")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      stopAllMedia();
      const modal = btn.closest("[role='dialog'], .modal, [class*='modal'], [class*='overlay']");
      if (modal) modal.style.display = "none";
      return;
    }

    // 2. DİNLEME BUTONLARI
    if (/telaffuzu dinle|doğrusunu dinle|örneği dinle|sureyi dinle|ayeti dinle/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const target = findArabicTarget(container) || "ا";
      const statusBox = ensureStatusBox(container, btn);
      playSingleExample(target, statusBox);
      return;
    }

    // 3. MİKROFON BAŞLAT / DURDUR
    if (/mikrofona bas|sesli oku|mikrofonla uygula/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const target = findArabicTarget(container) || "ا";
      const statusBox = ensureStatusBox(container, btn);
      startRecording(btn, container, statusBox, target);
      return;
    }

    if (/durdur/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      stopAllMedia();
      return;
    }

    // 4. KENDİ SESİNİ TEKRAR DİNLE
    if (/kendi sesimi dinle|tekrar dinle|geri dinle/i.test(label)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const statusBox = ensureStatusBox(container, btn);
      if (lastRecordedUrl) {
        stopAllMedia();
        activeAudio = new Audio(lastRecordedUrl);
        statusBox.textContent = "🎧 Kendi ses kaydınız oynatılıyor...";
        activeAudio.play();
      } else {
        statusBox.textContent = "ℹ️ Henüz ses kaydı yok. Önce mikrofona basıp okuyun.";
      }
      return;
    }
  }, true);

  // Sayfa yüklendiğinde tüm pasif butonların kilidini aç
  setInterval(() => unlockButtons(document), 1500);
})();

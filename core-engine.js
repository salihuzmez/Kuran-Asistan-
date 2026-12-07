(function () {
  if (window.__KURAN_MASTER_V11__) return;
  window.__KURAN_MASTER_V11__ = true;

  const GEMINI_URL = "/.netlify/functions/gemini";

  const HARF_LISTESI = [
    { ch: "ا", dosya: "alif", ad: "Elif harfi", okunus: "a / e", aciklama: "Elif, üstündeki veya altındaki harekeye göre ince 'e' ya da kalın 'a' sesiyle okunur." },
    { ch: "ب", dosya: "baa", ad: "Be harfi", okunus: "b", aciklama: "Türkçedeki 'b' sesine benzer; iki dudağın birbirine hafifçe değdirilmesiyle çıkar." },
    { ch: "ت", dosya: "taa", ad: "Te harfi", okunus: "t", aciklama: "İnce bir sestir; dil ucunun üst ön dişlerin köküne dokundurulmasıyla çıkar." },
    { ch: "ث", dosya: "thaa", ad: "Se harfi", okunus: "s (peltek)", aciklama: "Peltek bir harftir; dil ucu üst ön dişlerin ucuna hafifçe değdirilerek okunur." },
    { ch: "ج", dosya: "jeem", ad: "Cim harfi", okunus: "c", aciklama: "Türkçedeki 'c' sesine benzer; dil ortasının üst damağa dokunmasıyla net çıkar." },
    { ch: "ح", dosya: "haa", ad: "Ha harfi", okunus: "h (boğazdan)", aciklama: "Boğazın ortasından hafif hırıltısız ve temiz bir nefes vererek çıkarılan ince sestir." },
    { ch: "خ", dosya: "khaa", ad: "Hı harfi", okunus: "h (kalın)", aciklama: "Boğazın üst kısmından kalın ve hafif hırıltılı olarak çıkarılan harftir." },
    { ch: "د", dosya: "daal", ad: "Dal harfi", okunus: "d", aciklama: "Türkçedeki 'd' sesine benzer; ince bir sestir." },
    { ch: "ذ", dosya: "dhaal", ad: "Zel harfi", okunus: "z (peltek)", aciklama: "Peltek bir harftir; dil ucu üst ön dişlerin ucuna değdirilerek çıkarılır." },
    { ch: "ر", dosya: "raa", ad: "Ra harfi", okunus: "r", aciklama: "Harekesine göre kalın veya ince okunan 'r' sesidir." },
    { ch: "ز", dosya: "zaay", ad: "Ze harfi", okunus: "z", aciklama: "Türkçedeki keskin 'z' sesine benzer; ince bir harftir." },
    { ch: "س", dosya: "seen", ad: "Sin harfi", okunus: "s", aciklama: "Türkçedeki 's' sesine benzer; ince ve ıslıklı bir sestir." },
    { ch: "ش", dosya: "sheen", ad: "Şın harfi", okunus: "ş", aciklama: "Türkçedeki 'ş' sesine benzer; ince bir harftir." },
    { ch: "ص", dosya: "saad", ad: "Sad harfi", okunus: "s (kalın)", aciklama: "Dil kökünün yukarı kalkmasıyla kalın olarak çıkarılan 's' sesidir." },
    { ch: "ض", dosya: "daad", ad: "Dad harfi", okunus: "d (kalın)", aciklama: "Dilin yan kenarının üst azı dişlerine yaslanmasıyla çıkan kalın sestir." },
    { ch: "ط", dosya: "taa2", ad: "Tı harfi", okunus: "t (kalın)", aciklama: "Kalın olarak telaffuz edilen 't' sesidir." },
    { ch: "ظ", dosya: "dhaa2", ad: "Zı harfi", okunus: "z (kalın/peltek)", aciklama: "Dil ucu üst dişlerin ucuna değdirilerek kalın çıkarılan peltek sestir." },
    { ch: "ع", dosya: "ayn", ad: "Ayn harfi", okunus: "a / e (boğazdan)", aciklama: "Boğazın ortası hafifçe sıkılarak derinden çıkarılan sestir." },
    { ch: "غ", dosya: "ghayn", ad: "Ğayn harfi", okunus: "ğ (kalın)", aciklama: "Boğazın üst kısmından kalın ve yumuşak 'ğ' şeklinde çıkarılır." },
    { ch: "ف", dosya: "faa", ad: "Fe harfi", okunus: "f", aciklama: "Üst dişlerin alt dudağın iç kısmına değmesiyle çıkar." },
    { ch: "ق", dosya: "qaaf", ad: "Kaf harfi", okunus: "k (kalın)", aciklama: "Dil kökünün küçük dile doğru kalkmasıyla kalın çıkarılan 'k' sesidir." },
    { ch: "ك", dosya: "kaaf", ad: "Kef harfi", okunus: "k (ince)", aciklama: "Türkçedeki ince 'k' sesine benzer." },
    { ch: "ل", dosya: "laam", ad: "Lam harfi", okunus: "l", aciklama: "Türkçedeki 'l' sesine benzer; ince bir harftir." },
    { ch: "م", dosya: "meem", ad: "Mim harfi", okunus: "m", aciklama: "Dudakların birleşmesiyle çıkarılan 'm' sesidir." },
    { ch: "ن", dosya: "noon", ad: "Nun harfi", okunus: "n", aciklama: "Dil ucunun üst diş etlerine değmesiyle çıkan 'n' sesidir." },
    { ch: "ه", dosya: "haa2", ad: "He harfi", okunus: "h (yumuşak)", aciklama: "Göğüsten yumuşak ve rahat bir nefesle çıkarılan ince 'h' sesidir." },
    { ch: "و", dosya: "waaw", ad: "Vav harfi", okunus: "v / u", aciklama: "Dudakların ileri doğru yuvarlanmasıyla çıkarılan sestir." },
    { ch: "ي", dosya: "yaa", ad: "Ye harfi", okunus: "y / i", aciklama: "Dil ortasının üst damağa yaklaşmasıyla çıkarılan ince sestir." }
  ];

  const HARF_MAP = Object.fromEntries(HARF_LISTESI.map(h => [h.ch, h]));
  let activeAudio = null;
  let lastRecordedUrl = null;
  let isRecording = false;
  let totalPoints = parseInt(localStorage.getItem("kuran_points") || "0", 10);

  const style = document.createElement("style");
  style.textContent = `
    html, body { pointer-events: auto !important; overflow-y: auto !important; }
    @keyframes kuranPop { 0% { transform: scale(0.9); opacity: 0; } 60% { transform: scale(1.03); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
    @keyframes kuranGlow { 0%, 100% { box-shadow: 0 0 0 3px rgba(245,158,11,0.4); } 50% { box-shadow: 0 0 0 7px rgba(245,158,11,0.65); } }
    .kuran-pop { animation: kuranPop 0.45s ease-out forwards; }
    .kuran-harf-done {
      background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%) !important;
      border: 2.5px solid #16a34a !important;
      color: #14532d !important;
      opacity: 1 !important; filter: none !important; pointer-events: auto !important; cursor: pointer !important;
      position: relative !important; z-index: 20 !important;
    }
    .kuran-harf-done::after {
      content: "✓"; position: absolute; top: 4px; right: 6px; width: 18px; height: 18px;
      border-radius: 50%; background: #16a34a; color: #fff; font-size: 11px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
    }
    .kuran-harf-current {
      background: linear-gradient(135deg, #fef9c3 0%, #fde68a 100%) !important;
      border: 3px solid #d97706 !important;
      color: #78350f !important;
      opacity: 1 !important; filter: none !important; pointer-events: auto !important; cursor: pointer !important;
      position: relative !important; z-index: 20 !important;
      animation: kuranGlow 1.8s infinite ease-in-out;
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
    } catch (e) { return []; }
  }

  function markHarfCompleted(ch) {
    const norm = normalizeHarf(ch);
    if (!norm) return;
    const list = getCompletedList();
    if (!list.includes(norm)) {
      list.push(norm);
      localStorage.setItem("kuran_completed_harfler", JSON.stringify(list));
      totalPoints += 50;
      localStorage.setItem("kuran_points", String(totalPoints));
    }
  }

  function stopAllAudio() {
    try {
      if (activeAudio) { activeAudio.pause(); activeAudio.currentTime = 0; activeAudio = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function closeAllModals() {
    stopAllAudio();
    const dyn = document.getElementById("kuran-dynamic-modal");
    if (dyn) dyn.style.display = "none";
    document.querySelectorAll("[role='dialog'], .modal, [class*='modal'], [class*='overlay'], [class*='backdrop']").forEach(el => {
      if (!el.querySelector("main") && !el.querySelector("header")) {
        el.style.display = "none";
        el.classList.remove("active", "open", "show");
      }
    });
    document.body.style.pointerEvents = "auto";
    document.body.style.overflow = "auto";
  }

  function refreshHarfGrid() {
    const dyn = document.getElementById("kuran-dynamic-modal");
    const isDynOpen = dyn && dyn.style.display === "flex";
    if (!isDynOpen) {
      document.querySelectorAll("[class*='overlay'], [class*='backdrop']").forEach(ov => {
        if (getComputedStyle(ov).position === "fixed" && !ov.querySelector("main") && ov.id !== "kuran-dynamic-modal") {
          ov.style.display = "none";
          ov.style.pointerEvents = "none";
        }
      });
    }

    const completed = getCompletedList();
    const cards = Array.from(document.querySelectorAll("button, [role='button'], .harf-card, [class*='letter'], [class*='harf'], [data-letter], [data-harf], div")).filter(el => {
      if (el.closest("#kuran-dynamic-modal, [role='dialog'], .modal, header, nav")) return false;
      if (el.children.length > 3) return false;
      const t = (el.textContent || "").trim();
      if (t.length === 0 || t.length > 22 || !/[\u0600-\u06FF]/.test(t)) return false;
      const r = el.getBoundingClientRect();
      return r.width >= 45 && r.width <= 260 && r.height >= 45 && r.height <= 220;
    });

    // Tekrarlayan iç elementleri ele, en dış kart kutusunu al
    const uniqueCards = cards.filter(el => !cards.some(other => other !== el && other.contains(el)));

    let firstOpenIdx = uniqueCards.findIndex(c => !completed.includes(normalizeHarf(c.textContent)));
    if (firstOpenIdx === -1 && uniqueCards.length > 0) firstOpenIdx = 0;

    uniqueCards.forEach((card, idx) => {
      const norm = normalizeHarf(card.textContent);
      const isDone = completed.includes(norm);
      const isCurrent = idx === firstOpenIdx;
      card.dataset.kuranHarf = norm;

      if (isDone || isCurrent) {
        card.disabled = false;
        card.removeAttribute("disabled");
        card.style.pointerEvents = "auto";
        card.style.opacity = "1";
        card.style.filter = "none";
        card.style.cursor = "pointer";
        card.querySelectorAll("*").forEach(child => {
          child.style.pointerEvents = "none";
        });
        if (isDone) {
          card.classList.add("kuran-harf-done");
          card.classList.remove("kuran-harf-current");
        } else {
          card.classList.add("kuran-harf-current");
          card.classList.remove("kuran-harf-done");
        }
      }
    });
  }

  function playSingleText(text, statusBox) {
    stopAllAudio();
    const norm = normalizeHarf(text);
    const clean = (text || "").replace(/[\u064B-\u065F\u0670\s]/g, "");
    if (clean.length === 1 && HARF_MAP[norm]) {
      const info = HARF_MAP[norm];
      activeAudio = new Audio(`./audio/harfler/${info.dosya}.mp3?v=11`);
      if (statusBox) statusBox.textContent = `🔊 ${info.ad} telaffuzu dinletiliyor...`;
      activeAudio.play().catch(() => {
        if (statusBox) statusBox.textContent = "Ses oynatılamadı, mikrofona basıp söyleyebilirsiniz.";
      });
      return;
    }
    activeAudio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encodeURIComponent(text)}`);
    if (statusBox) statusBox.textContent = `🔊 Ekrandaki örnek okunuyor: ${text}`;
    activeAudio.play().catch(() => {
      if (statusBox) statusBox.textContent = "Ses oynatılamadı, mikrofona basıp okuyabilirsiniz.";
    });
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result.split(",")[1]);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  async function evaluateWithGemini(blob, transcript, targetText, statusBox, onSuccess) {
    statusBox.style.background = "#eff6ff";
    statusBox.style.borderColor = "#93c5fd";
    statusBox.style.color = "#1e40af";
    statusBox.textContent = "⏳ 4 saniyelik kayıt tamamlandı! Yapay zeka puanlıyor...";

    try {
      const base64Audio = await blobToBase64(blob);
      const mimeType = (blob.type || "audio/webm").split(";")[0];
      const prompt = `Sen uzman bir Kur'an-ı Kerim ve Elifba öğretmenisin. Öğrenci ekrandaki şu Arapça harfi/örneği okudu: "${targetText}".
Tarayıcı ses tanıma metni (varsa): "${transcript || "yok"}".
Ekteki ses kaydını dikkatle dinle ve 0 ile 100 arasında doğruluk puanı ver:
- Puan %70 veya üzerindeyse cevabının en başına [BASARILI] ve puanını (örneğin [BASARILI] %85) yaz, ardından kısa tebrik mesajı yaz.
- Puan %70'in altındaysa veya ses anlaşılmıyorsa cevabının en başına [TEKRAR] yaz, hatasını kısaca söyle ve tekrar denemesini iste.
Sadece Türkçe yaz.`;

      const res = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: base64Audio } }] }]
        })
      });
      const data = await res.json();
      const reply = data?.text || data?.reply || data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      if (!reply) {
        statusBox.style.background = "#fef2f2";
        statusBox.style.borderColor = "#fca5a5";
        statusBox.style.color = "#991b1b";
        statusBox.textContent = "⚠️ Yapay zeka yanıt vermedi. Lütfen tekrar deneyin.";
        return;
      }

      const m = reply.match(/%\s*(\d{1,3})|(\d{1,3})\s*%/);
      const score = m ? parseInt(m[1] || m[2], 10) : 0;
      const passed = reply.includes("[BASARILI]") || score >= 70;
      const clean = reply.replace("[BASARILI]", "").replace("[TEKRAR]", "").trim();

      if (passed) {
        statusBox.style.background = "#f0fdf4";
        statusBox.style.borderColor = "#4ade80";
        statusBox.style.color = "#166534";
        statusBox.innerHTML = `🎉✨ <strong>Harika! (%70+ Başarı - +50 Puan)</strong><br>${clean}`;
        if (onSuccess) onSuccess();
      } else {
        statusBox.style.background = "#fef2f2";
        statusBox.style.borderColor = "#f87171";
        statusBox.style.color = "#991b1b";
        statusBox.innerHTML = `🔄 <strong>Tekrar Deneyelim (%70 Altı):</strong> ${clean}`;
      }
    } catch (err) {
      statusBox.textContent = "⚠️ Bağlantı hatası: " + err.message;
    }
  }

  async function startFourSecondCapture(btn, targetText, statusBox, onSuccess) {
    if (isRecording) return;
    stopAllAudio();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      isRecording = true;
      const oldText = btn.textContent;
      const chunks = [];
      let transcript = "";

      let recog = null;
      try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR) {
          recog = new SR();
          recog.lang = "ar-SA";
          recog.onresult = ev => { transcript = Array.from(ev.results).map(r => r[0].transcript).join(" "); };
          recog.start();
        }
      } catch (e) {}

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        isRecording = false;
        stream.getTracks().forEach(t => t.stop());
        try { if (recog) recog.stop(); } catch (e) {}
        btn.textContent = oldText;
        btn.style.backgroundColor = "#2e7d5b";
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        lastRecordedUrl = URL.createObjectURL(blob);
        evaluateWithGemini(blob, transcript, targetText, statusBox, onSuccess);
      };

      recorder.start();
      let sec = 4;
      btn.style.backgroundColor = "#dc2626";
      btn.textContent = `🎙️ Dinliyorum (${sec} sn)...`;
      statusBox.style.background = "#fffbeb";
      statusBox.style.borderColor = "#fbbf24";
      statusBox.style.color = "#92400e";
      statusBox.textContent = `🎙️ Şimdi "${targetText}" harfini söyleyin... (${sec} saniye kaldı)`;

      const iv = setInterval(() => {
        sec -= 1;
        if (sec > 0) {
          btn.textContent = `🎙️ Dinliyorum (${sec} sn)...`;
          statusBox.textContent = `🎙️ Şimdi "${targetText}" harfini söyleyin... (${sec} saniye kaldı)`;
        } else {
          clearInterval(iv);
          if (recorder.state !== "inactive") recorder.stop();
        }
      }, 1000);
    } catch (err) {
      isRecording = false;
      statusBox.textContent = "❌ Mikrofon açılamadı: " + err.message;
    }
  }

  function openHarfModal(ch) {
    closeAllModals();
    const norm = normalizeHarf(ch) || "ا";
    const info = HARF_MAP[norm] || HARF_LISTESI[0];
    const idx = HARF_LISTESI.findIndex(h => h.ch === norm);
    const nextHarf = idx >= 0 && idx + 1 < HARF_LISTESI.length ? HARF_LISTESI[idx + 1] : null;

    let overlay = document.getElementById("kuran-dynamic-modal");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "kuran-dynamic-modal";
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(overlay);
    }

    overlay.style.display = "flex";
    overlay.innerHTML = `
      <div class="kuran-pop" style="background:#f9fbf9;border-radius:24px;max-width:460px;width:100%;padding:28px 24px;position:relative;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.35);">
        <button id="kuran-close-btn" type="button" style="position:absolute;top:16px;right:16px;width:38px;height:38px;border-radius:50%;border:none;background:#e2e8e0;color:#1e293b;font-size:18px;font-weight:bold;cursor:pointer;">✕</button>
        <div style="display:inline-block;padding:4px 14px;border-radius:99px;background:#dcfce7;color:#166534;font-size:11px;font-weight:700;letter-spacing:0.06em;margin-bottom:10px;">ELİFBA KARTI • PUAN: ${totalPoints}</div>
        <div style="font-size:74px;line-height:1.15;color:#14532d;font-weight:700;margin:4px 0;">${info.ch}</div>
        <h2 style="font-size:24px;font-weight:700;color:#1e293b;margin:4px 0;">${info.ad}</h2>
        <div style="font-size:15px;color:#475569;margin-bottom:12px;">Okunuşu: <strong>${info.okunus}</strong></div>
        <div style="background:#eef5f0;border-radius:12px;padding:12px;font-size:14px;color:#334155;margin-bottom:12px;line-height:1.45;">${info.aciklama}</div>
        <div id="kuran-modal-status" style="margin:10px 0 14px;padding:11px 14px;border-radius:12px;background:#f4f7f5;border:1px solid #cde0d5;color:#1b4332;font-size:14px;font-weight:500;">Telaffuz hazır. Önce dinleyin veya mikrofona basıp söyleyin.</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button id="kuran-listen-btn" type="button" style="padding:12px 18px;border-radius:12px;border:1.5px solid #cbd5e1;background:#ffffff;color:#1e293b;font-weight:600;cursor:pointer;">🔊 Telaffuzu Dinle</button>
          <button id="kuran-mic-btn" type="button" style="padding:12px 20px;border-radius:12px;border:none;background:#2e7d5b;color:#ffffff;font-weight:600;cursor:pointer;">🎙️ Mikrofona Bas ve Söyle</button>
        </div>
        <div style="margin-top:10px;">
          <button id="kuran-replay-btn" type="button" style="padding:8px 14px;border-radius:10px;border:none;background:transparent;color:#475569;font-size:13px;font-weight:600;cursor:pointer;">🎧 Kendi Sesimi Dinle</button>
        </div>
      </div>
    `;

    const statusBox = document.getElementById("kuran-modal-status");
    document.getElementById("kuran-close-btn").onclick = () => { closeAllModals(); refreshHarfGrid(); };
    document.getElementById("kuran-listen-btn").onclick = () => playSingleText(info.ch, statusBox);
    document.getElementById("kuran-replay-btn").onclick = () => {
      if (lastRecordedUrl) { stopAllAudio(); activeAudio = new Audio(lastRecordedUrl); activeAudio.play(); }
      else statusBox.textContent = "ℹ️ Önce mikrofona basıp 4 saniye içinde okuyun.";
    };
    document.getElementById("kuran-mic-btn").onclick = function () {
      startFourSecondCapture(this, info.ch, statusBox, () => {
        markHarfCompleted(info.ch);
        refreshHarfGrid();
        if (nextHarf) {
          statusBox.innerHTML += `<br><small>⏳ 2 saniye içinde <strong>${nextHarf.ad}</strong> açılıyor...</small>`;
          setTimeout(() => openHarfModal(nextHarf.ch), 2000);
        }
      });
    };
  }

  // Tüm sayfa tıklamalarını tek merkezden yönet
  document.addEventListener("click", function (e) {
    if (e.target.closest("#kuran-dynamic-modal")) return;

    // Açık harf kartlarından birine tıklandıysa doğrudan aç
    const harfCard = e.target.closest(".kuran-harf-done, .kuran-harf-current");
    if (harfCard) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ch = harfCard.dataset.kuranHarf || normalizeHarf(harfCard.textContent) || "ا";
      openHarfModal(ch);
      return;
    }
  }, true);

  setInterval(refreshHarfGrid, 700);
})();

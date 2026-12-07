window.addEventListener("load", function () {
  console.log("Elifba Fix yuklendi");
  const HARFLER = [
    { ch: "ا", dosya: "alif", ad: "Elif harfi", okunus: "a / e", aciklama: "Üstündeki veya altındaki harekeye göre ince 'e' ya da kalın 'a' sesiyle okunur." },
    { ch: "ب", dosya: "baa", ad: "Be harfi", okunus: "b", aciklama: "İki dudağın birbirine hafifçe değdirilmesiyle çıkar." },
    { ch: "ت", dosya: "taa", ad: "Te harfi", okunus: "t", aciklama: "Dil ucunun üst ön dişlerin köküne dokundurulmasıyla çıkar." },
    { ch: "ث", dosya: "thaa", ad: "Se harfi", okunus: "s (peltek)", aciklama: "Dil ucu üst ön dişlerin ucuna hafifçe değdirilerek okunur." },
    { ch: "ج", dosya: "jeem", ad: "Cim harfi", okunus: "c", aciklama: "Dil ortasının üst damağa dokunmasıyla net çıkar." },
    { ch: "ح", dosya: "haa", ad: "Ha harfi", okunus: "h (boğazdan)", aciklama: "Boğazın ortasından hırıltısız ve temiz bir nefesle çıkar." },
    { ch: "خ", dosya: "khaa", ad: "Hı harfi", okunus: "h (kalın)", aciklama: "Boğazın üst kısmından kalın ve hafif hırıltılı çıkar." },
    { ch: "د", dosya: "daal", ad: "Dal harfi", okunus: "d", aciklama: "Türkçedeki 'd' sesine benzer; ince bir sestir." },
    { ch: "ذ", dosya: "dhaal", ad: "Zel harfi", okunus: "z (peltek)", aciklama: "Dil ucu üst ön dişlerin ucuna değdirilerek çıkarılır." },
    { ch: "ر", dosya: "raa", ad: "Ra harfi", okunus: "r", aciklama: "Harekesine göre kalın veya ince okunan 'r' sesidir." },
    { ch: "ز", dosya: "zaay", ad: "Ze harfi", okunus: "z", aciklama: "Türkçedeki keskin 'z' sesine benzer." },
    { ch: "س", dosya: "seen", ad: "Sin harfi", okunus: "s", aciklama: "İnce ve ıslıklı 's' sesidir." },
    { ch: "ش", dosya: "sheen", ad: "Şın harfi", okunus: "ş", aciklama: "Türkçedeki 'ş' sesine benzer." },
    { ch: "ص", dosya: "saad", ad: "Sad harfi", okunus: "s (kalın)", aciklama: "Dil kökünün yukarı kalkmasıyla kalın çıkarılan 's' sesidir." },
    { ch: "ض", dosya: "daad", ad: "Dad harfi", okunus: "d (kalın)", aciklama: "Dilin yan kenarının üst azı dişlerine yaslanmasıyla çıkan kalın sestir." },
    { ch: "ط", dosya: "taa2", ad: "Tı harfi", okunus: "t (kalın)", aciklama: "Kalın olarak telaffuz edilen 't' sesidir." },
    { ch: "ظ", dosya: "dhaa2", ad: "Zı harfi", okunus: "z (kalın/peltek)", aciklama: "Dil ucu üst dişlerin ucuna değdirilerek kalın çıkarılan peltek sestir." },
    { ch: "ع", dosya: "ayn", ad: "Ayn harfi", okunus: "a / e (boğazdan)", aciklama: "Boğazın ortası sıkılarak derinden çıkarılan sestir." },
    { ch: "غ", dosya: "ghayn", ad: "Ğayn harfi", okunus: "ğ (kalın)", aciklama: "Boğazın üst kısmından kalın ve yumuşak çıkarılır." },
    { ch: "ف", dosya: "faa", ad: "Fe harfi", okunus: "f", aciklama: "Üst dişlerin alt dudağın iç kısmına değmesiyle çıkar." },
    { ch: "ق", dosya: "qaaf", ad: "Kaf harfi", okunus: "k (kalın)", aciklama: "Dil kökünün küçük dile kalkmasıyla kalın çıkarılan 'k' sesidir." },
    { ch: "ك", dosya: "kaaf", ad: "Kef harfi", okunus: "k (ince)", aciklama: "Türkçedeki ince 'k' sesine benzer." },
    { ch: "ل", dosya: "laam", ad: "Lam harfi", okunus: "l", aciklama: "Türkçedeki 'l' sesine benzer." },
    { ch: "م", dosya: "meem", ad: "Mim harfi", okunus: "m", aciklama: "Dudakların birleşmesiyle çıkarılan 'm' sesidir." },
    { ch: "ن", dosya: "noon", ad: "Nun harfi", okunus: "n", aciklama: "Dil ucunun üst diş etlerine değmesiyle çıkan 'n' sesidir." },
    { ch: "ه", dosya: "haa2", ad: "He harfi", okunus: "h (yumuşak)", aciklama: "Göğüsten yumuşak ve rahat bir nefesle çıkar." },
    { ch: "و", dosya: "waaw", ad: "Vav harfi", okunus: "v / u", aciklama: "Dudakların ileri doğru yuvarlanmasıyla çıkar." },
    { ch: "ي", dosya: "yaa", ad: "Ye harfi", okunus: "y / i", aciklama: "Dil ortasının üst damağa yaklaşmasıyla çıkar." }
  ];

  let activeAudio = null;
  let lastBlobUrl = null;
  let recording = false;

  function getDone() {
    try { return JSON.parse(localStorage.getItem("kuran_done_v2") || "[]"); } catch (e) { return []; }
  }
  function addDone(ch) {
    const d = getDone();
    if (!d.includes(ch)) { d.push(ch); localStorage.setItem("kuran_done_v2", JSON.stringify(d)); }
  }

  function openModal(idx) {
    const h = HARFLER[idx];
    if (!h) return;
    let m = document.getElementById("elifba-clean-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "elifba-clean-modal";
      m.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(m);
    }
    m.style.display = "flex";
    m.innerHTML = `
      <div style="background:#fff;border-radius:20px;max-width:440px;width:100%;padding:26px 22px;position:relative;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
        <button id="ef-close" type="button" style="position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:none;background:#e5e7eb;font-size:18px;font-weight:bold;cursor:pointer;">✕</button>
        <div style="font-size:11px;font-weight:700;color:#15803d;background:#dcfce7;display:inline-block;padding:4px 12px;border-radius:99px;">ELİFBA KARTI</div>
        <div style="font-size:72px;color:#14532d;font-weight:700;margin:8px 0;">${h.ch}</div>
        <h2 style="font-size:22px;margin:4px 0;color:#111827;">${h.ad}</h2>
        <div style="font-size:14px;color:#4b5563;margin-bottom:10px;">Okunuşu: <b>${h.okunus}</b></div>
        <div style="background:#f3f4f6;padding:10px;border-radius:10px;font-size:13px;color:#374151;margin-bottom:12px;">${h.aciklama}</div>
        <div id="ef-status" style="padding:10px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;font-size:13px;margin-bottom:14px;">Önce telaffuzu dinleyin veya mikrofona basıp söyleyin.</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button id="ef-listen" type="button" style="padding:11px 16px;border-radius:10px;border:1px solid #d1d5db;background:#fff;font-weight:600;cursor:pointer;">🔊 Telaffuzu Dinle</button>
          <button id="ef-mic" type="button" style="padding:11px 18px;border-radius:10px;border:none;background:#15803d;color:#fff;font-weight:600;cursor:pointer;">🎙️ Mikrofona Bas ve Söyle</button>
        </div>
        <button id="ef-replay" type="button" style="margin-top:10px;padding:6px 12px;border:none;background:transparent;color:#4b5563;font-size:13px;cursor:pointer;">🎧 Kendi Sesimi Dinle</button>
      </div>
    `;

    const st = document.getElementById("ef-status");
    document.getElementById("ef-close").onclick = () => { if (activeAudio) activeAudio.pause(); m.style.display = "none"; bindGrid(); };
    document.getElementById("ef-listen").onclick = () => {
      if (activeAudio) activeAudio.pause();
      activeAudio = new Audio(`./audio/harfler/${h.dosya}.mp3`);
      st.textContent = "🔊 " + h.ad + " çalınıyor...";
      activeAudio.play().catch(() => { st.textContent = "Ses çalınamadı, mikrofona basıp söyleyebilirsiniz."; });
    };
    document.getElementById("ef-replay").onclick = () => {
      if (lastBlobUrl) { if (activeAudio) activeAudio.pause(); activeAudio = new Audio(lastBlobUrl); activeAudio.play(); }
      else st.textContent = "Önce mikrofona basıp sesinizi kaydedin.";
    };
    document.getElementById("ef-mic").onclick = async function () {
      if (recording) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recording = true;
        const chunks = [];
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
        rec.onstop = () => {
          recording = false;
          stream.getTracks().forEach(t => t.stop());
          this.textContent = "🎙️ Mikrofona Bas ve Söyle";
          this.style.background = "#15803d";
          const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
          lastBlobUrl = URL.createObjectURL(blob);
          st.textContent = "⏳ Yapay zeka dinliyor ve puanlıyor...";
          const rd = new FileReader();
          rd.readAsDataURL(blob);
          rd.onloadend = async () => {
            try {
              const b64 = rd.result.split(",")[1];
              const res = await fetch("/.netlify/functions/gemini", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [{ parts: [
                    { text: `Öğrenci Arapça "${h.ch}" (${h.ad}) harfini okudu. Ses kaydını dinle ve 0-100 arası doğruluk puanı ver. %70 ve üzerindeyse başına [BASARILI] yaz ve tebrik et; altındaysa [TEKRAR] yaz ve hatasını söyle. Kısa Türkçe cevap ver.` },
                    { inline_data: { mime_type: (blob.type || "audio/webm").split(";")[0], data: b64 } }
                  ]}]
                })
              });
              const data = await res.json();
              const reply = data?.text || data?.reply || data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
              const pm = reply.match(/(\d{1,3})\s*%|%\s*(\d{1,3})/);
              const sc = pm ? parseInt(pm[1] || pm[2], 10) : 0;
              if (reply.includes("[BASARILI]") || sc >= 70) {
                addDone(h.ch);
                bindGrid();
                st.innerHTML = "🎉 <b>Tebrikler! (%70+ Başarı)</b> " + reply.replace("[BASARILI]", "");
                if (idx + 1 < HARFLER.length) setTimeout(() => openModal(idx + 1), 2000);
              } else {
                st.innerHTML = "🔄 <b>Tekrar Deneyelim:</b> " + (reply.replace("[TEKRAR]", "") || "Ses net anlaşılmadı.");
              }
            } catch (e) { st.textContent = "Hata: " + e.message; }
          };
        };
        rec.start();
        let s = 4;
        this.style.background = "#dc2626";
        this.textContent = `🎙️ Dinliyorum (${s} sn)...`;
        st.textContent = `🎙️ "${h.ad}" deyin (${s} saniye)...`;
        const iv = setInterval(() => {
          s--;
          if (s > 0) { this.textContent = `🎙️ Dinliyorum (${s} sn)...`; st.textContent = `🎙️ "${h.ad}" deyin (${s} saniye)...`; }
          else { clearInterval(iv); if (rec.state !== "inactive") rec.stop(); }
        }, 1000);
      } catch (err) {
        recording = false;
        st.textContent = "Mikrofon hatası: " + err.message;
      }
    };
  }

  function bindGrid() {
    const done = getDone();
    let currentIdx = HARFLER.findIndex(h => !done.includes(h.ch));
    if (currentIdx === -1) currentIdx = 0;

    // Sayfadaki tüm elemanları tara ve içinde tek Arapça harf geçen kutuları yakala
    const all = Array.from(document.querySelectorAll("button, div, span, li, article, a"));
    HARFLER.forEach((h, idx) => {
      const matches = all.filter(el => {
        if (el.closest("#elifba-clean-modal, header, nav")) return false;
        const t = (el.textContent || "").trim();
        if (!t.includes(h.ch) || t.length > 18) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 40 && r.width <= 260 && r.height >= 40 && r.height <= 220;
      });
      // En dıştaki kutuyu seç
      const card = matches.find(el => !matches.some(o => o !== el && o.contains(el)));
      if (!card) return;

      const isDone = done.includes(h.ch);
      const isCur = idx === currentIdx;
      if (isDone || isCur) {
        card.style.pointerEvents = "auto";
        card.style.opacity = "1";
        card.style.filter = "none";
        card.style.cursor = "pointer";
        card.style.position = "relative";
        card.style.zIndex = "50";
        card.style.border = isDone ? "2.5px solid #16a34a" : "3px solid #f59e0b";
        card.style.background = isDone ? "#dcfce7" : "#fef3c7";
        card.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          openModal(idx);
        };
      }
    });
  }

  setTimeout(bindGrid, 500);
  setInterval(bindGrid, 1200);
});

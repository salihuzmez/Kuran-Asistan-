(function () {
  const HARFLER = [
    { ch: "ا", dosya: "alif", ad: "Elif", okunus: "a / e", aciklama: "Üstündeki veya altındaki harekeye göre ince 'e' ya da kalın 'a' sesiyle okunur." },
    { ch: "ب", dosya: "baa", ad: "Be", okunus: "b", aciklama: "İki dudağın birbirine hafifçe değdirilmesiyle çıkar." },
    { ch: "ت", dosya: "taa", ad: "Te", okunus: "t", aciklama: "Dil ucunun üst ön dişlerin köküne dokundurulmasıyla çıkar." },
    { ch: "ث", dosya: "thaa", ad: "Se", okunus: "s (peltek)", aciklama: "Dil ucu üst ön dişlerin ucuna hafifçe değdirilerek okunur." },
    { ch: "ج", dosya: "jeem", ad: "Cim", okunus: "c", aciklama: "Dil ortasının üst damağa dokunmasıyla net çıkar." },
    { ch: "ح", dosya: "haa", ad: "Ha", okunus: "h (boğazdan)", aciklama: "Boğazın ortasından hırıltısız ve temiz bir nefesle çıkar." },
    { ch: "خ", dosya: "khaa", ad: "Hı", okunus: "h (kalın)", aciklama: "Boğazın üst kısmından kalın ve hafif hırıltılı çıkar." },
    { ch: "د", dosya: "daal", ad: "Dal", okunus: "d", aciklama: "Türkçedeki 'd' sesine benzer; ince bir sestir." },
    { ch: "ذ", dosya: "dhaal", ad: "Zel", okunus: "z (peltek)", aciklama: "Dil ucu üst ön dişlerin ucuna değdirilerek çıkarılır." },
    { ch: "ر", dosya: "raa", ad: "Ra", okunus: "r", aciklama: "Harekesine göre kalın veya ince okunan 'r' sesidir." },
    { ch: "ز", dosya: "zaay", ad: "Ze", okunus: "z", aciklama: "Türkçedeki keskin 'z' sesine benzer." },
    { ch: "س", dosya: "seen", ad: "Sin", okunus: "s", aciklama: "İnce ve ıslıklı 's' sesidir." },
    { ch: "ش", dosya: "sheen", ad: "Şın", okunus: "ş", aciklama: "Türkçedeki 'ş' sesine benzer." },
    { ch: "ص", dosya: "saad", ad: "Sad", okunus: "s (kalın)", aciklama: "Dil kökünün yukarı kalkmasıyla kalın çıkarılan 's' sesidir." },
    { ch: "ض", dosya: "daad", ad: "Dad", okunus: "d (kalın)", aciklama: "Dilin yan kenarının üst azı dişlerine yaslanmasıyla çıkan kalın sestir." },
    { ch: "ط", dosya: "taa2", ad: "Tı", okunus: "t (kalın)", aciklama: "Kalın olarak telaffuz edilen 't' sesidir." },
    { ch: "ظ", dosya: "dhaa2", ad: "Zı", okunus: "z (kalın/peltek)", aciklama: "Dil ucu üst dişlerin ucuna değdirilerek kalın çıkarılan peltek sestir." },
    { ch: "ع", dosya: "ayn", ad: "Ayn", okunus: "a / e (boğazdan)", aciklama: "Boğazın ortası sıkılarak derinden çıkarılan sestir." },
    { ch: "غ", dosya: "ghayn", ad: "Ğayn", okunus: "ğ (kalın)", aciklama: "Boğazın üst kısmından kalın ve yumuşak çıkarılır." },
    { ch: "ف", dosya: "faa", ad: "Fe", okunus: "f", aciklama: "Üst dişlerin alt dudağın iç kısmına değmesiyle çıkar." },
    { ch: "ق", dosya: "qaaf", ad: "Kaf", okunus: "k (kalın)", aciklama: "Dil kökünün küçük dile kalkmasıyla kalın çıkarılan 'k' sesidir." },
    { ch: "ك", dosya: "kaaf", ad: "Kef", okunus: "k (ince)", aciklama: "Türkçedeki ince 'k' sesine benzer." },
    { ch: "ل", dosya: "laam", ad: "Lam", okunus: "l", aciklama: "Türkçedeki 'l' sesine benzer." },
    { ch: "م", dosya: "meem", ad: "Mim", okunus: "m", aciklama: "Dudakların birleşmesiyle çıkarılan 'm' sesidir." },
    { ch: "ن", dosya: "noon", ad: "Nun", okunus: "n", aciklama: "Dil ucunun üst diş etlerine değmesiyle çıkan 'n' sesidir." },
    { ch: "ه", dosya: "haa2", ad: "He", okunus: "h (yumuşak)", aciklama: "Göğüsten yumuşak ve rahat bir nefesle çıkar." },
    { ch: "و", dosya: "waaw", ad: "Vav", okunus: "v / u", aciklama: "Dudakların ileri doğru yuvarlanmasıyla çıkar." },
    { ch: "ي", dosya: "yaa", ad: "Ye", okunus: "y / i", aciklama: "Dil ortasının üst damağa yaklaşmasıyla çıkar." }
  ];

  let activeAudio = null;
  let lastBlobUrl = null;
  let recording = false;

  const getDone = () => { try { return JSON.parse(localStorage.getItem("kuran_done_direct") || "[]"); } catch { return []; } };
  const addDone = (ch) => { const d = getDone(); if (!d.includes(ch)) { d.push(ch); localStorage.setItem("kuran_done_direct", JSON.stringify(d)); } };

  window.__OPEN_HARF__ = function (idx) {
    const h = HARFLER[idx];
    if (!h) return;
    let m = document.getElementById("direct-harf-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "direct-harf-modal";
      m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;";
      document.body.appendChild(m);
    }
    m.style.display = "flex";
    m.innerHTML = `
      <div style="background:#fff;border-radius:22px;max-width:440px;width:100%;padding:26px 22px;position:relative;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.35);">
        <button id="dm-close" type="button" style="position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;border:none;background:#e5e7eb;color:#111827;font-size:18px;font-weight:bold;cursor:pointer;">✕</button>
        <div style="font-size:11px;font-weight:700;color:#15803d;background:#dcfce7;display:inline-block;padding:4px 12px;border-radius:99px;">ELİFBA KARTI (${idx + 1}/28)</div>
        <div style="font-size:74px;color:#14532d;font-weight:700;margin:6px 0;">${h.ch}</div>
        <h2 style="font-size:23px;margin:4px 0;color:#111827;">${h.ad} harfi</h2>
        <div style="font-size:14px;color:#4b5563;margin-bottom:10px;">Okunuşu: <b>${h.okunus}</b></div>
        <div style="background:#f3f4f6;padding:10px;border-radius:10px;font-size:13px;color:#374151;margin-bottom:12px;">${h.aciklama}</div>
        <div id="dm-status" style="padding:10px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;font-size:13px;margin-bottom:14px;">Önce telaffuzu dinleyin veya mikrofona basıp söyleyin.</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button id="dm-listen" type="button" style="padding:11px 16px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;color:#111827;font-weight:600;cursor:pointer;">🔊 Telaffuzu Dinle</button>
          <button id="dm-mic" type="button" style="padding:11px 18px;border-radius:10px;border:none;background:#15803d;color:#fff;font-weight:600;cursor:pointer;">🎙️ Mikrofona Bas ve Söyle</button>
        </div>
        <button id="dm-replay" type="button" style="margin-top:10px;padding:6px 12px;border:none;background:transparent;color:#4b5563;font-size:13px;font-weight:600;cursor:pointer;">🎧 Kendi Sesimi Dinle</button>
      </div>
    `;

    const st = document.getElementById("dm-status");
    document.getElementById("dm-close").onclick = () => { if (activeAudio) activeAudio.pause(); m.style.display = "none"; buildGrid(); };
    document.getElementById("dm-listen").onclick = () => {
      if (activeAudio) activeAudio.pause();
      activeAudio = new Audio(`./audio/harfler/${h.dosya}.mp3`);
      st.textContent = "🔊 " + h.ad + " harfi çalınıyor...";
      activeAudio.play().catch(() => { st.textContent = "Ses çalınamadı, mikrofona basıp söyleyebilirsiniz."; });
    };
    document.getElementById("dm-replay").onclick = () => {
      if (lastBlobUrl) { if (activeAudio) activeAudio.pause(); activeAudio = new Audio(lastBlobUrl); activeAudio.play(); }
      else st.textContent = "Önce mikrofona basıp sesinizi kaydedin.";
    };
    document.getElementById("dm-mic").onclick = async function () {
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
          st.textContent = "⏳ 4 saniye doldu! Yapay zeka dinliyor ve puanlıyor...";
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
                    { text: `Öğrenci Arapça "${h.ch}" (${h.ad} harfi) okudu. Ses kaydını dinle ve 0-100 arası doğruluk puanı ver. %70 ve üzerindeyse başına [BASARILI] yaz ve tebrik et; altındaysa [TEKRAR] yaz ve hatasını söyle. Kısa Türkçe cevap ver.` },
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
                buildGrid();
                st.innerHTML = "🎉 <b>Tebrikler! (%70+ Başarı)</b> " + reply.replace("[BASARILI]", "");
                if (idx + 1 < HARFLER.length) {
                  st.innerHTML += `<br><small>⏳ 2 saniye içinde <b>${HARFLER[idx + 1].ad}</b> açılıyor...</small>`;
                  setTimeout(() => window.__OPEN_HARF__(idx + 1), 2000);
                }
              } else {
                st.innerHTML = "🔄 <b>Tekrar Deneyelim (%70 Altı):</b> " + (reply.replace("[TEKRAR]", "") || "Ses net anlaşılmadı.");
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
  };

  function buildGrid() {
    // Sayfadaki Elif (ا) harfini tutan en küçük kutuyu bul ve onun ebeveynini (ızgara konteynerini) al
    const elIfLeaf = Array.from(document.querySelectorAll("*")).find(el =>
      !el.closest("#direct-harf-modal") && el.children.length === 0 && el.textContent.trim() === "ا"
    );
    const gridContainer = elIfLeaf ? (elIfLeaf.parentElement?.parentElement || elIfLeaf.parentElement) : null;
    if (!gridContainer || gridContainer.dataset.kuranReady === "1") return;

    gridContainer.dataset.kuranReady = "1";
    const done = getDone();
    let curIdx = HARFLER.findIndex(h => !done.includes(h.ch));
    if (curIdx === -1) curIdx = 0;

    gridContainer.innerHTML = "";
    gridContainer.style.display = "grid";
    gridContainer.style.gridTemplateColumns = "repeat(auto-fill, minmax(105px, 1fr))";
    gridContainer.style.gap = "12px";
    gridContainer.style.position = "relative";
    gridContainer.style.zIndex = "9999";

    HARFLER.forEach((h, idx) => {
      const isDone = done.includes(h.ch);
      const isCur = idx === curIdx;
      const unlocked = isDone || isCur;

      const card = document.createElement("button");
      card.type = "button";
      card.style.cssText = `
        padding: 14px 8px;
        border-radius: 16px;
        text-align: center;
        position: relative;
        pointer-events: auto !important;
        cursor: ${unlocked ? "pointer" : "not-allowed"};
        opacity: ${unlocked ? "1" : "0.45"};
        background: ${isDone ? "#dcfce7" : isCur ? "#fef3c7" : "#f3f4f6"};
        border: ${isDone ? "2.5px solid #16a34a" : isCur ? "3px solid #f59e0b" : "1.5px solid #d1d5db"};
      `;
      card.innerHTML = `
        ${isDone ? '<span style="position:absolute;top:6px;right:8px;background:#16a34a;color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;font-weight:bold;display:flex;align-items:center;justify-content:center;">✓</span>' : ""}
        ${!unlocked ? '<span style="position:absolute;top:6px;right:8px;font-size:12px;">🔒</span>' : ""}
        <div style="font-size:34px;font-weight:700;color:#14532d;line-height:1.2;">${h.ch}</div>
        <div style="font-size:13px;font-weight:600;color:#374151;margin-top:4px;">${h.ad}</div>
      `;
      card.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!unlocked) {
          alert(`Önce sıradaki "${HARFLER[curIdx].ad}" harfini %70 başarıyla tamamlayın.`);
          return;
        }
        window.__OPEN_HARF__(idx);
      };
      gridContainer.appendChild(card);
    });
    console.log("IZGARA BAGLANDI!");
  }

  setInterval(() => {
    const elIfLeaf = Array.from(document.querySelectorAll("*")).find(el =>
      !el.closest("#direct-harf-modal") && el.children.length === 0 && el.textContent.trim() === "ا"
    );
    const parent = elIfLeaf ? (elIfLeaf.parentElement?.parentElement || elIfLeaf.parentElement) : null;
    if (parent && parent.dataset.kuranReady !== "1") buildGrid();
  }, 500);
})();

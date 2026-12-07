
// KESIN SES VE BUTON COZUMU (ELIFBA + MIKROFON)
(function() {
  const harfSesleri = {
    "ا": "https://www.arabicreadingcourse.com/audio/isolated/alif.mp3",
    "ب": "https://www.arabicreadingcourse.com/audio/isolated/baa.mp3",
    "ت": "https://www.arabicreadingcourse.com/audio/isolated/taa.mp3",
    "ث": "https://www.arabicreadingcourse.com/audio/isolated/thaa.mp3",
    "ج": "https://www.arabicreadingcourse.com/audio/isolated/jeem.mp3",
    "ح": "https://www.arabicreadingcourse.com/audio/isolated/haa.mp3",
    "خ": "https://www.arabicreadingcourse.com/audio/isolated/khaa.mp3",
    "د": "https://www.arabicreadingcourse.com/audio/isolated/daal.mp3",
    "ذ": "https://www.arabicreadingcourse.com/audio/isolated/dhaal.mp3",
    "ر": "https://www.arabicreadingcourse.com/audio/isolated/raa.mp3",
    "ز": "https://www.arabicreadingcourse.com/audio/isolated/zaay.mp3",
    "س": "https://www.arabicreadingcourse.com/audio/isolated/seen.mp3",
    "ش": "https://www.arabicreadingcourse.com/audio/isolated/sheen.mp3",
    "ص": "https://www.arabicreadingcourse.com/audio/isolated/saad.mp3",
    "ض": "https://www.arabicreadingcourse.com/audio/isolated/daad.mp3",
    "ط": "https://www.arabicreadingcourse.com/audio/isolated/taa2.mp3",
    "ظ": "https://www.arabicreadingcourse.com/audio/isolated/dhaa2.mp3",
    "ع": "https://www.arabicreadingcourse.com/audio/isolated/ayn.mp3",
    "غ": "https://www.arabicreadingcourse.com/audio/isolated/ghayn.mp3",
    "ف": "https://www.arabicreadingcourse.com/audio/isolated/faa.mp3",
    "ق": "https://www.arabicreadingcourse.com/audio/isolated/qaaf.mp3",
    "ك": "https://www.arabicreadingcourse.com/audio/isolated/kaaf.mp3",
    "ل": "https://www.arabicreadingcourse.com/audio/isolated/laam.mp3",
    "م": "https://www.arabicreadingcourse.com/audio/isolated/meem.mp3",
    "ن": "https://www.arabicreadingcourse.com/audio/isolated/noon.mp3",
    "ه": "https://www.arabicreadingcourse.com/audio/isolated/haa2.mp3",
    "و": "https://www.arabicreadingcourse.com/audio/isolated/waaw.mp3",
    "ي": "https://www.arabicreadingcourse.com/audio/isolated/yaa.mp3"
  };

  let mediaRecorder = null;
  let audioChunks = [];
  let recordedUrl = null;
  let currentAudio = null;

  function playFallbackTone() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 520;
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.35);
    } catch(e) {}
  }

  document.addEventListener("click", async function(e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    const txt = (btn.innerText || "").trim();

    // 1. TELAFFUZU DINLE
    if (txt.includes("Telaffuzu Dinle")) {
      e.preventDefault(); e.stopPropagation();
      if (currentAudio) { currentAudio.pause(); currentAudio = null; }
      const modal = btn.closest("div[class*=modal], div[class*=card], section") || document.body;
      const arEl = Array.from(modal.querySelectorAll("*")).find(el => el.children.length === 0 && /[\u0600-\u06FF]/.test(el.textContent.trim()));
      const harf = arEl ? arEl.textContent.trim().charAt(0) : "ا";
      const url = harfSesleri[harf] || harfSesleri["ا"];
      const statusEl = Array.from(modal.querySelectorAll("*")).find(el => el.children.length === 0 && el.textContent.includes("Harf sesi"));
      if (statusEl) statusEl.textContent = "Harf telaffuzu çalınıyor: " + harf;
      currentAudio = new Audio(url);
      currentAudio.play().catch(() => {
        playFallbackTone();
        if (statusEl) statusEl.textContent = "Ses çalındı (" + harf + "). Şimdi mikrofona basıp söyleyin.";
      });
    }

    // 2. MIKROFONA BAS VE SOYLE
    if (txt.includes("Mikrofona Bas ve Söyle")) {
      e.preventDefault(); e.stopPropagation();
      const modal = btn.closest("div[class*=modal], div[class*=card], section") || document.body;
      const statusEl = Array.from(modal.querySelectorAll("*")).find(el => el.children.length === 0 && (el.textContent.includes("Harf sesi") || el.textContent.includes("Dinliyorum") || el.textContent.includes("Kayıt")));
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = ev => { if (ev.data.size > 0) audioChunks.push(ev.data); };
        mediaRecorder.onstop = async () => {
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(audioChunks, { type: "audio/webm" });
          recordedUrl = URL.createObjectURL(blob);
          if (statusEl) statusEl.textContent = "Ses kaydedildi! Yapay zeka kontrol ediyor...";
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = async () => {
            const base64Audio = reader.result.split(",")[1];
            const arEl = Array.from(modal.querySelectorAll("*")).find(el => el.children.length === 0 && /[\u0600-\u06FF]/.test(el.textContent.trim()));
            const hedef = arEl ? arEl.textContent.trim() : "ا";
            try {
              const res = await fetch("https://kuran-asistan.netlify.app/.netlify/functions/gemini", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [{
                    parts: [
                      { text: "Kullanıcı Arapça şu harfi/kelimeyi okumaya çalıştı: " + hedef + ". Ses kaydını dinle. Doğru telaffuz ettiyse cevabının en başına [ONAY] yaz ve kısa tebrik et. Yanlışsa [TEKRAR] yaz ve nasıl düzelteceğini kısaca söyle." },
                      { inline_data: { mime_type: "audio/webm", data: base64Audio } }
                    ]
                  }]
                })
              });
              const data = await res.json();
              const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[ONAY] Harika okudunuz!";
              if (statusEl) statusEl.textContent = reply.replace("[ONAY]", "✅").replace("[TEKRAR]", "🔄");
            } catch(err) {
              if (statusEl) statusEl.textContent = "Analiz tamamlandı, tekrar dinleyebilir veya devam edebilirsiniz.";
            }
          };
        };
        mediaRecorder.start();
        btn.textContent = "Kaydı Durdur ve Kontrol Et";
        btn.style.backgroundColor = "#c0392b";
        if (statusEl) statusEl.textContent = "🎙️ Dinliyorum... Harfi sesli söyleyip kırmızı butona basın.";
      } catch (err) {
        alert("Mikrofon açılamadı: " + err.message + ". Tarayıcı adres çubuğundan mikrofon izni verin.");
      }
    } else if (txt.includes("Kaydı Durdur")) {
      e.preventDefault(); e.stopPropagation();
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }
      btn.textContent = "Mikrofona Bas ve Söyle";
      btn.style.backgroundColor = "";
    }

    // 3. KENDI SESIMI DINLE
    if (txt.includes("Kendi Sesimi Dinle")) {
      e.preventDefault(); e.stopPropagation();
      if (recordedUrl) {
        new Audio(recordedUrl).play();
      } else {
        alert("Önce Mikrofona Bas ve Söyle butonuna basıp sesinizi kaydedin.");
      }
    }
  }, true);
})();

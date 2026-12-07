const practice = document.querySelector('#reading-practice');

if (practice) {
  const letterNames = {
    'ا': ['ألف'],
    'ب': ['باء'],
    'ت': ['تاء'],
    'ث': ['ثاء'],
    'ج': ['جيم'],
    'ح': ['حاء'],
    'خ': ['خاء'],
    'د': ['دال'],
    'ذ': ['ذال'],
    'ر': ['راء'],
    'ز': ['زاي'],
    'س': ['سين'],
    'ش': ['شين'],
    'ص': ['صاد'],
    'ض': ['ضاد'],
    'ط': ['طاء'],
    'ظ': ['ظاء'],
    'ع': ['عين'],
    'غ': ['غين'],
    'ف': ['فاء'],
    'ق': ['قاف'],
    'ك': ['كاف'],
    'ل': ['لام'],
    'م': ['ميم'],
    'ن': ['نون'],
    'ه': ['هاء'],
    'و': ['واو'],
    'ي': ['ياء'],
  };
  const verse = {
    value: 'ayah',
    name: 'Müzzemmil Suresi, 4. ayet',
    text: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
    surahNumber: 73,
    ayahNumber: 4,
  };
  const select = document.querySelector('#practice-target-select');
  const optionGroup = document.querySelector('#letter-target-options');
  const targetText = document.querySelector('#practice-target-text');
  const recognizedText = document.querySelector('#recognized-text');
  const speechStatus = document.querySelector('#speech-status');
  const startButton = document.querySelector('#start-recording');
  const stopButton = document.querySelector('#stop-recording');
  const repeatButton = document.querySelector('#repeat-transcript');
  const manualTranscript = document.querySelector('#manual-transcript');
  const tipsList = document.querySelector('#assessment-tips');
  const recognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
  let currentTranscript = '';
  let recognition;
  let mediaRecorder;
  let recordedChunks = [];
  let recordedAudioUrl = '';
  let recordedAudio;
  let targetAudio;
  let mediaStream;
  let recordingActive = false;
  let recordingStarting = false;

  const targets = new Map([[verse.value, verse]]);
  (window.KuranAsistani?.letters || []).forEach((letter) => {
    const target = {
      value: `letter:${letter.character}`,
      name: `${letter.name} harfi`,
      text: letter.character,
      variants: letterNames[letter.character] || [],
    };
    targets.set(target.value, target);
    const option = document.createElement('option');
    option.value = target.value;
    option.textContent = `${letter.name} (${letter.character})`;
    optionGroup.append(option);
  });

  function normalizeArabic(text) {
    return text
      .normalize('NFKC')
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/\u0640/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getCurrentTarget() {
    return targets.get(select.value) || verse;
  }

  function renderWords(container, words, statuses) {
    container.replaceChildren();
    words.forEach((word, index) => {
      if (index > 0) container.append(document.createTextNode(' '));
      const token = document.createElement('span');
      token.className = 'word-token';
      if (statuses?.[index] === false) token.classList.add('is-error');
      if (statuses?.[index] === true) token.classList.add('is-correct');
      token.textContent = word;
      container.append(token);
    });
  }

  function renderTarget(target, statuses) {
    renderWords(targetText, target.text.split(/\s+/), statuses);
  }

  function wordsMatch(expected, spoken, target) {
    const normalizedSpoken = normalizeArabic(spoken);
    if (normalizeArabic(expected) === normalizedSpoken) return true;
    return (target.variants || []).some((variant) => normalizeArabic(variant) === normalizedSpoken);
  }

  function alignWords(targetWords, spokenWords, target) {
    const rows = targetWords.length + 1;
    const columns = spokenWords.length + 1;
    const distances = Array.from({ length: rows }, () => Array(columns).fill(0));
    for (let row = 0; row < rows; row += 1) distances[row][0] = row;
    for (let column = 0; column < columns; column += 1) distances[0][column] = column;

    for (let row = 1; row < rows; row += 1) {
      for (let column = 1; column < columns; column += 1) {
        const substitutionCost = wordsMatch(targetWords[row - 1], spokenWords[column - 1], target) ? 0 : 1;
        distances[row][column] = Math.min(
          distances[row - 1][column - 1] + substitutionCost,
          distances[row - 1][column] + 1,
          distances[row][column - 1] + 1,
        );
      }
    }

    const targetStatuses = Array(targetWords.length).fill(false);
    const spokenStatuses = Array(spokenWords.length).fill(false);
    const extraWords = [];
    let errors = 0;
    let row = targetWords.length;
    let column = spokenWords.length;

    while (row > 0 || column > 0) {
      if (row > 0 && column > 0) {
        const matches = wordsMatch(targetWords[row - 1], spokenWords[column - 1], target);
        const diagonalCost = distances[row - 1][column - 1] + (matches ? 0 : 1);
        if (distances[row][column] === diagonalCost) {
          targetStatuses[row - 1] = matches;
          spokenStatuses[column - 1] = matches;
          if (!matches) errors += 1;
          row -= 1;
          column -= 1;
          continue;
        }
      }
      if (row > 0 && distances[row][column] === distances[row - 1][column] + 1) {
        targetStatuses[row - 1] = false;
        errors += 1;
        row -= 1;
      } else {
        spokenStatuses[column - 1] = false;
        extraWords.push(spokenWords[column - 1]);
        errors += 1;
        column -= 1;
      }
    }

    return {
      targetStatuses,
      spokenStatuses,
      extraWords,
      errors,
      accuracy: Math.max(0, Math.round((1 - errors / Math.max(targetWords.length, spokenWords.length, 1)) * 100)),
    };
  }

  function setTips(items) {
    tipsList.replaceChildren();
    items.forEach((item) => {
      const tip = document.createElement('li');
      tip.textContent = item;
      tipsList.append(tip);
    });
  }

  function giveFeedback(target, result) {
    const message = document.querySelector('#assessment-message');
    const audience = practice.dataset.audience;

    if (audience === 'kids') {
      if (result.extraWords.length > 0) {
        message.textContent = 'Hedef ayette olmayan fazla kelimeler okundu.';
        setTips([
          'Yalnızca ekrandaki hedef ayeti okuyup fazladan kelime ekleme.',
          'Fazla kelimeler okunduğu için doğruluk puanı düşürüldü.',
        ]);
        return;
      }
      if (result.accuracy === 100) {
        message.textContent = 'Harika okudun! Bütün kelimeler doğru, yıldız gibi parladın! 🌟';
        setTips(['İstersen başka bir harf seçip yeni puanlar keşfedebilirsin.']);
      } else if (result.accuracy >= 70) {
        message.textContent = 'Çok güzel gidiyorsun! Birkaç kelimeyi daha deneyince tamamlayacaksın.';
        setTips(['Kırmızı kelimeleri yavaşça tekrar oku.', 'Doğrusunu dinle düğmesi sana yardımcı olabilir.']);
      } else {
        message.textContent = 'Güzel bir başlangıç yaptın! Hadi bir kez daha, acele etmeden deneyelim.';
        setTips(['Önce hedefi dinle, sonra kısa kısa tekrar et.', 'Her denemende biraz daha ilerliyorsun!']);
      }
      return;
    }

    if (result.extraWords.length > 0) {
      message.textContent = 'Hedef ayette olmayan fazla kelimeler okundu.';
      setTips([
        `Fazladan okunan kelime veya kelimeler: ${result.extraWords.join(' ')}.`,
        'Yalnızca hedef ayetteki kelimeleri tane tane okuyun.',
        'Fazla okuma doğruluk puanından düşüldü.',
      ]);
      return;
    }

    if (result.accuracy === 100) {
      message.textContent = `${target.name} metniyle tam eşleşme. Güzel çalışma.`;
      setTips(['Telaffuzu pekiştirmek için hedef metni bir kez daha dinleyip tekrar okuyun.']);
      return;
    }

    message.textContent = `${result.errors} kelimede farklılık var. Kırmızı işaretli kelimelere odaklanın.`;
    const suggestions = [];
    const missedWords = target.text.split(/\s+/).filter((_, index) => !result.targetStatuses[index]).join(' ');
    if (/[عحخغ]/u.test(missedWords)) {
      suggestions.push('İşaretli kelimelerdeki boğaz harflerinin mahrecini yavaşça çalışın.');
    } else if (/[صضطظ]/u.test(missedWords)) {
      suggestions.push('Sad, dad, tı ve zı harflerinde kalın sesin mahrecine dikkat edin.');
    } else if (/ق/u.test(missedWords)) {
      suggestions.push('Kaf (ق) harfini dilin arka kısmından, kalın bir sesle çıkarmaya çalışın.');
    } else {
      suggestions.push('Kırmızı kelimeleri yavaş okuyup harflerin mahrecini ve harekelerini ayrı ayrı kontrol edin.');
    }
    suggestions.push('Bu metin karşılaştırması ses kaydından tecvid veya mahreç doğrulaması yapmaz.');
    setTips(suggestions);
  }

  function evaluateTranscript(transcript, fromSpeech = false) {
    const target = getCurrentTarget();
    const spokenWords = normalizeArabic(transcript).split(' ').filter(Boolean);
    const targetWords = target.text.split(/\s+/);
    const result = alignWords(targetWords, spokenWords, target);
    currentTranscript = transcript.trim();
    document.querySelector('#accuracy-value').textContent = `${result.accuracy}%`;
    renderTarget(target, result.targetStatuses);
    renderWords(recognizedText, spokenWords, result.spokenStatuses);
    giveFeedback(target, result);
    speechStatus.textContent = 'Okuman değerlendirildi. Kırmızı kelimeleri tekrar çalışabilirsin.';
    if (fromSpeech && practice.dataset.audience === 'kids' && result.accuracy >= 80) {
      const reward = window.KuranAsistani?.awardKidsPractice?.(target.value, result.accuracy);
      if (reward?.awarded) speechStatus.textContent = 'Sesli okuma görevini tamamladın! XP kazandın.';
    }
  }

  function resetPractice() {
    stopSpeechRecognition();
    stopTargetAudio();
    const target = getCurrentTarget();
    currentTranscript = '';
    renderTarget(target);
    recognizedText.textContent = 'Okuman burada görünecek.';
    document.querySelector('#accuracy-value').textContent = '—';
    document.querySelector('#assessment-message').textContent = 'Hazır olduğunda oku; birlikte kontrol edelim.';
    setTips(['Hedefi tane tane oku; istersen doğrusunu dinleyerek başlayabilirsin.']);
    speechStatus.textContent = 'Yeni hedef seçildi. Hazır olduğunda sesli oku.';
    repeatButton.disabled = true;
    clearRecordedAudio();
    manualTranscript.value = '';
  }

  function clearRecordedAudio() {
    if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    recordedAudioUrl = '';
    recordedChunks = [];
    if (recordedAudio) {
      recordedAudio.pause();
      recordedAudio = null;
    }
  }

  function stopTargetAudio() {
    if (targetAudio) {
      targetAudio.pause();
      targetAudio.currentTime = 0;
      targetAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function resetRecordingControls(status) {
    recordingStarting = false;
    recordingActive = false;
    startButton.disabled = false;
    stopButton.disabled = true;
    if (status) speechStatus.textContent = status;
  }

  async function startSpeechRecognition() {
    if (recordingStarting || recordingActive) return;
    recordingStarting = true;
    startButton.disabled = true;
    stopButton.disabled = true;

    if (practice.dataset.audience === 'kids') window.KuranAsistani?.prepareKidsAudio?.();
    clearRecordedAudio();
    stopTargetAudio();
    repeatButton.disabled = true;

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      resetRecordingControls('Bu tarayıcı mikrofon kaydını desteklemiyor. Metni elle girebilirsin.');
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = [
        'audio/ogg;codecs=opus',
        'audio/ogg',
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ];
      const mimeType = preferredTypes.find((type) => MediaRecorder.isTypeSupported(type));
      mediaRecorder = new MediaRecorder(mediaStream, mimeType ? { mimeType } : undefined);
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunks.push(event.data);
      };
      mediaRecorder.onstop = () => {
        if (!recordedChunks.length) {
          speechStatus.textContent = 'Mikrofon kaydı alınamadı. Tekrar deneyin.';
          return;
        }
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const recording = new Blob(recordedChunks, { type: mimeType });
        recordedAudioUrl = URL.createObjectURL(recording);
        repeatButton.disabled = false;
        speechStatus.textContent = 'Kayıt hazır. Tekrar dinle düğmesiyle sesini dinleyebilirsin.';
      };
      mediaRecorder.start();
      recordingActive = true;
      recordingStarting = false;
      startButton.disabled = true;
      stopButton.disabled = false;

      if (!recognitionConstructor) {
        speechStatus.textContent = 'Konuşma tanıma desteklenmiyor; mikrofon kaydı başladı. Kayıt bitince elle metin girip değerlendirebilirsiniz.';
      } else {
      recognition = new recognitionConstructor();
      recognition.lang = 'ar-SA';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => {
        startButton.disabled = true;
        stopButton.disabled = false;
        speechStatus.textContent = 'Dinliyorum… hedef metni tane tane oku.';
      };
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0].transcript)
          .join(' ')
          .trim();
        if (transcript) evaluateTranscript(transcript, true);
        else speechStatus.textContent = 'Ses metne dönüştürülemedi. Biraz daha yakından ve yavaşça deneyin.';
      };
      recognition.onerror = (event) => {
        const messages = {
          'not-allowed': 'Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofon erişimine izin verin.',
          'service-not-allowed': 'Tarayıcı konuşma tanıma servisine izin vermedi.',
          'no-speech': 'Ses algılanmadı. Mikrofona yaklaşarak tekrar deneyin.',
          'language-not-supported': 'Bu tarayıcı ar-SA dilini desteklemiyor; metni elle girebilirsiniz.',
            network: 'Konuşma tanıma servisine bağlanılamadı. Bağlantınızı kontrol edin veya metni elle girin.',
        };
        const status = messages[event.error] || `Ses tanıma başarısız oldu (${event.error}). Metni elle girebilirsiniz.`;
        startButton.disabled = true;
        stopButton.disabled = false;
        speechStatus.textContent = `${status} Mikrofon kaydı aktif; Durdur’a basarak kaydı sonlandırabilirsiniz.`;
      };
      recognition.onend = () => {
        if (recordingActive) {
          speechStatus.textContent = 'Konuşma tanıma tamamlandı. Mikrofon kaydı devam ediyor; istediğinizde Durdur’a basın.';
        }
      };
      try {
        recognition.start();
      } catch (error) {
        console.warn('SpeechRecognition başlatılamadı; MediaRecorder kaydı devam ediyor.', error);
        speechStatus.textContent = 'Konuşma tanıma desteklenmiyor; mikrofon kaydı aktif. Okuyup Durdur’a basın.';
      }
      }

    } catch (error) {
      stopSpeechRecognition();
      console.warn('Ses tanıma başlatılamadı.', error);
      resetRecordingControls('Ses tanıma başlatılamadı. Mikrofon iznini ve HTTPS bağlantısını kontrol edin.');
    }
  }

  function stopRecording() {
    recordingStarting = false;
    recordingActive = false;
    if (mediaRecorder?.state !== 'inactive') {
      mediaRecorder.stop();
    }
    mediaStream?.getTracks().forEach((track) => track.stop());
    mediaStream = undefined;
  }

  function stopSpeechRecognition() {
    stopTargetAudio();
    if (recordedAudio) {
      recordedAudio.pause();
      recordedAudio.currentTime = 0;
    }
    if (recognition) {
      try {
        recognition.stop();
      } catch (error) {
        console.warn('Ses tanıma durdurulamadı.', error);
      }
      try {
        recognition.abort?.();
      } catch (error) {
        console.warn('Ses tanıma iptal edilemedi.', error);
      }
      recognition = undefined;
    }

    stopRecording();
    resetRecordingControls('Okuma kaydı durduruldu. İstersen tekrar dinleyebilirsin.');
  }

  function playRecordedAudio() {
    if (!recordedAudioUrl) {
      speechStatus.textContent = 'Henüz kaydedilmiş ses yok. Önce mikrofona basıp oku.';
      return;
    }
    if (recordedAudio) recordedAudio.pause();
    recordedAudio = new Audio(recordedAudioUrl);
    recordedAudio.onended = () => {
      speechStatus.textContent = 'Kaydını dinledin. İstersen tekrar okuyabilirsin.';
    };
    recordedAudio.onerror = () => {
      speechStatus.textContent = 'Kaydedilen ses oynatılamadı.';
    };
    recordedAudio.play().catch(() => {
      speechStatus.textContent = 'Kaydedilen ses oynatılamadı.';
    });
  }

  function getEveryAyahUrl(target) {
    if (target !== verse) return null;
    const surah = String(verse.surahNumber).padStart(3, '0');
    const ayah = String(verse.ayahNumber).padStart(3, '0');
    return `https://everyayah.com/data/Alafasy_128kbps/${surah}${ayah}.mp3`;
  }

  function speakArabic(text, target = getCurrentTarget()) {
    const everyAyahUrl = getEveryAyahUrl(target);
    if (everyAyahUrl) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (recordedAudio) recordedAudio.pause();
      stopTargetAudio();
      targetAudio = new Audio(everyAyahUrl);
      speechStatus.textContent = 'Seçili ayet gerçek hafız tilavetiyle dinletiliyor…';
      targetAudio.onended = () => {
        speechStatus.textContent = 'Ayet tilaveti tamamlandı.';
        targetAudio = null;
      };
      targetAudio.onerror = () => {
        speechStatus.textContent = 'Hafız tilaveti yüklenemedi. İnternet bağlantınızı kontrol edin.';
        targetAudio = null;
      };
      targetAudio.play().catch(() => {
        speechStatus.textContent = 'Hafız tilaveti başlatılamadı.';
      });
      return;
    }
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      speechStatus.textContent = 'Bu tarayıcı sesli okumayı desteklemiyor.';
      return;
    }
    stopTargetAudio();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.75;
    utterance.onerror = () => {
      speechStatus.textContent = 'Sesli okuma başlatılamadı; bu cihazda ar-SA sesi bulunmuyor olabilir.';
    };
    window.speechSynthesis.speak(utterance);
  }

  renderTarget(getCurrentTarget());
  select.addEventListener('change', resetPractice);
  startButton.addEventListener('click', startSpeechRecognition);
  stopButton.addEventListener('click', stopSpeechRecognition);
  repeatButton.addEventListener('click', playRecordedAudio);
  document.querySelector('#speak-target').addEventListener('click', () => speakArabic(getCurrentTarget().text));
  document.querySelector('#evaluate-manual').addEventListener('click', () => {
    if (!manualTranscript.value.trim()) {
      speechStatus.textContent = 'Değerlendirmek için önce Arapça metni girin.';
      manualTranscript.focus();
      return;
    }
    evaluateTranscript(manualTranscript.value);
  });

  if (!recognitionConstructor) {
    speechStatus.textContent = 'Bu tarayıcı ar-SA mikrofon tanımayı desteklemiyor; metni elle girerek devam edebilirsin.';
  }

  window.addEventListener('pagehide', stopSpeechRecognition);
}

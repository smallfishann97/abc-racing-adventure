// Extras Module: Cute BGM, Eye-Care Timer, Speech Recognition, Mistake Notebook & Certificate Generator

window.AppExtras = (() => {
  'use strict';

  // ================= 1. CUTE BGM SYNTHESIZER =================
  const BGM = (() => {
    let ctx = null;
    let playing = false;
    let timer = null;
    let step = 0;
    let track = 'race';

    const tracks = {
      race: {
        tempo: 230,
        wave: 'triangle',
        notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0]
      },
      musicbox: {
        tempo: 360,
        wave: 'sine',
        notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 0, 587.33, 739.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0]
      },
      carnival: {
        tempo: 260,
        wave: 'triangle',
        notes: [659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33, 659.25, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 523.25, 0]
      }
    };

    function playNote(freq, wave, durMs) {
      if (!freq) return;
      if (!ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ctx = new Ctx();
      }
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durMs / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durMs / 1000);
    }

    function tick() {
      if (!playing) return;
      const t = tracks[track] || tracks.race;
      playNote(t.notes[step % t.notes.length], t.wave, t.tempo * 0.9);
      step += 1;
      timer = setTimeout(tick, t.tempo);
    }

    return {
      toggle: () => {
        playing = !playing;
        clearTimeout(timer);
        if (playing) {
          step = 0;
          tick();
        }
        return playing;
      },
      setTrack: (name) => {
        track = name;
        step = 0;
      },
      isPlaying: () => playing
    };
  })();

  // ================= 2. EYE-CARE TIMER =================
  const EyeCare = (() => {
    let minutes = 20;
    let remainingSec = 20 * 60;
    let interval = null;

    function formatTime(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    }

    function updateBadge() {
      const badge = document.getElementById('eyecareBadge');
      if (!badge) return;
      badge.textContent = minutes === 0 ? '關閉' : formatTime(remainingSec);
    }

    function showModal() {
      const modal = document.getElementById('eyecareModal');
      if (modal) modal.classList.remove('hidden');
    }

    function start() {
      clearInterval(interval);
      if (minutes === 0) {
        updateBadge();
        return;
      }
      remainingSec = minutes * 60;
      updateBadge();
      interval = setInterval(() => {
        remainingSec -= 1;
        if (remainingSec <= 0) {
          clearInterval(interval);
          remainingSec = 0;
          updateBadge();
          showModal();
        } else {
          updateBadge();
        }
      }, 1000);
    }

    return {
      init: () => {
        const sel = document.getElementById('eyecareSelect');
        const closeBtn = document.getElementById('eyecareCloseBtn');
        if (sel) {
          sel.addEventListener('change', () => {
            minutes = Number(sel.value);
            start();
          });
        }
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            const modal = document.getElementById('eyecareModal');
            if (modal) modal.classList.add('hidden');
            start();
          });
        }
        start();
      }
    };
  })();

  // ================= 3. SPEECH RECOGNITION (ORAL PRACTICE) =================
  const VoiceMic = (() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    function normalize(str) {
      return String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\bwhats\b/g, 'what is')
        .replace(/\bits\b/g, 'it is')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function isMatch(heard, target) {
      const h = normalize(heard);
      const t = normalize(target);
      if (!h) return false;
      if (h.includes(t) || t.includes(h)) return true;
      const tWords = t.split(' ').filter(w => w.length > 1);
      if (tWords.length === 0) return false;
      const hits = tWords.filter(w => h.includes(w));
      return hits.length / tWords.length >= 0.6;
    }

    return {
      isSupported: () => Boolean(SR),
      listen: (targetPhrase, callbacks) => {
        if (!SR) {
          if (callbacks.onUnsupported) callbacks.onUnsupported();
          return;
        }
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 3;

        if (callbacks.onStart) callbacks.onStart();

        rec.onresult = (event) => {
          const results = Array.from(event.results[0] || []).map(r => r.transcript);
          const matched = results.some(txt => isMatch(txt, targetPhrase));
          if (callbacks.onResult) callbacks.onResult(matched, results[0] || '');
        };
        rec.onerror = (event) => {
          if (callbacks.onError) callbacks.onError(event.error);
        };
        rec.onend = () => {
          if (callbacks.onEnd) callbacks.onEnd();
        };
        try {
          rec.start();
        } catch (err) {
          if (callbacks.onError) callbacks.onError('busy');
        }
      }
    };
  })();

  // ================= 4. PERSISTENT MISTAKE NOTEBOOK =================
  const Mistakes = (() => {
    const KEY = 'unit3_mistakes_v1';

    function load() {
      try {
        return JSON.parse(localStorage.getItem(KEY) || '[]');
      } catch {
        return [];
      }
    }

    function save(list) {
      localStorage.setItem(KEY, JSON.stringify(list));
      updateBadge(list.length);
    }

    function updateBadge(count) {
      const badge = document.getElementById('mistakeNavBadge');
      if (!badge) return;
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    }

    return {
      getAll: () => load(),
      add: (entry) => {
        const list = load();
        if (!list.some(item => item.prompt === entry.prompt)) {
          list.unshift({
            id: entry.id || ('m_' + Date.now()),
            category: entry.category || '錯題複習',
            prompt: entry.prompt,
            answerText: entry.answerText,
            explain: entry.explain || '',
            audio: entry.audio || ''
          });
          save(list.slice(0, 40));
        }
      },
      remove: (promptText) => {
        const list = load().filter(item => item.prompt !== promptText);
        save(list);
      },
      clear: () => save([]),
      syncBadge: () => updateBadge(load().length)
    };
  })();

  // ================= 5. CHAMPION CERTIFICATE GENERATOR =================
  const Certificate = (() => {
    function draw(canvas, studentName, stars, carName) {
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;

      // Warm cream gradient background
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#fffdf5');
      grad.addColorStop(0.55, '#fef4d2');
      grad.addColorStop(1, '#e4f8ec');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Outer golden & espresso double frame
      ctx.strokeStyle = '#5c4033';
      ctx.lineWidth = 14;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = '#f2a43b';
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 10]);
      ctx.strokeRect(48, 48, W - 96, H - 96);
      ctx.setLineDash([]);

      // Top ribbon
      ctx.fillStyle = '#52b079';
      ctx.fillRect(280, 74, W - 560, 56);
      ctx.strokeStyle = '#5c4033';
      ctx.lineWidth = 4;
      ctx.strokeRect(280, 74, W - 560, 56);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏆 ABC 萌車大冒險 · 榮譽冠軍獎狀 🏆', W / 2, 112);

      // Main Title
      ctx.fillStyle = '#5a4031';
      ctx.font = '900 54px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
      ctx.fillText('Unit 3 英文賽車小達人', W / 2, 210);

      // Student Name
      const displayName = (studentName || '勇敢小車手').trim();
      ctx.fillStyle = '#c97b18';
      ctx.font = '900 62px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
      ctx.fillText(displayName, W / 2, 320);

      ctx.strokeStyle = '#f2a43b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 220, 342);
      ctx.lineTo(W / 2 + 220, 342);
      ctx.stroke();

      // Praise Body
      ctx.fillStyle = '#5a4031';
      ctx.font = 'bold 30px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
      ctx.fillText('恭喜完成國小英語 Unit 3 "What\'s This?" 賽車學習挑戰！', W / 2, 420);
      ctx.fillText(`駕駛愛車「${carName}」，累計收集了 ⭐ ${stars} 顆榮譽星星！`, W / 2, 474);

      // Cute Medal Badge
      ctx.beginPath();
      ctx.arc(W / 2, 600, 72, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd57e';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#5c4033';
      ctx.stroke();

      ctx.fillStyle = '#c97b18';
      ctx.font = '900 34px "Fredoka", sans-serif';
      ctx.fillText('GOOD', W / 2, 595);
      ctx.fillText('JOB!', W / 2, 632);

      // Date & Footer
      const today = new Date();
      const dateStr = `${today.getFullYear()} / ${today.getMonth() + 1} / ${today.getDate()}`;
      ctx.fillStyle = '#785946';
      ctx.font = 'bold 24px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
      ctx.fillText(`頒發日期：${dateStr}　｜　Unit 3: What's This? 互動學習樂園`, W / 2, 755);
    }

    return { draw };
  })();

  // Detect LINE / FB / IG in-app browser and show friendly tip banner
  document.addEventListener('DOMContentLoaded', () => {
    const ua = navigator.userAgent || '';
    const isInApp = /Line\/|FBAN|FBAV|Instagram/i.test(ua);
    const banner = document.getElementById('inapp-browser-banner');
    const closeBtn = document.getElementById('closeInappBannerBtn');
    if (isInApp && banner) {
      banner.classList.remove('hidden');
    }
    if (closeBtn && banner) {
      closeBtn.addEventListener('click', () => banner.classList.add('hidden'));
    }
  });

  // Register PWA Service Worker when served over http/https
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  return { BGM, EyeCare, VoiceMic, Mistakes, Certificate };
})();

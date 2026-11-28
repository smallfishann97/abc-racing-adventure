// Unit 3: What's This? — Interactive Learning Application

(() => {
  'use strict';

  // ================= STATE =================
  const state = {
    slowSpeed: false,
    sfxEnabled: true,
    stars: Number(localStorage.getItem('unit3_stars') || 0),
    selectedCarId: localStorage.getItem('unit3_car') || 'orange-turbo',
    selectedTheme: localStorage.getItem('unit3_theme') || 'meadow',
    selectedNitro: localStorage.getItem('unit3_nitro') || 'fire',
    race: {
      track: 'mix',
      goal: 8,
      playerPos: 0,
      rivalPos: 0,
      combo: 0,
      pkTurn: 1,
      locked: false,
      wrongCount: 0
    },
    flashcardMode: false,
    fcIndex: 0,
    simDist: 'this',
    simItemId: 'eraser',
    selectedMatchWord: null,
    matchedWords: {},
    storyPlaying: false,
    storyHideZh: false,
    orderPicks: [],
    songPlaying: false,
    activeBookPart: 'isbn',
    phonicsCheckPair: null,
    phonicsCheckAnswered: false,
    quizMode: 'exam',
    quizScore: 0,
    quizCount: 0,
    quizCurrent: null,
    quizLocked: false,
    spellTyped: [],
    exam: {
      category: 'all',
      questions: [],
      index: 0,
      records: [],
      isRetry: false
    }
  };

  let audioCtx = null;
  let preferredVoice = null;
  let songTimers = [];

  // ================= SPEECH & AUDIO =================
  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    preferredVoice =
      voices.find(v => v.lang === 'en-US' && /Google|Samantha|Microsoft Aria|Microsoft Jenny|Natural/i.test(v.name)) ||
      voices.find(v => v.lang === 'en-US') ||
      voices.find(v => v.lang.startsWith('en')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.storyPlaying = false;
    stopSongPlayback();
  }

  function speak(text, onEnd) {
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器不支援語音朗讀功能');
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    if (preferredVoice) utter.voice = preferredVoice;
    utter.rate = state.slowSpeed ? 0.68 : 0.94;
    utter.pitch = 1.05;
    utter.onend = () => { if (onEnd) onEnd(); };
    utter.onerror = () => { if (onEnd) onEnd(); };
    window.speechSynthesis.speak(utter);
  }

  function speakAsync(text) {
    return new Promise(resolve => speak(text, resolve));
  }

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', startOffset = 0, gainVal = 0.14) {
    if (!state.sfxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startOffset);
    osc.stop(ctx.currentTime + startOffset + duration);
  }

  function playSfx(kind) {
    if (!state.sfxEnabled) return;
    if (kind === 'click') {
      playTone(540, 0.08, 'triangle', 0, 0.1);
    } else if (kind === 'correct') {
      playTone(523.25, 0.12, 'triangle', 0, 0.15);
      playTone(659.25, 0.14, 'triangle', 0.1, 0.15);
      playTone(783.99, 0.22, 'triangle', 0.2, 0.16);
    } else if (kind === 'wrong') {
      playTone(260, 0.16, 'sawtooth', 0, 0.09);
      playTone(200, 0.22, 'sawtooth', 0.14, 0.09);
    } else if (kind === 'fanfare') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.22, 'triangle', i * 0.11, 0.16);
      });
    }
  }

  // ================= UI HELPERS =================
  function addStars(amount = 1) {
    state.stars += amount;
    localStorage.setItem('unit3_stars', String(state.stars));
    const el = document.getElementById('starCount');
    el.textContent = state.stars;
    const counter = el.parentElement;
    counter.classList.remove('pop');
    void counter.offsetWidth;
    counter.classList.add('pop');
    renderGarage();
  }

  function showFloatingFx(text) {
    const layer = document.getElementById('floating-fx-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.textContent = text;
    el.style.left = (42 + Math.random() * 16) + 'vw';
    el.style.top = '42vh';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1550);
  }

  let streakTimer = null;
  function showStreakBanner(combo) {
    if (combo < 2) return;
    const banner = document.getElementById('streak-toast-banner');
    if (!banner) return;
    banner.textContent = `🔥 氮氣連勝 ${combo} 題！太神啦！`;
    banner.classList.remove('hidden');
    clearTimeout(streakTimer);
    streakTimer = setTimeout(() => banner.classList.add('hidden'), 1900);
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function launchConfetti() {
    const layer = document.getElementById('confettiLayer');
    const colors = ['#FF7A2F', '#FFD166', '#38BDF8', '#10B981', '#EC4899', '#8B5CF6'];
    for (let i = 0; i < 32; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.top = '-10px';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.35) + 's';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 1700);
    }
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Non-repeating shuffled deck queue (prevents duplicate / back-to-back repeats)
  const deckQueues = {};
  const deckLastItem = {};
  function drawFromDeck(key, sourceArray) {
    if (!deckQueues[key] || deckQueues[key].length === 0) {
      let fresh = shuffle(sourceArray);
      if (fresh.length > 1 && deckLastItem[key] && fresh[0] === deckLastItem[key]) {
        const swapIdx = 1 + Math.floor(Math.random() * (fresh.length - 1));
        [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
      }
      deckQueues[key] = fresh;
    }
    const picked = deckQueues[key].shift();
    deckLastItem[key] = picked;
    return picked;
  }
  function resetRaceDecks() {
    ['race_stationery', 'race_aan', 'race_phonics', 'race_exam', 'race_speaking', 'race_mix_modes'].forEach(k => {
      delete deckQueues[k];
    });
  }

  // ================= NAVIGATION & HEADER =================
  function initHeaderAndNav() {
    document.getElementById('starCount').textContent = state.stars;

    // Tab switching
    const tabs = document.querySelectorAll('.nav-tab');
    const panels = document.querySelectorAll('.tab-panel');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        playSfx('click');
        stopSpeaking();
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
      });
    });

    // Brand click -> Race tab
    document.getElementById('brandHome').addEventListener('click', () => {
      document.querySelector('.nav-tab[data-tab="race"]').click();
    });

    // Four-level font size switcher (Math Adventure Island signature)
    const savedFs = localStorage.getItem('unit3_fontsize') || 'md';
    document.documentElement.setAttribute('data-font-size', savedFs);
    document.querySelectorAll('.fs-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.fs === savedFs);
      btn.addEventListener('click', () => {
        playSfx('click');
        const fs = btn.dataset.fs;
        document.documentElement.setAttribute('data-font-size', fs);
        localStorage.setItem('unit3_fontsize', fs);
        document.querySelectorAll('.fs-btn').forEach(b => b.classList.toggle('active', b.dataset.fs === fs));
      });
    });

    // Speed toggle
    const speedBtn = document.getElementById('speedToggleBtn');
    speedBtn.addEventListener('click', () => {
      state.slowSpeed = !state.slowSpeed;
      document.getElementById('speedIcon').textContent = state.slowSpeed ? '🐢' : '🐇';
      document.getElementById('speedLabel').textContent = state.slowSpeed ? '慢速跟讀' : '正常語速';
      playSfx('click');
      showToast(state.slowSpeed ? '已切換為慢速朗讀，適合初學跟讀 🐢' : '已切換為正常語速 🐇');
    });

    // SFX toggle
    const sfxBtn = document.getElementById('sfxToggleBtn');
    sfxBtn.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      document.getElementById('sfxIcon').textContent = state.sfxEnabled ? '🔔' : '🔕';
      sfxBtn.querySelector('span:last-child').textContent = state.sfxEnabled ? '音效開' : '音效關';
    });

    // BGM & Eye-Care & Mistake Badge (Extras)
    if (window.AppExtras) {
      const bgmBtn = document.getElementById('bgmToggleBtn');
      const bgmSel = document.getElementById('bgmTrackSelect');
      if (bgmBtn) {
        bgmBtn.addEventListener('click', () => {
          const on = window.AppExtras.BGM.toggle();
          bgmBtn.textContent = on ? '🎵 音樂開' : '🎵 音樂關';
        });
      }
      if (bgmSel) {
        bgmSel.addEventListener('change', () => {
          window.AppExtras.BGM.setTrack(bgmSel.value);
        });
      }
      window.AppExtras.EyeCare.init();
      window.AppExtras.Mistakes.syncBadge();
    }
  }

  // ================= TAB 1: WORDS =================
  function renderWordsTab() {
    const grid = document.getElementById('stationeryGrid');
    grid.innerHTML = '';

    UNIT3_DATA.stationery.forEach(item => {
      const card = document.createElement('div');
      card.className = 'word-card';
      card.dataset.id = item.id;
      card.style.setProperty('--card-accent', item.color);
      card.innerHTML = `
        <div class="word-svg-box" style="background:${item.bg}">${item.svg}</div>
        <div class="word-phrase en-font">
          <span class="article-tag article-${item.article}">${item.article}</span>${item.word}
        </div>
        <div class="word-phonetic">${item.phonetic}</div>
        <div class="word-zh">${item.zh}</div>
        <div class="word-card-actions">
          <button class="mini-speak-btn primary" data-say="${item.phrase}">🔊 單字</button>
          <button class="mini-speak-btn" data-say="${item.sentence}">💬 例句</button>
        </div>
      `;

      card.addEventListener('click', e => {
        const btn = e.target.closest('button');
        const text = btn ? btn.dataset.say : item.phrase;
        highlightCard(card);
        speak(text);
      });
      grid.appendChild(card);
    });

    // Core words
    const coreGrid = document.getElementById('coreWordsGrid');
    coreGrid.innerHTML = UNIT3_DATA.coreWords.map(cw => `
      <div class="core-card" data-say="${cw.word === 'a / an' ? 'a, an' : cw.word}">
        <div class="core-icon">${cw.icon}</div>
        <div>
          <div class="core-word en-font">${cw.word}</div>
          <div class="core-zh">${cw.zh}</div>
          <div class="core-ex en-font">${cw.example}</div>
        </div>
      </div>
    `).join('');
    coreGrid.querySelectorAll('.core-card').forEach(el => {
      el.addEventListener('click', () => {
        playSfx('click');
        speak(el.dataset.say);
      });
    });

    // Daily talk
    const talkGrid = document.getElementById('dailyTalkGrid');
    talkGrid.innerHTML = UNIT3_DATA.dailyTalk.map(dt => `
      <div class="talk-card" data-say="${dt.en}">
        <span class="talk-icon">${dt.icon}</span>
        <div>
          <div class="talk-en en-font">${dt.en}</div>
          <div class="talk-zh">${dt.zh}</div>
        </div>
      </div>
    `).join('');
    talkGrid.querySelectorAll('.talk-card').forEach(el => {
      el.addEventListener('click', () => {
        playSfx('click');
        speak(el.dataset.say);
      });
    });

    // Play all stationery words sequentially
    document.getElementById('playAllWordsBtn').addEventListener('click', async () => {
      stopSpeaking();
      const cards = document.querySelectorAll('#stationeryGrid .word-card');
      for (let i = 0; i < UNIT3_DATA.stationery.length; i++) {
        const item = UNIT3_DATA.stationery[i];
        if (cards[i]) highlightCard(cards[i]);
        await speakAsync(item.phrase);
        await new Promise(r => setTimeout(r, 320));
      }
    });

    // Flashcard mode toggle
    const toggleBtn = document.getElementById('toggleFlashcardBtn');
    const fcStage = document.getElementById('flashcardStage');
    toggleBtn.addEventListener('click', () => {
      playSfx('click');
      state.flashcardMode = !state.flashcardMode;
      grid.classList.toggle('hidden', state.flashcardMode);
      fcStage.classList.toggle('hidden', !state.flashcardMode);
      toggleBtn.textContent = state.flashcardMode ? '📋 回到單字總覽' : '🃏 切換翻轉閃卡';
      if (state.flashcardMode) updateFlashcard();
    });

    // Flashcard controls
    const fcWrap = document.getElementById('flashcardWrap');
    const fcInner = document.getElementById('flashcardInner');
    fcWrap.addEventListener('click', () => {
      playSfx('click');
      fcInner.classList.toggle('flipped');
      if (fcInner.classList.contains('flipped')) {
        speak(UNIT3_DATA.stationery[state.fcIndex].phrase);
      }
    });
    document.getElementById('fcPrevBtn').addEventListener('click', () => {
      playSfx('click');
      state.fcIndex = (state.fcIndex - 1 + UNIT3_DATA.stationery.length) % UNIT3_DATA.stationery.length;
      updateFlashcard();
    });
    document.getElementById('fcNextBtn').addEventListener('click', () => {
      playSfx('click');
      state.fcIndex = (state.fcIndex + 1) % UNIT3_DATA.stationery.length;
      updateFlashcard();
    });
    document.getElementById('fcSpeakBtn').addEventListener('click', () => {
      const item = UNIT3_DATA.stationery[state.fcIndex];
      speak(`${item.phrase}. ${item.sentence}`);
    });
  }

  function highlightCard(card) {
    document.querySelectorAll('.word-card.speaking').forEach(c => c.classList.remove('speaking'));
    card.classList.add('speaking');
    setTimeout(() => card.classList.remove('speaking'), 1100);
  }

  function updateFlashcard() {
    const item = UNIT3_DATA.stationery[state.fcIndex];
    document.getElementById('flashcardInner').classList.remove('flipped');
    document.getElementById('flashcardProgress').textContent = `${state.fcIndex + 1} / ${UNIT3_DATA.stationery.length}`;
    document.getElementById('fcSvg').innerHTML = item.svg;
    document.getElementById('fcPhrase').textContent = item.phrase;
    document.getElementById('fcPhonetic').textContent = item.phonetic;
    document.getElementById('fcZh').textContent = item.zh;
    document.getElementById('fcSentence').textContent = item.sentence;
  }

  // ================= TAB 2: GRAMMAR & SIMULATOR =================
  function renderGrammarTab() {
    // Distance toggle
    document.querySelectorAll('.distance-toggle .toggle-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        document.querySelectorAll('.distance-toggle .toggle-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.simDist = btn.dataset.dist;
        updateSimulator();
        speak(state.simDist === 'this' ? "What's this?" : "What's that?");
      });
    });

    // Item selector pills
    const pillsWrap = document.getElementById('simItemPills');
    pillsWrap.innerHTML = UNIT3_DATA.stationery.map(item => `
      <button class="sim-pill ${item.id === state.simItemId ? 'active' : ''}" data-id="${item.id}">
        ${item.phrase}
      </button>
    `).join('');
    pillsWrap.querySelectorAll('.sim-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        state.simItemId = btn.dataset.id;
        pillsWrap.querySelectorAll('.sim-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updateSimulator();
        const item = UNIT3_DATA.stationery.find(s => s.id === state.simItemId);
        speak(item.sentence);
      });
    });

    document.getElementById('simQuestionBtn').addEventListener('click', () => {
      speak(state.simDist === 'this' ? "What's this?" : "What's that?");
    });
    document.getElementById('simAnswerBtn').addEventListener('click', () => {
      const item = UNIT3_DATA.stationery.find(s => s.id === state.simItemId);
      speak(item.sentence);
    });
    document.getElementById('simPlayDialogBtn').addEventListener('click', async () => {
      const q = state.simDist === 'this' ? "What's this?" : "What's that?";
      const item = UNIT3_DATA.stationery.find(s => s.id === state.simItemId);
      await speakAsync(q);
      await new Promise(r => setTimeout(r, 300));
      await speakAsync(item.sentence);
    });

    updateSimulator();

    // Kung Fu Abu a / an examples
    const exGrid = document.getElementById('aanExamplesGrid');
    const textbookExamples = UNIT3_DATA.aAnWords.filter(w =>
      ['book', 'cat', 'duck', 'pencil', 'ruler', 'apple', 'insect', 'ox', 'eraser', 'umbrella'].includes(w.word)
    );
    exGrid.innerHTML = textbookExamples.map(w => `
      <button class="aan-chip" data-say="${w.article} ${w.word}">
        <span>${w.icon}</span>
        <span class="en-font"><span class="art-${w.article}">${w.article}</span> ${w.word}</span>
      </button>
    `).join('');
    exGrid.querySelectorAll('.aan-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        playSfx('click');
        speak(chip.dataset.say);
      });
    });

    // p.52 Read and Match mini-game
    initMatchGame();
    document.getElementById('resetMatchBtn').addEventListener('click', () => {
      playSfx('click');
      initMatchGame();
    });
  }

  function updateSimulator() {
    const stage = document.getElementById('simulatorStage');
    const item = UNIT3_DATA.stationery.find(s => s.id === state.simItemId);
    const isNear = state.simDist === 'this';

    stage.classList.toggle('far-mode', !isNear);
    document.getElementById('simQuestionText').textContent = isNear ? "What's this?" : "What's that?";
    document.getElementById('simQuestionZh').textContent = isNear ? '這是什麼？' : '那是什麼？';
    document.getElementById('pointerArrow').textContent = isNear ? '👆' : '👉 ┄┄┄ 👉';
    document.getElementById('pointerLabel').textContent = isNear ? '就在手邊（近距離）' : '在遠方（遠距離）';
    document.getElementById('simItemSvg').innerHTML = item.svg;
    document.getElementById('simAnswerText').textContent = item.sentence;
    document.getElementById('simAnswerZh').textContent = item.sentenceZh;
  }

  function initMatchGame() {
    state.selectedMatchWord = null;
    state.matchedWords = {};
    document.getElementById('bucketAItems').innerHTML = '';
    document.getElementById('bucketAnItems').innerHTML = '';
    document.getElementById('matchFeedback').textContent = '👇 先點一個下方的綠色單字卡！';

    const bank = document.getElementById('matchWordBank');
    bank.innerHTML = UNIT3_DATA.p52MatchWords.map(w => `
      <button class="match-word-btn" data-word="${w.word}" data-article="${w.article}">
        <span>${w.icon}</span>
        <span>${w.word}</span>
      </button>
    `).join('');

    bank.querySelectorAll('.match-word-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        bank.querySelectorAll('.match-word-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedMatchWord = btn.dataset.word;
        speak(btn.dataset.word);
        document.getElementById('matchFeedback').textContent = `已選擇 "${btn.dataset.word}"，請點上面的 a 或 an！`;
      });
    });

    ['bucketA', 'bucketAn'].forEach(id => {
      const bucket = document.getElementById(id);
      bucket.onclick = () => {
        if (!state.selectedMatchWord) {
          showToast('請先點選下方的單字卡喔！');
          return;
        }
        const wordObj = UNIT3_DATA.p52MatchWords.find(w => w.word === state.selectedMatchWord);
        const chosen = bucket.dataset.article;
        const fb = document.getElementById('matchFeedback');

        if (wordObj.article === chosen) {
          playSfx('correct');
          speak(`${wordObj.article} ${wordObj.word}`);
          state.matchedWords[wordObj.word] = true;
          const btn = bank.querySelector(`.match-word-btn[data-word="${wordObj.word}"]`);
          btn.classList.remove('selected');
          btn.classList.add('done');

          const pill = document.createElement('span');
          pill.className = 'matched-pill';
          pill.textContent = `${wordObj.icon} ${wordObj.article} ${wordObj.word}`;
          document.getElementById(chosen === 'a' ? 'bucketAItems' : 'bucketAnItems').appendChild(pill);

          state.selectedMatchWord = null;
          fb.style.color = '#059669';
          fb.textContent = `答對了！${wordObj.article} ${wordObj.word} (${wordObj.zh}) 🎉`;

          if (Object.keys(state.matchedWords).length === UNIT3_DATA.p52MatchWords.length) {
            playSfx('fanfare');
            addStars(2);
            launchConfetti();
            fb.textContent = '太棒了！課本 p.52 配對全部完成！獲得 ⭐⭐';
          }
        } else {
          playSfx('wrong');
          fb.style.color = '#DC2626';
          const first = wordObj.word[0];
          fb.textContent = `再想一下喔！"${wordObj.word}" 是「${first}」開頭，看看是不是母音 a, e, i, o, u？`;
        }
      };
    });
  }

  // ================= TAB 3: PHONICS =================
  function renderPhonicsTab() {
    const grid = document.getElementById('phonicsGrid');
    grid.innerHTML = UNIT3_DATA.phonics.map(p => `
      <div class="phonics-card" style="border-top: 6px solid ${p.color}">
        <div class="phonics-top">
          <div class="letter-lines" style="color:${p.color}" data-chant="${p.chant}" title="點擊聽字母發音口訣">
            ${p.upper} ${p.lower}
          </div>
          <div class="phonics-sound-info">
            <span class="sound-badge" style="background:${p.color}">${p.sound}</span>
            <div class="sound-tip">${p.soundTip}</div>
          </div>
        </div>
        <div class="phonics-words-row">
          ${p.words.map(w => `
            <button class="phonics-word-btn" data-say="${w.word}">
              <span class="pw-icon">${w.icon}</span>
              <span class="pw-en en-font"><span style="color:${p.color}">${w.word[0]}</span>${w.word.slice(1)}</span>
              <span class="pw-zh">${w.zh}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.letter-lines').forEach(el => {
      el.addEventListener('click', () => {
        playSfx('click');
        speak(el.dataset.chant);
      });
    });
    grid.querySelectorAll('.phonics-word-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        speak(btn.dataset.say);
      });
    });

    document.getElementById('playAllPhonicsBtn').addEventListener('click', async () => {
      stopSpeaking();
      for (const p of UNIT3_DATA.phonics) {
        await speakAsync(p.chant);
        await new Promise(r => setTimeout(r, 350));
      }
    });

    // Listen and Check O / X
    setupPhonicsCheck();
    document.getElementById('newPhonicsCheckBtn').addEventListener('click', () => {
      playSfx('click');
      setupPhonicsCheck();
    });
    document.getElementById('playPhonicsPairBtn').addEventListener('click', async () => {
      if (!state.phonicsCheckPair) return;
      const [w1, w2] = state.phonicsCheckPair.words;
      await speakAsync(w1.word);
      await new Promise(r => setTimeout(r, 450));
      await speakAsync(w2.word);
    });

    ['chooseOBtn', 'chooseXBtn'].forEach(id => {
      document.getElementById(id).addEventListener('click', e => {
        if (state.phonicsCheckAnswered) return;
        state.phonicsCheckAnswered = true;
        const pickedSame = e.currentTarget.dataset.ans === 'same';
        const isCorrect = pickedSame === state.phonicsCheckPair.isSame;
        const resEl = document.getElementById('phonicsCheckResult');
        const [w1, w2] = state.phonicsCheckPair.words;

        if (isCorrect) {
          playSfx('correct');
          addStars(1);
          resEl.style.color = '#059669';
          resEl.textContent = `答對了！⭐ 兩個字是 ${w1.icon} ${w1.word} 和 ${w2.icon} ${w2.word}（字首音${state.phonicsCheckPair.isSame ? '相同' : '不同'}）`;
        } else {
          playSfx('wrong');
          resEl.style.color = '#DC2626';
          resEl.textContent = `可惜差一點！兩個字是 ${w1.icon} ${w1.word} 和 ${w2.icon} ${w2.word}（字首音${state.phonicsCheckPair.isSame ? '相同' : '不同'}）`;
        }
      });
    });
  }

  function setupPhonicsCheck() {
    const allPhonicsWords = UNIT3_DATA.phonics.flatMap(p =>
      p.words.map(w => ({ ...w, letter: p.upper }))
    );
    const makeSame = Math.random() < 0.5;
    let w1, w2;
    if (makeSame) {
      const group = UNIT3_DATA.phonics[Math.floor(Math.random() * UNIT3_DATA.phonics.length)];
      w1 = { ...group.words[0], letter: group.upper };
      w2 = { ...group.words[1], letter: group.upper };
    } else {
      const shuffled = shuffle(allPhonicsWords);
      w1 = shuffled[0];
      w2 = shuffled.find(w => w.letter !== w1.letter);
    }
    state.phonicsCheckPair = { words: [w1, w2], isSame: w1.letter === w2.letter };
    state.phonicsCheckAnswered = false;
    document.getElementById('phonicsCheckResult').textContent = '👆 請先按上方紫色的按鈕聽兩個單字！';
    document.getElementById('phonicsCheckResult').style.color = '#475569';
  }

  // ================= TAB 4: STORY & SONG =================
  function renderStoryTab() {
    const list = document.getElementById('storyList');
    list.innerHTML = UNIT3_DATA.storyLines.map(line => `
      <div class="story-line-card" data-num="${line.num}">
        <span class="story-num">${line.num}</span>
        <span class="story-avatar">${line.avatar}</span>
        <div class="story-content">
          <div class="story-meta">
            <strong style="color:${line.color}">${line.speaker}</strong>
            <span>· ${line.scene}</span>
          </div>
          <div class="story-en en-font">${line.en}</div>
          <div class="story-zh">${line.zh}</div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.story-line-card').forEach(card => {
      card.addEventListener('click', () => {
        const line = UNIT3_DATA.storyLines.find(l => l.num === Number(card.dataset.num));
        list.querySelectorAll('.story-line-card').forEach(c => c.classList.remove('active-line'));
        card.classList.add('active-line');
        speak(line.en);
      });
    });

    // Play All Story
    const playAllBtn = document.getElementById('playStoryAllBtn');
    playAllBtn.addEventListener('click', async () => {
      if (state.storyPlaying) {
        stopSpeaking();
        playAllBtn.textContent = '▶️ 連續播放故事';
        return;
      }
      state.storyPlaying = true;
      playAllBtn.textContent = '⏹️ 停止播放';
      for (const line of UNIT3_DATA.storyLines) {
        if (!state.storyPlaying) break;
        const card = list.querySelector(`.story-line-card[data-num="${line.num}"]`);
        list.querySelectorAll('.story-line-card').forEach(c => c.classList.remove('active-line'));
        card.classList.add('active-line');
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        await speakAsync(line.en);
        await new Promise(r => setTimeout(r, 320));
      }
      state.storyPlaying = false;
      playAllBtn.textContent = '▶️ 連續播放故事';
    });

    // Hide/Show Chinese
    const toggleZhBtn = document.getElementById('toggleStoryZhBtn');
    toggleZhBtn.addEventListener('click', () => {
      playSfx('click');
      state.storyHideZh = !state.storyHideZh;
      list.classList.toggle('hide-zh', state.storyHideZh);
      toggleZhBtn.textContent = state.storyHideZh ? '👁️ 顯示中文翻譯' : '👁️ 隱藏中文翻譯';
    });

    // Story Order Challenge (p.43)
    renderStoryOrder();
    document.getElementById('resetOrderBtn').addEventListener('click', () => {
      playSfx('click');
      renderStoryOrder();
    });

    // Song Lyrics (p.47)
    const lyricsWrap = document.getElementById('songLyrics');
    lyricsWrap.innerHTML = UNIT3_DATA.song.lines.map((l, idx) => `
      <div class="lyric-line" data-idx="${idx}">
        <span class="lyric-en en-font">🎵 ${l.en}</span>
        <span class="lyric-zh">${l.zh}</span>
      </div>
    `).join('');
    lyricsWrap.querySelectorAll('.lyric-line').forEach(el => {
      el.addEventListener('click', () => {
        const line = UNIT3_DATA.song.lines[Number(el.dataset.idx)];
        speak(line.en);
      });
    });

    document.getElementById('readSongLyricsBtn').addEventListener('click', async () => {
      stopSpeaking();
      const lines = document.querySelectorAll('#songLyrics .lyric-line');
      for (let i = 0; i < UNIT3_DATA.song.lines.length; i++) {
        lines.forEach(l => l.classList.remove('singing'));
        lines[i].classList.add('singing');
        await speakAsync(UNIT3_DATA.song.lines[i].en);
        await new Promise(r => setTimeout(r, 200));
      }
      lines.forEach(l => l.classList.remove('singing'));
    });

    document.getElementById('playSongMelodyBtn').addEventListener('click', () => {
      if (state.songPlaying) {
        stopSongPlayback();
        return;
      }
      playSongMelody();
    });
  }

  function renderStoryOrder() {
    state.orderPicks = [];
    const grid = document.getElementById('storyOrderGrid');
    const fb = document.getElementById('orderFeedback');
    fb.textContent = '';

    // Display in textbook order: a (2), b (3), c (1)
    const cardsOrder = [
      UNIT3_DATA.storyOrder.find(o => o.id === 'a'),
      UNIT3_DATA.storyOrder.find(o => o.id === 'b'),
      UNIT3_DATA.storyOrder.find(o => o.id === 'c')
    ];

    grid.innerHTML = cardsOrder.map(item => `
      <div class="order-card" data-id="${item.id}" data-order="${item.order}">
        <div class="order-badge">?</div>
        <div class="order-icon">${item.icon}</div>
        <div class="order-title">${item.title}</div>
        <div class="order-desc">${item.desc}</div>
      </div>
    `).join('');

    grid.querySelectorAll('.order-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        if (state.orderPicks.includes(id)) return;
        playSfx('click');
        state.orderPicks.push(id);
        card.classList.add('picked');
        card.querySelector('.order-badge').textContent = state.orderPicks.length;

        if (state.orderPicks.length === 3) {
          const isRight = state.orderPicks.join('') === 'cab';
          if (isRight) {
            playSfx('fanfare');
            addStars(2);
            launchConfetti();
            fb.style.color = '#059669';
            fb.textContent = '完全正確！1. 賣場採購 → 2. 打包裝箱 → 3. 送到非洲小朋友手上！⭐⭐';
          } else {
            playSfx('wrong');
            fb.style.color = '#DC2626';
            fb.textContent = '順序有一點點不對喔！提示：先去賣場買文具，再打包裝箱，最後送到非洲！請按「重新排列」再試一次。';
          }
        }
      });
    });
  }

  function stopSongPlayback() {
    state.songPlaying = false;
    songTimers.forEach(t => clearTimeout(t));
    songTimers = [];
    const btn = document.getElementById('playSongMelodyBtn');
    if (btn) btn.textContent = '🎹 播放旋律＋歌詞';
    document.querySelectorAll('#songLyrics .lyric-line').forEach(l => l.classList.remove('singing'));
  }

  function playSongMelody() {
    if (!state.sfxEnabled) {
      showToast('請先開啟右上角的「音效開」才能聽旋律喔！');
      return;
    }
    stopSpeaking();
    state.songPlaying = true;
    const btn = document.getElementById('playSongMelodyBtn');
    btn.textContent = '⏹️ 停止旋律';

    // Ten Little Indians melody in C major (Hz, beats)
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00, A4 = 440.00, G3 = 196.00;
    const melody = [
      // Line 0: What's this? What's this?
      { line: 0, notes: [[C4, 0.5], [C4, 0.5], [C4, 0.5], [C4, 0.5]] },
      // Line 1: It's a pencil!
      { line: 1, notes: [[E4, 0.5], [G4, 0.5], [G4, 0.5], [E4, 0.5], [C4, 1.0]] },
      // Line 2: Pencil, pencil. This is a pencil.
      { line: 2, notes: [[D4, 0.5], [D4, 0.5], [D4, 0.5], [D4, 0.5], [D4, 0.5], [G3, 0.5], [G3, 0.5], [D4, 0.5], [C4, 1.0]] },
      // Line 3: What's that? What's that?
      { line: 3, notes: [[C4, 0.5], [C4, 0.5], [C4, 0.5], [C4, 0.5]] },
      // Line 4: It's a marker.
      { line: 4, notes: [[E4, 0.5], [G4, 0.5], [G4, 0.5], [E4, 0.5], [C4, 1.0]] },
      // Line 5: La, la, la, la, la.
      { line: 5, notes: [[F4, 0.5], [E4, 0.5], [D4, 0.5], [G3, 0.5], [C4, 1.4]] }
    ];

    const beatSec = 0.42;
    let timeAcc = 0;
    const lineEls = document.querySelectorAll('#songLyrics .lyric-line');

    melody.forEach(seg => {
      const startMs = timeAcc * 1000;
      songTimers.push(setTimeout(() => {
        lineEls.forEach(l => l.classList.remove('singing'));
        if (lineEls[seg.line]) lineEls[seg.line].classList.add('singing');
      }, startMs));

      seg.notes.forEach(([freq, beats]) => {
        const dur = beats * beatSec;
        playTone(freq, dur * 0.9, 'triangle', timeAcc, 0.16);
        timeAcc += dur;
      });
    });

    songTimers.push(setTimeout(() => {
      stopSongPlayback();
    }, timeAcc * 1000 + 250));
  }

  // ================= TAB 5: DISCOVER (PARTS OF A BOOK) =================
  function renderDiscoverTab() {
    const chipsGrid = document.getElementById('bookPartsGrid');
    chipsGrid.innerHTML = UNIT3_DATA.bookParts.map(bp => `
      <button class="bp-chip ${bp.id === state.activeBookPart ? 'active' : ''}" data-part="${bp.id}">
        <span style="font-size:1.5rem">${bp.icon}</span>
        <div style="text-align:left">
          <div class="en-font" style="font-weight:700;font-size:1.05rem">${bp.num}. ${bp.en}</div>
          <div style="font-size:0.84rem;color:#64748B">${bp.zh}</div>
        </div>
      </button>
    `).join('');

    const selectPart = partId => {
      state.activeBookPart = partId;
      document.querySelectorAll('.hotspot').forEach(h => h.classList.toggle('active', h.dataset.part === partId));
      chipsGrid.querySelectorAll('.bp-chip').forEach(c => c.classList.toggle('active', c.dataset.part === partId));
      const bp = UNIT3_DATA.bookParts.find(p => p.id === partId);
      const detail = document.getElementById('bookPartDetail');
      detail.innerHTML = `
        <span class="bpd-num">Part ${bp.num}</span>
        <div class="bpd-title en-font">${bp.icon} ${bp.en}</div>
        <div class="bpd-zh">${bp.zh}</div>
        <p class="bpd-desc">${bp.desc}</p>
        <button class="action-btn btn-primary" id="speakBookPartBtn">🔊 聽英文發音</button>
      `;
      document.getElementById('speakBookPartBtn').addEventListener('click', () => speak(bp.en));
    };

    document.querySelectorAll('.hotspot').forEach(hs => {
      hs.addEventListener('click', () => {
        playSfx('click');
        selectPart(hs.dataset.part);
        const bp = UNIT3_DATA.bookParts.find(p => p.id === hs.dataset.part);
        speak(bp.en);
      });
    });

    chipsGrid.querySelectorAll('.bp-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        playSfx('click');
        selectPart(chip.dataset.part);
        const bp = UNIT3_DATA.bookParts.find(p => p.id === chip.dataset.part);
        speak(bp.en);
      });
    });

    selectPart('isbn');

    // Library Signs
    const signsGrid = document.getElementById('signsGrid');
    signsGrid.innerHTML = UNIT3_DATA.librarySigns.map(s => `
      <div class="sign-card" data-say="${s.en}">
        <div class="sign-icon">${s.icon}</div>
        <div>
          <div class="en-font" style="font-weight:700;font-size:1.05rem">${s.en}</div>
          <div style="font-size:0.88rem;color:#991B1B;font-weight:700">${s.zh}</div>
        </div>
      </div>
    `).join('');
    signsGrid.querySelectorAll('.sign-card').forEach(el => {
      el.addEventListener('click', () => {
        playSfx('click');
        speak(el.dataset.say);
      });
    });
  }

  // ================= TAB 6: QUIZ ARENA =================
  function renderQuizTab() {
    const modes = document.querySelectorAll('.quiz-mode-card');
    modes.forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        modes.forEach(m => m.classList.remove('active'));
        btn.classList.add('active');
        state.quizMode = btn.dataset.mode;
        state.quizScore = 0;
        state.quizCount = 0;
        nextQuizQuestion();
      });
    });
    nextQuizQuestion();
  }

  function nextQuizQuestion() {
    state.quizLocked = false;
    const stage = document.getElementById('quizStage');

    if (state.quizMode === 'exam') {
      renderExamSetup();
      return;
    }

    state.quizCount += 1;

    if (state.quizMode === 'listening') {
      const target = drawFromDeck('quiz_listening', UNIT3_DATA.stationery);
      const others = shuffle(UNIT3_DATA.stationery.filter(s => s.id !== target.id)).slice(0, 3);
      const options = shuffle([target, ...others]);
      state.quizCurrent = target;

      stage.innerHTML = `
        <div class="quiz-topbar">
          <span>🎧 聽力大挑戰 · 第 ${state.quizCount} 題</span>
          <span>答對：${state.quizScore} 題</span>
        </div>
        <div class="quiz-prompt-box">
          <p class="section-desc">點下方按鈕聽發音，選出正確的文具！</p>
          <button class="big-listen-btn" id="quizListenBtn">🔊 再聽一次發音</button>
        </div>
        <div class="quiz-options-grid">
          ${options.map(opt => `
            <button class="quiz-opt-btn" data-id="${opt.id}">
              ${opt.svg}
              <span class="en-font">${opt.phrase}</span>
            </button>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="quizFeedback"></div>
      `;

      document.getElementById('quizListenBtn').addEventListener('click', () => speak(target.sentence));
      setTimeout(() => speak(target.sentence), 250);

      stage.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => handleChoiceAnswer(btn, btn.dataset.id === target.id, `${target.sentence} (${target.zh})`));
      });

    } else if (state.quizMode === 'aan') {
      const target = drawFromDeck('quiz_aan', UNIT3_DATA.aAnWords);
      state.quizCurrent = target;

      stage.innerHTML = `
        <div class="quiz-topbar">
          <span>🥋 a / an 閃電配對 · 第 ${state.quizCount} 題</span>
          <span>答對：${state.quizScore} 題</span>
        </div>
        <div class="quiz-prompt-box">
          <div style="font-size:3.2rem">${target.icon}</div>
          <div class="quiz-big-word en-font">_____ ${target.word}</div>
          <p class="section-desc">（${target.zh}）前面應該填 <strong>a</strong> 還是 <strong>an</strong>？</p>
        </div>
        <div class="quiz-options-grid" style="max-width:420px">
          <button class="quiz-opt-btn en-font" data-val="a" style="font-size:2rem">a</button>
          <button class="quiz-opt-btn en-font" data-val="an" style="font-size:2rem">an</button>
        </div>
        <div class="quiz-feedback" id="quizFeedback"></div>
      `;

      stage.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const ok = btn.dataset.val === target.article;
          speak(`${target.article} ${target.word}`);
          handleChoiceAnswer(btn, ok, `正解：${target.article} ${target.word}`);
        });
      });

    } else if (state.quizMode === 'phonics') {
      const allPhonics = UNIT3_DATA.phonics.flatMap(g => g.words.map(w => ({ group: g, word: w })));
      const picked = drawFromDeck('quiz_phonics', allPhonics);
      const { group, word } = picked;
      state.quizCurrent = { group, word };

      stage.innerHTML = `
        <div class="quiz-topbar">
          <span>🔤 自然發音 P–T · 第 ${state.quizCount} 題</span>
          <span>答對：${state.quizScore} 題</span>
        </div>
        <div class="quiz-prompt-box">
          <div style="font-size:3.2rem">${word.icon}</div>
          <p class="section-desc">聽發音，這個單字（${word.zh}）是哪個字母開頭？</p>
          <button class="big-listen-btn" id="quizListenBtn">🔊 聽單字發音</button>
        </div>
        <div class="quiz-options-grid" style="grid-template-columns: repeat(5, minmax(70px, 1fr)); max-width: 520px;">
          ${UNIT3_DATA.phonics.map(p => `
            <button class="quiz-opt-btn en-font" data-letter="${p.upper}" style="font-size:1.6rem">${p.letter}</button>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="quizFeedback"></div>
      `;

      document.getElementById('quizListenBtn').addEventListener('click', () => speak(word.word));
      setTimeout(() => speak(word.word), 250);

      stage.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          handleChoiceAnswer(btn, btn.dataset.letter === group.upper, `${group.letter} — ${word.word} (${word.zh})`);
        });
      });

    } else if (state.quizMode === 'spelling') {
      const target = drawFromDeck('quiz_spelling', UNIT3_DATA.stationery);
      state.quizCurrent = target;
      state.spellTyped = [];
      const letters = shuffle(target.word.split('').map((ch, i) => ({ ch, idx: i })));

      stage.innerHTML = `
        <div class="quiz-topbar">
          <span>✏️ 拼字小能手 · 第 ${state.quizCount} 題</span>
          <span>答對：${state.quizScore} 題</span>
        </div>
        <div class="quiz-prompt-box">
          <div style="width:96px;height:96px;margin:0 auto">${target.svg}</div>
          <p class="section-desc">請拼出「<strong>${target.zh}</strong>」的英文單字！</p>
          <button class="action-btn btn-soft" id="spellHintBtn">🔊 聽發音提示</button>
        </div>
        <div class="spell-slots" id="spellSlots">
          ${target.word.split('').map(() => `<div class="spell-slot"></div>`).join('')}
        </div>
        <div class="spell-tiles" id="spellTiles">
          ${letters.map(l => `<button class="spell-tile" data-idx="${l.idx}" data-ch="${l.ch}">${l.ch}</button>`).join('')}
        </div>
        <div style="display:flex;gap:0.6rem;justify-content:center">
          <button class="action-btn btn-soft" id="spellClearBtn">🧹 清除重拼</button>
        </div>
        <div class="quiz-feedback" id="quizFeedback"></div>
      `;

      document.getElementById('spellHintBtn').addEventListener('click', () => speak(target.word));
      setTimeout(() => speak(target.word), 250);

      const slots = stage.querySelectorAll('.spell-slot');
      const tiles = stage.querySelectorAll('.spell-tile');

      const updateSlots = () => {
        slots.forEach((slot, i) => {
          slot.textContent = state.spellTyped[i] ? state.spellTyped[i].ch : '';
          slot.classList.toggle('filled', Boolean(state.spellTyped[i]));
        });
      };

      tiles.forEach(tile => {
        tile.addEventListener('click', () => {
          if (state.quizLocked) return;
          playSfx('click');
          tile.disabled = true;
          state.spellTyped.push({ ch: tile.dataset.ch, btn: tile });
          updateSlots();

          if (state.spellTyped.length === target.word.length) {
            const attempt = state.spellTyped.map(x => x.ch).join('');
            const fb = document.getElementById('quizFeedback');
            if (attempt === target.word) {
              state.quizLocked = true;
              state.quizScore += 1;
              playSfx('correct');
              addStars(2);
              speak(target.phrase);
              fb.style.color = '#059669';
              fb.innerHTML = `拼對了！🎉 ${target.phrase} (${target.zh}) +2⭐ <br><button class="action-btn btn-primary mt-md" id="nextQuizBtn">下一題 ➡️</button>`;
              document.getElementById('nextQuizBtn').addEventListener('click', nextQuizQuestion);
            } else {
              playSfx('wrong');
              fb.style.color = '#DC2626';
              fb.textContent = '字母順序有一點不同喔，按「清除重拼」再試一次！';
            }
          }
        });
      });

      document.getElementById('spellClearBtn').addEventListener('click', () => {
        if (state.quizLocked) return;
        playSfx('click');
        state.spellTyped.forEach(item => { item.btn.disabled = false; });
        state.spellTyped = [];
        updateSlots();
        document.getElementById('quizFeedback').textContent = '';
      });
    }
  }

  function handleChoiceAnswer(btn, isCorrect, explanation) {
    if (state.quizLocked) return;
    state.quizLocked = true;
    const fb = document.getElementById('quizFeedback');

    if (isCorrect) {
      btn.classList.add('correct');
      state.quizScore += 1;
      playSfx('correct');
      addStars(1);
      if (state.quizScore % 5 === 0) launchConfetti();
      fb.style.color = '#059669';
      fb.innerHTML = `答對了！⭐ ${explanation}<br><button class="action-btn btn-primary mt-md" id="nextQuizBtn">下一題 ➡️</button>`;
    } else {
      btn.classList.add('wrong');
      playSfx('wrong');
      fb.style.color = '#DC2626';
      fb.innerHTML = `再接再厲！${explanation}<br><button class="action-btn btn-primary mt-md" id="nextQuizBtn">下一題 ➡️</button>`;
    }
    document.getElementById('nextQuizBtn').addEventListener('click', nextQuizQuestion);
  }

  // ================= MOCK EXAM QUESTION BANK =================
  function renderExamSetup() {
    const stage = document.getElementById('quizStage');
    const categories = ['all', '文具單字', 'a / an 文法', '核心句型', '日常對話', '自然發音', '書籍資訊'];
    const pool = getExamPool(state.exam.category);

    stage.innerHTML = `
      <div class="exam-setup-box">
        <h3>📝 Unit 3 模擬考題庫</h3>
        <p class="section-desc">選擇想練習的題型範圍與題數，考完會自動計分並整理錯題喔！</p>

        <div class="exam-cat-pills" id="examCatPills">
          ${categories.map(cat => `
            <button class="exam-cat-pill ${state.exam.category === cat ? 'active' : ''}" data-cat="${cat}">
              ${cat === 'all' ? `全部題型 (${UNIT3_DATA.examBank.length}題)` : cat}
            </button>
          `).join('')}
        </div>

        <div class="exam-count-grid">
          <button class="exam-count-btn" data-count="10">
            <strong>⚡ 10 題精選</strong>
            <small>快速小考（每題 10 分）</small>
          </button>
          <button class="exam-count-btn" data-count="20">
            <strong>📋 20 題模擬考</strong>
            <small>完整測驗（每題 5 分）</small>
          </button>
          <button class="exam-count-btn" data-count="all">
            <strong>🔥 全部 ${pool.length} 題</strong>
            <small>目前範圍全刷一次</small>
          </button>
        </div>
      </div>
    `;

    stage.querySelectorAll('.exam-cat-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        playSfx('click');
        state.exam.category = pill.dataset.cat;
        renderExamSetup();
      });
    });

    stage.querySelectorAll('.exam-count-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('click');
        const currentPool = shuffle(getExamPool(state.exam.category));
        const raw = btn.dataset.count;
        const count = raw === 'all' ? currentPool.length : Math.min(Number(raw), currentPool.length);
        startExam(currentPool.slice(0, count), false);
      });
    });
  }

  function getExamPool(cat) {
    if (cat === 'all') return UNIT3_DATA.examBank;
    if (cat === '日常對話') {
      return UNIT3_DATA.examBank.filter(q => q.category === '日常對話' || q.category === '故事閱讀');
    }
    return UNIT3_DATA.examBank.filter(q => q.category === cat);
  }

  function startExam(questions, isRetry) {
    state.exam.questions = questions;
    state.exam.index = 0;
    state.exam.records = [];
    state.exam.isRetry = isRetry;
    renderExamQuestion();
  }

  function renderExamQuestion() {
    state.quizLocked = false;
    const stage = document.getElementById('quizStage');
    const total = state.exam.questions.length;
    const idx = state.exam.index;
    const q = state.exam.questions[idx];
    const pct = Math.round(((idx + 1) / total) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    stage.innerHTML = `
      <div class="quiz-topbar">
        <span>${state.exam.isRetry ? '🔁 錯題重練' : '📝 模擬考'} · 第 ${idx + 1} / ${total} 題</span>
        <button class="pill-btn" id="examBackBtn" style="padding:0.25rem 0.7rem;font-size:0.82rem">↩️ 返回選單</button>
      </div>
      <div class="exam-progress-bar">
        <div class="exam-progress-fill" style="width:${pct}%"></div>
      </div>

      <span class="exam-cat-tag">${q.category}</span>
      <div class="exam-question-text">${q.prompt}</div>
      ${q.audio ? `<div style="margin-bottom:1.15rem"><button class="action-btn btn-soft" id="examAudioBtn">🔊 聽英文發音提示</button></div>` : ''}

      <div class="exam-options-list">
        ${q.options.map((opt, i) => `
          <button class="exam-opt-btn" data-idx="${i}">
            <span class="exam-opt-letter">${letters[i]}</span>
            <span class="en-font">${opt}</span>
          </button>
        `).join('')}
      </div>

      <div id="examFeedbackArea"></div>
    `;

    document.getElementById('examBackBtn').addEventListener('click', () => {
      playSfx('click');
      renderExamSetup();
    });

    const audioBtn = document.getElementById('examAudioBtn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => speak(q.audio));
    }

    const optBtns = stage.querySelectorAll('.exam-opt-btn');
    optBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.quizLocked) return;
        state.quizLocked = true;
        const picked = Number(btn.dataset.idx);
        const isCorrect = picked === q.answer;

        optBtns.forEach(b => { b.disabled = true; });
        if (isCorrect) {
          btn.classList.add('correct');
          playSfx('correct');
        } else {
          btn.classList.add('wrong');
          optBtns[q.answer].classList.add('correct');
          playSfx('wrong');
          if (window.AppExtras) {
            window.AppExtras.Mistakes.add({
              category: q.category,
              prompt: q.prompt,
              answerText: q.options[q.answer],
              explain: q.explain,
              audio: q.audio || ''
            });
            renderMistakeList();
          }
        }

        state.exam.records.push({ q, picked, isCorrect });

        const isLast = idx + 1 >= total;
        const fbArea = document.getElementById('examFeedbackArea');
        fbArea.innerHTML = `
          <div class="exam-explain-box">
            <strong style="color:${isCorrect ? '#059669' : '#DC2626'}">
              ${isCorrect ? '✅ 答對了！' : `❌ 正確答案是 (${letters[q.answer]}) ${q.options[q.answer]}`}
            </strong>
            <p style="margin-top:0.35rem;color:#475569">${q.explain}</p>
          </div>
          <div style="margin-top:1rem">
            <button class="action-btn btn-primary" id="examNextBtn">
              ${isLast ? '📊 交卷看成績單' : '下一題 ➡️'}
            </button>
          </div>
        `;

        document.getElementById('examNextBtn').addEventListener('click', () => {
          playSfx('click');
          if (isLast) {
            renderExamReport();
          } else {
            state.exam.index += 1;
            renderExamQuestion();
          }
        });
      });
    });
  }

  function renderExamReport() {
    const stage = document.getElementById('quizStage');
    const records = state.exam.records;
    const total = records.length;
    const correctCount = records.filter(r => r.isCorrect).length;
    const wrongRecords = records.filter(r => !r.isCorrect);
    const score = Math.round((correctCount / total) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    let stamp = 'Keep Going! 加油';
    let earnedStars = 1;
    if (score === 100) {
      stamp = '100分 Perfect! 🏆';
      earnedStars = 5;
      playSfx('fanfare');
      launchConfetti();
    } else if (score >= 80) {
      stamp = 'Good Job! 很棒 ⭐';
      earnedStars = 3;
      playSfx('fanfare');
      launchConfetti();
    } else if (score >= 60) {
      stamp = 'Nice Try! 不錯喔 👍';
      earnedStars = 2;
      playSfx('correct');
    }
    addStars(earnedStars);

    stage.innerHTML = `
      <div class="report-header">
        <div class="score-circle">
          <span class="score-num">${score}</span>
          <span class="score-unit">分 (${correctCount}/${total})</span>
        </div>
        <div class="report-stamp">${stamp}</div>
        <p class="section-desc" style="margin-bottom:0">本次測驗獲得 <strong>+${earnedStars} ⭐</strong> 星星獎勵！</p>
      </div>

      <div class="report-actions">
        ${wrongRecords.length > 0 ? `<button class="action-btn btn-yellow" id="retryWrongBtn">🔁 錯題重練（${wrongRecords.length} 題）</button>` : ''}
        <button class="action-btn btn-primary" id="retakeExamBtn">📝 再考一回</button>
        <button class="action-btn btn-soft" id="backExamSetupBtn">⚙️ 重新選擇題數</button>
      </div>

      <div class="review-list">
        ${records.map((r, i) => `
          <div class="review-item ${r.isCorrect ? 'rev-ok' : 'rev-no'}">
            <div class="review-q">${i + 1}. [${r.q.category}] ${r.q.prompt}</div>
            <div class="review-meta">
              ${r.isCorrect
                ? `✅ 你的答案：(${letters[r.picked]}) ${r.q.options[r.picked]}`
                : `❌ 你的答案：(${letters[r.picked]}) ${r.q.options[r.picked]}　｜　✅ 正解：(${letters[r.q.answer]}) ${r.q.options[r.q.answer]}`
              }
              <br>💡 ${r.q.explain}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const retryBtn = document.getElementById('retryWrongBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        playSfx('click');
        startExam(shuffle(wrongRecords.map(r => r.q)), true);
      });
    }
    document.getElementById('retakeExamBtn').addEventListener('click', () => {
      playSfx('click');
      const pool = shuffle(getExamPool(state.exam.category));
      startExam(pool.slice(0, Math.min(total, pool.length)), false);
    });
    document.getElementById('backExamSetupBtn').addEventListener('click', () => {
      playSfx('click');
      renderExamSetup();
    });
  }

  // ================= TAB 0: Q版賽車大賽 & 車庫與商店 =================
  const TRACK_LABELS = {
    mix: '🌈 綜合大獎賽',
    stationery: '✏️ 文具衝刺賽',
    aan: '🥋 a / an 甩尾賽',
    phonics: '🔤 Pp–Tt 氮氣賽',
    speaking: '🎤 口說加速賽',
    pk: '👥 雙人 PK 賽'
  };

  const THEME_SHOP = [
    { id: 'meadow', label: '☀️ 陽光草原', stars: 0 },
    { id: 'beach',  label: '🏖️ 海灘淨灘', stars: 4 },
    { id: 'night',  label: '🌙 星空派對', stars: 8 }
  ];

  const NITRO_SHOP = [
    { id: 'fire',    label: '🔥 經典火焰', stars: 0 },
    { id: 'rainbow', label: '🌈 彩虹尾焰', stars: 6 },
    { id: 'hearts',  label: '💖 愛心泡泡', stars: 10 }
  ];

  const SPEAKING_PROMPTS = [
    { en: "What's this?", zh: '這是什麼？' },
    { en: "What's that?", zh: '那是什麼？' },
    { en: "It's a book.", zh: '它是一本書。' },
    { en: "It's an eraser.", zh: '它是一塊橡皮擦。' },
    { en: "It's a pencil.", zh: '它是一枝鉛筆。' },
    { en: "It's a marker.", zh: '它是一枝彩色筆。' },
    { en: "It's a ruler.", zh: '它是一把尺。' },
    { en: 'Good job!', zh: '做得好！' },
    { en: 'Thank you.', zh: '謝謝你。' },
    { en: "You're welcome.", zh: '不客氣。' }
  ];

  function getSelectedCar() {
    return UNIT3_DATA.chibiCars.find(c => c.id === state.selectedCarId) || UNIT3_DATA.chibiCars[0];
  }

  function syncCarVisuals() {
    const car = getSelectedCar();
    const headerThumb = document.getElementById('headerCarThumb');
    const heroSvg = document.getElementById('heroCarSvg');
    const heroName = document.getElementById('heroCarName');
    const playerSvg = document.getElementById('playerCarSvg');
    const rivalSvg = document.getElementById('rivalCarSvg');

    if (headerThumb) headerThumb.innerHTML = car.svg;
    if (heroSvg) heroSvg.innerHTML = car.svg;
    if (heroName) heroName.textContent = `${car.name} (${car.enName})`;
    if (playerSvg) playerSvg.innerHTML = car.svg;
    if (rivalSvg) rivalSvg.innerHTML = UNIT3_DATA.rivalCarSvg;
    if (window.Race3D && window.Race3D.isReady()) {
      window.Race3D.setCar(car.id);
    }
  }

  function renderGarage() {
    const grid = document.getElementById('garageGrid');
    if (!grid) return;

    grid.innerHTML = UNIT3_DATA.chibiCars.map(car => {
      const unlocked = state.stars >= car.unlockStars;
      const isSelected = state.selectedCarId === car.id;
      let statusHtml = `<span class="garage-status status-lock">🔒 需 ${car.unlockStars} ⭐ 解鎖</span>`;
      if (isSelected) {
        statusHtml = `<span class="garage-status status-using">🏁 出賽中</span>`;
      } else if (unlocked) {
        statusHtml = `<span class="garage-status status-ready">✅ 點擊換這台</span>`;
      }
      return `
        <div class="garage-card ${isSelected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-car="${car.id}">
          ${car.svg}
          <div class="garage-name">${car.name}</div>
          <div class="garage-sub en-font">${car.enName}</div>
          ${statusHtml}
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.garage-card').forEach(card => {
      card.addEventListener('click', () => {
        const car = UNIT3_DATA.chibiCars.find(c => c.id === card.dataset.car);
        if (state.stars < car.unlockStars) {
          playSfx('wrong');
          showToast(`還差 ${car.unlockStars - state.stars} 顆 ⭐ 就能解鎖「${car.name}」囉！`);
          return;
        }
        playSfx('correct');
        state.selectedCarId = car.id;
        localStorage.setItem('unit3_car', car.id);
        syncCarVisuals();
        renderGarage();
        showToast(`已換乘「${car.name}」準備出發！🏎️`);
      });
    });

    renderShop();
  }

  function renderShop() {
    const themeWrap = document.getElementById('themeShopPills');
    const nitroWrap = document.getElementById('nitroShopPills');

    if (themeWrap) {
      themeWrap.innerHTML = THEME_SHOP.map(t => {
        const unlocked = state.stars >= t.stars;
        const active = state.selectedTheme === t.id;
        return `<button class="shop-pill ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-theme="${t.id}">
          ${t.label}${unlocked ? '' : ` (🔒${t.stars}⭐)`}
        </button>`;
      }).join('');
      themeWrap.querySelectorAll('.shop-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = THEME_SHOP.find(x => x.id === btn.dataset.theme);
          if (state.stars < item.stars) {
            playSfx('wrong');
            showToast(`還差 ${item.stars - state.stars} 顆 ⭐ 解鎖「${item.label}」！`);
            return;
          }
          playSfx('correct');
          state.selectedTheme = item.id;
          localStorage.setItem('unit3_theme', item.id);
          if (window.Race3D && window.Race3D.isReady()) window.Race3D.setTheme(item.id);
          renderShop();
          showToast(`已切換 3D 賽道：${item.label}！`);
        });
      });
    }

    if (nitroWrap) {
      nitroWrap.innerHTML = NITRO_SHOP.map(n => {
        const unlocked = state.stars >= n.stars;
        const active = state.selectedNitro === n.id;
        return `<button class="shop-pill ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-nitro="${n.id}">
          ${n.label}${unlocked ? '' : ` (🔒${n.stars}⭐)`}
        </button>`;
      }).join('');
      nitroWrap.querySelectorAll('.shop-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = NITRO_SHOP.find(x => x.id === btn.dataset.nitro);
          if (state.stars < item.stars) {
            playSfx('wrong');
            showToast(`還差 ${item.stars - state.stars} 顆 ⭐ 解鎖「${item.label}」！`);
            return;
          }
          playSfx('correct');
          state.selectedNitro = item.id;
          localStorage.setItem('unit3_nitro', item.id);
          if (window.Race3D && window.Race3D.isReady()) {
            window.Race3D.setNitroStyle(item.id);
            window.Race3D.triggerBoost();
          }
          renderShop();
          showToast(`已裝備 3D 氮氣尾焰：${item.label}！`);
        });
      });
    }
  }

  function renderRaceTab() {
    // Initialize Three.js 3D Q-Style Racetrack (falls back cleanly to 2D if offline)
    const ok3D = window.Race3D && window.Race3D.init('race3DContainer', state.selectedCarId);
    const wrap3D = document.getElementById('racetrack3DWrap');
    const scene2D = document.getElementById('racetrackScene');
    const camBtn = document.getElementById('raceCamBtn');

    if (ok3D) {
      if (wrap3D) wrap3D.classList.remove('hidden');
      if (scene2D) scene2D.classList.add('hidden');
      window.Race3D.setTheme(state.selectedTheme);
      window.Race3D.setNitroStyle(state.selectedNitro);
      if (camBtn) {
        camBtn.addEventListener('click', () => {
          playSfx('click');
          camBtn.textContent = window.Race3D.cycleCamera();
        });
      }
    } else {
      if (wrap3D) wrap3D.classList.add('hidden');
      if (scene2D) scene2D.classList.remove('hidden');
      if (camBtn) camBtn.classList.add('hidden');
    }

    syncCarVisuals();
    renderGarage();

    document.querySelectorAll('#raceTrackSelector .track-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        playSfx('click');
        document.querySelectorAll('#raceTrackSelector .track-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.race.track = pill.dataset.track;
        startRace();
      });
    });

    document.getElementById('raceRestartBtn').addEventListener('click', () => {
      playSfx('click');
      startRace();
    });

    startRace();
  }

  function updateRacerPositions() {
    const maxPct = 82;
    const pRatio = Math.min(state.race.playerPos / state.race.goal, 1);
    const rRatio = Math.min(state.race.rivalPos / state.race.goal, 1);
    const pPct = 2 + pRatio * maxPct;
    const rPct = 2 + rRatio * maxPct;
    document.getElementById('playerRacer').style.left = pPct + '%';
    document.getElementById('rivalRacer').style.left = rPct + '%';
    document.getElementById('raceTrackName').textContent = TRACK_LABELS[state.race.track];
    document.getElementById('raceLapText').textContent = `${state.race.playerPos} / ${state.race.goal} 格`;
    document.getElementById('raceComboText').textContent = state.race.combo;

    if (window.Race3D && window.Race3D.isReady()) {
      window.Race3D.setProgress(pRatio, rRatio);
    }
  }

  function startRace() {
    state.race.playerPos = 0;
    state.race.rivalPos = 0;
    state.race.combo = 0;
    state.race.pkTurn = 1;
    state.race.wrongCount = 0;
    state.race.locked = false;
    resetRaceDecks();
    updateRacerPositions();
    nextRaceQuestion();
  }

  function buildRaceQuestion() {
    const track = state.race.track;
    const mode = (track === 'mix' || track === 'pk')
      ? drawFromDeck('race_mix_modes', ['stationery', 'aan', 'phonics', 'exam'])
      : track;

    if (mode === 'stationery') {
      const target = drawFromDeck('race_stationery', UNIT3_DATA.stationery);
      const others = shuffle(UNIT3_DATA.stationery.filter(s => s.id !== target.id)).slice(0, 3);
      const opts = shuffle([target, ...others]);
      return {
        tag: '✏️ 文具衝刺題',
        prompt: `聽聽看或看中文「${target.zh}」，選出正確的文具加速！`,
        audio: target.sentence,
        speakOnWin: target.sentence,
        options: opts.map(o => ({ label: o.phrase, svg: o.svg, isCorrect: o.id === target.id })),
        explain: `${target.sentence}（${target.sentenceZh}）`
      };
    }

    if (mode === 'aan') {
      const target = drawFromDeck('race_aan', UNIT3_DATA.aAnWords);
      return {
        tag: '🥋 a / an 甩尾題',
        prompt: `${target.icon}  _____ ${target.word}（${target.zh}）要填哪一個？`,
        audio: target.word,
        speakOnWin: `${target.article} ${target.word}`,
        options: [
          { label: 'a', isCorrect: target.article === 'a' },
          { label: 'an', isCorrect: target.article === 'an' }
        ],
        explain: `${target.word} 是「${target.word[0]}」開頭，正確答案是 ${target.article} ${target.word}！`
      };
    }

    if (mode === 'phonics') {
      const allPhonics = UNIT3_DATA.phonics.flatMap(g => g.words.map(w => ({ group: g, word: w })));
      const { group, word } = drawFromDeck('race_phonics', allPhonics);
      return {
        tag: '🔤 Pp–Tt 氮氣發音題',
        prompt: `${word.icon} 聽發音，「${word.zh}」是哪個字母開頭？`,
        audio: word.word,
        speakOnWin: `${group.upper}, ${word.word}`,
        options: UNIT3_DATA.phonics.map(p => ({ label: p.letter, isCorrect: p.upper === group.upper })),
        explain: `${group.letter} ${group.sound} — ${word.word}（${word.zh}）！`
      };
    }

    // Exam bank question
    const q = drawFromDeck('race_exam', UNIT3_DATA.examBank);
    return {
      tag: `📝 ${q.category}`,
      prompt: q.prompt,
      audio: q.audio,
      speakOnWin: q.audio || q.options[q.answer],
      options: q.options.map((text, idx) => ({ label: text, isCorrect: idx === q.answer })),
      explain: q.explain
    };
  }

  function nextRaceQuestion() {
    state.race.locked = false;
    const panel = document.getElementById('raceQuestionPanel');

    // Special Mode 1: 🎤 Speaking Voice Boost Race
    if (state.race.track === 'speaking') {
      const target = drawFromDeck('race_speaking', SPEAKING_PROMPTS);
      const micSupported = window.AppExtras && window.AppExtras.VoiceMic.isSupported();
      panel.innerHTML = `
        <span class="exam-cat-tag">🎤 口說發音氮氣加速</span>
        <div class="race-q-prompt en-font" style="font-size:1.7rem">${target.en}</div>
        <p class="section-desc" style="margin-bottom:0.85rem">中文意思：<strong>${target.zh}</strong> · 請先聽示範再對著麥克風大聲唸出來！</p>
        <div style="display:flex;gap:0.65rem;justify-content:center;flex-wrap:wrap">
          <button class="action-btn btn-soft" id="speakDemoBtn">🔊 聽示範發音</button>
          <button class="mic-btn" id="speakMicBtn">🎤 點擊開始唸英文</button>
          <button class="action-btn btn-yellow" id="speakSelfCheckBtn">✅ 我唸完了（無麥克風過關）</button>
        </div>
        <div class="quiz-feedback" id="raceFeedback">${micSupported ? '' : '（目前瀏覽器不支援語音辨識，可直接跟讀後按右側黃色按鈕加速喔！）'}</div>
      `;

      const winSpeaking = (msg) => {
        if (state.race.locked) return;
        state.race.locked = true;
        state.race.playerPos += 1;
        state.race.combo += 1;
        playSfx('correct');
        addStars(2);
        showFloatingFx('🎤 發音超棒 +2 ⭐');
        showStreakBanner(state.race.combo);
        if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerBoost();
        updateRacerPositions();
        const fb = document.getElementById('raceFeedback');
        fb.style.color = '#388d5c';
        fb.textContent = msg;
        setTimeout(() => {
          if (state.race.playerPos >= state.race.goal) renderRacePodium();
          else nextRaceQuestion();
        }, 1200);
      };

      document.getElementById('speakDemoBtn').addEventListener('click', () => speak(target.en));
      document.getElementById('speakSelfCheckBtn').addEventListener('click', () => {
        speak(target.en);
        winSpeaking(`🎉 很棒的開口練習！"${target.en}" 氮氣加速！`);
      });

      const micBtn = document.getElementById('speakMicBtn');
      micBtn.addEventListener('click', () => {
        if (!micSupported) {
          showToast('請改用 Chrome / Edge 瀏覽器開啟麥克風，或直接點「我唸完了」練習！');
          return;
        }
        window.AppExtras.VoiceMic.listen(target.en, {
          onStart: () => {
            micBtn.classList.add('listening');
            micBtn.textContent = '🎙️ 聆聽中...請大聲唸！';
          },
          onResult: (matched, heard) => {
            micBtn.classList.remove('listening');
            micBtn.textContent = '🎤 點擊開始唸英文';
            const fb = document.getElementById('raceFeedback');
            if (matched) {
              winSpeaking(`🎉 發音過關！系統聽到："${heard}" 🏎️💨`);
            } else {
              playSfx('wrong');
              fb.style.color = '#cc524e';
              fb.textContent = `聽起來像 "${heard}"，再聽一次示範並大聲唸 "${target.en}" 喔！`;
            }
          },
          onError: () => {
            micBtn.classList.remove('listening');
            micBtn.textContent = '🎤 點擊開始唸英文';
            showToast('沒有偵測到麥克風聲音，請確認權限或使用「我唸完了」按鈕');
          },
          onEnd: () => {
            micBtn.classList.remove('listening');
            micBtn.textContent = '🎤 點擊開始唸英文';
          }
        });
      });
      return;
    }

    const isPK = state.race.track === 'pk';
    const q = buildRaceQuestion();

    panel.innerHTML = `
      ${isPK ? `<div class="pk-turn-banner ${state.race.pkTurn === 1 ? 'pk-p1' : 'pk-p2'}">
        ${state.race.pkTurn === 1 ? '🧡 輪到玩家 1（你的愛車）作答！' : '💙 輪到玩家 2（阿布賽車）作答！'}
      </div><br>` : ''}
      <span class="exam-cat-tag">${q.tag}</span>
      <div class="race-q-prompt">${q.prompt}</div>
      ${q.audio ? `<div style="margin-bottom:0.9rem"><button class="action-btn btn-soft" id="raceAudioBtn">🔊 聽英文發音</button></div>` : ''}
      <div class="race-opts-grid">
        ${q.options.map((opt, idx) => `
          <button class="race-opt-btn" data-idx="${idx}">
            ${opt.svg || ''}
            <span class="en-font">${opt.label}</span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="raceFeedback"></div>
    `;

    const audioBtn = document.getElementById('raceAudioBtn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => speak(q.audio));
    }

    const btns = panel.querySelectorAll('.race-opt-btn');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.race.locked) return;
        state.race.locked = true;
        const opt = q.options[Number(btn.dataset.idx)];
        const fb = document.getElementById('raceFeedback');
        const playerEl = document.getElementById('playerRacer');
        const turboEl = document.getElementById('playerTurbo');
        const pBubble = document.getElementById('playerBubble');
        const rBubble = document.getElementById('rivalBubble');

        btns.forEach(b => { b.disabled = true; });

        if (isPK) {
          const turn = state.race.pkTurn;
          if (opt.isCorrect) {
            btn.classList.add('correct');
            playSfx('correct');
            if (turn === 1) {
              state.race.playerPos += 1;
              if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerBoost();
            } else {
              state.race.rivalPos += 1;
              if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerRivalBoost();
            }
            addStars(1);
            if (q.speakOnWin) speak(q.speakOnWin);
            fb.style.color = '#388d5c';
            fb.textContent = `🏎️ 玩家 ${turn} 答對加速！${q.explain}`;
          } else {
            btn.classList.add('wrong');
            const rightIdx = q.options.findIndex(o => o.isCorrect);
            if (rightIdx >= 0) btns[rightIdx].classList.add('correct');
            playSfx('wrong');
            if (turn === 1 && window.Race3D && window.Race3D.isReady()) window.Race3D.triggerWobble();
            if (turn === 2 && window.Race3D && window.Race3D.isReady()) window.Race3D.triggerRivalWobble();
            fb.style.color = '#cc524e';
            fb.textContent = `🍌 玩家 ${turn} 滑了一下！${q.explain}`;
          }
          state.race.pkTurn = turn === 1 ? 2 : 1;
          updateRacerPositions();
          setTimeout(() => {
            if (state.race.playerPos >= state.race.goal || state.race.rivalPos >= state.race.goal) {
              renderRacePodium();
            } else {
              nextRaceQuestion();
            }
          }, opt.isCorrect ? 1050 : 1600);
          return;
        }

        if (opt.isCorrect) {
          btn.classList.add('correct');
          state.race.playerPos += 1;
          state.race.combo += 1;
          if (Math.random() < 0.45 && state.race.rivalPos < state.race.goal - 1) {
            state.race.rivalPos += 1;
          }
          playSfx('correct');
          addStars(1);
          showFloatingFx('🔥 TURBO +1 ⭐');
          showStreakBanner(state.race.combo);
          if (q.speakOnWin) speak(q.speakOnWin);
          if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerBoost();

          playerEl.classList.add('boosting');
          turboEl.classList.remove('hidden');
          pBubble.textContent = state.race.combo >= 3 ? `🔥 ${state.race.combo}連勝!` : 'TURBO!';
          pBubble.classList.remove('hidden');
          setTimeout(() => {
            playerEl.classList.remove('boosting');
            turboEl.classList.add('hidden');
            pBubble.classList.add('hidden');
          }, 750);

          fb.style.color = '#388d5c';
          fb.textContent = `🏎️ 氮氣加速！${q.explain}`;
        } else {
          btn.classList.add('wrong');
          const rightIdx = q.options.findIndex(o => o.isCorrect);
          if (rightIdx >= 0) btns[rightIdx].classList.add('correct');
          state.race.combo = 0;
          state.race.wrongCount += 1;
          state.race.rivalPos = Math.min(state.race.rivalPos + 1, state.race.goal);
          playSfx('wrong');
          if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerWobble();
          if (window.AppExtras && rightIdx >= 0) {
            window.AppExtras.Mistakes.add({
              category: q.tag,
              prompt: q.prompt,
              answerText: q.options[rightIdx].label,
              explain: q.explain,
              audio: q.audio || ''
            });
            renderMistakeList();
          }

          playerEl.classList.add('wobble');
          pBubble.textContent = '🍌 滑了一下!';
          pBubble.classList.remove('hidden');
          rBubble.classList.remove('hidden');
          setTimeout(() => {
            playerEl.classList.remove('wobble');
            pBubble.classList.add('hidden');
            rBubble.classList.add('hidden');
          }, 850);

          fb.style.color = '#cc524e';
          fb.textContent = `🍌 差一點！${q.explain}`;
        }

        updateRacerPositions();

        setTimeout(() => {
          if (state.race.playerPos >= state.race.goal || state.race.rivalPos >= state.race.goal) {
            renderRacePodium();
          } else {
            nextRaceQuestion();
          }
        }, opt.isCorrect ? 1050 : 1650);
      });
    });
  }

  function renderRacePodium() {
    const panel = document.getElementById('raceQuestionPanel');
    const playerWon = state.race.playerPos >= state.race.goal;
    const car = getSelectedCar();
    const bonus = playerWon ? 3 : 1;
    addStars(bonus);
    if (playerWon) {
      playSfx('fanfare');
      launchConfetti();
      if (window.Race3D && window.Race3D.isReady()) window.Race3D.triggerVictory();
    } else {
      playSfx('correct');
    }

    panel.innerHTML = `
      <div class="podium-box">
        <div class="podium-trophy">${playerWon ? '🏆🥇' : '🥈🏁'}</div>
        <div class="podium-title">
          ${playerWon ? `恭喜奪冠！「${car.name}」衝過終點線！` : '阿布賽車先一步抵達終點，你已經很棒囉！'}
        </div>
        <div class="podium-car-wrap">${car.svg}</div>
        <p class="section-desc">
          本場完賽獎勵 <strong>+${bonus} ⭐</strong>（累計已有 <strong>${state.stars} ⭐</strong>，快看下方車庫有沒有解鎖新車！）
        </p>
        <div style="display:flex;gap:0.7rem;justify-content:center;flex-wrap:wrap">
          <button class="action-btn btn-primary" id="podiumAgainBtn">🏁 再跑一場大賽！</button>
          <button class="action-btn btn-yellow" id="podiumGoExamBtn">📝 挑戰模擬考題庫</button>
        </div>
      </div>
    `;

    document.getElementById('podiumAgainBtn').addEventListener('click', () => {
      playSfx('click');
      startRace();
    });
    document.getElementById('podiumGoExamBtn').addEventListener('click', () => {
      document.querySelector('.nav-tab[data-tab="quiz"]').click();
    });
  }

  // ================= TAB 7: AWARDS, MISTAKES & UNIT 4 PREVIEW =================
  function renderMistakeList() {
    const wrap = document.getElementById('mistakeList');
    if (!wrap || !window.AppExtras) return;
    const list = window.AppExtras.Mistakes.getAll();
    if (list.length === 0) {
      wrap.innerHTML = `<div class="review-item rev-ok" style="text-align:center">🎉 太棒了！目前沒有錯題，繼續保持全勝紀錄！</div>`;
      return;
    }
    wrap.innerHTML = list.map((m, idx) => `
      <div class="mistake-card">
        <div style="flex:1">
          <div style="font-weight:900">${idx + 1}. [${m.category}] ${m.prompt}</div>
          <div style="font-size:0.9rem;color:#388d5c;font-weight:900">✅ 正解：${m.answerText}</div>
          <div style="font-size:0.84rem;color:#785946">💡 ${m.explain}</div>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
          ${m.audio ? `<button class="action-btn btn-soft" data-speak="${m.audio}">🔊 聽發音</button>` : ''}
          <button class="action-btn btn-primary" data-mastered="${idx}">✅ 已學會</button>
        </div>
      </div>
    `).join('');

    wrap.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => speak(btn.dataset.speak));
    });
    wrap.querySelectorAll('[data-mastered]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = list[Number(btn.dataset.mastered)];
        playSfx('correct');
        window.AppExtras.Mistakes.remove(item.prompt);
        addStars(1);
        renderMistakeList();
        showToast('太棒了！攻克一題錯題 +1 ⭐');
      });
    });
  }

  function renderAwardsTab() {
    renderMistakeList();

    const clearBtn = document.getElementById('clearMistakesBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (!window.AppExtras) return;
        playSfx('click');
        window.AppExtras.Mistakes.clear();
        renderMistakeList();
        showToast('已清空錯題特訓本！');
      });
    }

    // Champion Certificate
    const canvas = document.getElementById('certCanvas');
    const nameInput = document.getElementById('certNameInput');
    const drawCert = () => {
      if (!canvas || !window.AppExtras) return;
      const car = getSelectedCar();
      window.AppExtras.Certificate.draw(canvas, nameInput.value || '勇敢小車手', state.stars, car.name);
    };

    if (nameInput) {
      nameInput.value = localStorage.getItem('unit3_student_name') || '';
      nameInput.addEventListener('input', () => {
        localStorage.setItem('unit3_student_name', nameInput.value);
        drawCert();
      });
    }
    const refreshBtn = document.getElementById('refreshCertBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', () => { playSfx('click'); drawCert(); });

    const dlBtn = document.getElementById('downloadCertBtn');
    if (dlBtn && canvas) {
      dlBtn.addEventListener('click', () => {
        playSfx('fanfare');
        drawCert();
        const a = document.createElement('a');
        a.download = `ABC萌車大冒險-Unit3冠軍獎狀-${(nameInput.value || '小車手').trim()}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      });
    }

    const printBtn = document.getElementById('printCertBtn');
    if (printBtn && canvas) {
      printBtn.addEventListener('click', () => {
        drawCert();
        const win = window.open('', '_blank');
        if (!win) return;
        win.document.write(`<img src="${canvas.toDataURL('image/png')}" style="width:100%;max-width:960px;display:block;margin:0 auto" onload="window.print()" />`);
        win.document.close();
      });
    }

    drawCert();

    // Unit 4 Preview Grid ("What Color Is It?")
    const u4Grid = document.getElementById('unit4PreviewGrid');
    if (u4Grid) {
      const colors = [
        { en: 'red', zh: '紅色', hex: '#ef4444' },
        { en: 'blue', zh: '藍色', hex: '#3b82f6' },
        { en: 'yellow', zh: '黃色', hex: '#eab308' },
        { en: 'green', zh: '綠色', hex: '#22c55e' },
        { en: 'pink', zh: '粉紅色', hex: '#ec4899' },
        { en: 'orange', zh: '橘色', hex: '#f97316' }
      ];
      u4Grid.innerHTML = colors.map(c => `
        <button class="u4-color-card" style="background:${c.hex}" data-say="It's ${c.en}.">
          <div class="en-font" style="font-size:1.35rem">${c.en}</div>
          <div style="font-size:0.9rem">${c.zh} 🔊</div>
        </button>
      `).join('');
      u4Grid.querySelectorAll('.u4-color-card').forEach(btn => {
        btn.addEventListener('click', () => {
          playSfx('click');
          speak(btn.dataset.say);
        });
      });
    }
  }

  // ================= INIT =================
  document.addEventListener('DOMContentLoaded', () => {
    initHeaderAndNav();
    renderRaceTab();
    renderWordsTab();
    renderGrammarTab();
    renderPhonicsTab();
    renderStoryTab();
    renderDiscoverTab();
    renderQuizTab();
    renderAwardsTab();
  });
})();

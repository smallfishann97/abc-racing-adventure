// Unit 3: What's This? — Complete Textbook Data & Custom SVG Illustrations

const UNIT3_DATA = {
  // Q-Style Chibi Racing Cars (Math Adventure Island pastel storybook style)
  chibiCars: [
    {
      id: 'orange-turbo',
      name: '橘子閃電號',
      enName: 'Orange Turbo',
      unlockStars: 0,
      accent: '#FF8A3D',
      bg: '#FFF4E6',
      svg: `<svg viewBox="0 0 140 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Spoiler -->
        <path d="M16 40L28 24H38L30 44Z" fill="#FFD166" stroke="#5C4033" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Body -->
        <path d="M22 58C22 40 36 28 60 26C86 24 106 32 118 44C125 51 126 62 118 66H28C23 66 22 62 22 58Z" fill="#FF8A3D" stroke="#5C4033" stroke-width="3.8" stroke-linejoin="round"/>
        <!-- Windshield / Roof -->
        <path d="M44 28C50 14 78 14 88 28Z" fill="#FFFDF5" stroke="#5C4033" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Driver Head -->
        <circle cx="66" cy="23" r="9" fill="#FFE0BD" stroke="#5C4033" stroke-width="3"/>
        <path d="M57 22C58 14 74 14 75 22Z" fill="#F5B942" stroke="#5C4033" stroke-width="2.5"/>
        <!-- Cute Face on Car -->
        <circle cx="92" cy="46" r="4" fill="#5C4033"/>
        <circle cx="90.5" cy="44.5" r="1.4" fill="#FFF"/>
        <circle cx="109" cy="46" r="4" fill="#5C4033"/>
        <circle cx="107.5" cy="44.5" r="1.4" fill="#FFF"/>
        <ellipse cx="86" cy="52" rx="4.5" ry="2.6" fill="#F58DA8" opacity="0.85"/>
        <ellipse cx="114" cy="52" rx="4.5" ry="2.6" fill="#F58DA8" opacity="0.85"/>
        <path d="M97 50Q100.5 54 104 50" stroke="#5C4033" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <!-- Star Stripe -->
        <path d="M46 42L49 48L55 49L50.5 53L52 59L46 56L40 59L41.5 53L37 49L43 48Z" fill="#FFD166" stroke="#5C4033" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Wheels -->
        <circle cx="42" cy="68" r="13" fill="#5C4033"/>
        <circle cx="42" cy="68" r="6" fill="#FFFDF5"/>
        <circle cx="100" cy="68" r="13" fill="#5C4033"/>
        <circle cx="100" cy="68" r="6" fill="#FFFDF5"/>
      </svg>`
    },
    {
      id: 'mint-island',
      name: '薄荷冒險車',
      enName: 'Mint Island Kart',
      unlockStars: 0,
      accent: '#5CC99A',
      bg: '#E8FBF2',
      svg: `<svg viewBox="0 0 140 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Leaf Antenna -->
        <path d="M38 30C34 18 24 14 22 22C20 28 30 32 38 30Z" fill="#73D175" stroke="#5C4033" stroke-width="3" stroke-linejoin="round"/>
        <!-- Dome Island Body -->
        <path d="M22 58C22 32 42 20 72 20C102 20 122 36 122 58C122 64 118 66 112 66H30C24 66 22 63 22 58Z" fill="#6FD479" stroke="#5C4033" stroke-width="3.8"/>
        <!-- Cream Bottom Trim -->
        <path d="M24 54H120C121 62 117 66 112 66H30C25 66 23 62 24 54Z" fill="#FCE5A8" stroke="#5C4033" stroke-width="3.5"/>
        <!-- Mini House Hat -->
        <rect x="56" y="10" width="24" height="14" rx="3" fill="#FFFDF5" stroke="#5C4033" stroke-width="3"/>
        <path d="M51 12L68 2L85 12Z" fill="#F27272" stroke="#5C4033" stroke-width="3" stroke-linejoin="round"/>
        <!-- Cute Island Face -->
        <circle cx="64" cy="40" r="4.2" fill="#5C4033"/>
        <circle cx="62.5" cy="38.5" r="1.4" fill="#FFF"/>
        <circle cx="92" cy="40" r="4.2" fill="#5C4033"/>
        <circle cx="90.5" cy="38.5" r="1.4" fill="#FFF"/>
        <ellipse cx="55" cy="46" rx="5" ry="2.8" fill="#F58DA8"/>
        <ellipse cx="101" cy="46" rx="5" ry="2.8" fill="#F58DA8"/>
        <path d="M73 43Q75.5 47 78 43Q80.5 47 83 43" stroke="#5C4033" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <!-- Wheels -->
        <circle cx="44" cy="68" r="13" fill="#5C4033"/>
        <circle cx="44" cy="68" r="6" fill="#FFFDF5"/>
        <circle cx="98" cy="68" r="13" fill="#5C4033"/>
        <circle cx="98" cy="68" r="6" fill="#FFFDF5"/>
      </svg>`
    },
    {
      id: 'berry-pudding',
      name: '草莓布丁車',
      enName: 'Berry Pudding',
      unlockStars: 5,
      accent: '#F472B6',
      bg: '#FDF2F8',
      svg: `<svg viewBox="0 0 140 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Ribbon -->
        <circle cx="52" cy="18" r="7" fill="#FB7185" stroke="#5C4033" stroke-width="3"/>
        <circle cx="68" cy="18" r="7" fill="#FB7185" stroke="#5C4033" stroke-width="3"/>
        <circle cx="60" cy="18" r="4.5" fill="#FDE047" stroke="#5C4033" stroke-width="2.5"/>
        <!-- Rounded Body -->
        <path d="M22 58C22 36 38 24 68 24C98 24 122 36 122 58C122 64 118 66 112 66H30C24 66 22 63 22 58Z" fill="#F9A8D4" stroke="#5C4033" stroke-width="3.8"/>
        <!-- Cream Icing -->
        <path d="M36 28Q46 38 56 28Q66 38 76 28Q86 38 96 28" stroke="#FFFDF5" stroke-width="6" stroke-linecap="round" fill="none"/>
        <!-- Face -->
        <circle cx="84" cy="46" r="4" fill="#5C4033"/>
        <circle cx="82.5" cy="44.5" r="1.4" fill="#FFF"/>
        <circle cx="104" cy="46" r="4" fill="#5C4033"/>
        <circle cx="102.5" cy="44.5" r="1.4" fill="#FFF"/>
        <ellipse cx="77" cy="52" rx="4.5" ry="2.6" fill="#FB7185" opacity="0.75"/>
        <ellipse cx="111" cy="52" rx="4.5" ry="2.6" fill="#FB7185" opacity="0.75"/>
        <path d="M90 50Q94 54 98 50" stroke="#5C4033" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <!-- Heart -->
        <path d="M46 44C46 40 40 40 40 44C40 48 46 52 46 52C46 52 52 48 52 44C52 40 46 40 46 44Z" fill="#FFFDF5" stroke="#5C4033" stroke-width="2.4"/>
        <!-- Wheels -->
        <circle cx="44" cy="68" r="13" fill="#5C4033"/>
        <circle cx="44" cy="68" r="6" fill="#FCE7F3"/>
        <circle cx="98" cy="68" r="13" fill="#5C4033"/>
        <circle cx="98" cy="68" r="6" fill="#FCE7F3"/>
      </svg>`
    },
    {
      id: 'star-crown',
      name: '星星冠軍車',
      enName: 'Star Champion',
      unlockStars: 12,
      accent: '#EAB308',
      bg: '#FEF9C3',
      svg: `<svg viewBox="0 0 140 90" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Crown -->
        <path d="M50 24L54 10L64 18L72 8L80 18L90 10L94 24Z" fill="#FDE047" stroke="#5C4033" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Sleek Q Car Body -->
        <path d="M18 58C20 38 38 24 68 24C96 24 118 34 124 52C126 60 122 66 114 66H28C21 66 17 63 18 58Z" fill="#FACC15" stroke="#5C4033" stroke-width="3.8"/>
        <!-- Racing Stripe -->
        <rect x="24" y="54" width="96" height="8" rx="4" fill="#38BDF8" stroke="#5C4033" stroke-width="2.5"/>
        <!-- Face -->
        <circle cx="86" cy="43" r="4.2" fill="#5C4033"/>
        <circle cx="84.5" cy="41.5" r="1.4" fill="#FFF"/>
        <circle cx="106" cy="43" r="4.2" fill="#5C4033"/>
        <circle cx="104.5" cy="41.5" r="1.4" fill="#FFF"/>
        <ellipse cx="79" cy="48" rx="4.5" ry="2.5" fill="#F58DA8"/>
        <ellipse cx="113" cy="48" rx="4.5" ry="2.5" fill="#F58DA8"/>
        <path d="M92 47Q96 51 100 47" stroke="#5C4033" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <!-- Wheels -->
        <circle cx="42" cy="68" r="13" fill="#5C4033"/>
        <circle cx="42" cy="68" r="6" fill="#FEF08A"/>
        <circle cx="100" cy="68" r="13" fill="#5C4033"/>
        <circle cx="100" cy="68" r="6" fill="#FEF08A"/>
      </svg>`
    }
  ],

  rivalCarSvg: `<svg viewBox="0 0 140 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Abu Antenna -->
    <line x1="68" y1="8" x2="68" y2="22" stroke="#5C4033" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="68" cy="8" r="5" fill="#38BDF8" stroke="#5C4033" stroke-width="2.8"/>
    <!-- Body -->
    <path d="M22 58C22 36 40 24 70 24C100 24 120 36 122 56C123 63 118 66 112 66H30C24 66 22 63 22 58Z" fill="#BAE6FD" stroke="#5C4033" stroke-width="3.8"/>
    <path d="M24 54H120C121 62 117 66 112 66H30C25 66 23 62 24 54Z" fill="#38BDF8" stroke="#5C4033" stroke-width="3.2"/>
    <!-- Abu Visor Face -->
    <rect x="74" y="34" width="38" height="18" rx="9" fill="#FFFDF5" stroke="#5C4033" stroke-width="3"/>
    <circle cx="86" cy="43" r="3.5" fill="#5C4033"/>
    <circle cx="102" cy="43" r="3.5" fill="#5C4033"/>
    <path d="M91 46Q94 49 97 46" stroke="#5C4033" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Heart Badge -->
    <path d="M48 41C48 37 42 37 42 41C42 45 48 49 48 49C48 49 54 45 54 41C54 37 48 37 48 41Z" fill="#0284C7" stroke="#5C4033" stroke-width="2.4"/>
    <!-- Wheels -->
    <circle cx="44" cy="68" r="13" fill="#5C4033"/>
    <circle cx="44" cy="68" r="6" fill="#E0F2FE"/>
    <circle cx="98" cy="68" r="13" fill="#5C4033"/>
    <circle cx="98" cy="68" r="6" fill="#E0F2FE"/>
  </svg>`,

  stationery: [
    {
      id: 'book',
      article: 'a',
      word: 'book',
      phrase: 'a book',
      zh: '書',
      phonetic: '/bʊk/',
      sentence: "It's a book.",
      sentenceZh: '它是一本書。',
      color: '#3B82F6',
      bg: '#EFF6FF',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="22" width="72" height="78" rx="10" fill="#3B82F6" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="34" y="22" width="62" height="78" rx="8" fill="#60A5FA" stroke="#1E3A8A" stroke-width="4"/>
        <path d="M34 86H94V92C94 96.4 90.4 100 86 100H34V86Z" fill="#FEF3C7" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="46" y="38" width="38" height="22" rx="5" fill="#FFFDF7" stroke="#1E3A8A" stroke-width="3"/>
        <path d="M54 46H76M54 53H70" stroke="#1E3A8A" stroke-width="3" stroke-linecap="round"/>
        <circle cx="48" cy="72" r="4" fill="#FDE047"/>
        <circle cx="62" cy="72" r="4" fill="#FDE047"/>
      </svg>`
    },
    {
      id: 'pen',
      article: 'a',
      word: 'pen',
      phrase: 'a pen',
      zh: '原子筆',
      phonetic: '/pɛn/',
      sentence: "It's a pen.",
      sentenceZh: '它是一枝原子筆。',
      color: '#6366F1',
      bg: '#EEF2FF',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-40 60 60)">
          <rect x="48" y="20" width="24" height="62" rx="6" fill="#6366F1" stroke="#1E1B4B" stroke-width="4"/>
          <rect x="48" y="20" width="24" height="20" rx="6" fill="#A5B4FC" stroke="#1E1B4B" stroke-width="4"/>
          <path d="M72 28H80V54H72" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M48 82H72L60 104L48 82Z" fill="#E2E8F0" stroke="#1E1B4B" stroke-width="4" stroke-linejoin="round"/>
          <path d="M57 98H63L60 104L57 98Z" fill="#1E1B4B"/>
          <rect x="54" y="48" width="12" height="24" rx="4" fill="#4338CA"/>
        </g>
      </svg>`
    },
    {
      id: 'pencil',
      article: 'a',
      word: 'pencil',
      phrase: 'a pencil',
      zh: '鉛筆',
      phonetic: '/ˈpɛnsəl/',
      sentence: "It's a pencil.",
      sentenceZh: '它是一枝鉛筆。',
      color: '#F59E0B',
      bg: '#FFFBEB',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(40 60 60)">
          <rect x="48" y="16" width="24" height="14" rx="5" fill="#FB7185" stroke="#451A03" stroke-width="4"/>
          <rect x="48" y="28" width="24" height="10" fill="#CBD5E1" stroke="#451A03" stroke-width="4"/>
          <rect x="48" y="38" width="24" height="46" fill="#FBBF24" stroke="#451A03" stroke-width="4"/>
          <line x1="56" y1="38" x2="56" y2="84" stroke="#D97706" stroke-width="3"/>
          <line x1="64" y1="38" x2="64" y2="84" stroke="#D97706" stroke-width="3"/>
          <path d="M48 84H72L60 106L48 84Z" fill="#FDE68A" stroke="#451A03" stroke-width="4" stroke-linejoin="round"/>
          <path d="M56 98H64L60 106L56 98Z" fill="#1E293B"/>
        </g>
      </svg>`
    },
    {
      id: 'eraser',
      article: 'an',
      word: 'eraser',
      phrase: 'an eraser',
      zh: '橡皮擦',
      phonetic: '/ɪˈresɚ/',
      sentence: "It's an eraser.",
      sentenceZh: '它是一塊橡皮擦。',
      color: '#EC4899',
      bg: '#FDF2F8',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-18 60 62)">
          <rect x="20" y="38" width="80" height="44" rx="8" fill="#F8FAFC" stroke="#1E293B" stroke-width="4"/>
          <path d="M52 38H92C96.4 38 100 41.6 100 46V74C100 78.4 96.4 82 92 82H52V38Z" fill="#38BDF8" stroke="#1E293B" stroke-width="4"/>
          <rect x="52" y="38" width="12" height="44" fill="#FB7185" stroke="#1E293B" stroke-width="4"/>
          <circle cx="78" cy="60" r="6" fill="#FFFDF7"/>
        </g>
      </svg>`
    },
    {
      id: 'ruler',
      article: 'a',
      word: 'ruler',
      phrase: 'a ruler',
      zh: '尺',
      phonetic: '/ˈrulɚ/',
      sentence: "It's a ruler.",
      sentenceZh: '它是一把尺。',
      color: '#EF4444',
      bg: '#FEF2F2',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-35 60 60)">
          <rect x="14" y="42" width="92" height="36" rx="6" fill="#F87171" stroke="#7F1D1D" stroke-width="4"/>
          <path d="M28 42V56M40 42V52M52 42V58M64 42V52M76 42V56M88 42V52" stroke="#FFFDF7" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="96" cy="60" r="4" fill="#FFFDF7"/>
        </g>
      </svg>`
    },
    {
      id: 'marker',
      article: 'a',
      word: 'marker',
      phrase: 'a marker',
      zh: '彩色筆、麥克筆',
      phonetic: '/ˈmɑrkɚ/',
      sentence: "It's a marker.",
      sentenceZh: '它是一枝彩色筆。',
      color: '#10B981',
      bg: '#ECFDF5',
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(38 60 60)">
          <rect x="45" y="18" width="30" height="58" rx="8" fill="#10B981" stroke="#064E3B" stroke-width="4"/>
          <rect x="49" y="76" width="22" height="14" rx="3" fill="#FFFDF7" stroke="#064E3B" stroke-width="4"/>
          <path d="M53 90H67L64 103H56L53 90Z" fill="#059669" stroke="#064E3B" stroke-width="4" stroke-linejoin="round"/>
          <rect x="53" y="30" width="14" height="32" rx="4" fill="#A7F3D0"/>
        </g>
      </svg>`
    }
  ],

  coreWords: [
    { word: 'this', zh: '這個（近）', example: "What's this?", icon: '👆', color: '#FF7A2F' },
    { word: 'that', zh: '那個（遠）', example: "What's that?", icon: '👉', color: '#3B82F6' },
    { word: 'it', zh: '它；牠', example: "It's a book.", icon: '✨', color: '#8B5CF6' },
    { word: 'a / an', zh: '一個（隻……等）', example: 'a pen / an eraser', icon: '1️⃣', color: '#10B981' }
  ],

  dailyTalk: [
    { en: 'Good job!', zh: '做得好！', icon: '👍', speaker: 'Abu' },
    { en: 'Thanks!', zh: '謝謝！', icon: '😊', speaker: 'Friend' },
    { en: 'Cool!', zh: '酷！', icon: '🤩', speaker: 'Edison' },
    { en: 'Oh, no!', zh: '喔，不！', icon: '😱', speaker: 'Friend' },
    { en: 'Thank you.', zh: '謝謝你（們）。', icon: '🙏', speaker: 'Kids' },
    { en: "You're welcome.", zh: '不客氣。', icon: '💛', speaker: 'Abu' }
  ],

  aAnWords: [
    { word: 'book', article: 'a', zh: '書', icon: '📖' },
    { word: 'cat', article: 'a', zh: '貓', icon: '🐱' },
    { word: 'duck', article: 'a', zh: '鴨子', icon: '🦆' },
    { word: 'pencil', article: 'a', zh: '鉛筆', icon: '✏️' },
    { word: 'ruler', article: 'a', zh: '尺', icon: '📏' },
    { word: 'pen', article: 'a', zh: '原子筆', icon: '🖊️' },
    { word: 'marker', article: 'a', zh: '彩色筆', icon: '🖍️' },
    { word: 'boy', article: 'a', zh: '男孩', icon: '👦' },
    { word: 'tiger', article: 'a', zh: '老虎', icon: '🐯' },
    { word: 'apple', article: 'an', zh: '蘋果', icon: '🍎' },
    { word: 'insect', article: 'an', zh: '昆蟲', icon: '🐞' },
    { word: 'ox', article: 'an', zh: '公牛', icon: '🐂' },
    { word: 'eraser', article: 'an', zh: '橡皮擦', icon: '🧽' },
    { word: 'umbrella', article: 'an', zh: '雨傘', icon: '☂️' },
    { word: 'igloo', article: 'an', zh: '冰屋', icon: '🧊' },
    { word: 'ant', article: 'an', zh: '螞蟻', icon: '🐜' },
    { word: 'otter', article: 'an', zh: '水獺', icon: '🦦' }
  ],

  // Exact 5 words from p.52 "Your Turn! Read and Match"
  p52MatchWords: [
    { word: 'igloo', article: 'an', zh: '冰屋', icon: '🧊' },
    { word: 'boy', article: 'a', zh: '男孩', icon: '👦' },
    { word: 'ant', article: 'an', zh: '螞蟻', icon: '🐜' },
    { word: 'tiger', article: 'a', zh: '老虎', icon: '🐯' },
    { word: 'otter', article: 'an', zh: '水獺', icon: '🦦' }
  ],

  phonics: [
    {
      letter: 'Pp',
      upper: 'P',
      lower: 'p',
      sound: '/p/',
      soundTip: '雙唇緊閉爆破出氣（無聲）',
      chant: 'P, P, pig! P, P, pink!',
      color: '#EC4899',
      bg: '#FDF2F8',
      words: [
        { word: 'pig', zh: '豬', icon: '🐷' },
        { word: 'pink', zh: '粉紅色（的）', icon: '🩷' }
      ]
    },
    {
      letter: 'Qq',
      upper: 'Q',
      lower: 'q',
      sound: '/kw/',
      soundTip: '像「誇」的開頭氣音',
      chant: 'Q, Q, queen! Q, Q, quiz!',
      color: '#8B5CF6',
      bg: '#F5F3FF',
      words: [
        { word: 'queen', zh: '皇后', icon: '👸' },
        { word: 'quiz', zh: '小測驗', icon: '📝' }
      ]
    },
    {
      letter: 'Rr',
      upper: 'R',
      lower: 'r',
      sound: '/r/',
      soundTip: '舌尖微捲，不碰上顎',
      chant: 'R, R, red! R, R, rabbit!',
      color: '#EF4444',
      bg: '#FEF2F2',
      words: [
        { word: 'red', zh: '紅色（的）', icon: '🔴' },
        { word: 'rabbit', zh: '兔子', icon: '🐰' }
      ]
    },
    {
      letter: 'Ss',
      upper: 'S',
      lower: 's',
      sound: '/s/',
      soundTip: '像小蛇發出嘶嘶聲',
      chant: 'S, S, snake! S, S, sun!',
      color: '#10B981',
      bg: '#ECFDF5',
      words: [
        { word: 'snake', zh: '蛇', icon: '🐍' },
        { word: 'sun', zh: '太陽', icon: '☀️' }
      ]
    },
    {
      letter: 'Tt',
      upper: 'T',
      lower: 't',
      sound: '/t/',
      soundTip: '舌尖輕彈上齒齦（無聲）',
      chant: 'T, T, turtle! T, T, tiger!',
      color: '#F59E0B',
      bg: '#FFFBEB',
      words: [
        { word: 'turtle', zh: '烏龜', icon: '🐢' },
        { word: 'tiger', zh: '老虎', icon: '🐯' }
      ]
    }
  ],

  storyLines: [
    { num: 1, scene: '在 Dino Mall 大賣場', speaker: 'Amber', avatar: '👧🏻', color: '#EC4899', en: 'Hello, Mia! How are you?', zh: '哈囉，Mia！你好嗎？' },
    { num: 2, scene: '在 Dino Mall 大賣場', speaker: 'Mia', avatar: '👧🏼', color: '#F59E0B', en: "Hi, Amber! I'm fine.", zh: '嗨，Amber！我很好。' },
    { num: 3, scene: '在 Dino Mall 大賣場', speaker: 'Edison', avatar: '🧒🏽', color: '#10B981', en: 'Wow! Cool!', zh: '哇！酷！' },
    { num: 4, scene: '小車車推車區', speaker: 'Clerk', avatar: '🧢', color: '#64748B', en: 'Hey! Stop! How old are you?', zh: '嘿！停下來！你幾歲？' },
    { num: 5, scene: '小車車推車區', speaker: 'Abu', avatar: '🤖', color: '#38BDF8', en: "I'm ... um ...", zh: '我……呃……' },
    { num: 6, scene: '大家幫忙拉出 Abu', speaker: 'Abu', avatar: '🤖', color: '#38BDF8', en: 'Thank you.', zh: '謝謝你們。' },
    { num: 7, scene: '大家幫忙拉出 Abu', speaker: 'Friends', avatar: '🎉', color: '#8B5CF6', en: "You're welcome.", zh: '不客氣。' },
    { num: 8, scene: '挑選愛心文具', speaker: 'Edison', avatar: '🧒🏽', color: '#10B981', en: "What's this?", zh: '這是什麼？' },
    { num: 9, scene: '挑選愛心文具', speaker: 'Leo', avatar: '👦🏼', color: '#F97316', en: "It's a marker.", zh: '它是一枝彩色筆。' },
    { num: 10, scene: '挑選愛心文具', speaker: 'Edison', avatar: '🧒🏽', color: '#10B981', en: "What's that?", zh: '那是什麼？' },
    { num: 11, scene: '挑選愛心文具', speaker: 'Leo', avatar: '👦🏼', color: '#F97316', en: "It's an eraser.", zh: '它是一塊橡皮擦。' },
    { num: 12, scene: '在 Edison 家 (At Edison\'s Home)', speaker: 'Amber', avatar: '👧🏻', color: '#EC4899', en: "What's this?", zh: '這是什麼？' },
    { num: 13, scene: '在 Edison 家 (At Edison\'s Home)', speaker: 'Edison', avatar: '🧒🏽', color: '#10B981', en: "It's a marker!", zh: '它是一枝彩色筆！' },
    { num: 14, scene: '打包愛心文具送往衣索比亞', speaker: 'Mia', avatar: '👧🏼', color: '#F59E0B', en: 'Good job!', zh: '做得好！' },
    { num: 15, scene: '打包愛心文具送往衣索比亞', speaker: 'Abu', avatar: '🤖', color: '#38BDF8', en: 'Thanks!', zh: '謝謝！' }
  ],

  storyOrder: [
    { id: 'c', order: 1, icon: '🛒', title: '在賣場買文具', desc: 'Amber 和朋友推著購物車採購文具 (Dino Mall)' },
    { id: 'a', order: 2, icon: '📦', title: '打包愛心文具箱', desc: '大家和 Abu 一起把文具裝箱寄往衣索比亞 (Ethiopia)' },
    { id: 'b', order: 3, icon: '🌍', title: '非洲小朋友收到禮物', desc: 'Project Pencil Case 愛心文具援非洲計畫完成！' }
  ],

  song: {
    title: "What's This?",
    tune: 'Tune: Ten Little Indians (十個印第安小朋友旋律)',
    lines: [
      { en: "What's this? What's this?", zh: '這是什麼？這是什麼？' },
      { en: "It's a pencil!", zh: '它是一枝鉛筆！' },
      { en: 'Pencil, pencil. This is a pencil.', zh: '鉛筆，鉛筆。這是一枝鉛筆。' },
      { en: "What's that? What's that?", zh: '那是什麼？那是什麼？' },
      { en: "It's a marker.", zh: '它是一枝彩色筆。' },
      { en: 'La, la, la, la, la.', zh: '啦，啦，啦，啦，啦。' }
    ]
  },

  bookParts: [
    {
      id: 'isbn',
      num: 1,
      en: 'ISBN',
      zh: '國際標準書碼',
      desc: '每一本書專屬的「身分證號碼」，通常印在封底條碼上方，方便圖書館與書店找書。',
      icon: '🔢'
    },
    {
      id: 'title',
      num: 2,
      en: 'title',
      zh: '書名',
      desc: '書本的名字，通常用最大、最顯眼的字體印在封面上，例如 Harry Potter。',
      icon: '🏷️'
    },
    {
      id: 'author',
      num: 3,
      en: 'author',
      zh: '作者',
      desc: '寫出這本書故事或內容的人，例如 J. K. Rowling。',
      icon: '✍️'
    },
    {
      id: 'illustrator',
      num: 4,
      en: 'illustrator',
      zh: '繪者',
      desc: '為這本書畫插圖的畫家，讓故事變得更生動有趣！',
      icon: '🎨'
    }
  ],

  librarySigns: [
    { en: 'No Eating or Drinking', zh: '禁止飲食', icon: '🍔' },
    { en: 'No Smoking', zh: '禁止吸菸', icon: '🚬' },
    { en: 'No Pets', zh: '禁止寵物', icon: '🐶' }
  ],

  examBank: [
    // 文具單字 (Vocabulary) — 4 種不同考法
    {
      id: 'ex1',
      category: '文具單字',
      prompt: '寫作業不小心寫錯字時，你需要借哪一種文具來擦掉？',
      audio: 'an eraser',
      options: ['a ruler', 'an eraser', 'a marker', 'a book'],
      answer: 1,
      explain: 'eraser 是「橡皮擦」，可以用來擦掉鉛筆寫錯的字！'
    },
    {
      id: 'ex2',
      category: '文具單字',
      prompt: '想在筆記本上畫出一條筆直的線，應該用哪一個文具？',
      audio: 'a ruler',
      options: ['a ruler', 'a book', 'a pencil', 'an eraser'],
      answer: 0,
      explain: 'ruler 是「尺」（a ruler 一把尺），用來量長度與畫直線。'
    },
    {
      id: 'ex3',
      category: '文具單字',
      prompt: '單字 "marker" 的中文意思是什麼？',
      audio: 'marker',
      options: ['原子筆', '橡皮擦', '彩色筆／麥克筆', '筆記本'],
      answer: 2,
      explain: 'marker 是「彩色筆、麥克筆」；原子筆是 pen。'
    },
    {
      id: 'ex4',
      category: '文具單字',
      prompt: '「原子筆」和「鉛筆」的英文分別是？',
      audio: 'pen, pencil',
      options: ['pencil / pen', 'pen / pencil', 'book / pen', 'marker / ruler'],
      answer: 1,
      explain: 'pen 是「原子筆」，pencil 是「鉛筆」，別搞混囉！'
    },

    // a / an 文法 (Grammar) — 5 種不同考法（填空／規則／選擇／挑錯／配對）
    {
      id: 'ex5',
      category: 'a / an 文法',
      prompt: "選出正確的空格：It's _____ eraser.",
      audio: "It's an eraser.",
      options: ['a', 'an', 'this', 'that'],
      answer: 1,
      explain: 'eraser 是母音 e 開頭，所以前面要用 an（an eraser）。'
    },
    {
      id: 'ex6',
      category: 'a / an 文法',
      prompt: 'Kung Fu Abu 說，單字是哪五個「母音字母」開頭時前面要用 an？（課本 p.52）',
      audio: 'a, e, i, o, u',
      options: ['a, b, c, d, e', 'p, q, r, s, t', 'a, e, i, o, u', 'a, e, i, y, z'],
      answer: 2,
      explain: '記住母音五兄弟 a, e, i, o, u 開頭的單字要用 an，其他子音用 a！'
    },
    {
      id: 'ex7',
      category: 'a / an 文法',
      prompt: '下列哪一個單字前面應該用 "an"？（課本 p.52）',
      audio: 'boy, tiger, igloo, ruler',
      options: ['boy', 'tiger', 'igloo', 'ruler'],
      answer: 2,
      explain: 'igloo（冰屋）是母音 i 開頭，所以要用 an igloo！'
    },
    {
      id: 'ex8',
      category: 'a / an 文法',
      prompt: '抓蟲挑戰！下列哪一個片語的 a / an 用法「有錯」？',
      audio: 'a duck, an apple, an umbrella, an ant',
      options: ['a duck', 'an apple', 'a umbrella', 'an ant'],
      answer: 2,
      explain: 'umbrella（雨傘）是母音 u 開頭，應該寫成 an umbrella 才對喔！'
    },
    {
      id: 'ex9',
      category: 'a / an 文法',
      prompt: '下列哪一組配對「完全正確」？',
      audio: 'an otter, a tiger',
      options: ['a eraser / an book', 'an otter / a tiger', 'an boy / a ant', 'a umbrella / an pen'],
      answer: 1,
      explain: 'otter 是母音 o 開頭用 an；tiger 是子音 t 開頭用 a。'
    },

    // What's this / that 句型 (Sentences) — 5 種不同考法（近指／重組／對話填空／辨正／應答）
    {
      id: 'ex10',
      category: '核心句型',
      prompt: '指著「手邊近距離」的物品問「這是什麼？」，應該怎麼說？',
      audio: "What's this?",
      options: ["What's that?", "What's this?", 'How are you?', 'How old are you?'],
      answer: 1,
      explain: "this 表示「這個（近）」；所以「這是什麼？」是 What's this?。"
    },
    {
      id: 'ex11',
      category: '核心句型',
      prompt: '句子重組：把「that / ? / What\'s」排成詢問遠方物品的正確問句！',
      audio: "What's that?",
      options: ["That what's?", "What's that?", "? That's what", "What's ? that"],
      answer: 1,
      explain: "詢問遠方物品「那是什麼？」的正確語序是 What's that?。"
    },
    {
      id: 'ex12',
      category: '核心句型',
      prompt: "A: What's that?  B: _____ a pencil.",
      audio: "What's that? It's a pencil.",
      options: ["I'm", "It's", 'You are', 'What'],
      answer: 1,
      explain: "回答 What's this / that? 時，要用 It's a / an ...（它是……）。"
    },
    {
      id: 'ex13',
      category: '核心句型',
      prompt: '下列哪一個句子文法「完全正確」？',
      audio: "It's a marker.",
      options: ["It's a eraser.", "It's an marker.", "It's a marker.", "It's an ruler."],
      answer: 2,
      explain: "marker 是子音 m 開頭，所以 It's a marker. 是正確的！"
    },
    {
      id: 'ex14',
      category: '核心句型',
      prompt: '當同學指著桌上的書問你 "What\'s this?" 時，哪一句是最自然的回答？',
      audio: "What's this? It's a book.",
      options: ["I'm fine.", "It's a book.", "You're welcome.", 'Good job!'],
      answer: 1,
      explain: "別人問 What's this?（這是什麼？），要回答 It's a book.（它是一本書。）。"
    },

    // Daily Talk & Story Time — 4 種情境
    {
      id: 'ex15',
      category: '日常對話',
      prompt: '想要稱讚朋友「做得好！」，英文怎麼說？',
      audio: 'Good job!',
      options: ['Oh, no!', 'Good job!', 'Hey! Stop!', 'Thank you.'],
      answer: 1,
      explain: 'Good job! 的意思是「做得好！」。'
    },
    {
      id: 'ex16',
      category: '日常對話',
      prompt: '當別人對你說 "Thank you." 時，你可以怎麼回答？',
      audio: "Thank you. You're welcome.",
      options: ["You're welcome.", "I'm fine.", "What's this?", 'Cool!'],
      answer: 0,
      explain: "別人道謝（Thank you.）時，回應「不客氣」是 You're welcome.。"
    },
    {
      id: 'ex17',
      category: '日常對話',
      prompt: '在海灘淨灘或看到超帥的東西時，可以開心地讚嘆「酷！」怎麼說？',
      audio: 'Cool!',
      options: ['Oh, no!', 'Cool!', 'Stop!', 'Thanks!'],
      answer: 1,
      explain: 'Cool! 的意思是「酷！」（課本 p.46 & p.92 Daily Talk）。'
    },
    {
      id: 'ex18',
      category: '故事閱讀',
      prompt: '在 Unit 3 故事中，大家參加 "Project Pencil Case" 是要把愛心文具送到哪裡？',
      audio: 'Project Pencil Case, Ethiopia',
      options: ['Dino Mall', 'Ethiopia（衣索比亞）', 'Library', "Edison's Home"],
      answer: 1,
      explain: 'Project Pencil Case 是愛心文具援非洲計畫，將文具寄往衣索比亞（Ethiopia）！'
    },

    // 自然發音 Pp-Tt (Phonics) — 3 種不同考法（同首音／發音字母／找不同）
    {
      id: 'ex19',
      category: '自然發音',
      prompt: '下列哪一個單字與 "pig" 的字首音相同？',
      audio: 'pig',
      options: ['queen', 'pink', 'red', 'sun'],
      answer: 1,
      explain: 'pig 和 pink 都是 Pp /p/ 開頭！'
    },
    {
      id: 'ex20',
      category: '自然發音',
      prompt: '單字 "queen"（皇后）和 "quiz"（小測驗）都是哪個字母開頭，發 /kw/ 的音？',
      audio: 'queen, quiz',
      options: ['Pp', 'Qq', 'Rr', 'Tt'],
      answer: 1,
      explain: 'queen 和 quiz 都是 Qq /kw/ 開頭的自然發音單字（課本 p.48）。'
    },
    {
      id: 'ex21',
      category: '自然發音',
      prompt: '下列哪一個單字的字首音和其他三個「不同」？',
      audio: 'sun, snake, red',
      options: ['sun', 'snake', 'red', 'six'],
      answer: 2,
      explain: 'sun、snake、six 都是 Ss /s/ 開頭，只有 red 是 Rr /r/ 開頭。'
    },

    // 書籍探索 Parts of a Book — 3 種不同考法（實例判斷／功能理解／圖書館標誌）
    {
      id: 'ex22',
      category: '書籍資訊',
      prompt: '在《Harry Potter》書本封面上印著 "J. K. Rowling"，這是書本的哪一項資訊？（課本 p.51）',
      audio: 'author',
      options: ['title（書名）', 'author（作者）', 'illustrator（繪者）', 'ISBN（書碼）'],
      answer: 1,
      explain: 'J. K. Rowling 是寫出哈利波特故事的「作者（author）」！'
    },
    {
      id: 'ex23',
      category: '書籍資訊',
      prompt: '書本封底條碼上方、用來像身分證一樣識別每本書的「國際標準書碼」簡稱是？',
      audio: 'ISBN',
      options: ['title', 'ISBN', 'author', 'illustrator'],
      answer: 1,
      explain: 'ISBN 是「國際標準書碼」，圖書館與書店常用它快速找書。'
    },
    {
      id: 'ex24',
      category: '書籍資訊',
      prompt: '在圖書館看到標誌 "No Eating or Drinking"，意思是？（課本 p.50）',
      audio: 'No Eating or Drinking',
      options: ['禁止吸菸', '禁止寵物', '禁止飲食', '禁止奔跑'],
      answer: 2,
      explain: 'No Eating or Drinking 是「禁止飲食」。'
    }
  ]
};

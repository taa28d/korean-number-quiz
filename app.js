(() => {
  'use strict';

  /* ━━ 1. 数の読み方 ━━ */

  const ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const ONES_BEFORE_UNIT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  const SINO_DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

  const READ_NATIVE = {
    1: 'ハナ', 2: 'トゥル', 3: 'セッ', 4: 'ネッ', 5: 'タソッ',
    6: 'ヨソッ', 7: 'イルゴプ', 8: 'ヨドル', 9: 'アホプ', 10: 'ヨル',
    20: 'スムル', 30: 'ソルン', 40: 'マフン', 50: 'シュィン',
    60: 'イェスン', 70: 'イルン', 80: 'ヨドゥン', 90: 'アフン',
  };
  const READ_SINO = {
    1: 'イル', 2: 'イ', 3: 'サム', 4: 'サ', 5: 'オ', 6: 'ユク', 7: 'チル', 8: 'パル', 9: 'ク',
    10: 'シプ', 100: 'ペク', 1000: 'チョン', 10000: 'マン',
  };

  const nativeWord = n => TENS[Math.floor(n / 10)] + ONES[n % 10];

  // 助数詞の前では 하나→한、둘→두、셋→세、넷→네、스물→스무 に変わる
  const nativeBeforeUnit = n =>
    n === 20 ? '스무' : TENS[Math.floor(n / 10)] + ONES_BEFORE_UNIT[n % 10];

  function sinoBelow10000(n) {
    let text = '';
    for (const [unit, name] of [[1000, '천'], [100, '백'], [10, '십']]) {
      const digit = Math.floor(n / unit) % 10;
      if (digit) text += (digit === 1 ? '' : SINO_DIGITS[digit]) + name;
    }
    return text + SINO_DIGITS[n % 10];
  }

  // 만の位で分かち書きする（15,000 → 만 오천）
  function sinoWord(n) {
    const man = Math.floor(n / 10000);
    const rest = n % 10000;
    const parts = [];
    if (man) parts.push(man === 1 ? '만' : sinoBelow10000(man) + '만');
    if (rest) parts.push(sinoBelow10000(rest));
    return parts.join(' ');
  }

  const fmt = n => n.toLocaleString('en-US');
  const priceWord = n => `${sinoWord(n)} 원`;
  const monthWord = m => ({ 6: '유월', 10: '시월' })[m] ?? `${sinoWord(m)}월`;
  const dayWord = d => `${sinoWord(d)}일`;
  const dateWord = (m, d) => `${monthWord(m)} ${dayWord(d)}`;
  const hourWord = h => `${nativeBeforeUnit(h)} 시`;
  const minuteWord = m => `${sinoWord(m)} 분`;

  // 最後の文字の下に子音（パッチム）があるか。ハングルは28字ごとに同じ母音の並びになる
  const hasFinal = word => (word.charCodeAt(word.length - 1) - 0xAC00) % 28 !== 0;
  const politeBe = word => word + (hasFinal(word) ? '이에요' : '예요');

  /* ━━ 2. 問題の材料 ━━ */

  const ROUND_SIZE = 10;
  const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const UNITS = { 개: '個', 명: '人', 잔: '杯', 병: '本' };
  const MORE_UNITS = { 권: '冊', 장: '枚', 마리: '匹', 대: '台' };
  const unitsOf = unit => (unit in UNITS ? UNITS : MORE_UNITS);
  const ITEMS = [
    { id: 'apple', ko: '사과', ja: 'りんご', c: '개' },
    { id: 'mandarin', ko: '귤', ja: 'みかん', c: '개' },
    { id: 'bread', ko: '빵', ja: 'パン', c: '개' },
    { id: 'egg', ko: '달걀', ja: '卵', c: '개' },
    { id: 'student', ko: '학생', ja: '学生', c: '명' },
    { id: 'friend', ko: '친구', ja: '友だち', c: '명' },
    { id: 'child', ko: '아이', ja: '子ども', c: '명' },
    { id: 'coffee', ko: '커피', ja: 'コーヒー', c: '잔' },
    { id: 'tea', ko: '차', ja: 'お茶', c: '잔' },
    { id: 'juice', ko: '주스', ja: 'ジュース', c: '잔' },
    { id: 'beer', ko: '맥주', ja: 'ビール', c: '병' },
    { id: 'soju', ko: '소주', ja: '焼酎', c: '병' },
    { id: 'water', ko: '물', ja: '水', c: '병' },
  ];
  // Lv.12 で習う数え方の言葉。それより前のレベルに混ざらないように分けておく
  const MORE_ITEMS = [
    { id: 'book', ko: '책', ja: '本', c: '권' },
    { id: 'magazine', ko: '잡지', ja: '雑誌', c: '권' },
    { id: 'ticket', ko: '표', ja: 'チケット', c: '장' },
    { id: 'photo', ko: '사진', ja: '写真', c: '장' },
    { id: 'cat', ko: '고양이', ja: '猫', c: '마리' },
    { id: 'puppy', ko: '강아지', ja: '子犬', c: '마리' },
    { id: 'car', ko: '자동차', ja: '車', c: '대' },
    { id: 'computer', ko: '컴퓨터', ja: 'パソコン', c: '대' },
  ];
  const itemById = id => [...ITEMS, ...MORE_ITEMS].find(item => item.id === id);

  // Lv.13「〜です」で使う名詞
  const NOUNS = [
    { id: 'student', ko: '학생', ja: '学生' },
    { id: 'teacher', ko: '선생님', ja: '先生' },
    { id: 'worker', ko: '회사원', ja: '会社員' },
    { id: 'japanese', ko: '일본 사람', ja: '日本人' },
    { id: 'korean', ko: '한국 사람', ja: '韓国人' },
    { id: 'water', ko: '물', ja: '水' },
    { id: 'bread', ko: '빵', ja: 'パン' },
    { id: 'friend', ko: '친구', ja: '友だち' },
    { id: 'doctor', ko: '의사', ja: '医者' },
    { id: 'singer', ko: '가수', ja: '歌手' },
    { id: 'coffee', ko: '커피', ja: 'コーヒー' },
    { id: 'apple', ko: '사과', ja: 'りんご' },
    { id: 'milk', ko: '우유', ja: '牛乳' },
  ];

  /* 動詞の形。各項目は「正しい形|間違い|間違い|間違い」の順。
     間違いは学習者が作りやすい形を手で書く。보아요、마시어요、하였어요 のように
     正しい別の言い方は、間違いとして出さないために入れない。
     join は 다 を取った形につく語尾。하다 は特別な形なので持たない。 */
  const VERBS = [
    {
      id: 'go', dict: '가다', ja: '行く', stem: '行き', join: '아요',
      present: '가요|가아요|가어요|개요',
      past: '갔어요|갔아요|갔요|가요',
      formal: '갑니다|갑습니다|가습니다|가니다',
      neg: '안 가요|가요 안|안 가아요|안 가어요',
      plan: '갈 거예요|갈 거에요|가을 거예요|가 거예요',
    },
    {
      id: 'come', dict: '오다', ja: '来る', stem: '来', join: '아요',
      present: '와요|오아요|오요|워요',
      past: '왔어요|왔아요|왔요|와요',
      formal: '옵니다|옵습니다|오습니다|오니다',
      neg: '안 와요|와요 안|안 오아요|안 오요',
      plan: '올 거예요|올 거에요|오을 거예요|오 거예요',
    },
    {
      id: 'eat', dict: '먹다', ja: '食べる', stem: '食べ', join: '어요',
      present: '먹어요|먹아요|머거요|먹요',
      past: '먹었어요|먹았어요|먹었요|먹어요',
      formal: '먹습니다|먹읍니다|먹니다|먹슴니다',
      neg: '안 먹어요|먹어요 안|안 먹아요|안 먹요',
      plan: '먹을 거예요|먹을 거에요|먹 거예요|머글 거예요',
    },
    {
      id: 'drink', dict: '마시다', ja: '飲む', stem: '飲み', join: '어요',
      present: '마셔요|마시요|마사요|마서요',
      past: '마셨어요|마셨아요|마셨요|마셔요',
      formal: '마십니다|마십습니다|마시습니다|마시니다',
      neg: '안 마셔요|마셔요 안|안 마시요|안 마사요',
      plan: '마실 거예요|마실 거에요|마시을 거예요|마시 거예요',
    },
    {
      id: 'see', dict: '보다', ja: '見る', stem: '見', join: '아요',
      present: '봐요|보요|버요|바요',
      past: '봤어요|봤아요|봤요|봐요',
      formal: '봅니다|봅습니다|보습니다|보니다',
      neg: '안 봐요|봐요 안|안 보요|안 버요',
      plan: '볼 거예요|볼 거에요|보을 거예요|보 거예요',
    },
    {
      id: 'buy', dict: '사다', ja: '買う', stem: '買い', join: '아요',
      present: '사요|사아요|사어요|새요',
      past: '샀어요|샀아요|샀요|사요',
      formal: '삽니다|삽습니다|사습니다|사니다',
      neg: '안 사요|사요 안|안 사아요|안 사어요',
      plan: '살 거예요|살 거에요|사을 거예요|사 거예요',
    },
    {
      id: 'read', dict: '읽다', ja: '読む', stem: '読み', join: '어요',
      present: '읽어요|읽아요|일거요|읽요',
      past: '읽었어요|읽았어요|읽었요|읽어요',
      formal: '읽습니다|읽읍니다|읽니다|읽슴니다',
      neg: '안 읽어요|읽어요 안|안 읽아요|안 읽요',
      plan: '읽을 거예요|읽을 거에요|읽 거예요|일글 거예요',
    },
    {
      id: 'sleep', dict: '자다', ja: '寝る', stem: '寝', join: '아요',
      present: '자요|자아요|자어요|재요',
      past: '잤어요|잤아요|잤요|자요',
      formal: '잡니다|잡습니다|자습니다|자니다',
      neg: '안 자요|자요 안|안 자아요|안 자어요',
      plan: '잘 거예요|잘 거에요|자을 거예요|자 거예요',
    },
    {
      id: 'meet', dict: '만나다', ja: '会う', stem: '会い', join: '아요',
      present: '만나요|만나아요|만나어요|만내요',
      past: '만났어요|만났아요|만났요|만나요',
      formal: '만납니다|만납습니다|만나습니다|만나니다',
      neg: '안 만나요|만나요 안|안 만나아요|안 만나어요',
      plan: '만날 거예요|만날 거에요|만나을 거예요|만나 거예요',
    },
    {
      id: 'learn', dict: '배우다', ja: '学ぶ', stem: '学び', join: '어요',
      present: '배워요|배우요|배와요|배우아요',
      past: '배웠어요|배웠아요|배웠요|배워요',
      formal: '배웁니다|배웁습니다|배우습니다|배우니다',
      neg: '안 배워요|배워요 안|안 배우요|안 배와요',
      plan: '배울 거예요|배울 거에요|배우을 거예요|배우 거예요',
    },
    {
      id: 'do', dict: '하다', ja: 'する', stem: 'し',
      present: '해요|하요|하아요|하어요',
      past: '했어요|했아요|했요|해요',
      formal: '합니다|합습니다|하습니다|하니다',
      neg: '안 해요|해요 안|안 하요|안 하어요',
      plan: '할 거예요|할 거에요|하을 거예요|하 거예요',
    },
    {
      id: 'study', dict: '공부하다', ja: '勉強する', stem: '勉強し',
      present: '공부해요|공부하요|공부하아요|공부하어요',
      past: '공부했어요|공부했아요|공부했요|공부해요',
      formal: '공부합니다|공부합습니다|공부하습니다|공부하니다',
      neg: '공부 안 해요|안 공부해요|공부해요 안|공부 안 하요',
      plan: '공부할 거예요|공부할 거에요|공부하을 거예요|공부하 거예요',
    },
  ];

  // Lv.18：形が変わる言葉。polite は日本語の丁寧な言い方、why は変わり方の説明
  const WARP = 'ㅂが워に変わります';
  const LOST = 'ㅂ니다の前でㄹが消えます';
  const HARD_WORDS = [
    { id: 'cold', dict: '춥다', ja: '寒い', polite: '寒いです', why: WARP, present: '추워요|춥어요|춥아요|추와요' },
    { id: 'hot', dict: '덥다', ja: '暑い', polite: '暑いです', why: WARP, present: '더워요|덥어요|덥아요|더와요' },
    { id: 'spicy', dict: '맵다', ja: '辛い', polite: '辛いです', why: WARP, present: '매워요|맵어요|맵아요|매와요' },
    { id: 'easy', dict: '쉽다', ja: '易しい', polite: '易しいです', why: WARP, present: '쉬워요|쉽어요|쉽아요|쉬와요' },
    { id: 'hard', dict: '어렵다', ja: '難しい', polite: '難しいです', why: WARP, present: '어려워요|어렵어요|어렵아요|어려와요' },
    {
      id: 'live', dict: '살다', ja: '住む', polite: '住んでいます', why: '살 + 아요 → 살아요。사요（買います）とは別の言葉です', lost: LOST,
      present: '살아요|살어요|사라요|사요', formal: '삽니다|살습니다|살읍니다|사습니다',
    },
    {
      id: 'make', dict: '만들다', ja: '作る', polite: '作ります', why: '만들 + 어요 → 만들어요', lost: LOST,
      present: '만들어요|만들아요|만드러요|만드요', formal: '만듭니다|만들습니다|만들읍니다|만드습니다',
    },
    {
      id: 'know', dict: '알다', ja: '知る', polite: '知っています', why: '알 + 아요 → 알아요', lost: LOST,
      present: '알아요|알어요|아라요|아요', formal: '압니다|알습니다|알읍니다|아습니다',
    },
    { id: 'unknown', dict: '모르다', ja: '知らない', polite: '知りません', why: '르で終わる言葉は、ㄹが増えて 몰라요 の形になります', present: '몰라요|모라요|모르아요|모르어요' },
    { id: 'hear', dict: '듣다', ja: '聞く', polite: '聞きます', why: 'ㄷがㄹに変わります', present: '들어요|듣어요|듣아요|드러요' },
    { id: 'busy', dict: '바쁘다', ja: '忙しい', polite: '忙しいです', why: 'ㅡが消えて 아요 がつきます', present: '바빠요|바쁘아요|바쁘어요|바뻐요' },
    { id: 'hurt', dict: '아프다', ja: '痛い', polite: '痛いです', why: 'ㅡが消えて 아요 がつきます', present: '아파요|아프아요|아프어요|아퍼요' },
  ];

  const verbById = id => [...VERBS, ...HARD_WORDS].find(verb => verb.id === id);
  const stemOf = verb => verb.dict.slice(0, -1);

  // 「〜したい」は全部同じ作り方なので、表に書かずに組み立てる
  function formsOf(verb, form) {
    if (form !== 'want') return verb[form].split('|');
    const stem = stemOf(verb);
    return [
      `${stem}고 싶어요`, `${stem}고 싶아요`, `${stem}고 십어요`,
      verb.past.split('|')[0].replace('어요', '고 싶어요'),
    ];
  }
  const formOf = (verb, form) => formsOf(verb, form)[0];
  const missOf = (verb, form) => formsOf(verb, form).slice(1);

  function verbJa(verb, form) {
    if (verb.polite) return verb.polite;
    const { ja, stem } = verb;
    return {
      present: `${stem}ます`, formal: `${stem}ます`, past: `${stem}ました`,
      neg: `${stem}ません`, want: `${stem}たいです`, plan: `${ja}つもりです`,
    }[form];
  }

  // 聞いて意味を選ぶ問題で、同じ動詞の別の形も選択肢に入れる。習っていない形は入れない
  const NEAR_FORM = { past: 'present', neg: 'present', want: 'plan', plan: 'want' };

  // 数と動詞を組み合わせた文で使える言葉
  const LINE_ITEMS = {
    drink: ['coffee', 'tea', 'juice', 'beer', 'soju', 'water'],
    eat: ['apple', 'mandarin', 'bread', 'egg'],
    buy: ['book', 'magazine', 'ticket', 'apple', 'bread', 'beer'],
    read: ['book', 'magazine'],
    see: ['photo'],
    meet: ['friend', 'student'],
  };
  const CLOCK_VERBS = ['go', 'come', 'eat', 'sleep', 'meet', 'study'];

  // コンビニの商品。値段は練習用の目安
  const GOODS = [
    { id: 'kimbap', ko: '삼각김밥', ja: '三角おにぎり', price: 1200 },
    { id: 'ramen', ko: '컵라면', ja: 'カップ麺', price: 1500 },
    { id: 'banana', ko: '바나나우유', ja: 'バナナ牛乳', price: 1700 },
    { id: 'water', ko: '생수', ja: '水', price: 1000 },
    { id: 'coffee', ko: '커피', ja: 'コーヒー', price: 1800 },
    { id: 'snack', ko: '과자', ja: 'お菓子', price: 2000 },
    { id: 'choco', ko: '초콜릿', ja: 'チョコレート', price: 1400 },
    { id: 'bento', ko: '도시락', ja: 'お弁当', price: 4500 },
    { id: 'sandwich', ko: '샌드위치', ja: 'サンドイッチ', price: 2800 },
  ];
  const goodById = id => GOODS.find(good => good.id === id);

  // レジで使う言い回し
  const PHRASES = {
    card: { ask: 'カードで払いたい', ko: '카드로 할게요', how: '카드 = カード、할게요 = 〜にします' },
    cash: { ask: '現金で払いたい', ko: '현금으로 할게요', how: '현금 = 現金、할게요 = 〜にします' },
    receipt: { ask: 'レシートがほしい', ko: '영수증 주세요', how: '영수증 = レシート、주세요 = ください' },
    noBag: { ask: '袋はいらない', ko: '봉투는 괜찮아요', how: '봉투 = 袋、괜찮아요 = 結構です' },
    total: { ask: '全部でいくらか聞きたい', ko: '전부 얼마예요?', how: '전부 = 全部、얼마 = いくら' },
    heat: { ask: '温めてほしい', ko: '데워 주세요', how: '데우다 = 温める、주세요 = ください' },
    chopsticks: { ask: 'お箸がほしい', ko: '젓가락 주세요', how: '젓가락 = お箸、주세요 = ください' },
  };

  // コンビニ4から使う言い回し
  const MORE_PHRASES = {
    closing: { ask: '何時までか聞きたい', ko: '몇 시까지 해요?', how: '몇 시 = 何時、까지 = 〜まで' },
    toilet: { ask: 'トイレの場所を聞きたい', ko: '화장실 어디예요?', how: '화장실 = トイレ、어디 = どこ' },
    thisOne: { ask: 'これがほしい', ko: '이거 주세요', how: '이거 = これ、주세요 = ください' },
    howMuch: { ask: 'これの値段を聞きたい', ko: '이거 얼마예요?', how: '이거 = これ、얼마 = いくら' },
    hasBag: { ask: '袋があるか聞きたい', ko: '봉투 있어요?', how: '봉투 = 袋、있어요 = あります' },
  };

  // 店員さんがよく言う言葉
  const STAFF = {
    welcome: { ko: '어서 오세요', ja: 'いらっしゃいませ' },
    bag: { ko: '봉투 필요하세요?', ja: '袋は必要ですか' },
    point: { ko: '포인트 카드 있으세요?', ja: 'ポイントカードはありますか' },
    heat: { ko: '데워 드릴까요?', ja: '温めましょうか' },
    receipt: { ko: '영수증 드릴까요?', ja: 'レシートはいりますか' },
    bye: { ko: '안녕히 가세요', ja: 'さようなら' },
  };

  // 字面や響きが似ていて取り違えやすい組み合わせ
  const LOOK_NATIVE = {
    1: [2], 2: [1, 3], 3: [4, 2], 4: [3, 5], 5: [6, 4], 6: [5, 8, 10], 7: [9, 8], 8: [6, 10], 9: [7, 8],
    10: [6, 8, 20], 20: [10, 30], 30: [20, 80], 40: [70, 90], 50: [60, 40],
    60: [50, 80], 70: [40, 90], 80: [30, 60, 90], 90: [40, 70, 80],
  };
  const LOOK_SINO = {
    1: [2, 7, 8], 2: [1, 4], 3: [4, 10], 4: [3, 10], 5: [9, 2],
    6: [9, 1], 7: [1, 8], 8: [7, 1], 9: [6, 5], 10: [4, 3],
  };

  const range = (from, to, step = 1) =>
    Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

  const ROUND_BIG = [...range(100, 900, 100), ...range(1000, 9000, 1000), ...range(10000, 90000, 10000)];

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const sample = (list, count) => shuffle(list).slice(0, count);
  const pickOne = list => list[Math.floor(Math.random() * list.length)];

  /* ━━ 3. 間違いの選択肢 ━━ */

  const poolOf = n => (n <= 10 ? range(1, 10) : n < 100 ? range(10, 99) : ROUND_BIG);

  // pool：選択肢に出してよい数。習っていない言葉を混ぜないために、レベルごとに絞る
  function wrongNumbers(sys, n, pool = poolOf(n)) {
    const native = sys === 'native';
    const table = native ? LOOK_NATIVE : LOOK_SINO;
    const ten = n - n % 10;
    const one = n % 10;
    const close = [];
    const related = [];

    if (n >= 100) {
      const unit = 10 ** (String(n).length - 1);
      const lead = n / unit;
      close.push(...LOOK_SINO[lead].filter(x => x < 10).map(x => x * unit), n * 10, n / 10);
      related.push(...range(1, 9).map(x => x * unit));
    } else if (ten && one) {
      for (const x of table[one]) if (x < 10) close.push(ten + x);
      if (native) {
        for (const x of table[ten]) if (x % 10 === 0) close.push(x + one);
      } else {
        for (const x of table[ten / 10]) if (x < 10) close.push(x * 10 + one);
        close.push(one * 10 + ten / 10); // 27と72のように位を取り違える
      }
      related.push(...range(1, 9).map(x => ten + x), ...range(1, 9).map(x => x * 10 + one));
    } else {
      close.push(...(table[n] ?? table[n / 10].map(x => x * 10)));
      related.push(...(one ? range(1, 9) : range(10, 90, 10)));
    }

    const wrong = [];
    for (const tier of [shuffle(close).slice(0, 2), shuffle(related), shuffle(pool)]) {
      for (const x of tier) {
        if (x !== n && pool.includes(x) && !wrong.includes(x)) wrong.push(x);
      }
    }
    return wrong;
  }

  function closePrices(n, max = 100000) {
    const unit = 10 ** (String(n).length - 1);
    const lead = Math.floor(n / unit);
    const nextUnit = unit / 10;
    const second = Math.floor(n / nextUnit) % 10;
    const near = LOOK_SINO[lead].filter(x => x < 10).map(x => n + (x - lead) * unit);
    if (second) near.push(...LOOK_SINO[second].filter(x => x < 10).map(x => n + (x - second) * nextUnit));
    near.push(n + unit, n - unit, n * 10, n + nextUnit);
    return shuffle([...new Set(near)]).filter(x => x > 0 && x !== n && x % 100 === 0 && x < max);
  }

  // 値段を固有数詞で言ってしまった形（実際には使わない言い方）
  function priceInNative(n) {
    const man = Math.floor(n / 10000);
    const cheon = Math.floor(n / 1000) % 10;
    const baek = Math.floor(n / 100) % 10;
    const parts = [];
    if (man) parts.push(`${nativeBeforeUnit(man)}만`);
    const rest = (cheon ? `${nativeBeforeUnit(cheon)}천` : '') + (baek ? `${nativeBeforeUnit(baek)}백` : '');
    if (rest) parts.push(rest);
    return `${parts.join(' ')} 원`;
  }

  function wrongDates(m, d) {
    const months = (m <= 10 ? LOOK_SINO[m] : m === 11 ? [12, 1] : [11, 2]).filter(x => x <= 12 && d <= DAYS_IN_MONTH[x - 1]);
    const days = wrongNumbers('sino', d).filter(x => x <= 28).slice(0, 4);
    return shuffle([...months.map(x => [x, d]), ...days.map(x => [m, x])]);
  }

  // もう一方の数え方で言ってしまった選択肢の印。sys はその選択肢が使った数え方、n はその数
  const slip = (text, sys, n) => ({ text, sys, n });
  const leadOf = n => Number(String(n)[0]);

  // slips：選んだら「数え方の取り違え」とわかる選択肢。復習で使い分けの問題を足すのに使う
  function choiceSet(right, wrongs, lang, slips = []) {
    const picked = [...new Set(wrongs)].filter(text => text !== right).slice(0, 3);
    const slipOf = text => slips.find(entry => entry.text === text);
    return shuffle([
      { text: right, lang, right: true },
      ...picked.map(text => {
        const found = slipOf(text);
        return { text, lang, right: false, ...(found && { mixed: { sys: found.sys, n: found.n } }) };
      }),
    ]);
  }

  /* ━━ 4. 問題を組み立てる ━━
     spec は問題の中身だけを持つ小さな記録。build(spec) で画面に出す形にする。 */

  function placeValues(n) {
    return [...String(n)]
      .map((digit, i, all) => Number(digit) * 10 ** (all.length - 1 - i))
      .filter(Boolean);
  }

  function howToRead(sys, n) {
    const reading = (sys === 'native' ? READ_NATIVE : READ_SINO)[n];
    if (reading) return { text: reading };
    const wordOf = sys === 'native' ? nativeWord : sinoWord;
    return { text: placeValues(n).map(p => `${wordOf(p)} ${fmt(p)}`).join(' + '), lang: 'ko' };
  }

  function buildNumber({ sys, n, listen, pool }) {
    const wordOf = sys === 'native' ? nativeWord : sinoWord;
    const word = wordOf(n);
    const wrong = pool ? wrongNumbers(sys, n, range(...pool)) : wrongNumbers(sys, n);
    const base = {
      key: `num:${sys}:${n}`,
      word,
      note: fmt(n),
      say: word,
      pair: `${fmt(n)} = ${word}`,
      how: howToRead(sys, n),
    };
    if (listen) {
      return { ...base, prompt: '聞こえた数はどれ？', choices: choiceSet(fmt(n), wrong.map(fmt), 'ja') };
    }
    if (Math.random() < .5) {
      return {
        ...base,
        prompt: 'この韓国語はいくつ？',
        show: { text: word, lang: 'ko' },
        choices: choiceSet(fmt(n), wrong.map(fmt), 'ja'),
      };
    }
    return {
      ...base,
      prompt: 'この数を韓国語で言うと？',
      show: { text: fmt(n), lang: 'ja' },
      choices: choiceSet(word, wrong.map(wordOf), 'ko'),
    };
  }

  // early：まだ「いち、に、さん」の数え方を習っていない段階。その言葉を選択肢に出さない
  function buildCounter({ item: id, n, ask, listen, early }) {
    const item = itemById(id);
    const unitJa = unitsOf(item.c)[item.c];
    const form = nativeBeforeUnit(n);
    const plain = nativeWord(n);
    const koOf = (word, unit = item.c) => `${item.ko} ${word} ${unit}`;
    const jaOf = x => `${item.ja} ${x}${unitJa}`;
    const word = koOf(form);
    const ja = jaOf(n);
    const others = wrongNumbers('native', n);
    const base = {
      key: `cnt:${id}:${n}:${ask}`,
      word,
      note: ja,
      say: word,
      pair: `${ja} = ${word}`,
      how: { text: `${plain === form ? '' : `数える言葉の前で ${plain} → ${form}。`}${item.c} = ${unitJa}` },
    };
    if (listen) {
      return { ...base, prompt: '聞こえたのはどれ？', choices: choiceSet(ja, others.map(jaOf), 'ja') };
    }
    if (ask === 'ja') {
      return { ...base, prompt: 'どういう意味？', show: { text: word, lang: 'ko' }, choices: choiceSet(ja, others.map(jaOf), 'ja') };
    }
    if (ask === 'unit') {
      return {
        ...base,
        prompt: '□に入る言葉は？',
        show: { text: `${item.ko} ${form} □`, lang: 'ko' },
        gloss: ja,
        choices: choiceSet(item.c, Object.keys(unitsOf(item.c)), 'ko'),
      };
    }
    const wrongForms = [
      ...(plain === form ? [] : [koOf(plain)]),
      ...(early ? [] : [koOf(sinoWord(n))]),
      ...others.map(x => koOf(nativeBeforeUnit(x))),
    ];
    return {
      ...base,
      prompt: '韓国語で言うと？',
      show: { text: ja, lang: 'ja' },
      choices: choiceSet(word, wrongForms, 'ko', [slip(koOf(sinoWord(n)), 'sino', n)]),
    };
  }

  function buildPrice({ n, listen, max }) {
    const word = priceWord(n);
    const ja = `${fmt(n)}ウォン`;
    const near = closePrices(n, max);
    const base = {
      key: `price:${n}`,
      word,
      note: ja,
      say: word,
      pair: `${ja} = ${word}`,
      how: { text: '値段は漢数詞で言います' },
    };
    if (listen) {
      return { ...base, prompt: '聞こえた値段はどれ？', choices: choiceSet(ja, near.map(x => `${fmt(x)}ウォン`), 'ja') };
    }
    return {
      ...base,
      prompt: '値段の言い方は？',
      show: { text: ja, lang: 'ja' },
      choices: choiceSet(word, [priceInNative(n), ...near.map(priceWord)], 'ko', [slip(priceInNative(n), 'native', leadOf(n))]),
    };
  }

  function buildDate({ m, d, listen }) {
    const word = dateWord(m, d);
    const ja = `${m}月${d}日`;
    const near = wrongDates(m, d);
    const irregular = { 6: '육월', 10: '십월' }[m];
    const base = {
      key: `date:${m}:${d}`,
      word,
      note: ja,
      say: word,
      pair: `${ja} = ${word}`,
      how: { text: irregular ? `日付は漢数詞。${m}月は ${irregular} ではなく ${monthWord(m)}` : '日付は漢数詞で言います' },
    };
    if (listen) {
      return { ...base, prompt: '聞こえた日付はどれ？', choices: choiceSet(ja, near.map(([x, y]) => `${x}月${y}日`), 'ja') };
    }
    const inNative = `${nativeBeforeUnit(m)} 월 ${nativeBeforeUnit(d)} 일`;
    const wrongForms = [
      ...(irregular ? [`${irregular} ${dayWord(d)}`] : []),
      inNative,
      ...near.map(([x, y]) => dateWord(x, y)),
    ];
    return {
      ...base,
      prompt: '日付の言い方は？',
      show: { text: ja, lang: 'ja' },
      choices: choiceSet(word, wrongForms, 'ko', [slip(inNative, 'native', d)]),
    };
  }

  function buildTotal({ cart, listen, max }) {
    const lines = cart.map(([id, qty]) => ({ good: goodById(id), qty }));
    const total = lines.reduce((sum, { good, qty }) => sum + good.price * qty, 0);
    const word = priceWord(total);
    const ja = `${fmt(total)}ウォン`;
    const near = closePrices(total, max);
    const base = {
      key: `total:${cart.map(line => line.join('*')).join(',')}`,
      word,
      note: ja,
      say: `전부 ${word}입니다`,
      pair: `${ja} = ${word}`,
      how: { text: `店員さんは 전부 ${word}입니다 と言います` },
    };
    if (listen) {
      return { ...base, prompt: '店員さんの言った合計は？', choices: choiceSet(ja, near.map(x => `${fmt(x)}ウォン`), 'ja') };
    }
    const oneMissed = pickOne(lines.map(({ good, qty }) => total - good.price * qty)); // 1品足し忘れた金額
    return {
      ...base,
      prompt: '合計を韓国語で言うと？',
      receipt: { lines, total },
      choices: choiceSet(word, [...shuffle([oneMissed, ...near.slice(0, 3)]), ...near].map(priceWord), 'ko'),
    };
  }

  // 「봉투 두 개 주세요」の形。数の間違いをいくつか混ぜる。askOf は数から日本語の文を作る
  function buildAsk({ key, koName, n, askOf, how, listen, early, unit = '개' }) {
    const say = word => `${koName} ${word} ${unit} 주세요`;
    const word = say(nativeBeforeUnit(n));
    const wrong = wrongNumbers('native', n);
    const base = { key, word, note: askOf(n), say: word, pair: word, how: { text: how } };
    if (listen) {
      return { ...base, prompt: '聞こえた注文はどれ？', choices: choiceSet(askOf(n), wrong.map(askOf), 'ja') };
    }
    return {
      ...base,
      prompt: 'レジで何と言う？',
      show: { text: askOf(n), lang: 'ja' },
      choices: choiceSet(word, [
        say(nativeWord(n)),
        ...(early ? [] : [say(sinoWord(n))]),
        ...wrong.map(x => say(nativeBeforeUnit(x))),
      ], 'ko', [slip(say(sinoWord(n)), 'sino', n)]),
    };
  }

  const buildBag = ({ n, listen, early }) => buildAsk({
    key: `bag:${n}`, koName: '봉투', n, listen, early,
    askOf: x => `袋を${x}枚ください`,
    how: '봉투 = 袋、주세요 = ください',
  });

  function buildBuy({ good: id, n, listen, early }) {
    const good = goodById(id);
    return buildAsk({
      key: `buy:${id}:${n}`, koName: good.ko, n, listen, early,
      askOf: x => `${good.ja}を${x}個ください`,
      how: `${good.ko} = ${good.ja}、주세요 = ください`,
    });
  }

  function buildOrder({ item: id, n, listen }) {
    const item = itemById(id);
    const unitJa = unitsOf(item.c)[item.c];
    return buildAsk({
      key: `order:${id}:${n}`, koName: item.ko, n, listen, unit: item.c,
      askOf: x => `${item.ja}を${x}${unitJa}ください`,
      how: `${item.ko} = ${item.ja}、${item.c} = ${unitJa}`,
    });
  }

  function buildPhrase({ id }) {
    const group = id in PHRASES ? PHRASES : MORE_PHRASES;
    const phrase = group[id];
    const others = Object.values(group).filter(other => other !== phrase).map(other => other.ko);
    return {
      key: `phrase:${id}`,
      word: phrase.ko,
      note: phrase.ask,
      say: phrase.ko,
      pair: phrase.ko,
      how: { text: phrase.how },
      prompt: group === PHRASES ? 'レジで何と言う？' : 'お店で何と言う？',
      show: { text: phrase.ask, lang: 'ja' },
      choices: choiceSet(phrase.ko, shuffle(others), 'ko'),
    };
  }

  function buildStaff({ id, listen }) {
    const line = STAFF[id];
    const others = shuffle(Object.values(STAFF).filter(other => other !== line)).map(other => other.ja);
    const base = {
      key: `staff:${id}`,
      word: line.ko,
      note: line.ja,
      say: line.ko,
      pair: `${line.ja} = ${line.ko}`,
      how: { text: '店員さんがよく使う言い方です' },
      choices: choiceSet(line.ja, others, 'ja'),
    };
    if (listen) return { ...base, prompt: '店員さんは何と言った？' };
    return { ...base, prompt: '店員さんの言葉の意味は？', show: { text: line.ko, lang: 'ko' } };
  }

  // 時刻：時は固有数詞、分は漢数詞。half は「半」を使う言い方
  function buildTime({ h, m = 0, half, listen }) {
    const count = nativeBeforeUnit(h);
    const plain = nativeWord(h);
    const minuteOn = Boolean(m) && !half;
    const tail = half ? ' 반' : minuteOn ? ` ${minuteWord(m)}` : '';
    const jaTail = half ? '半' : minuteOn ? `${m}分` : '';
    const say = hour => `${hour} 시${tail}`;
    const jaOf = x => `${x}時${jaTail}`;
    const word = say(count);
    const hours = wrongNumbers('native', h, range(1, 12));
    const minutes = minuteOn ? wrongNumbers('sino', m, range(5, 55, 5)).slice(0, 2) : [];
    const changed = plain === count ? '' : `시の前で ${plain} → ${count}。`;
    const base = {
      key: `time:${h}:${half ? 'half' : m}`,
      word,
      note: jaOf(h),
      say: word,
      pair: `${jaOf(h)} = ${word}`,
      how: { text: `${changed}時は「ひとつ」の数え方${minuteOn ? '、分は「いち」の数え方' : ''}です` },
    };
    if (listen) {
      const near = [...minutes.map(x => `${h}時${x}分`), ...hours.map(jaOf)];
      return { ...base, prompt: '聞こえた時刻はどれ？', choices: choiceSet(jaOf(h), near, 'ja') };
    }
    return {
      ...base,
      prompt: '時刻の言い方は？',
      show: { text: jaOf(h), lang: 'ja' },
      choices: choiceSet(word, [
        ...(minuteOn ? [`${count} 시 ${nativeBeforeUnit(m)} 분`] : []),
        say(sinoWord(h)),
        ...(plain === count ? [] : [say(plain)]),
        ...minutes.map(x => `${count} 시 ${minuteWord(x)}`),
        ...hours.map(x => say(nativeBeforeUnit(x))),
      ], 'ko', [slip(`${count} 시 ${nativeBeforeUnit(m)} 분`, 'native', m), slip(say(sinoWord(h)), 'sino', h)]),
    };
  }

  function buildAge({ n, listen }) {
    const count = nativeBeforeUnit(n);
    const plain = nativeWord(n);
    const word = `${count} 살`;
    const jaOf = x => `${x}歳`;
    const others = wrongNumbers('native', n);
    const base = {
      key: `age:${n}`,
      word,
      note: jaOf(n),
      say: word,
      pair: `${jaOf(n)} = ${word}`,
      how: { text: `年齢は「ひとつ」の数え方です${plain === count ? '' : `。살の前で ${plain} → ${count}`}` },
    };
    if (listen) return { ...base, prompt: '聞こえた年齢はどれ？', choices: choiceSet(jaOf(n), others.map(jaOf), 'ja') };
    return {
      ...base,
      prompt: '年齢の言い方は？',
      show: { text: jaOf(n), lang: 'ja' },
      choices: choiceSet(word, [
        ...(plain === count ? [] : [`${plain} 살`]),
        `${sinoWord(n)} 살`,
        ...others.map(x => `${nativeBeforeUnit(x)} 살`),
      ], 'ko', [slip(`${sinoWord(n)} 살`, 'sino', n)]),
    };
  }

  // 「〜です」の材料。slips は数の言い方を間違えた形
  function beParts({ noun, hour, age, won, item: id, n }) {
    if (noun) {
      const { ko, ja } = NOUNS.find(entry => entry.id === noun);
      const others = shuffle(NOUNS.filter(entry => entry.id !== noun));
      return { ko, ja, slips: [], wrongJa: others.map(entry => entry.ja) };
    }
    if (hour) {
      const near = wrongNumbers('native', hour, range(1, 12));
      return {
        ko: hourWord(hour), ja: `${hour}時`,
        slips: [slip(`${sinoWord(hour)} 시`, 'sino', hour)], wrongJa: near.map(x => `${x}時`),
      };
    }
    if (age) {
      return {
        ko: `${nativeBeforeUnit(age)} 살`, ja: `${age}歳`,
        slips: [slip(`${sinoWord(age)} 살`, 'sino', age)], wrongJa: wrongNumbers('native', age).map(x => `${x}歳`),
      };
    }
    if (won) {
      return {
        ko: priceWord(won), ja: `${fmt(won)}ウォン`,
        slips: [slip(priceInNative(won), 'native', leadOf(won))], wrongJa: closePrices(won).map(x => `${fmt(x)}ウォン`),
      };
    }
    const item = itemById(id);
    const unitJa = unitsOf(item.c)[item.c];
    return {
      ko: `${item.ko} ${nativeBeforeUnit(n)} ${item.c}`, ja: `${item.ja} ${n}${unitJa}`,
      slips: [slip(`${item.ko} ${sinoWord(n)} ${item.c}`, 'sino', n)],
      wrongJa: wrongNumbers('native', n).map(x => `${item.ja} ${x}${unitJa}`),
    };
  }

  // 받침 のあとに 예요 は続かず、받침 がなければ 이에요 は使わない。이예요 と 에요 はつづりの間違い
  const beMistakes = word => (hasFinal(word) ? [`${word}예요`] : [`${word}이에요`]).concat(`${word}이예요`, `${word}에요`);

  function buildBe(spec) {
    const { ko, ja, slips, wrongJa } = beParts(spec);
    const { ask, listen } = spec;
    const word = politeBe(ko);
    const jaBe = `${ja}です`;
    const ending = word.slice(ko.length);
    const name = spec.noun || spec.hour || spec.age || spec.won || `${spec.item}${spec.n}`;
    const base = {
      key: `be:${name}:${ask}`,
      word,
      note: jaBe,
      say: word,
      pair: `${jaBe} = ${word}`,
      how: { text: `${ko} の最後の文字に${hasFinal(ko) ? 'パッチムがあるので 이에요' : 'パッチムがないので 예요'}` },
    };
    if (listen) return { ...base, prompt: '聞こえた文の意味は？', choices: choiceSet(jaBe, wrongJa.map(x => `${x}です`), 'ja') };
    if (ask === 'blank') {
      return {
        ...base,
        prompt: '□に入る形は？',
        show: { text: `${ko} □`, lang: 'ko' },
        gloss: jaBe,
        choices: choiceSet(ending, ['이에요', '예요', '이예요', '에요'], 'ko'),
      };
    }
    return {
      ...base,
      prompt: '韓国語で言うと？',
      show: { text: jaBe, lang: 'ja' },
      choices: choiceSet(
        word,
        [...slips.map(entry => politeBe(entry.text)), ...beMistakes(ko)],
        'ko',
        slips.map(entry => ({ ...entry, text: politeBe(entry.text) })),
      ),
    };
  }

  function howOfForm(verb, form) {
    const stem = stemOf(verb);
    if (verb.polite) return form === 'formal' ? verb.lost : verb.why;
    const present = formOf(verb, 'present');
    return {
      present: verb.join ? `${stem} + ${verb.join} → ${present}` : `하다 は 해요 になります`,
      past: `${present} の요を取って ㅆ어요 をつけます`,
      formal: hasFinal(stem) ? `${stem} にパッチムがあるので 습니다` : `パッチムがないので ㅂ니다`,
      neg: verb.id === 'study' ? '공부 と 해요 の間に 안 を入れます' : '動詞の前に 안 を置きます',
      want: '다 を取って 고 싶어요 をつけます',
      plan: hasFinal(stem) ? `${stem} にパッチムがあるので 을 거예요` : 'パッチムがないので ㄹ 거예요',
    }[form];
  }

  const FORM_ASK = {
    present: '「〜ます」の形は？', past: '「〜ました」の形は？', formal: 'かしこまった形は？',
    neg: '「〜ません」の形は？', want: '「〜たい」の形は？', plan: '「〜つもり」の形は？',
  };

  // ask：make は基本の形から作る、read は意味を選ぶ
  function buildVerb({ id, form, ask = 'make', listen }) {
    const verb = verbById(id);
    const word = formOf(verb, form);
    const ja = verbJa(verb, form);
    const near = NEAR_FORM[form] && !verb.polite ? [verbJa(verb, NEAR_FORM[form])] : [];
    const others = shuffle((verb.polite ? HARD_WORDS : VERBS).filter(other => other !== verb)).map(other => verbJa(other, form));
    const meanings = choiceSet(ja, [...near, ...others], 'ja');
    const base = {
      key: `verb:${id}:${form}:${ask}`,
      word,
      note: ja,
      say: word,
      pair: `${ja} = ${word}`,
      how: { text: howOfForm(verb, form) },
    };
    if (listen) return { ...base, prompt: '聞こえた言葉の意味は？', choices: meanings };
    if (ask === 'read') return { ...base, prompt: 'どういう意味？', show: { text: word, lang: 'ko' }, choices: meanings };
    const label = form === 'formal' ? `${ja}（かしこまった言い方）` : ja;
    return {
      ...base,
      prompt: verb.polite && form === 'present' ? '丁寧な形は？' : FORM_ASK[form],
      show: { text: verb.dict, lang: 'ko' },
      gloss: `${verb.ja} → ${label}`,
      choices: choiceSet(word, missOf(verb, form), 'ko'),
    };
  }

  // 「커피 두 잔 마셔요」のように、数と動詞を組み合わせた文の材料
  function lineParts({ item: itemId, verb: verbId, n, form }) {
    const item = itemById(itemId);
    const verb = verbById(verbId);
    const unitJa = unitsOf(item.c)[item.c];
    const mark = verbId === 'meet' ? 'に' : 'を';
    const bare = form === 'neg'; // 「2杯飲みません」は不自然なので、否定の文には数を入れない
    const head = x => (bare ? item.ko : `${item.ko} ${x} ${item.c}`);
    const jaHead = x => `${item.ja}${mark}${bare ? '' : `${x}${unitJa}`}`;
    const count = nativeBeforeUnit(n);
    const plain = nativeWord(n);
    const right = formOf(verb, form);
    const miss = missOf(verb, form);
    const others = wrongNumbers('native', n);
    const sameVerb = LINE_ITEMS[verbId].filter(other => other !== itemId).map(other => `${itemById(other).ja}${mark}${verbJa(verb, form)}`);
    return {
      verb,
      head: head(count),
      ko: `${head(count)} ${right}`,
      ja: `${jaHead(n)}${verbJa(verb, form)}`,
      slips: bare ? [] : [slip(`${head(sinoWord(n))} ${right}`, 'sino', n)],
      wrong: bare ? miss.map(x => `${item.ko} ${x}`) : [
        ...(plain === count ? [] : [`${head(plain)} ${right}`]),
        `${head(sinoWord(n))} ${right}`,
        `${head(count)} ${miss[0]}`,
        ...others.map(x => `${head(nativeBeforeUnit(x))} ${right}`),
      ],
      wrongJa: [
        ...(NEAR_FORM[form] ? [`${jaHead(n)}${verbJa(verb, NEAR_FORM[form])}`] : []),
        ...(bare
          ? [...sameVerb, `${jaHead(n)}${verbJa(verb, 'past')}`, `${jaHead(n)}${verbJa(verb, 'want')}`]
          : others.map(x => `${jaHead(x)}${verbJa(verb, form)}`)),
      ],
    };
  }

  function buildLine(spec) {
    const { item, verb: verbId, n, form, ask, listen } = spec;
    const { verb, head, ko, ja, wrong, wrongJa, slips } = lineParts(spec);
    const base = {
      key: `line:${verbId}:${item}:${n}:${form}:${ask}`,
      word: ko,
      note: ja,
      say: ko,
      pair: `${ja} = ${ko}`,
      how: { text: howOfForm(verb, form) },
    };
    if (listen) return { ...base, prompt: '聞こえた文の意味は？', choices: choiceSet(ja, wrongJa, 'ja') };
    if (ask === 'blank') {
      return {
        ...base,
        prompt: '□に入る形は？',
        show: { text: `${head} □`, lang: 'ko' },
        gloss: ja,
        choices: choiceSet(formOf(verb, form), missOf(verb, form), 'ko'),
      };
    }
    return { ...base, prompt: '韓国語で言うと？', show: { text: ja, lang: 'ja' }, choices: choiceSet(ko, wrong, 'ko', slips) };
  }

  // 「세 시에 가요」のように、時刻のあとに言葉が続く文
  function buildHourLine({ key, h, after, jaAfter, miss = [], how, listen }) {
    const say = hour => `${hour}${after}`;
    const jaOf = x => `${x}時${jaAfter}`;
    const word = say(hourWord(h));
    const near = wrongNumbers('native', h, range(1, 12));
    const count = nativeBeforeUnit(h);
    const plain = nativeWord(h);
    const base = { key, word, note: jaOf(h), say: word, pair: `${jaOf(h)} = ${word}`, how: { text: how } };
    if (listen) return { ...base, prompt: '聞こえた文の意味は？', choices: choiceSet(jaOf(h), near.map(jaOf), 'ja') };
    return {
      ...base,
      prompt: '韓国語で言うと？',
      show: { text: jaOf(h), lang: 'ja' },
      choices: choiceSet(word, [
        say(`${sinoWord(h)} 시`),
        ...(plain === count ? [] : [say(`${plain} 시`)]),
        ...miss,
        ...near.map(x => say(hourWord(x))),
      ], 'ko', [slip(say(`${sinoWord(h)} 시`), 'sino', h)]),
    };
  }

  function buildClock({ h, verb: verbId, form, listen }) {
    const verb = verbById(verbId);
    return buildHourLine({
      key: `clock:${h}:${verbId}:${form}`, h, listen,
      after: `에 ${formOf(verb, form)}`,
      jaAfter: `に${verbJa(verb, form)}`,
      miss: missOf(verb, form).slice(0, 1).map(x => `${hourWord(h)}에 ${x}`),
      how: `에 = 〜に。${howOfForm(verb, form)}`,
    });
  }

  const buildHours = ({ h, listen }) => buildHourLine({
    key: `hours:${h}`, h, listen, after: '까지 해요', jaAfter: 'までです', how: '까지 = 〜まで、해요 = します',
  });

  // 会話：質問への答え。number は年齢や人数のように「ひとつ」の数え方で答えるもの
  function numberAnswer(unit, jaUnit, n) {
    const count = nativeBeforeUnit(n);
    const plain = nativeWord(n);
    const ko = `${count} ${unit}`;
    return {
      ko: politeBe(ko),
      ja: `${n}${jaUnit}です`,
      slips: [slip(politeBe(`${sinoWord(n)} ${unit}`), 'sino', n)],
      wrong: [
        ...(plain === count ? [] : [politeBe(`${plain} ${unit}`)]),
        politeBe(`${sinoWord(n)} ${unit}`),
        `${ko}예요`,
        ...wrongNumbers('native', n).map(x => politeBe(`${nativeBeforeUnit(x)} ${unit}`)),
      ],
      wrongJa: wrongNumbers('native', n).map(x => `${x}${jaUnit}です`),
      how: `${unit} の前は「ひとつ」の数え方です`,
    };
  }

  function lineAnswer(spec, slipForm) {
    const { verb, head, ko, ja, wrong, wrongJa, slips } = lineParts(spec);
    return { ko, ja, slips, wrong: [`${head} ${formOf(verb, slipForm)}`, ...wrong], wrongJa, how: howOfForm(verb, spec.form) };
  }

  const TALKS = {
    hour: ({ n }) => ({
      ask: '지금 몇 시예요?', askJa: '今何時ですか',
      ko: politeBe(hourWord(n)), ja: `${n}時です`,
      slips: [slip(politeBe(`${sinoWord(n)} 시`), 'sino', n)],
      wrong: [politeBe(`${sinoWord(n)} 시`), `${hourWord(n)}이에요`, `${hourWord(n)}에요`, ...wrongNumbers('native', n, range(1, 12)).map(x => politeBe(hourWord(x)))],
      wrongJa: wrongNumbers('native', n, range(1, 12)).map(x => `${x}時です`),
      how: '時は「ひとつ」の数え方です',
    }),
    age: ({ n }) => ({ ask: '몇 살이에요?', askJa: '何歳ですか', ...numberAnswer('살', '歳', n) }),
    people: ({ n }) => ({ ask: '몇 명이에요?', askJa: '何人ですか', ...numberAnswer('명', '人', n) }),
    price: ({ n }) => ({
      ask: '얼마예요?', askJa: 'いくらですか',
      ko: politeBe(priceWord(n)), ja: `${fmt(n)}ウォンです`,
      slips: [slip(politeBe(priceInNative(n)), 'native', leadOf(n))],
      wrong: [politeBe(priceInNative(n)), `${priceWord(n)}예요`, ...closePrices(n).map(x => politeBe(priceWord(x)))],
      wrongJa: closePrices(n).map(x => `${fmt(x)}ウォンです`),
      how: '値段は「いち」の数え方です',
    }),
    did: spec => ({ ask: '어제 뭐 했어요?', askJa: '昨日、何をしましたか', ...lineAnswer({ ...spec, form: 'past' }, 'present') }),
    plan: spec => ({ ask: '내일 뭐 할 거예요?', askJa: '明日、何をするつもりですか', ...lineAnswer({ ...spec, form: 'plan' }, 'past') }),
    want: spec => ({ ask: '뭐 하고 싶어요?', askJa: '何がしたいですか', ...lineAnswer({ ...spec, form: 'want' }, 'plan') }),
    no({ item: itemId, verb: verbId }) {
      const item = itemById(itemId);
      const verb = verbById(verbId);
      const others = shuffle(VERBS.filter(other => other !== verb)).map(other => `いいえ、${verbJa(other, 'neg')}`);
      return {
        ask: `${item.ko} ${formOf(verb, 'present')}?`, askJa: `${item.ja}を${verbJa(verb, 'present')}か`,
        ko: `아니요, ${formOf(verb, 'neg')}`, ja: `いいえ、${verbJa(verb, 'neg')}`,
        wrong: missOf(verb, 'neg').map(x => `아니요, ${x}`),
        wrongJa: [`はい、${verbJa(verb, 'present')}`, ...others],
        how: howOfForm(verb, 'neg'),
      };
    },
    weather({ word }) {
      const verb = verbById(word);
      return {
        ask: '오늘 날씨 어때요?', askJa: '今日の天気はどうですか',
        ko: formOf(verb, 'present'), ja: verb.polite,
        wrong: missOf(verb, 'present'),
        wrongJa: shuffle(HARD_WORDS.filter(other => other !== verb)).map(other => other.polite),
        how: verb.why,
      };
    },
    sleep({ n }) {
      const near = wrongNumbers('native', n, range(1, 12));
      return {
        ask: '몇 시에 자요?', askJa: '何時に寝ますか',
        ko: `${hourWord(n)}에 자요`, ja: `${n}時に寝ます`,
        slips: [slip(`${sinoWord(n)} 시에 자요`, 'sino', n)],
        wrong: [`${sinoWord(n)} 시에 자요`, `${hourWord(n)}에 자아요`, ...near.map(x => `${hourWord(x)}에 자요`)],
        wrongJa: near.map(x => `${x}時に寝ます`),
        how: '時は「ひとつ」の数え方、에 = 〜に',
      };
    },
  };

  function buildTalk(spec) {
    const { ask, askJa, ko, ja, wrong, wrongJa, how, slips = [] } = TALKS[spec.id](spec);
    const name = [spec.id, spec.n, spec.item, spec.verb, spec.word].filter(Boolean).join(':');
    const base = {
      key: `talk:${name}`,
      word: ko,
      note: ja,
      say: ko,
      pair: `${ja} = ${ko}`,
      how: { text: `${ask} = ${askJa}。${how}` },
    };
    if (spec.listen) return { ...base, prompt: '聞こえた答えの意味は？', choices: choiceSet(ja, wrongJa, 'ja') };
    return {
      ...base,
      prompt: 'どう答える？',
      show: { text: ask, lang: 'ko' },
      gloss: `「${ja}」と答える`,
      choices: choiceSet(ko, wrong, 'ko', slips),
    };
  }

  const BUILDERS = {
    num: buildNumber, cnt: buildCounter, price: buildPrice, date: buildDate,
    total: buildTotal, bag: buildBag, buy: buildBuy, phrase: buildPhrase,
    order: buildOrder, staff: buildStaff, time: buildTime, age: buildAge, be: buildBe,
    verb: buildVerb, line: buildLine, clock: buildClock, hours: buildHours, talk: buildTalk,
  };

  function build(spec) {
    const q = BUILDERS[spec.t](spec);
    if (spec.listen) q.key += ':listen';
    return { ...q, listen: Boolean(spec.listen), spec };
  }

  /* ━━ 5. 1回分の問題を選ぶ ━━ */

  // 同じものが重ならないように count 個作る
  function distinct(count, make) {
    const found = new Map();
    while (found.size < count) {
      const value = make();
      found.set(JSON.stringify(value), value);
    }
    return [...found.values()];
  }

  // 同じ数が続くと答えが読めてしまうので、離れるまで並べ直す
  function spaced(specs) {
    let list = shuffle(specs);
    for (let tries = 0; tries < 50 && list.some((spec, i) => i && spec.n === list[i - 1].n); tries++) {
      list = shuffle(specs);
    }
    return list;
  }

  const numberSpecs = (sys, list, pool) => list.map(n => ({ t: 'num', sys, n, ...(pool && { pool }) }));
  const priceSpecs = (list, max) => list.map(n => ({ t: 'price', n, ...(max && { max }) }));
  const readAndListen = specs => specs.flatMap(spec => [spec, { ...spec, listen: true }]);
  const someListening = (specs, count) => shuffle(specs).map((spec, i) => (i < count ? { ...spec, listen: true } : spec));
  const halfListening = specs => someListening(specs, specs.length / 2);

  // 2桁は 스물・서른 や 이십・삼십 の十の位を覚えないと読めないので、切りのいい数を必ず混ぜる
  const twoDigits = (rounds, others) => [
    ...sample(range(20, 90, 10), rounds),
    ...sample(range(21, 99).filter(n => n % 10), others),
  ];

  function countSpecs(numbers, asks, early, unitTable = UNITS, itemList = ITEMS) {
    const units = shuffle(Object.keys(unitTable));
    const items = units.map(unit => shuffle(itemList.filter(item => item.c === unit)));
    const order = shuffle(asks);
    return numbers.map((n, i) => ({
      t: 'cnt',
      item: items[i % units.length][Math.floor(i / units.length)].id,
      n,
      ask: order[i] === 'listen' ? 'ko' : order[i],
      ...(order[i] === 'listen' && { listen: true }),
      ...(early && { early: true }),
    }));
  }

  const digit = () => pickOne(range(1, 9));
  const pickDate = (months = range(1, 12)) => {
    const m = pickOne(months);
    return { t: 'date', m, d: pickOne(range(1, DAYS_IN_MONTH[m - 1])) };
  };

  // 値段：Lv.6は1万未満。選択肢にも1万以上を出さない
  const UNDER_MAN = 10000;
  const levelSixSpecs = () => priceSpecs([
    ...distinct(3, () => digit() * 100),
    ...distinct(3, () => digit() * 1000),
    ...distinct(4, () => digit() * 1000 + digit() * 100),
  ], UNDER_MAN);

  const levelNineSpecs = () => priceSpecs([
    ...distinct(3, () => digit() * 10000),
    ...distinct(5, () => digit() * 10000 + digit() * 1000),
    ...distinct(2, () => digit() * 10000 + digit() * 1000 + digit() * 100),
  ]);

  // 1万ウォン以上の値段。Lv.9のあとのコンビニ回と会話でも使って、만 の言い方を忘れないようにする
  const manPrice = () => pickOne([digit() * 10000, digit() * 10000 + digit() * 1000]);

  // 日付：形が変わる6月と10月は毎回出す
  const levelSevenSpecs = () => [
    ...distinct(8, () => pickDate(range(1, 12).filter(m => m !== 6 && m !== 10))),
    pickDate([6]),
    pickDate([10]),
  ];

  // 使い分け：個数は固有数詞、値段と日付は漢数詞
  function levelTenSpecs() {
    const counts = [...sample(range(1, 10), 2), ...sample(range(11, 99), 2)];
    const prices = [digit() * 1000, digit() * 1000 + digit() * 100, digit() * 10000 + digit() * 1000];
    return someListening([
      ...countSpecs(counts, ['ko', 'ko', 'ko', 'ko']),
      ...priceSpecs(prices),
      ...distinct(3, pickDate),
    ], 3);
  }

  // 時刻：形が変わる1〜4時と11時、12時を6つ、ほかを4つ。切りのいい時間、分のある時間、半を混ぜる
  // 分には40分と50分を毎回出す。마흔 や 쉰 と言ってしまいやすいので、사십 분・오십 분 と比べて覚える
  function levelElevenSpecs() {
    const hours = shuffle([...sample([1, 2, 3, 4, 11, 12], 6), ...sample(range(5, 10), 4)]);
    const minutes = shuffle([40, 50, ...sample(range(5, 55, 5).filter(m => m !== 40 && m !== 50), 2)]);
    return halfListening(hours.map((h, i) => {
      if (i < 4) return { t: 'time', h };
      if (i < 8) return { t: 'time', h, m: minutes[i - 4] };
      return { t: 'time', h, m: 30, half: true };
    }));
  }

  // 年齢を4問、新しい数え方を6問。스무 살 と、形の覚えにくい40〜50代と60〜90代を毎回出す
  function levelTwelveSpecs() {
    const ages = [20, pickOne(range(11, 19)), pickOne(range(40, 59)), pickOne(range(60, 99))].map(n => ({ t: 'age', n }));
    const numbers = shuffle([1, 2, 3, 4, ...sample(range(5, 10), 2)]);
    const counts = countSpecs(numbers, ['ko', 'unit', 'unit', 'ja', 'listen', 'listen'], false, MORE_UNITS, MORE_ITEMS);
    return spaced([...someListening(ages, 1), ...counts]);
  }

  // 〜です：パッチムのある名詞とない名詞を3つずつ、数の言い方を4つ
  function levelThirteenSpecs() {
    const nouns = NOUNS.map(noun => noun.id);
    const [withFinal, withoutFinal] = [nouns.slice(0, 7), nouns.slice(7)];
    const someItem = pickOne(ITEMS);
    const specs = [
      ...sample(withFinal, 3).map(noun => ({ t: 'be', noun })),
      ...sample(withoutFinal, 3).map(noun => ({ t: 'be', noun })),
      { t: 'be', hour: pickOne(range(1, 12)) },
      { t: 'be', age: pickOne([20, 21, 22, 25, 30]) },
      { t: 'be', won: digit() * 1000 },
      { t: 'be', item: someItem.id, n: pickOne(range(1, 5)) },
    ];
    const asks = shuffle(['blank', 'blank', 'blank', 'make', 'make', 'make', 'listen', 'listen', 'listen', 'listen']);
    return specs.map((spec, i) => (asks[i] === 'listen' ? { ...spec, ask: 'make', listen: true } : { ...spec, ask: asks[i] }));
  }

  const pickLine = (verb, form, ask, extra) => ({
    t: 'line', verb, item: pickOne(LINE_ITEMS[verb]), n: pickOne(range(1, 5)), form, ask, ...extra,
  });

  // 動詞のレベルの1回分。単語の形を6問、数や時刻と組み合わせた文を4問。forms を交互に出す
  function verbRoundSpecs(forms) {
    const formAt = i => forms[i % forms.length];
    const words = sample(VERBS, 6).map((verb, i) => ({
      t: 'verb', id: verb.id, form: formAt(i), ask: i === 3 ? 'read' : 'make', ...(i > 3 && { listen: true }),
    }));
    const lines = sample(Object.keys(LINE_ITEMS), 3).map((verb, i) =>
      pickLine(verb, formAt(i), ['blank', 'whole', 'whole'][i], i === 2 ? { listen: true } : undefined));
    const clock = {
      t: 'clock', h: pickOne(range(1, 12)), verb: pickOne(CLOCK_VERBS),
      form: forms.find(form => form !== 'neg'), // 「3時に行きません」は不自然なので、否定は時刻の文にしない
    };
    return shuffle([...words, ...lines, clock]);
  }

  // 形が変わる言葉：ㅂ が3問、ㄹ が消える形が3問、そのほかが4問
  function levelEighteenSpecs() {
    const specs = [
      ...sample(['cold', 'hot', 'spicy', 'easy', 'hard'], 3).map(id => ({ t: 'verb', id, form: 'present' })),
      ...['live', 'make', 'know'].map(id => ({ t: 'verb', id, form: 'formal' })),
      { t: 'verb', id: pickOne(['live', 'make', 'know']), form: 'present' },
      { t: 'verb', id: 'unknown', form: 'present' },
      { t: 'verb', id: 'hear', form: 'present' },
      { t: 'verb', id: pickOne(['busy', 'hurt']), form: 'present' },
    ];
    const asks = shuffle(['make', 'make', 'make', 'make', 'make', 'make', 'read', 'listen', 'listen', 'listen']);
    return specs.map((spec, i) => (asks[i] === 'listen' ? { ...spec, listen: true } : { ...spec, ask: asks[i] }));
  }

  // 会話：10種類の質問を1回ずつ
  function levelNineteenSpecs() {
    const line = verb => {
      const { item, n } = pickLine(verb);
      return { verb, item, n };
    };
    const [did, plan, want] = sample(Object.keys(LINE_ITEMS), 3).map(line);
    const noVerb = pickOne(['drink', 'eat']);
    return someListening([
      { t: 'talk', id: 'hour', n: pickOne(range(1, 12)) },
      { t: 'talk', id: 'age', n: pickOne([19, 20, 21, 22, 25, 30, 34]) },
      { t: 'talk', id: 'people', n: pickOne(range(1, 5)) },
      { t: 'talk', id: 'price', n: manPrice() },
      { t: 'talk', id: 'did', ...did },
      { t: 'talk', id: 'plan', ...plan },
      { t: 'talk', id: 'want', ...want },
      { t: 'talk', id: 'no', verb: noVerb, item: pickOne(LINE_ITEMS[noVerb]) },
      { t: 'talk', id: 'weather', word: pickOne(['cold', 'hot']) },
      { t: 'talk', id: 'sleep', n: pickOne([9, 10, 11, 12]) },
    ], 4);
  }

  // 買い物かご。limit を渡すと、合計がそれ未満のかごだけを選ぶ
  function pickCart(limit = Infinity) {
    for (;;) {
      const cart = sample(GOODS, pickOne([2, 2, 3])).map(good => [good.id, pickOne([1, 1, 2, 3])]);
      if (cart.reduce((sum, [id, qty]) => sum + goodById(id).price * qty, 0) < limit) return cart;
    }
  }

  const orderOf = cart => ({ t: 'buy', good: cart[0][0], n: cart[0][1] });

  // コンビニ1：値段はまだ習っていないので、個数で注文するところまで
  function shopOneSpecs() {
    const orders = sample(GOODS, 7).map(good => ({ t: 'buy', good: good.id, n: pickOne(range(1, 5)), early: true }));
    const bags = [1, 2, 3].map(n => ({ t: 'bag', n, early: true }));
    return someListening([...orders, ...bags], 3);
  }

  // コンビニ2：1万ウォン未満の買い物で、値段と合計を言う
  function shopTwoSpecs() {
    const carts = distinct(5, () => pickCart(UNDER_MAN));
    const total = cart => ({ t: 'total', cart, max: UNDER_MAN });
    const heard = cart => ({ ...total(cart), listen: true });
    return [
      orderOf(carts[0]), { t: 'phrase', id: 'total' }, total(carts[0]),
      orderOf(carts[1]), total(carts[1]), ...priceSpecs([pickOne(GOODS).price], UNDER_MAN),
      orderOf(carts[2]), total(carts[2]), heard(carts[3]), heard(carts[4]),
    ];
  }

  // コンビニ3：3回の買い物。注文 → 合計 → 袋 → 支払い の流れで、回ごとに少し変える
  function shopThreeSpecs() {
    const carts = [pickCart(), pickCart(), pickCart()];
    const bags = shuffle([{ t: 'bag', n: 1 }, { t: 'bag', n: 2 }, { t: 'bag', n: 3 }, { t: 'phrase', id: 'noBag' }]);
    const closing = sample(['card', 'cash', 'receipt', 'chopsticks', 'total', 'heat'], 3).map(id => ({ t: 'phrase', id }));
    const total = cart => ({ t: 'total', cart });
    return [
      orderOf(carts[0]), total(carts[0]), closing[0],
      total(carts[1]), bags[0], closing[1],
      orderOf(carts[2]), total(carts[2]), bags[1], closing[2],
    ];
  }

  // コンビニ4：数える言葉で注文して、1万ウォン以上の値段を言い、閉店の時間を聞く
  function shopFourSpecs() {
    const orders = sample(['coffee', 'tea', 'juice', 'beer', 'soju', 'water', 'magazine'], 5)
      .map(item => ({ t: 'order', item, n: pickOne(range(1, 5)) }));
    const [late, later] = sample(range(8, 12), 2);
    return [
      ...someListening(orders, 2),
      { t: 'price', n: manPrice() },
      { t: 'phrase', id: 'closing' },
      { t: 'hours', h: late },
      { t: 'hours', h: later, listen: true },
      { t: 'phrase', id: 'toilet' },
    ];
  }

  // コンビニ5：買ったものを、今と過去の形で話す
  function shopFiveSpecs() {
    const [one, two] = sample(['beer', 'bread', 'book', 'magazine'], 2);
    const bought = (item, ask, extra) => ({ ...pickLine('buy', 'past', ask, extra), item });
    return [
      { t: 'phrase', id: 'thisOne' },
      { t: 'phrase', id: 'howMuch' },
      bought(one, 'blank'),
      bought(two, 'whole'),
      { t: 'be', won: manPrice(), ask: 'make' },
      { t: 'be', won: digit() * 1000 + digit() * 100, ask: 'make', listen: true },
      pickLine('drink', 'present', 'whole'),
      pickLine('eat', 'past', 'whole'),
      pickLine('drink', 'past', 'blank', { listen: true }),
      pickLine('eat', 'present', 'blank', { listen: true }),
    ];
  }

  // コンビニ6：店員さんの言葉を聞き取り、したいこと、しないこと、値段を話す
  function shopSixSpecs() {
    const lines = sample(Object.keys(STAFF), 3).map(id => ({ t: 'staff', id, listen: true }));
    return [
      lines[0],
      pickLine('drink', 'want', 'whole'),
      lines[1],
      pickLine('buy', 'neg', 'blank'),
      { t: 'phrase', id: 'hasBag' },
      lines[2],
      pickLine('eat', 'want', 'blank'),
      { t: 'verb', id: 'spicy', form: 'present', ask: 'make' },
      { t: 'be', won: manPrice(), ask: 'make' },
      pickLine('buy', 'plan', 'whole'),
    ];
  }

  /* ━━ 6. 学ぶ順番 ━━
     レベルは上から順に開く。1回10問で PASS_SCORE 問正解すると次が開く。
     コンビニ回は SHOP_EVERY レベルごとに開く。合格しなくても先のレベルには進める。
     cards は覚えるカード。[日本語, 韓国語] の組で、上から3つをホームの見出しにも使う。
     pairs は文が長いレベルのカードを2列で見せる印。 */

  const PASS_SCORE = 8;
  const SHOP_EVERY = 3;

  const cardsOf = (list, label, word) => list.map(n => [label(n), word(n)]);
  const formCards = (ids, form) => ids.map(id => [verbJa(verbById(id), form), formOf(verbById(id), form)]);
  const allVerbs = VERBS.map(verb => verb.id);

  const LESSONS = [
    {
      level: 1, name: 'はじめの5つ', sample: '하나 둘 셋',
      note: '「ひとつ、ふたつ」にあたる数え方です。韓国語の固有数詞といいます。',
      cards: cardsOf(range(1, 5), String, nativeWord),
      specs: () => spaced(readAndListen(numberSpecs('native', range(1, 5), [1, 5]))),
    },
    {
      level: 2, name: '10まで数える', sample: '여섯 일곱 여덟',
      note: '「ひとつ、ふたつ」の続きを、10まで覚えます。',
      cards: cardsOf(range(6, 10), String, nativeWord),
      specs: () => spaced(readAndListen(numberSpecs('native', range(6, 10)))),
    },
    {
      level: 3, name: '物を数える', sample: '한 개, 두 명',
      note: '物や人を数えるときは、数の形が少し変わります。하나は한、둘は두、셋は세、넷は네になります。개（個）や명（人）のような数える言葉を、助数詞といいます。',
      cards: [['1個', '한 개'], ['2人', '두 명'], ['3杯', '세 잔'], ['4本', '네 병']],
      specs: () => spaced(countSpecs(
        shuffle([1, 2, 3, 4, 1, 2, 3, 4, ...sample(range(5, 10), 2)]),
        ['ko', 'ko', 'ko', 'unit', 'unit', 'ja', 'ja', 'listen', 'listen', 'listen'],
        true,
      )),
    },
    {
      shop: 1, name: 'コンビニ1', sample: '注文と袋',
      note: 'ここまでの数え方で、注文と袋の頼み方を練習します。봉투は袋、주세요は「ください」です。',
      cards: [['袋を2枚ください', '봉투 두 개 주세요'], ['コーヒーを1個ください', '커피 한 개 주세요']],
      hero: [['袋', '봉투'], ['ください', '주세요']],
      specs: shopOneSpecs,
    },
    {
      level: 4, name: 'いち、に、さん', sample: '일 이 삼',
      note: '「いち、に、さん」にあたる数え方です。韓国語の漢数詞といいます。',
      cards: cardsOf(range(1, 10), String, sinoWord),
      specs: () => halfListening(numberSpecs('sino', range(1, 10))),
    },
    {
      level: 5, name: '11から99まで', sample: '십일, 이십',
      note: '10は십です。20は「2と10」で이십、35は「3と10と5」で삼십오のように組み合わせます。',
      cards: cardsOf([11, 20, 35, 99], String, sinoWord),
      specs: () => halfListening(numberSpecs('sino', [...sample(range(11, 19), 2), ...twoDigits(3, 5)])),
    },
    {
      level: 6, name: '値段', sample: '천 원',
      note: '値段は「いち、に、さん」の数え方で言います。百は백、千は천、원はウォンです。100や1,000は、1をつけずに言います。',
      cards: cardsOf([100, 500, 1000, 3500], n => `${fmt(n)}ウォン`, priceWord),
      specs: () => halfListening(levelSixSpecs()),
    },
    {
      shop: 2, name: 'コンビニ2', sample: '値段と合計',
      note: '1万ウォン未満の買い物で、値段と合計を言います。전부は「全部」、얼마は「いくら」です。',
      cards: [['全部でいくらですか', PHRASES.total.ko], ['全部で3,000ウォンです', `전부 ${priceWord(3000)}입니다`]],
      hero: [['全部', '전부'], ['いくら', '얼마']],
      specs: shopTwoSpecs,
    },
    {
      level: 7, name: '日付', sample: '삼월 십오일',
      note: '日付も「いち、に、さん」の数え方です。월は月、일は日です。6月と10月だけ形が変わります。',
      cards: [['3月', monthWord(3)], ['6月', monthWord(6)], ['10月', monthWord(10)], ['15日', dayWord(15)]],
      specs: () => halfListening(levelSevenSpecs()),
    },
    {
      level: 8, name: '99まで数える', sample: '스물, 서른',
      note: '「ひとつ、ふたつ」の数え方で、11から99までを覚えます。20から90は、それぞれ別の言葉です。「20個」のように物を数えるときは、스물が스무になります。',
      cards: [...cardsOf([11], String, nativeWord), ...cardsOf(range(20, 90, 10), String, nativeWord)],
      specs: () => shuffle([
        ...halfListening(numberSpecs('native', [...sample(range(11, 19), 2), ...twoDigits(3, 2)])),
        ...countSpecs([20, ...twoDigits(0, 2)], ['ko', 'ko', 'ja']),
      ]),
    },
    {
      level: 9, name: '大きい値段', sample: '만 원',
      note: '1万は、1をつけずに만と言います。2万は이만、2万5千は이만 오천です。',
      cards: cardsOf([10000, 25000, 15000], n => `${fmt(n)}ウォン`, priceWord),
      hero: cardsOf([10000, 20000, 30000], n => `${n / 10000}万`, sinoWord),
      specs: () => halfListening(levelNineSpecs()),
    },
    {
      shop: 3, name: 'コンビニ3', sample: '買い物ひと通り',
      note: '注文から合計、袋、支払いまで、レジの流れで進めます。1万ウォンを超える買い物も出ます。',
      cards: Object.values(PHRASES).map(phrase => [phrase.ask, phrase.ko]),
      hero: [['カード', '카드'], ['レシート', '영수증']],
      specs: shopThreeSpecs,
    },
    {
      level: 10, name: '使い分け', sample: '세 개, 삼월',
      note: '個数は「ひとつ」の数え方、値段と日付は「いち」の数え方です。場面で言い分けます。',
      cards: [['3個', '세 개'], ['3,000ウォン', priceWord(3000)], ['3月', monthWord(3)]],
      specs: levelTenSpecs,
    },
    {
      level: 11, name: '時刻', sample: '세 시 삼십 분', pairs: true,
      note: '時刻は2つの数え方を組み合わせます。時は「ひとつ」の数え方で、形が変わる세や두を使います。分は「いち」の数え方です。시は時、분は分、반は半です。',
      cards: [['1時', hourWord(1)], ['3時', hourWord(3)], ['12時', hourWord(12)], ['30分', minuteWord(30)], ['40分', minuteWord(40)], ['3時半', `${hourWord(3)} 반`]],
      hero: [['3時', hourWord(3)], ['30分', minuteWord(30)]],
      specs: levelElevenSpecs,
    },
    {
      level: 12, name: '年齢と数える言葉', sample: '스무 살, 책 두 권', pairs: true,
      note: '年齢は살をつけて、「ひとつ」の数え方で言います。20歳は스물ではなく스무 살です。40歳は마흔 살で、40分の사십 분とは数え方が違います。新しい数える言葉は、권（冊）、장（枚）、마리（匹）、대（台）です。',
      cards: [['20歳', '스무 살'], ['40歳', '마흔 살'], ['本2冊', '책 두 권'], ['写真3枚', '사진 세 장'], ['猫1匹', '고양이 한 마리'], ['車1台', '자동차 한 대']],
      hero: [['20歳', '스무 살'], ['本2冊', '책 두 권']],
      specs: levelTwelveSpecs,
    },
    {
      shop: 4, name: 'コンビニ4', sample: '注文と閉店の時間',
      note: '新しい数える言葉で注文します。까지は「〜まで」、어디は「どこ」です。',
      cards: [
        ['ビールを2本ください', '맥주 두 병 주세요'], ['雑誌を1冊ください', '잡지 한 권 주세요'],
        ['何時までですか', MORE_PHRASES.closing.ko], ['11時までです', `${hourWord(11)}까지 해요`], ['トイレはどこですか', MORE_PHRASES.toilet.ko],
      ],
      hero: [['まで', '까지'], ['どこ', '어디']],
      specs: shopFourSpecs,
    },
    {
      level: 13, name: '〜です', sample: '학생이에요, 친구예요', pairs: true,
      note: '「〜です」は、前の言葉の最後の文字で形が変わります。文字の下に子音（パッチム）があれば이에요、なければ예요です。학생の생には下にㅇがあるので학생이에요、친구の구にはないので친구예요です。',
      cards: [['学生です', '학생이에요'], ['友だちです', '친구예요'], ['3時です', politeBe(hourWord(3))], ['20歳です', politeBe('스무 살')]],
      hero: [['学生です', '학생이에요'], ['友だちです', '친구예요']],
      specs: levelThirteenSpecs,
    },
    {
      level: 14, name: '〜ます', sample: '먹어요, 가요', pairs: true,
      note: '動詞は、最後の다を取って形を変えます。残った部分の最後の母音がㅏかㅗなら아요、それ以外は어요をつけます。가 + 아요は가요、마시 + 어요は마셔요のように縮みます。하다は해요です。文の中では「〜を」を省けます。시のあとの에は「〜に」です。',
      cards: formCards(allVerbs, 'present'),
      specs: () => verbRoundSpecs(['present']),
    },
    {
      level: 15, name: '〜ました', sample: '먹었어요, 갔어요', pairs: true,
      note: '過去は、〜ますの形から作ります。요を取って、ㅆ어요をつけます。가요は갔어요、먹어요は먹었어요、해요は했어요です。',
      cards: formCards(allVerbs, 'past'),
      specs: () => verbRoundSpecs(['past']),
    },
    {
      shop: 5, name: 'コンビニ5', sample: '買ったものを話す',
      note: '買ったものを、今と過去の形で話します。이거は「これ」です。',
      cards: [
        ['これください', MORE_PHRASES.thisOne.ko], ['これはいくらですか', MORE_PHRASES.howMuch.ko],
        ['ビールを2本買いました', '맥주 두 병 샀어요'], ['3,000ウォンです', politeBe(priceWord(3000))],
      ],
      hero: [['これ', '이거'], ['買いました', '샀어요']],
      specs: shopFiveSpecs,
    },
    {
      level: 16, name: 'かしこまった形と否定', sample: '갑니다, 안 가요', pairs: true,
      note: 'かしこまった場面では、다を取って、パッチムがなければㅂ니다、あれば습니다をつけます。가다は갑니다、먹다は먹습니다です。「〜しません」は、動詞の前に안を置きます。공부하다のような言葉は공부 안 해요と、間に入れます。',
      cards: [...formCards(['go', 'eat', 'read'], 'formal'), ...formCards(['go', 'eat', 'study'], 'neg')],
      hero: [['行きます', '갑니다'], ['行きません', '안 가요']],
      specs: () => verbRoundSpecs(['formal', 'neg']),
    },
    {
      level: 17, name: '〜したい、〜するつもり', sample: '가고 싶어요, 갈 거예요', pairs: true,
      note: '「〜したい」は、다を取って고 싶어요をつけます。「〜するつもり」は、パッチムがなければㄹ 거예요、あれば을 거예요をつけます。가다は갈 거예요、먹다は먹을 거예요です。',
      cards: [...formCards(['go', 'eat', 'see'], 'want'), ...formCards(['go', 'eat', 'see'], 'plan')],
      hero: [['行きたいです', '가고 싶어요'], ['行くつもりです', '갈 거예요']],
      specs: () => verbRoundSpecs(['want', 'plan']),
    },
    {
      level: 18, name: '形が変わる言葉', sample: '추워요, 삽니다', pairs: true,
      note: 'ㅂで終わる言葉は、ㅂが워に変わります（춥다は추워요）。ㄹで終わる言葉は、ㅂ니다の前でㄹが消えます（살다は삽니다）。ほかに、모르다は몰라요、듣다は들어요、바쁘다は바빠요と変わります。',
      cards: [
        ...formCards(['cold', 'hot', 'spicy', 'easy', 'hard', 'live'], 'present'),
        ['住んでいます（かしこまった形）', formOf(verbById('live'), 'formal')],
        ...formCards(['make'], 'present'),
        ['作ります（かしこまった形）', formOf(verbById('make'), 'formal')],
        ...formCards(['know'], 'present'),
        ['知っています（かしこまった形）', formOf(verbById('know'), 'formal')],
        ...formCards(['unknown', 'hear', 'busy', 'hurt'], 'present'),
      ],
      specs: levelEighteenSpecs,
    },
    {
      shop: 6, name: 'コンビニ6', sample: '店員さんの言葉',
      note: '店員さんの言葉を聞き取り、したいことやしないことを話します。',
      cards: Object.values(STAFF).map(line => [line.ja, line.ko]),
      hero: [['いらっしゃいませ', STAFF.welcome.ko]],
      specs: shopSixSpecs,
    },
    {
      level: 19, name: '会話', sample: '몇 시예요? 뭐 했어요?', pairs: true,
      note: '質問に、数と形をそろえて答えます。몇は「いくつ」、뭐は「何」、어제は昨日、내일は明日、날씨は天気です。',
      cards: [['何時ですか', '지금 몇 시예요?'], ['何歳ですか', '몇 살이에요?'], ['昨日、何をしましたか', '어제 뭐 했어요?'], ['明日、何をするつもりですか', '내일 뭐 할 거예요?']],
      hero: [['何時ですか', '몇 시예요?'], ['何をしましたか', '뭐 했어요?']],
      specs: levelNineteenSpecs,
    },
  ];

  // ホームのレベル一覧の区切り。ここから文を作るレベルになる
  const FIRST_SENTENCE = LESSONS.findIndex(lesson => lesson.level === 11);
  const PARTS = [
    { name: '数を覚える', lessons: LESSONS.slice(0, FIRST_SENTENCE) },
    { name: '文で話す', lessons: LESSONS.slice(FIRST_SENTENCE) },
  ];

  const LEVEL_COUNT = LESSONS.filter(lesson => lesson.level).length;
  const SHOP_COUNT = LESSONS.filter(lesson => lesson.shop).length;
  LESSONS.forEach(lesson => { lesson.id = lesson.shop ? `shop${lesson.shop}` : `lv${lesson.level}`; });

  const lessonById = id => LESSONS.find(lesson => lesson.id === id);
  const lessonOfLevel = level => LESSONS.find(lesson => lesson.level === level);
  const lessonTitle = lesson => (lesson.shop ? lesson.name : `Lv.${lesson.level} ${lesson.name}`);

  /* ━━ 7. 音声（Web Speech API） ━━ */

  const speech = (() => {
    const synth = window.speechSynthesis || null;
    // iPhoneの韓国語の声は速さの幅が狭い。実機で 0.9 が0.95秒、0.6 が1.03秒、0.1 が1.44秒だったので、いちばん遅くする
    const SLOW_RATE = /iPhone|iPad/.test(navigator.userAgent) ? .1 : .6;
    let voice = null;
    let current = null;
    let watchdog = 0;
    let primed = false;

    // iPhoneは押した瞬間に一度読み上げ機能を使うと、少し後からの読み上げも許可される
    function prime() {
      if (!synth || primed) return;
      primed = true;
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      synth.speak(silent);
    }

    function refresh() {
      if (!synth) return;
      const voices = synth.getVoices();
      voice = voices.find(v => /^ko[-_]KR$/i.test(v.lang)) || voices.find(v => /^ko\b/i.test(v.lang)) || null;
    }

    function stop() {
      clearTimeout(watchdog);
      current = null;
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
    }

    function speak(text, { slow = false, onStart, onEnd, onFail } = {}) {
      stop();
      if (!synth) { if (onFail) onFail(); return; }
      if (synth.paused) synth.resume();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = slow ? SLOW_RATE : .9;
      if (voice) utterance.voice = voice;
      const mine = fn => (...args) => { if (current === utterance && fn) fn(...args); };
      utterance.onstart = mine(() => { clearTimeout(watchdog); if (onStart) onStart(); });
      utterance.onend = mine(() => { clearTimeout(watchdog); if (onEnd) onEnd(); });
      utterance.onerror = mine(event => {
        clearTimeout(watchdog);
        const stopped = event.error === 'canceled' || event.error === 'interrupted'; // 再生し直しただけ
        if (stopped && onEnd) onEnd();
        if (!stopped && onFail) onFail();
      });
      current = utterance;
      synth.speak(utterance);
      watchdog = setTimeout(mine(onFail), 3000); // 無音のまま止まる端末があるため
    }

    if (synth) {
      refresh();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
    }
    return { speak, stop, prime, refresh, supported: Boolean(synth), hasVoice: () => Boolean(voice) };
  })();

  /* ━━ 8. 保存（localStorage） ━━
     ブラウザの中の小さな保存場所。使えない環境でも、その場では普通に遊べるようにする。 */

  // 「Seoul Letters」になる前からの名前。変えると今までの記録が読めなくなるので、このまま使う
  const STORE_KEY = 'korean-number-quiz';
  const HISTORY_SIZE = 30;
  const ATTACK_SECONDS = 60;
  const READ_DELAY = 420;      // 答えてから単語を読み上げるまでの時間（ミリ秒）
  const MODE_NAME = { attack: 'タイムアタック', review: '復習' };
  // レベル制にする前の記録の表示名。記録は残すので読めるようにしておく
  const OLD_MODE_NAME = { read: '読み方', listen: '聞き取り', attack: 'タイムアタック', counter: '助数詞', konbini: 'コンビニ', review: '復習' };
  const OLD_SYS_NAME = { native: '固有数詞', sino: '漢数詞', mix: '場面ミックス' };

  const store = (() => {
    const fresh = () => ({
      review: {},
      sound: true,
      speak: true,
      music: true,
      // placed：始める場所を決めたか。cleared：合格したレベルの数（レベルは順に開く）
      // shops：コンビニ回ごとの最高正解数。遊んだ回、飛ばした回だけが入る
      course: { placed: false, cleared: 0, shops: {} },
      best: {},
      history: [],
      streak: { days: 0, best: 0, last: '' },
      totals: { answered: 0, correct: 0, bestCombo: 0 },
    });
    const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
    const count = value => (Number.isFinite(value) && value >= 0 ? value : 0);
    const isOldRound = ({ mode, sys, level }) => Boolean(OLD_MODE_NAME[mode] && OLD_SYS_NAME[sys]) && [1, 2, 3].includes(level);
    const withinRange = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;
    const isRound = ({ mode, sys, level }) => {
      if (sys) return false;
      if (mode === 'lesson') return withinRange(level, LEVEL_COUNT);
      if (mode === 'shop') return withinRange(level, SHOP_COUNT);
      return Boolean(MODE_NAME[mode]);
    };
    const isEntry = entry => isRecord(entry) && (isRound(entry) || isOldRound(entry))
      && [entry.score, entry.at, entry.correct, entry.total].every(Number.isFinite);

    // 保存データの形が想定と違う項目は捨てて、その項目だけ最初の状態に戻す
    function clean(saved) {
      const data = fresh();
      if (!isRecord(saved)) return data;
      if (saved.sound === false) data.sound = false;
      if (saved.music === false) data.music = false;
      // 以前は効果音と読み上げが同じ設定だったので、読み上げの設定がなければ効果音に合わせる
      data.speak = typeof saved.speak === 'boolean' ? saved.speak : data.sound;
      if (isRecord(saved.review)) data.review = saved.review;
      if (isRecord(saved.best)) {
        data.best = Object.fromEntries(Object.entries(saved.best).filter(([, entry]) => isEntry(entry)));
      }
      if (Array.isArray(saved.history)) data.history = saved.history.filter(isEntry).slice(0, HISTORY_SIZE);
      if (isRecord(saved.course)) {
        const { placed, cleared, shops } = saved.course;
        data.course.placed = placed === true;
        if (Number.isInteger(cleared) && cleared >= 0 && cleared <= LEVEL_COUNT) data.course.cleared = cleared;
        if (isRecord(shops)) {
          data.course.shops = Object.fromEntries(Object.entries(shops).filter(([shop, correct]) =>
            withinRange(Number(shop), SHOP_COUNT) && Number.isInteger(correct) && correct >= 0 && correct <= ROUND_SIZE));
        }
      }
      if (isRecord(saved.streak)) {
        data.streak = { days: count(saved.streak.days), best: count(saved.streak.best), last: String(saved.streak.last || '') };
      }
      if (isRecord(saved.totals)) {
        for (const key of Object.keys(data.totals)) data.totals[key] = count(saved.totals[key]);
      }
      return data;
    }

    function read() {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { /* 読めないときは最初の状態で始める */ }
      return clean(saved);
    }

    const self = {
      data: read(),
      save() {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(self.data)); } catch { /* 保存できなくても続ける */ }
      },
      reset() {
        self.data = fresh();
        self.save();
      },
      // コピーした文字を学習データとして読む。学習データでなければ null
      parse(text) {
        let copied = null;
        try { copied = JSON.parse(text); } catch { /* 学習データではない文字 */ }
        if (!isRecord(copied) || !isRecord(copied.totals) || !isRecord(copied.streak)) return null;
        // レベルの進みは、アプリでコピーすると progress、前のアドレスのページでコピーすると course に入っている
        return clean({ ...copied, course: copied.course ?? copied.progress });
      },
    };
    return self;
  })();

  function canBuild(spec) {
    try {
      return !/undefined|NaN/.test(build(spec).word);
    } catch {
      return false;
    }
  }

  function cleanReview() {
    for (const [key, entry] of Object.entries(store.data.review)) {
      if (!entry || !canBuild(entry.spec)) delete store.data.review[key];
    }
  }

  // 間違えた問題を保存する。picked は選んだ答え、mixed は数え方を取り違えたときの印
  function addMistake(q, choice) {
    const { why, ...spec } = q.spec;
    const before = store.data.review[q.key];
    store.data.review[q.key] = {
      spec,
      misses: (before ? before.misses : 0) + 1,
      at: Date.now(),
      ...(choice && { picked: choice.text }),
      ...(choice && choice.mixed && { mixed: choice.mixed }),
    };
  }

  const reviewCount = () => Object.keys(store.data.review).length;

  /* ━━ 苦手の自動判定 ━━
     復習では、間違えた問題のあとに、間違え方に合わせた問題を足す。
     ・似た問題：同じ種類のまま、形の近い数や、同じ変わり方をする別の言葉に変える（마흔 なら 마흔다섯 や 일흔）
     ・2回以上間違えた問題は、似た問題を2問にする
     ・選んだ答えがもう一方の数え方だったら、同じ数をその数え方で言う場面も出して、使い分けを確かめる */

  const WHY_LABEL = { similar: '似た問題', contrast: '使い分け' };
  const CHANGING_HOURS = [1, 2, 3, 4, 11, 12]; // 시 の前で形が変わる時

  function pickOther(list, value) {
    const rest = list.filter(x => x !== value);
    return rest.length ? pickOne(rest) : null;
  }

  // 形の近い数：1桁なら1桁、10台なら10台。20以上は同じ十の位か、取り違えやすい十の位（마흔 と 일흔 など）
  function nearNumber(n, sys = 'native', [min, max] = [1, 99]) {
    const ten = n - n % 10;
    const one = n % 10;
    let pools;
    if (n <= 10) pools = [range(1, 10)];
    else if (n < 20) pools = [range(11, 19), range(1, 10)];
    else {
      const look = sys === 'native'
        ? LOOK_NATIVE[ten] || []
        : (LOOK_SINO[ten / 10] || []).filter(x => x < 10).map(x => x * 10);
      const sameTen = range(ten, Math.min(ten + 9, 99));
      const otherTens = look.filter(x => x >= 20).map(x => x + one);
      pools = Math.random() < .5 ? [otherTens, sameTen] : [sameTen, otherTens];
    }
    for (const pool of pools) {
      const found = pickOther(pool.filter(x => x >= min && x <= max), n);
      if (found) return found;
    }
    return null;
  }

  // 似た値段：0の位置はそのままで、ほかの桁を変える（36,000 → 72,000）
  function nearPrice(n) {
    for (let tries = 0; tries < 20; tries++) {
      const next = Number([...String(n)].map(d => (d === '0' ? d : String(digit()))).join(''));
      if (next !== n) return next;
    }
    return null;
  }

  // 似た日付：形が変わる6月と10月はその2つから。日は1桁なら1桁、2桁なら2桁
  function nearDate(m, d) {
    const month = m === 6 || m === 10 ? pickOne([6, 10]) : pickOther(range(1, 12).filter(x => x !== 6 && x !== 10), m);
    const day = pickOther(d <= 10 ? range(1, 10) : range(11, 28), month === m ? d : 0);
    return { m: month, d: day };
  }

  const nearHour = h => pickOther(CHANGING_HOURS.includes(h) ? CHANGING_HOURS : range(5, 10), h);
  const nearMinute = m => pickOther(range(5, 55, 5), m);
  const totalOf = cart => cart.reduce((sum, [id, qty]) => sum + goodById(id).price * qty, 0);

  // 似た動詞：同じ形を、同じ変わり方をする別の言葉で
  function similarVerb(id, form) {
    const verb = verbById(id);
    if (!verb) return null;
    const hasForm = other => (form === 'want' ? VERBS.includes(other) : Boolean(other[form]));
    if (VERBS.includes(verb)) return pickOther(VERBS.filter(hasForm).map(other => other.id), id);
    const usable = HARD_WORDS.filter(hasForm);
    const sameWay = usable.filter(other => other.why === verb.why || (verb.lost && other.lost));
    return pickOther(sameWay.map(other => other.id), id) ?? pickOther(usable.map(other => other.id), id);
  }

  function similarBe(spec, change) {
    if (spec.noun) {
      const noun = NOUNS.find(entry => entry.id === spec.noun);
      if (!noun) return null;
      const sameEnd = NOUNS.filter(entry => hasFinal(entry.ko) === hasFinal(noun.ko)).map(entry => entry.id);
      return change({ noun: pickOther(sameEnd, spec.noun) });
    }
    if (spec.hour) return change({ hour: nearHour(spec.hour) });
    if (spec.age) return change({ age: nearNumber(spec.age, 'native', [11, 99]) });
    if (spec.won) return change({ won: nearPrice(spec.won) });
    if (spec.item) return change({ n: nearNumber(spec.n, 'native', [1, 5]) });
    return null;
  }

  // 否定の文には数がないので、物を変える
  function similarLine(spec, change) {
    const items = LINE_ITEMS[spec.verb] || [];
    if (spec.form === 'neg') return change({ item: pickOther(items, spec.item) });
    return change({ n: nearNumber(spec.n, 'native', [1, 5]), item: pickOne(items) });
  }

  function similarTalk(spec, change) {
    switch (spec.id) {
      case 'hour': return change({ n: nearHour(spec.n) });
      case 'sleep': return change({ n: pickOther([9, 10, 11, 12], spec.n) });
      case 'age': return change({ n: nearNumber(spec.n, 'native', [11, 99]) });
      case 'people': return change({ n: nearNumber(spec.n, 'native', [1, 5]) });
      case 'price': return change({ n: nearPrice(spec.n) });
      case 'did': case 'plan': case 'want': return similarLine(spec, change);
      case 'no': return change({ item: pickOther(LINE_ITEMS[spec.verb] || [], spec.item) });
      case 'weather': return change({ word: pickOther(['cold', 'hot'], spec.word) });
      default: return null;
    }
  }

  // 同じ種類の似た問題。決まった言い回しは似た問題を作らず、同じ問題をもう一度出すだけにする
  function similarSpec(spec) {
    const change = fields => (Object.values(fields).some(value => value === null || value === undefined) ? null : { ...spec, ...fields });
    switch (spec.t) {
      case 'num': return change({ n: nearNumber(spec.n, spec.sys, spec.pool || [1, 99]) });
      case 'cnt': return change({ n: nearNumber(spec.n, 'native', spec.early ? [1, 10] : [1, 99]) });
      case 'age': return change({ n: nearNumber(spec.n, 'native', [11, 99]) });
      case 'bag': case 'buy': case 'order': return change({ n: nearNumber(spec.n, 'native', [1, 5]) });
      case 'price': return change({ n: nearPrice(spec.n) });
      case 'total': {
        const { cart, ...rest } = spec;
        const n = nearPrice(totalOf(cart));
        return n && { ...rest, t: 'price', n };
      }
      case 'date': return change(nearDate(spec.m, spec.d));
      case 'time': return change({ h: nearHour(spec.h), ...(spec.m && !spec.half && { m: nearMinute(spec.m) }) });
      case 'clock': case 'hours': return change({ h: nearHour(spec.h) });
      case 'be': return similarBe(spec, change);
      case 'verb': return change({ id: similarVerb(spec.id, spec.form) });
      case 'line': return similarLine(spec, change);
      case 'talk': return similarTalk(spec, change);
      default: return null;
    }
  }

  // 数え方の取り違え：「いち」で言ってしまったら、同じ数を「いち」で言う日付か値段を。
  // 「ひとつ」で言ってしまったら、同じ数を「ひとつ」で言う物の数を出す
  const isMix = mixed => Boolean(mixed) && ['sino', 'native'].includes(mixed.sys)
    && Number.isInteger(mixed.n) && mixed.n >= 1 && mixed.n <= 99;

  function contrastSpec({ sys, n }) {
    if (sys === 'native') return { t: 'cnt', item: pickOne(ITEMS).id, n, ask: 'ko' };
    if (n <= 12 && Math.random() < .5) return { t: 'date', m: n, d: pickOne(range(1, 28)) };
    return { t: 'price', n: n * 1000 };
  }

  // 復習で足す問題。2回以上間違えた問題は2問。taken は同じ回に出る問題で、同じものを2回出さない
  function followUps(entry, taken = new Set()) {
    const count = entry.misses >= 2 ? 2 : 1;
    const seen = taken;
    seen.add(build(entry.spec).key);
    const extras = [];
    const add = (spec, why) => {
      if (!spec || extras.length >= count || !canBuild(spec)) return;
      const { key } = build(spec);
      if (seen.has(key)) return;
      seen.add(key);
      extras.push({ ...spec, why });
    };
    try {
      if (isMix(entry.mixed)) add(contrastSpec(entry.mixed), 'contrast');
      for (let tries = 0; tries < 12 && extras.length < count; tries++) add(similarSpec(entry.spec), 'similar');
    } catch { /* 古い形の記録から作れないときは、似た問題を足さない */ }
    return extras;
  }

  // 復習の1回分：2回以上間違えた問題を先に選ぶ。間違えた問題を出し終えてから、似た問題を出す
  function reviewSpecs() {
    const entries = Object.values(store.data.review)
      .sort((a, b) => Number(b.misses > 1) - Number(a.misses > 1) || b.at - a.at);
    const firsts = [];
    const extras = [];
    const taken = new Set(Object.keys(store.data.review));
    for (const entry of entries) {
      if (firsts.length + extras.length >= ROUND_SIZE) break;
      firsts.push(entry.spec);
      extras.push(...followUps(entry, taken).slice(0, ROUND_SIZE - firsts.length - extras.length));
    }
    return [...shuffle(firsts), ...shuffle(extras)];
  }

  const dayKey = date => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

  function yesterdayKey() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return dayKey(date);
  }

  // ストリーク：1問でも答えた日が何日続いているか
  function touchStreak() {
    const { streak } = store.data;
    const today = dayKey(new Date());
    if (streak.last === today) return;
    streak.days = streak.last === yesterdayKey() ? streak.days + 1 : 1;
    streak.last = today;
    streak.best = Math.max(streak.best, streak.days);
  }

  function currentStreak() {
    const { days, last } = store.data.streak;
    return last === dayKey(new Date()) || last === yesterdayKey() ? days : 0;
  }

  // 連続で正解するほど1問の点が増える（200点で頭打ち）
  const pointsFor = combo => 100 + 10 * Math.min(combo - 1, 10);

  function bestKey({ mode, lesson }) {
    if (mode === 'review') return null;
    return lesson ? lesson.id : mode;
  }

  function roundLabel({ mode, sys, level }) {
    if (sys) {
      if (mode === 'review' || mode === 'konbini') return OLD_MODE_NAME[mode];
      if (mode === 'counter') return `${OLD_MODE_NAME.counter} Lv.${level}`;
      return `${OLD_MODE_NAME[mode]} ${OLD_SYS_NAME[sys]} Lv.${level}`;
    }
    if (mode === 'lesson') return lessonTitle(lessonOfLevel(level));
    if (mode === 'shop') return lessonTitle(lessonById(`shop${level}`));
    return MODE_NAME[mode];
  }

  const course = () => store.data.course;
  const isOpen = lesson => (lesson.shop ? lesson.shop * SHOP_EVERY <= course().cleared : lesson.level <= course().cleared + 1);
  const isPassed = lesson => (lesson.shop ? (course().shops[lesson.shop] ?? 0) >= PASS_SCORE : lesson.level <= course().cleared);

  // 続きから始める場所。今のレベルのすぐ前に、まだ遊んでいないコンビニ回があれば先に案内する
  function nextLesson() {
    const level = lessonOfLevel(Math.min(course().cleared + 1, LEVEL_COUNT));
    const before = LESSONS[LESSONS.indexOf(level) - 1];
    const shopWaiting = before && before.shop && isOpen(before) && course().shops[before.shop] === undefined;
    return shopWaiting ? before : level;
  }

  // タイムアタックは開いたレベルから出す。音を待つ時間がないので読む問題だけ
  function attackSpecs() {
    const specs = LESSONS.filter(lesson => lesson.level && isOpen(lesson)).flatMap(lesson => lesson.specs());
    return shuffle(specs.map(({ listen, ...spec }) => spec));
  }

  /* ━━ BGM（Web Audio API） ━━
     韓国の伝統音楽（国楽）風のオリジナル曲。가야금（琴）・대금（横笛）・장구（太鼓）・징（どら）の音を、その場で合成する。
     音声ファイルは使わないので圏外でも鳴る。4小節ずつ先に作って隙間なくつなげ、
     作るたびに太鼓の変化や飾りの音を少し変えるので、同じ繰り返しに聞こえにくい。 */

  const music = (() => {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const EIGHTH = 60 / 88 / 3;       // 8分音符3つで1拍。1分に88拍（자진모리 장단を少しゆっくりめに）
    const BAR = 12;                   // 1小節は8分音符12個（3つずつ4拍）
    const BARS = 4;                   // 一度に作る小節の数
    const SPAN = EIGHTH * BAR * BARS; // 一度に作る長さ（秒）
    const TAIL = 3.5;                 // 最後の音の余韻。次の4小節と重ねて鳴らす
    const MATCH = .9;                 // この倍率で、読み上げの声と同じくらいの大きさになる（qa で測った値）
    const LEVEL = .2 * MATCH;         // 読み上げの2割の音量
    const AHEAD = 6;                  // 残りがこの秒数を切ったら、次の4小節を作る

    const PITCH = { G2: 43, A2: 45, C3: 48, D3: 50, E3: 52, G3: 55, A3: 57, C4: 60, D4: 62, E4: 64, G4: 67, A4: 69, C5: 72, D5: 74, E5: 76, G5: 79, A5: 81 };
    const hz = midi => 440 * 2 ** ((midi - 69) / 12);
    // 伴奏で同時にはじく弦：低い音、5度上、1オクターブ上
    const ROOT = { G: [43, 50, 55], C: [48, 55, 60], D: [50, 57, 62], A: [45, 52, 57] };

    // 'G4:2 A4:1' は「G4を8分音符2つ分、A4を1つ分」
    const notes = line => {
      let at = 0;
      return line.trim().split(/\s+/).map(token => {
        const [name, size] = token.split(':');
        const note = { at, len: Number(size), midi: PITCH[name] };
        at += note.len;
        return note;
      });
    };

    // 曲は3つの部分からなる。音は「솔・라・도・레・미」の5つだけ（경토리：솔で終わる明るい民謡の音階）
    // 行の頭の f は대금、g は가야금が旋律を受け持つ小節。roots は伴奏の低い音
    const THEMES = [
      { // 가：대금が歌い、가야금が支える
        roots: 'G G A D C G C G',
        bars: [
          'f G4:2 A4:1 C5:3 D5:2 E5:1 D5:3',
          'f C5:2 D5:1 C5:2 A4:1 G4:6',
          'f A4:2 C5:1 D5:3 E5:2 G5:1 E5:3',
          'f D5:6 C5:2 A4:1 D5:3',
          'f E5:2 G5:1 E5:2 D5:1 C5:3 D5:3',
          'f E5:2 D5:1 C5:2 A4:1 G4:3 A4:3',
          'f C5:3 A4:2 G4:1 E4:3 G4:3',
          'f A4:2 G4:1 E4:2 D4:1 G4:6',
        ],
      },
      { // 나：가야금が細かく刻み、대금は長い音で寄り添う
        roots: 'G D C D A C D G',
        bars: [
          'g G4:1 E4:1 D4:1 E4:2 G4:1 A4:2 G4:1 E4:3',
          'g D4:1 E4:1 G4:1 A4:3 G4:2 E4:1 D4:3',
          'g C4:2 D4:1 E4:2 G4:1 A4:2 C5:1 A4:3',
          'g G4:3 E4:2 G4:1 D4:6',
          'g A4:1 G4:1 E4:1 G4:2 A4:1 C5:2 A4:1 G4:3',
          'g E4:1 G4:1 A4:1 C5:3 A4:2 G4:1 E4:3',
          'g D4:2 E4:1 G4:2 E4:1 D4:2 C4:1 A3:3',
          'g G3:2 A3:1 C4:2 D4:1 G3:6',
        ],
        under: ['D5:12', 'E5:6 D5:6', 'C5:12', 'D5:12', 'E5:12', 'E5:6 D5:6', 'D5:6 C5:6', 'G4:12'],
      },
      { // 다：대금と가야금の掛け合いから、대금が高く盛り上げる
        roots: 'C D G G A C C G',
        bars: [
          'f E5:2 G5:1 A5:3 G5:2 E5:1 D5:3',
          'g D4:1 E4:1 G4:1 E4:2 D4:1 C4:3 D4:3',
          'f D5:2 E5:1 G5:3 E5:2 D5:1 C5:3',
          'g A3:1 C4:1 D4:1 C4:2 A3:1 G3:6',
          'f C5:2 D5:1 E5:2 G5:1 A5:3 G5:3',
          'f E5:2 D5:1 E5:2 G5:1 E5:3 D5:3',
          'f C5:3 D5:3 E5:2 D5:1 C5:3',
          'f A4:2 C5:1 D5:2 A4:1 G4:6',
        ],
      },
    ].map(theme => ({
      roots: theme.roots.split(' '),
      bars: theme.bars.map(line => ({ voice: line[0], notes: notes(line.slice(2)) })),
      under: theme.under ? theme.under.map(notes) : null,
    }));
    const ORDER = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]; // [部分, 前半か後半か]

    // 자진모리 장단：덩 · · 덕 · 쿵 · 덕 · 쿵 덕 ·（덩＝両面、쿵＝左の低い面、덕＝右の細い撥）
    const BEAT = [[0, 'deong'], [3, 'deok'], [5, 'kung'], [7, 'deok'], [9, 'kung'], [10, 'deok']];
    // 4小節目のつなぎの変化
    const FILLS = [
      [[0, 'deong'], [3, 'deok'], [5, 'kung'], [6, 'deok'], [7, 'deok'], [8, 'deok', .5], [9, 'deong'], [11, 'deok', .6]],
      [[0, 'deong'], [3, 'deong'], [6, 'deong'], [9, 'kung'], [10, 'deok'], [11, 'deok', .7]],
      [[0, 'deong'], [2, 'deok', .4], [3, 'deok'], [5, 'kung'], [7, 'deok'], [8, 'kung'], [9, 'deong'], [10, 'deok', .5], [11, 'deok', .7]],
    ];

    // 同じ番号からは毎回同じ並びが出る乱数（試験で確かめられるように）
    const random = seed => () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // index 番目の4小節で鳴らす音の一覧。時刻は8分音符いくつ目か
    function plan(index) {
      const [part, half] = ORDER[index % ORDER.length];
      const round = Math.floor(index / ORDER.length);
      const rand = random(index * 7919 + 13);
      const theme = THEMES[part];
      const events = [{ kind: 'jing', at: 0, vel: .1 }];
      const add = event => events.push(event);
      // 2周目ごとに、가야금も대금と同じ旋律を1オクターブ下でなぞる（韓国の合奏らしい重ね方）
      const together = part === 0 && round % 2 === 1;
      let last = null; // 直前の대금の音。続けて吹くときは音を滑らかにつなぐ
      for (let b = 0; b < BARS; b++) {
        const bar = half * BARS + b;
        const start = b * BAR;
        const { voice, notes: melody } = theme.bars[bar];
        melody.forEach((note, i) => {
          const at = start + note.at;
          const accent = note.at % 3 === 0 ? 1 : .8;
          if (voice === 'f') {
            const joined = Boolean(last) && last.end === at;
            add({ kind: 'flute', at, len: note.len, midi: note.midi, vel: .24 * accent, from: joined ? last.midi : 0,
              vib: note.len >= 3, bend: !joined && note.len >= 2 && rand() < .5, fall: bar === 7 && i === melody.length - 1 });
            last = { end: at + note.len, midi: note.midi };
          } else {
            add({ kind: 'string', at, len: note.len, midi: note.midi, vel: .5 * accent, vib: note.len >= 3 });
          }
        });
        if (voice !== 'f') last = null;
        if (voice === 'f' && together) {
          melody.filter(note => note.len >= 2).forEach(note => add({
            kind: 'string', at: start + note.at, len: note.len, midi: note.midi - 12, vel: .3, vib: note.len >= 3,
          }));
        }
        if (theme.under) {
          theme.under[bar].forEach(note => add({ kind: 'flute', at: start + note.at, len: note.len, midi: note.midi, vel: .12, from: 0, vib: true, bend: rand() < .3, fall: false }));
        }
        // 伴奏：低い弦をはじく。旋律を가야금が弾く小節は、最初の1音だけ
        const [low, fifth, high] = ROOT[theme.roots[bar]];
        const pluck = (pos, midi, vel) => add({ kind: 'string', at: start + pos, len: 3, midi, vel, vib: false });
        pluck(0, low, .32);
        if (voice === 'f' && !together) {
          pluck(.12, fifth, .28);
          if (part === 2) { pluck(3, high, .2); pluck(6, fifth, .26); pluck(8, high, .18); pluck(9, low, .24); }
          else { pluck(6, high, .24); pluck(9, fifth, .22); pluck(10, high, .16); }
        }
        // 장구：4小節目はつなぎの変化。ほかの小節にもときどき「기덕」（덕の前の小さな音）を入れる
        const fill = b === BARS - 1;
        const pattern = fill ? FILLS[Math.floor(rand() * FILLS.length)] : BEAT;
        pattern.forEach(([pos, name, vel = 1]) => add({ kind: 'drum', at: start + pos, name, vel: pos === 0 ? 1 : .85 * vel }));
        if (!fill && rand() < .4) add({ kind: 'drum', at: start + 6.6, name: 'deok', vel: .3 });
      }
      return events;
    }

    /* 楽器の音 */

    // 가야금：はじいた弦の振動を短い遅れの繰り返しで作る（Karplus-Strong）。音程は小数の遅れまで合わせる
    const strings = new Map();
    function stringData(rate, midi) {
      const key = rate + ':' + midi;
      if (strings.has(key)) return strings.get(key);
      const freq = hz(midi);
      const seconds = midi < 55 ? 2.2 : midi < 67 ? 1.7 : 1.3;
      const out = new Float32Array(Math.ceil(rate * seconds));
      const period = rate / freq;
      const size = Math.floor(period - .5);
      const frac = period - .5 - size;
      const coef = (1 - frac) / (1 + frac);
      const loss = .001 ** (1 / (seconds * .9 * freq)); // 鳴らしている長さのうちに、ほぼ消える
      const line = new Float32Array(size);
      const rand = random(midi * 31 + 7);
      let soft = 0;
      for (let i = 0; i < size; i++) { soft += (rand() * 2 - 1 - soft) * .55; line[i] = soft; } // 指の腹ではじいた柔らかい音
      const mean = line.reduce((sum, v) => sum + v, 0) / size;
      for (let i = 0; i < size; i++) line[i] -= mean;
      let index = 0, prev = 0, apIn = 0, apOut = 0, peak = 0;
      for (let n = 0; n < out.length; n++) {
        const delayed = line[index];
        const avg = loss * .5 * (delayed + prev);
        prev = delayed;
        apOut = coef * avg + apIn - coef * apOut;
        apIn = avg;
        line[index] = apOut;
        out[n] = apOut;
        peak = Math.max(peak, Math.abs(apOut));
        index = index + 1 === size ? 0 : index + 1;
      }
      const fade = Math.floor(rate * .05);
      for (let n = 0; n < out.length; n++) out[n] *= Math.min(1, (out.length - n) / fade) / (peak || 1);
      strings.set(key, out);
      return out;
    }

    // 장구の2つの面。쿵は押し込むように少し音程が下がり、덕は乾いた短い音
    const drums = new Map();
    function drumData(rate) {
      if (drums.has(rate)) return drums.get(rate);
      const rand = random(97);
      const normal = data => { const peak = data.reduce((max, v) => Math.max(max, Math.abs(v)), 0) || 1; return data.map(v => v / peak); };
      const kung = new Float32Array(Math.ceil(rate * .7));
      let phase = 0, thump = 0;
      for (let i = 0; i < kung.length; i++) {
        const t = i / rate;
        phase += 2 * Math.PI * (96 + 84 * Math.exp(-t / .03)) / rate;
        thump += (rand() * 2 - 1 - thump) * .08;
        kung[i] = (Math.sin(phase) * Math.exp(-t / .2) + Math.sin(phase * 2.35) * Math.exp(-t / .07) * .35) * Math.min(1, t / .002) + thump * Math.exp(-t / .012) * 1.5;
      }
      const deok = new Float32Array(Math.ceil(rate * .25));
      const w0 = 2 * Math.PI * 1850 / rate, alpha = Math.sin(w0) / (2 * 3);
      const [b0, a1, a2] = [alpha / (1 + alpha), -2 * Math.cos(w0) / (1 + alpha), (1 - alpha) / (1 + alpha)];
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < deok.length; i++) {
        const t = i / rate;
        const x = (rand() * 2 - 1) * Math.exp(-t / .016);
        const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        deok[i] = y * 3 + x * .25 * Math.exp(-t / .003) + Math.sin(2 * Math.PI * 640 * t) * Math.exp(-t / .04) * .35;
      }
      const data = { kung: normal(kung), deok: normal(deok) };
      drums.set(rate, data);
      return data;
    }

    const noises = new Map();
    function noiseData(rate) {
      if (!noises.has(rate)) {
        const rand = random(5);
        noises.set(rate, Float32Array.from({ length: rate }, () => rand() * 2 - 1));
      }
      return noises.get(rate);
    }

    function bufferOf(ctx, data) {
      const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buffer.getChannelData(0).set(data);
      return buffer;
    }

    const PLAY = {
      // 대금：息の音を少し混ぜた笛。長い音は深く揺らし（농음）、下から持ち上げて入る音や、最後に下げる音もある
      flute(ctx, out, { at, len, midi, vel, from, vib, bend, fall }, kit) {
        const t = at * EIGHTH, end = t + len * EIGHTH;
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(kit.wave);
        osc.frequency.setValueAtTime(hz(from || midi), t);
        if (from) osc.frequency.exponentialRampToValueAtTime(hz(midi), t + .05);
        if (bend) { osc.detune.setValueAtTime(-110, t); osc.detune.linearRampToValueAtTime(0, t + .12); }
        if (fall) { osc.detune.setValueAtTime(0, end - .3); osc.detune.linearRampToValueAtTime(-80, end); }
        const env = ctx.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(vel, t + (from ? .025 : .07));
        env.gain.setTargetAtTime(vel * .75, t + .1, .4);
        env.gain.setTargetAtTime(0, end - .02, .04);
        osc.connect(env);
        env.connect(out);
        if (vib) {
          const lfo = ctx.createOscillator();
          const depth = ctx.createGain();
          lfo.frequency.value = 5.2;
          depth.gain.setValueAtTime(0, t);
          depth.gain.linearRampToValueAtTime(0, t + .25);
          depth.gain.linearRampToValueAtTime(22, Math.min(end, t + .7));
          lfo.connect(depth);
          depth.connect(osc.detune);
          lfo.start(t);
          lfo.stop(end + .25);
        }
        const breath = ctx.createBufferSource();
        const band = ctx.createBiquadFilter();
        const air = ctx.createGain();
        breath.buffer = kit.noise;
        breath.loop = true;
        band.type = 'bandpass';
        band.frequency.value = hz(midi) * 2;
        band.Q.value = 1.2;
        air.gain.setValueAtTime(0, t);
        air.gain.linearRampToValueAtTime(vel * .5, t + .04);
        air.gain.setTargetAtTime(vel * .18, t + .06, .1);
        air.gain.setTargetAtTime(0, end - .02, .04);
        breath.connect(band);
        band.connect(air);
        air.connect(out);
        osc.start(t);
        osc.stop(end + .25);
        breath.start(t, (at * .37) % .9); // 息の音は、音ごとに雑音の違う所から使う
        breath.stop(end + .25);
      },
      // 가야금：長い音は弦を押して揺らす（농현）
      string(ctx, out, { at, len, midi, vel, vib }, kit) {
        const t = at * EIGHTH + (kit.rand() - .5) * .012;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = kit.string(midi);
        gain.gain.value = vel;
        if (vib) {
          const from = t + .2, length = Math.max(.1, len * EIGHTH - .2);
          const curve = Float32Array.from({ length: 64 }, (_, i) => {
            const time = i / 63 * length;
            return 1 + .008 * Math.min(1, time / .3) * Math.sin(2 * Math.PI * 5.5 * time);
          });
          source.playbackRate.setValueCurveAtTime(curve, from, length);
        }
        source.connect(gain);
        gain.connect(out);
        source.start(Math.max(0, t));
      },
      drum(ctx, out, { at, name, vel }, kit) {
        const t = Math.max(0, at * EIGHTH + (kit.rand() - .5) * .008);
        const hit = (buffer, level) => {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          gain.gain.value = level;
          source.connect(gain);
          gain.connect(out);
          source.start(t);
        };
        if (name !== 'deok') hit(kit.kung, vel * .32);
        if (name !== 'kung') hit(kit.deok, vel * .24);
      },
      // 징：大きなどら。打ったあと少しふくらんでから、ゆっくり消える
      jing(ctx, out, { at, vel }) {
        const t = at * EIGHTH;
        [[1, 1], [1.007, .6], [2.01, .35], [2.98, .18], [4.07, .08]].forEach(([ratio, amp]) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(110 * ratio, t);
          osc.frequency.linearRampToValueAtTime(110 * ratio * .985, t + 3);
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(vel * amp * .7, t + .03);
          gain.gain.linearRampToValueAtTime(vel * amp, t + .4);
          gain.gain.setTargetAtTime(0, t + .4, .8);
          osc.connect(gain);
          gain.connect(out);
          osc.start(t);
          osc.stop(t + TAIL - .1);
        });
      },
    };

    // 4小節を、本番とは別の「録音用」の音の土台で先に作る
    // only：試験で1つの楽器だけを鳴らして確かめるときに使う
    function render(index, rate, only) {
      const ctx = new Offline(2, Math.ceil((SPAN + TAIL) * rate), rate);
      const drum = drumData(rate);
      const made = new Map(); // 同じ高さの弦は、この4小節の中で使い回す
      const kit = {
        wave: ctx.createPeriodicWave(new Float32Array([0, 1, .3, .14, .06, .03]), new Float32Array(6)),
        noise: bufferOf(ctx, noiseData(rate)),
        kung: bufferOf(ctx, drum.kung),
        deok: bufferOf(ctx, drum.deok),
        string: midi => made.get(midi) || made.set(midi, bufferOf(ctx, stringData(rate, midi))).get(midi),
        rand: random(index + 101),
      };
      const bus = (pan, filter) => {
        const gain = ctx.createGain();
        let tail = gain;
        if (filter) {
          const lowpass = ctx.createBiquadFilter();
          lowpass.frequency.value = filter;
          tail.connect(lowpass);
          tail = lowpass;
        }
        if (ctx.createStereoPanner) {
          const panner = ctx.createStereoPanner();
          panner.pan.value = pan;
          tail.connect(panner);
          tail = panner;
        }
        tail.connect(ctx.destination);
        return gain;
      };
      const out = { flute: bus(.25, 3600), string: bus(-.3), drum: bus(.05), jing: bus(0) };
      plan(index).filter(event => !only || event.kind === only).forEach(event => PLAY[event.kind](ctx, out[event.kind], event, kit));
      return new Promise((resolve, reject) => {
        ctx.oncomplete = event => resolve(event.renderedBuffer);
        const done = ctx.startRendering();
        if (done && done.then) done.then(resolve, reject);
      });
    }

    /* 再生：今鳴らしている4小節が終わる前に次を作り、ちょうど切れ目の時刻に鳴らし始める */

    let live = null;

    function pump(state) {
      if (live !== state || state.busy) return;
      if (state.next && state.next - state.ctx.currentTime > AHEAD) return;
      state.busy = true;
      new Promise(resolve => resolve(render(state.index, state.ctx.sampleRate))).then(buffer => {
        state.busy = false;
        if (live !== state) return;
        const source = state.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(state.out);
        const at = Math.max(state.next, state.ctx.currentTime + .05);
        source.start(at);
        source.onended = () => state.sources.delete(source);
        state.sources.add(source);
        state.starts.push(at);
        state.next = at + SPAN;
        state.index++;
        pump(state);
      }).catch(() => {
        // 作れない端末では止める。次に画面を押したときに、また試す
        if (live === state) stop();
      });
    }

    function play(ctx) {
      if (!Offline || (live && live.ctx === ctx)) return;
      stop();
      const out = ctx.createGain();
      const now = ctx.currentTime;
      out.gain.setValueAtTime(0, now);
      out.gain.linearRampToValueAtTime(LEVEL, now + 2);
      out.connect(ctx.destination);
      const state = { ctx, out, next: 0, index: 0, busy: false, sources: new Set(), starts: [] };
      live = state;
      state.timer = setInterval(() => { revive(state); pump(state); }, 1000);
      pump(state);
    }

    // 読み上げなどに音を止められると、iPhoneでは音の土台が止まったままになる。毎秒確かめて動かし直す
    function revive(state) {
      if (live !== state || document.hidden) return;
      const { ctx } = state;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') Promise.resolve().then(() => ctx.resume()).catch(() => {});
    }

    function stop() {
      if (!live) return;
      const { ctx, out, sources, timer } = live;
      live = null;
      clearInterval(timer);
      try {
        const now = ctx.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(out.gain.value, now);
        out.gain.linearRampToValueAtTime(0, now + .4);
        sources.forEach(source => source.stop(now + .45));
      } catch { /* 閉じた音の土台では何もしなくてよい */ }
    }

    const status = () => (live ? { playing: true, ctx: live.ctx, starts: [...live.starts], sources: live.sources.size, out: live.out } : { playing: false });
    return { play, stop, status, plan, render, stringData, THEMES, ORDER, PITCH, EIGHTH, BAR, BARS, SPAN, TAIL, LEVEL, MATCH, supported: Boolean(Offline) };
  })();

  /* ━━ 効果音（Web Audio API） ━━
     音声ファイルは使わず、その場で音を合成する。圏外でも鳴る。BGM も同じ音の土台で鳴らす。 */

  const sound = (() => {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319]; // 5音音階。コンボで1段ずつ上がる
    let engine = null;

    // iPhoneに音の扱いを伝える。対応していない端末では何もしない。
    // BGM のあるなしにかかわらず ambient（ほかの音と重ねて鳴らす）にする。playback にすると、
    // iOS 27 では読み上げが始まった瞬間に BGM ごと止められる（WebKit の不具合 218815。
    // 読み上げが「ほかの音を止める」扱いで鳴るため。重ねて鳴らす扱いの音は止められない）
    const SESSION = 'ambient';
    function setSession(type) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = type;
      } catch { /* 指定できなくても音は鳴らす */ }
    }
    setSession(SESSION);

    // 画面を離れたら BGM を止め、戻ったらまた鳴らす。
    // iPhoneは別のアプリから戻ると音が出なくなることがあるので、音の土台を作り直す
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        music.stop();
        return;
      }
      if (!engine || !navigator.audioSession) {
        wake();
        return;
      }
      const old = engine;
      engine = null;
      setSession('auto');
      Promise.resolve().then(() => old.close()).catch(() => {}).then(() => {
        setSession(SESSION);
        wake();
      });
    });

    // 音の土台を用意する。止まっていたら動かし直す（押した操作の中なら、iPhoneでも音を出せる）
    function ready() {
      if (!AudioEngine) return null;
      try {
        if (!engine) {
          setSession(SESSION);
          engine = new AudioEngine();
        }
        if (engine.state !== 'running') Promise.resolve(engine.resume()).catch(() => {});
        return engine;
      } catch {
        return null; // 音が出せなくてもクイズは続ける
      }
    }

    // BGM がオンなら鳴らし始める。もう鳴っていれば何もしない
    function wake() {
      if (!store.data.music || document.hidden) return;
      const audio = ready();
      if (audio) music.play(audio);
    }

    // BGM の設定を切り替えたあとに呼ぶ
    function setMusic() {
      if (store.data.music) wake();
      else music.stop();
    }

    function tone(audio, { shape, from, to = from, at = 0, length, volume }) {
      const start = audio.currentTime + at;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = shape;
      osc.frequency.setValueAtTime(from, start);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + length);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(.001, start + length);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + length + .01);
    }

    const draw = {
      // コツッ：木に軽く触れたような短い音
      tap(audio) {
        tone(audio, { shape: 'sine', from: 900, to: 500, length: .03, volume: .14 });
      },
      right(audio, combo = 1) {
        const step = Math.min(combo - 1, SCALE.length - 1);
        tone(audio, { shape: 'triangle', from: SCALE[step], length: .1, volume: .26 });
        tone(audio, { shape: 'sine', from: SCALE[step] * 1.5, at: .085, length: .26, volume: .3 });
      },
      // コトッ：木をたたいたような低く短い音
      wrong(audio) {
        tone(audio, { shape: 'sine', from: 190, to: 120, length: .1, volume: .5 });
        tone(audio, { shape: 'triangle', from: 420, to: 220, length: .05, volume: .14 });
      },
    };

    function play(name, combo) {
      if (!store.data.sound) return;
      const audio = ready();
      if (!audio) return;
      try {
        draw[name](audio, combo);
      } catch { /* 音が出せなくてもクイズは続ける */ }
    }

    return { play, draw, wake, setMusic };
  })();

  /* ━━ 9. 画面 ━━ */

  const $ = id => document.getElementById(id);
  const screens = {
    welcome: $('welcome'), placement: $('placement'), placed: $('placed'),
    start: $('start'), lesson: $('lesson'), quiz: $('quiz'), result: $('result'), records: $('records'),
  };
  const options = [...document.querySelectorAll('.option')];
  const testChoices = [...document.querySelectorAll('.choice')];
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const el = {
    counter: $('counter'), track: $('track'), question: $('question'), prompt: $('prompt'), stage: $('stage'),
    glyph: $('glyph'), gloss: $('gloss'), reveal: $('reveal'), next: $('next'), say: $('say'),
    listen: $('listen'), play: $('play'), listenNote: $('listen-note'), voiceNote: $('voice-note'),
    receipt: $('receipt'), combo: $('combo'), timer: $('timer'), timerBar: $('timer-bar'), burst: $('burst'),
  };

  cleanReview();
  let round = null;
  let openedLesson = null;

  /* 画面の動き：進むと次の画面が奥から現れ、戻ると今の画面が奥へ下がる。
     画面そのものはすぐ切り替えて押せる状態にし、前の画面の写しを後ろに残して消していく */
  const MOVE_TIME = 480;
  const MOVE_EASE = 'cubic-bezier(.22, .8, .24, 1)';
  const main = document.querySelector('main');
  let opened = false;
  let moving = null;

  function copyOf(screen, fixed) {
    const page = screen.cloneNode(true);
    if (fixed) page.querySelectorAll(fixed).forEach(node => { node.style.visibility = 'hidden'; });
    page.removeAttribute('id');
    page.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    page.style.marginTop = `${-window.scrollY}px`;
    const copy = make('div', 'leaving');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.append(page);
    document.body.append(copy);
    return copy;
  }

  function stopMove() {
    if (!moving) return;
    moving.animations.forEach(animation => animation.cancel());
    moving.copy.remove();
    moving.parts.forEach(part => { part.style.transformOrigin = ''; });
    delete main.dataset.moving;
    moving = null;
  }

  function playMove(copy, parts, back) {
    const [enter, leave] = back ? [1.05, .93] : [.93, 1.05];
    const animations = parts.map(part => part.animate(
      [{ opacity: 0, transform: `scale(${enter})` }, { opacity: 1, transform: 'none' }],
      { duration: MOVE_TIME, easing: MOVE_EASE },
    ));
    animations.push(copy.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `scale(${leave})` }],
      { duration: MOVE_TIME * .7, easing: MOVE_EASE, fill: 'forwards' },
    ));
    const move = { copy, parts, animations };
    moving = move;
    Promise.all(animations.map(animation => animation.finished))
      .then(() => { if (moving === move) stopMove(); })
      .catch(() => { /* 途中で次の画面へ移ったときは、そちらに任せる */ });
  }

  function show(name) {
    const from = Object.values(screens).find(screen => !screen.hidden);
    const moves = opened && from && from !== screens[name] && !calmMotion.matches;
    if (moves) stopMove();
    const copy = moves ? copyOf(from) : null;
    for (const [key, screen] of Object.entries(screens)) screen.hidden = key !== name;
    window.scrollTo(0, 0);
    if (moves) {
      main.dataset.moving = '';
      playMove(copy, [main], name === 'start' || name === 'welcome');
    }
  }

  // 問題の送り：fixed の部分は動かさず、parts をひとかたまりとして同じ動きをさせる
  function changeInside(screen, fixed, parts, render) {
    if (calmMotion.matches) {
      render();
      return;
    }
    stopMove();
    const copy = copyOf(screen, fixed);
    render();
    const boxes = parts.map(part => part.getBoundingClientRect());
    const x = (Math.min(...boxes.map(box => box.left)) + Math.max(...boxes.map(box => box.right))) / 2;
    const y = (Math.min(...boxes.map(box => box.top)) + Math.max(...boxes.map(box => box.bottom))) / 2;
    copy.style.transformOrigin = `${x}px ${y}px`;
    parts.forEach((part, i) => { part.style.transformOrigin = `${x - boxes[i].left}px ${y - boxes[i].top}px`; });
    playMove(copy, parts, false);
  }

  function make(tag, className, text, lang) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (lang) node.lang = lang;
    return node;
  }

  const SHOP_HINT = 'レジの流れで10問';

  // 語が長いレベルは、見出しの文字を小さくして折り返しを防ぐ
  const LONG_HERO = 5;

  function renderHero(hero, lesson) {
    const words = lesson.hero || lesson.cards.slice(0, 3);
    hero.toggleAttribute('data-long', words.reduce((sum, [, word]) => sum + textWidth(word), 0) > LONG_HERO);
    hero.replaceChildren(...words.map(([label, word]) => {
      const box = make('div', 'hero-word');
      box.append(make('span', 'digit', label), make('span', '', word, 'ko'));
      return box;
    }));
  }

  function chevron() {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'icon chevron');
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    shape.setAttribute('href', '#i-chevron');
    icon.append(shape);
    return icon;
  }

  function lessonRow(lesson, current) {
    const passed = isPassed(lesson);
    const row = make('button', lesson === current ? 'mode now' : 'mode');
    row.dataset.lesson = lesson.id;
    row.disabled = !isOpen(lesson);
    const text = make('span', 'mode-text');
    text.append(make('b', '', lessonTitle(lesson)), make('span', 'mode-sub', lesson.sample, lesson.shop ? undefined : 'ko'));
    const icon = passed
      ? make('span', 'mode-icon level-icon passed', '✓')
      : lesson.shop
        ? make('span', 'mode-icon t-yellow', '원', 'ko')
        : make('span', 'mode-icon level-icon', String(lesson.level));
    row.append(icon, text, chevron());
    return row;
  }

  function renderCourse() {
    const current = nextLesson();
    const allPassed = isPassed(current);
    const hint = current.shop ? SHOP_HINT : `10問中${PASS_SCORE}問正解で次のレベルへ`;
    $('continue-name').textContent = `${allPassed ? 'もう一度' : '続きから'}：${lessonTitle(current)}`;
    $('continue-sub').textContent = allPassed ? '全レベル合格です。おめでとうございます' : hint;
    $('lessons').replaceChildren(...PARTS.map(part => partBlock(part, current)));
  }

  // 自分で開け閉めした区切りは、ホームに戻っても同じ状態にしておく
  const partOpen = {};

  function partBlock(part, current) {
    const block = make('details', 'part');
    block.open = partOpen[part.name] ?? part.lessons.includes(current);
    const levels = part.lessons.filter(lesson => lesson.level);
    const name = make('summary', 'part-name');
    name.append(
      make('span', '', part.name),
      make('span', 'mode-sub', `${levels.filter(isPassed).length} / ${levels.length}`),
      chevron(),
    );
    name.addEventListener('click', () => { partOpen[part.name] = !block.open; });
    const list = make('div', 'modes');
    list.append(...part.lessons.map(lesson => lessonRow(lesson, current)));
    block.append(name, list);
    return block;
  }

  function openLesson(lesson) {
    openedLesson = lesson;
    $('lesson-name').textContent = lessonTitle(lesson);
    $('lesson-note').textContent = lesson.note;
    $('lesson-sub').textContent = lesson.shop ? SHOP_HINT : '読む問題と聞く問題で10問';
    $('card-note').hidden = true;
    $('cards').classList.toggle('wide', Boolean(lesson.shop));
    $('cards').classList.toggle('pairs', Boolean(lesson.pairs));
    $('cards').replaceChildren(...lesson.cards.map(([label, word]) => {
      const card = make('button', 'card');
      card.dataset.say = word;
      card.append(make('span', 'digit', label), make('span', '', word, 'ko'));
      return card;
    }));
    show('lesson');
  }

  function sayCard(card) {
    const stopGlow = () => delete card.dataset.on;
    $('cards').querySelectorAll('[data-on]').forEach(other => delete other.dataset.on);
    card.dataset.on = '';
    speech.speak(card.dataset.say, {
      onEnd: stopGlow,
      onFail() {
        stopGlow();
        $('card-note').hidden = false;
      },
    });
  }

  /* 理解度テスト：易しいレベルから2問ずつ出し、2問とも正解なら次のレベルへ進む。
     間違えるか「わからない」を押した時点で終わり、そのレベルから始める。正解は見せない。 */

  const test = { level: 1, step: 0, specs: [], q: null };
  const QUESTIONS_PER_TEST_LEVEL = 2;
  const testSpecs = level => sample(lessonOfLevel(level).specs().filter(spec => !spec.listen), QUESTIONS_PER_TEST_LEVEL);

  function startTest() {
    Object.assign(test, { level: 1, step: 0, specs: testSpecs(1) });
    showTestQuestion();
    show('placement');
  }

  function showTestQuestion() {
    const q = build(test.specs[test.step]);
    test.q = q;
    $('test-step').textContent = `理解度テスト Lv.${test.level}`;
    $('test-prompt').textContent = q.prompt;
    $('test-word').textContent = q.show.text;
    $('test-word').lang = q.show.lang;
    $('test-word').style.setProperty('--len', textWidth(q.show.text));
    $('test-gloss').textContent = q.gloss || '';
    $('test-gloss').hidden = !q.gloss;
    $('test-choices').toggleAttribute('data-wide', q.choices.some(choice => textWidth(choice.text) > 5.5));
    testChoices.forEach((button, i) => {
      button.textContent = q.choices[i].text;
      button.lang = q.choices[i].lang;
    });
  }

  function answerTest(correct) {
    if (!correct) {
      finishTest(test.level);
      return;
    }
    test.step += 1;
    if (test.step === QUESTIONS_PER_TEST_LEVEL) {
      test.level += 1;
      test.step = 0;
      // 最後のレベルは総合なので、その手前まで解ければそこから始める
      if (test.level === LEVEL_COUNT) {
        finishTest(LEVEL_COUNT);
        return;
      }
      test.specs = testSpecs(test.level);
    }
    changeInside(screens.placement, '.test-top, #test-skip', [$('test-card'), $('test-choices')], showTestQuestion);
  }

  function finishTest(start) {
    const before = course().cleared;
    const firstTime = !course().placed;
    const lesson = lessonOfLevel(start);
    course().placed = true;
    course().cleared = Math.max(before, start - 1);
    // 飛ばした分のコンビニ回は開いたままにして、続きからの案内には出さない
    for (const shop of LESSONS.filter(other => other.shop && isOpen(other))) {
      course().shops[shop.shop] ??= 0;
    }
    store.save();

    const ahead = before >= start;
    renderHero($('placed-hero'), lesson);
    $('placed-title').textContent = ahead ? `Lv.${start} の力があります` : `Lv.${start} から始めましょう`;
    $('placed-note').textContent = ahead
      ? `今はLv.${nextLesson().level}まで進んでいます。進み具合はそのままです。`
      : start === 1 ? '最初の5つから順に進めましょう。' : `Lv.${start - 1}までは合格にしました。あとから戻って練習できます。`;
    $('placed-name').textContent = `${lessonTitle(lesson)}へ`;
    $('placed-go').onclick = () => openLesson(lesson);
    $('placed-restart').hidden = !firstTime || start === 1;
    show('placed');
  }

  function renderReview() {
    const count = reviewCount();
    $('review-mode').disabled = count === 0;
    $('review-sub').textContent = count ? `間違えた${count}問` : 'まだありません';
  }

  function renderSoundSetting() {
    const { sound: effects, speak, music: bgm } = store.data;
    $('sound-toggle').setAttribute('aria-pressed', String(effects));
    $('sound-sub').textContent = effects ? 'オン' : 'オフ';
    $('speak-toggle').setAttribute('aria-pressed', String(speak));
    $('speak-sub').textContent = speak ? 'オン' : 'オフ（ボタンを押すと読みます）';
    $('music-toggle').setAttribute('aria-pressed', String(bgm));
    $('music-sub').textContent = bgm ? 'オン（韓国の伝統楽器の曲）' : 'オフ';
  }

  function renderHomeRecord() {
    $('record-line').textContent = `ストリーク ${currentStreak()}日、最高 ${store.data.totals.bestCombo}コンボ`;
  }

  function renderHome() {
    renderHero($('hero'), nextLesson());
    renderCourse();
    renderReview();
    renderHomeRecord();
    renderSoundSetting();
  }

  function statBox(label, value, sub) {
    const box = make('div', 'stat');
    box.append(make('span', 'label', label), make('span', 'value', value));
    if (sub) box.append(make('span', 'sub', sub));
    return box;
  }

  function recordRow(entry, withDate) {
    const row = make('li');
    const name = make('span', '', roundLabel(entry));
    if (withDate) {
      const when = new Date(entry.at);
      const clock = `${when.getHours()}:${String(when.getMinutes()).padStart(2, '0')}`;
      name.append(make('small', '', `${when.getMonth() + 1}/${when.getDate()} ${clock}、${entry.total}問中${entry.correct}問正解`));
    }
    row.append(name, make('b', '', `${fmt(entry.score)}点`));
    return row;
  }

  function fillRows(list, rows, emptyText) {
    list.replaceChildren(...(rows.length ? rows : [make('li', 'empty', emptyText)]));
  }

  function renderRecords() {
    const { totals, streak, best, history } = store.data;
    const rate = totals.answered ? Math.round(totals.correct / totals.answered * 100) : 0;
    $('record-stats').replaceChildren(
      statBox('ストリーク', `${currentStreak()}日`, `最長${streak.best}日`),
      statBox('正解数', `${fmt(totals.correct)}問`, `正答率${rate}%`),
      statBox('最高コンボ', String(totals.bestCombo), '連続正解の数'),
    );
    const bests = Object.values(best).sort((a, b) => b.score - a.score);
    fillRows($('best-list'), bests.map(entry => recordRow(entry, false)), 'まだ記録がありません。1回遊ぶとここに残ります。');
    fillRows($('history-list'), history.slice(0, 10).map(entry => recordRow(entry, true)), 'まだ記録がありません。');
  }

  // 苦手な問題を調べられるように、保存している学習の記録を文字にする。review は、読み込んで元に戻すときに使う
  function studyText() {
    const { course: progress, totals, streak, best, history, review } = store.data;
    const missed = Object.values(review)
      .sort((a, b) => b.misses - a.misses)
      .map(({ spec, misses, at, picked, mixed }) => {
        const q = build(spec);
        return {
          pair: q.pair,
          listen: q.listen,
          misses,
          at: new Date(at).toISOString().slice(0, 10),
          ...(typeof picked === 'string' && { picked }),
          ...(isMix(mixed) && { mixed: mixed.sys }),
        };
      });
    return JSON.stringify({ progress, totals, streak, best, history, missed, review });
  }

  async function copyStudyData() {
    const button = $('export');
    const box = $('export-text');
    box.value = studyText();
    try {
      await navigator.clipboard.writeText(box.value);
      button.textContent = 'コピーしました';
      box.hidden = true;
    } catch {
      // コピーできない環境では、文字を選んで手で写せるようにする
      button.textContent = '下の文字を全部選んでコピーしてください';
      box.hidden = false;
      box.select();
    }
  }

  function resetExport() {
    $('export').textContent = '学習データをコピー';
    $('export-text').hidden = true;
  }

  // 読み込んだ学習データ。今の記録と入れかえてよいか、もう一度押してもらう間だけ持っておく
  let incoming = null;

  function resetLoad() {
    incoming = null;
    for (const id of ['load', 'welcome-load']) $(id).textContent = '学習データを読み込む';
    $('load-text').hidden = true;
  }

  function replaceRecords(button) {
    const { sound: effects, speak, music: bgm } = store.data;
    store.data = { ...incoming, sound: effects, speak, music: bgm };
    cleanReview();
    store.save();
    resetLoad();
    button.textContent = '読み込みました';
    if (button.id === 'welcome-load') goHome();
    else renderRecords();
  }

  function takeStudyText(button, text) {
    incoming = store.parse(text);
    const found = Boolean(incoming);
    if (found && !course().placed) replaceRecords(button);
    else button.textContent = found ? 'もう一度押すと、今の記録と入れかえます' : 'コピーした学習データを下に貼り付けてください';
    return found;
  }

  async function loadStudyData(button) {
    if (incoming) {
      replaceRecords(button);
      return;
    }
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { /* 貼り付けを許可されないときは、下の欄で受け取る */ }
    if (takeStudyText(button, text)) return;
    const box = $('load-text');
    button.after(box);
    box.value = '';
    box.hidden = false;
    box.focus();
  }

  function disarmErase() {
    const erase = $('erase');
    delete erase.dataset.armed;
    erase.textContent = '記録とレベルをすべて消す';
  }

  function renderReceipt({ lines, total }, answered) {
    const rows = lines.map(({ good, qty }) => {
      const row = make('p', 'line');
      const name = make('span', 'name');
      name.append(make('span', 'ko', good.ko, 'ko'), make('span', 'ja', good.ja));
      row.append(name, make('span', 'qty', `${fmt(good.price)} × ${qty}`), make('span', 'sub', fmt(good.price * qty)));
      return row;
    });
    const sum = make('p', 'line sum');
    sum.append(make('span', 'name', '合計'), make('span', 'sub', answered ? `${fmt(total)}ウォン` : '？'));
    el.receipt.replaceChildren(...rows, sum);
  }

  function voiceHelp() {
    const ua = navigator.userAgent;
    if (/iPhone|iPad/.test(ua)) return '韓国語の音声が見つかりません。設定の「読み上げコンテンツ」で韓国語の声を追加すると聞き取りが使えます。';
    if (/Android/.test(ua)) return '韓国語の音声が見つかりません。端末の設定の「テキスト読み上げ」で韓国語の音声データを追加すると聞き取りが使えます。';
    return '韓国語の音声が見つかりません。端末の言語設定で韓国語の音声を追加すると聞き取りが使えます。聞き取りは「文字で見る」でも進められます。';
  }

  function updateVoiceNote() {
    speech.refresh();
    el.voiceNote.hidden = speech.hasVoice();
    el.voiceNote.textContent = speech.hasVoice() ? '' : voiceHelp();
  }

  function stopTimers() {
    if (!round) return;
    clearInterval(round.ticker);
    clearTimeout(round.autoNext);
    clearTimeout(round.readTimer);
  }

  function tick() {
    const left = Math.max(0, round.deadline - performance.now());
    el.counter.textContent = `${Math.ceil(left / 1000)}秒`;
    el.timerBar.style.transform = `scaleX(${left / (ATTACK_SECONDS * 1000)})`;
    el.timerBar.toggleAttribute('data-low', left < 10000);
    if (left <= 0) showResult();
  }

  function startRound(specs, mode, lesson = null) {
    stopTimers();
    const timed = mode === 'attack';
    round = {
      specs, mode, timed, lesson,
      index: 0, results: [], answered: false, q: null,
      combo: 0, bestCombo: 0, score: 0, deadline: 0, ticker: 0, autoNext: 0, readTimer: 0,
    };
    el.track.hidden = timed;
    el.timer.hidden = !timed;
    el.track.replaceChildren(...(timed ? [] : specs).map(() => make('span', 'bit')));
    renderCombo();
    show('quiz');
    showQuestion();
    if (timed) {
      round.deadline = performance.now() + ATTACK_SECONDS * 1000;
      tick();
      round.ticker = setInterval(tick, 200);
    }
  }

  const playLesson = lesson => startRound(lesson.specs(), lesson.shop ? 'shop' : 'lesson', lesson);

  function renderCombo() {
    el.combo.hidden = round.combo < 2;
    el.combo.textContent = `${round.combo}コンボ`;
  }

  // 正解した選択肢から小さな丸が広がる。コンボが続くほど数が増える
  function celebrate(button, combo) {
    if (calmMotion.matches || !button.animate) return;
    const box = button.getBoundingClientRect();
    const fromX = box.left + box.width / 2;
    const fromY = box.top + box.height / 2;
    for (let i = 0, count = Math.min(8 + combo * 2, 24); i < count; i++) {
      const piece = make('i', `fly ${pickOne(['', 'blue', 'gold'])}`);
      piece.style.setProperty('--size', `${6 + Math.random() * 7}px`);
      el.burst.append(piece);
      const angle = -Math.PI / 2 + (Math.random() - .5) * 1.8;
      const reach = 70 + Math.random() * (110 + combo * 12);
      const toX = fromX + Math.cos(angle) * reach;
      const toY = fromY + Math.sin(angle) * reach;
      const spin = (Math.random() - .5) * 540;
      const duration = 600 + Math.random() * 250;
      piece.animate([
        { transform: `translate(${fromX}px, ${fromY}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${toX}px, ${toY}px) rotate(${spin}deg)`, opacity: 1, offset: .7 },
        { transform: `translate(${toX}px, ${toY + 36}px) rotate(${spin * 1.2}deg)`, opacity: 0 },
      ], { duration, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' });
      setTimeout(() => piece.remove(), duration + 50);
    }
    if (combo >= 2) el.combo.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
  }

  // 全角1、半角0.62、空白0.35文字として、見出しの幅を見積もる
  const textWidth = text => [...text].reduce((sum, ch) => sum + (ch === ' ' ? .35 : ch < '\u0080' ? .62 : 1.02), 0);

  function setGlyph(text, lang) {
    el.glyph.textContent = text;
    el.glyph.lang = lang;
    el.glyph.style.setProperty('--len', textWidth(text));
    el.glyph.hidden = false;
  }

  function playQuestion(slow = false) {
    const { q } = round;
    el.play.dataset.on = '';
    speech.speak(q.say, {
      slow,
      onStart() { el.listenNote.hidden = true; },
      onEnd() { delete el.play.dataset.on; },
      onFail() {
        delete el.play.dataset.on;
        el.listenNote.textContent = speech.supported
          ? '音声が再生できませんでした。「文字で見る」で続けられます。'
          : 'この端末は読み上げに対応していません。「文字で見る」で続けられます。';
        el.listenNote.hidden = false;
      },
    });
  }

  function showQuestion() {
    const q = build(round.specs[round.index]);
    round.q = q;
    round.answered = false;

    if (!round.timed) {
      el.counter.textContent = `${round.index + 1} / ${round.specs.length}`;
      el.track.children[round.index].dataset.state = 'now';
    }
    const why = WHY_LABEL[round.specs[round.index].why];
    el.prompt.replaceChildren(...(why ? [make('span', 'why', why)] : []), q.prompt);
    el.prompt.classList.remove('verdict');
    el.reveal.replaceChildren();
    el.say.hidden = true;
    delete el.play.dataset.on;
    delete el.question.dataset.verdict;

    el.stage.classList.toggle('listening', q.listen);
    el.listen.hidden = !q.listen;
    el.listen.classList.remove('peeked');
    el.listenNote.hidden = true;
    el.gloss.hidden = !q.gloss;
    el.gloss.textContent = q.gloss || '';
    if (q.show) setGlyph(q.show.text, q.show.lang);
    else el.glyph.hidden = true;
    el.receipt.hidden = !q.receipt;
    if (q.receipt) renderReceipt(q.receipt, false);

    screens.quiz.dataset.shape = q.choices.some(c => textWidth(c.text) > 4.2) ? 'wide' : 'short';
    options.forEach((button, i) => {
      const choice = q.choices[i];
      button.textContent = choice.text;
      button.lang = choice.lang;
      button.disabled = false;
      delete button.dataset.state;
      delete button.dataset.hit;
    });
    el.next.disabled = true;
    el.next.textContent = '';
    options[0].focus({ preventScroll: true });
    if (q.listen && store.data.speak) playQuestion();
  }

  function answer(i) {
    if (!round || round.answered) return;
    round.answered = true;

    const { q } = round;
    const correct = q.choices[i].right;
    round.results.push({ q, correct });

    round.combo = correct ? round.combo + 1 : 0;
    round.bestCombo = Math.max(round.bestCombo, round.combo);
    if (correct) round.score += pointsFor(round.combo);
    sound.play(correct ? 'right' : 'wrong', round.combo);

    const { totals } = store.data;
    totals.answered += 1;
    if (correct) totals.correct += 1;
    totals.bestCombo = Math.max(totals.bestCombo, round.combo);
    touchStreak();
    if (!correct) addMistake(q, q.choices[i]);
    else if (round.mode === 'review') delete store.data.review[q.key];
    store.save();

    options.forEach((button, j) => {
      button.disabled = true;
      button.dataset.state = q.choices[j].right ? 'correct' : j === i ? 'wrong' : 'rest';
    });
    if (!round.timed) el.track.children[round.index].dataset.state = correct ? 'done' : 'miss';

    el.prompt.replaceChildren(
      correct ? '○ ' : '× ',
      make('span', '', correct ? '정답!' : '오답', 'ko'),
      !correct ? ' 不正解' : round.combo >= 2 ? ` ${round.combo}コンボ` : ' 正解',
    );
    el.prompt.classList.add('verdict');
    el.question.dataset.verdict = correct ? 'right' : 'wrong';
    renderCombo();
    if (correct) {
      options[i].dataset.hit = '';
      celebrate(options[i], round.combo);
    }
    el.listen.hidden = true;
    el.gloss.hidden = true;
    if (q.listen) { el.stage.classList.remove('listening'); setGlyph(q.word, 'ko'); }
    if (q.show && q.show.text.includes('□')) setGlyph(q.word, 'ko');
    if (q.receipt) renderReceipt(q.receipt, true);
    el.reveal.replaceChildren(make('p', 'pair', q.pair), make('p', 'how', q.how.text, q.how.lang));
    el.say.hidden = false;

    const last = !round.timed && round.index === round.specs.length - 1;
    el.next.textContent = last ? '結果を見る' : '次の問題';
    el.next.disabled = false;
    el.next.focus({ preventScroll: true });
    if (round.timed) {
      round.autoNext = setTimeout(advance, correct ? 500 : 1400);
    } else if (store.data.speak) {
      // 効果音が鳴り終わってから単語を読む
      speech.prime();
      round.readTimer = setTimeout(() => speech.speak(q.say), READ_DELAY);
    }
  }

  function advance() {
    clearTimeout(round.autoNext);
    clearTimeout(round.readTimer);
    speech.stop();
    round.index += 1;
    if (round.timed && round.index >= round.specs.length) round.specs.push(...attackSpecs());
    if (round.index < round.specs.length) {
      changeInside(screens.quiz, '.bar', [el.question, options[0].parentElement, el.next], showQuestion);
    } else {
      showResult();
    }
  }

  // 1回分の結果を保存し、レベルの解放と自己ベストを判定する
  function recordRound() {
    const { mode, lesson, results, score, bestCombo } = round;
    const key = bestKey(round);
    const outcome = { best: 0, newBest: false, passed: false, opened: [], allPassed: false };
    if (results.length) {
      const correct = results.filter(r => r.correct).length;
      const entry = { at: Date.now(), mode, correct, total: results.length, score, combo: bestCombo };
      if (lesson) entry.level = lesson.shop || lesson.level;
      store.data.history = [entry, ...store.data.history].slice(0, HISTORY_SIZE);

      if (key) {
        const before = store.data.best[key];
        outcome.newBest = Boolean(before) && score > before.score;
        if (!before || score > before.score) store.data.best[key] = entry;
        outcome.best = store.data.best[key].score;
      }

      const finished = Boolean(lesson) && results.length === ROUND_SIZE;
      outcome.passed = finished && correct >= PASS_SCORE;
      if (finished && lesson.shop) {
        course().shops[lesson.shop] = Math.max(course().shops[lesson.shop] ?? 0, correct);
      }
      if (outcome.passed && lesson.level === course().cleared + 1) {
        const wasOpen = LESSONS.filter(isOpen);
        course().cleared = lesson.level;
        outcome.opened = LESSONS.filter(other => isOpen(other) && !wasOpen.includes(other));
        outcome.allPassed = lesson.level === LEVEL_COUNT;
      }
      store.save();
    } else if (key && store.data.best[key]) {
      outcome.best = store.data.best[key].score;
    }
    return outcome;
  }

  function cheerFor(rate) {
    if (rate === 1) return ['완벽해요!', '完璧です'];
    if (rate >= .8) return ['잘했어요!', 'よくできました'];
    if (rate >= .5) return ['좋아요!', 'いい調子です'];
    return ['다시 해 봐요!', 'もう一度やってみましょう'];
  }

  function showResult() {
    stopTimers();
    speech.stop();
    const { results, mode, lesson, timed, score, bestCombo } = round;
    const outcome = recordRound();
    const wrong = results.filter(r => !r.correct).map(r => r.q.spec);
    const right = results.length - wrong.length;

    $('score').textContent = timed ? `${fmt(score)}点` : `${right} / ${results.length}`;
    $('score').setAttribute('aria-label', timed ? `${fmt(score)}点、${right}問正解` : `${results.length}問中${right}問正解`);
    const remaining = reviewCount();
    const isReview = mode === 'review';
    const notes = [];
    if (isReview) notes.push(remaining ? `あと${remaining}問残っています。正解した問題は復習リストから消えました。` : '復習リストが空になりました。');
    else if (timed) notes.push(`${ATTACK_SECONDS}秒で${right}問正解しました。`);
    else {
      if (outcome.passed) notes.push('合格です。');
      else notes.push(`${PASS_SCORE}問正解で合格です。あと${PASS_SCORE - right}問でした。`);
      notes.push(wrong.length ? '間違えた問題は復習リストに保存しました。' : '全問正解です。');
    }
    if (outcome.newBest) notes.push('自己ベストを更新しました。');
    if (outcome.opened.length) notes.push(`${outcome.opened.map(lessonTitle).join('と')} が開きました。`);
    if (outcome.allPassed) notes.push('全レベル合格です。おめでとうございます。');
    $('score-note').textContent = notes.join('');

    const cheer = $('cheer');
    cheer.hidden = !results.length;
    if (results.length) {
      const [ko, ja] = cheerFor(right / results.length);
      cheer.replaceChildren(make('span', '', ko, 'ko'), ` ${ja}`);
    }

    $('stats').replaceChildren(
      statBox('スコア', fmt(score)),
      statBox('最大コンボ', String(bestCombo)),
      ...(isReview ? [] : [statBox('自己ベスト', outcome.best ? fmt(outcome.best) : 'なし')]),
    );

    // 間違えた問題を先に見せる。タイムアタックは問題数が多いので12問まで
    const ordered = [...results.filter(r => !r.correct), ...results.filter(r => r.correct)];
    const shown = timed ? ordered.slice(0, 12) : ordered;
    $('scraps').replaceChildren(...shown.map(r => {
      const scrap = make('li', r.correct ? 'scrap' : 'scrap missed');
      scrap.append(make('span', 'word', r.q.word, 'ko'), make('span', 'num', r.q.note));
      return scrap;
    }));

    const goNext = $('go-next');
    // 新しいレベルに合格したとき、コンビニ回を終えたときだけ、次の場所へ案内する
    const moved = outcome.opened.length || outcome.allPassed || (lesson && lesson.shop);
    const onward = moved ? nextLesson() : null;
    goNext.hidden = !onward || isPassed(onward);
    if (onward) {
      goNext.textContent = `次へ：${lessonTitle(onward)}`;
      goNext.onclick = () => openLesson(onward);
    }

    // 似た問題が入るので、問題数は作ってから数える
    const review = $('review');
    const nextReview = remaining ? reviewSpecs() : [];
    review.hidden = remaining === 0;
    review.textContent = `${isReview ? '続けて復習する' : '間違えた問題を復習する'}（${nextReview.length}問）`;
    review.onclick = () => startRound(nextReview, 'review');

    const retry = $('retry');
    retry.hidden = isReview;
    retry.onclick = () => (timed ? startRound(attackSpecs(), 'attack') : playLesson(lesson));

    show('result');
    const buttons = [goNext, review, retry, $('back')];
    const firstButton = buttons.find(button => !button.hidden);
    buttons.forEach(button => button.classList.toggle('main', button === firstButton));
    if (timed) {
      // 時間切れの瞬間に連打していても、結果画面のボタンを誤って押さないように
      const actions = $('actions');
      actions.inert = true;
      setTimeout(() => {
        actions.inert = false;
        firstButton.focus({ preventScroll: true });
      }, 800);
    } else {
      firstButton.focus({ preventScroll: true });
    }
  }

  function goHome() {
    stopTimers();
    speech.stop();
    round = null;
    if (!course().placed) {
      show('welcome');
      return;
    }
    renderHome();
    show('start');
  }

  function openRecords() {
    disarmErase();
    resetExport();
    resetLoad();
    renderRecords();
    show('records');
  }

  /* ━━ 10. 操作 ━━ */

  $('continue').addEventListener('click', () => openLesson(nextLesson()));
  $('lessons').addEventListener('click', event => {
    const row = event.target.closest('[data-lesson]');
    if (row) openLesson(lessonById(row.dataset.lesson));
  });
  $('cards').addEventListener('click', event => {
    const card = event.target.closest('[data-say]');
    if (card) sayCard(card);
  });
  $('lesson-start').addEventListener('click', () => {
    speech.stop();
    playLesson(openedLesson);
  });
  $('lesson-back').addEventListener('click', goHome);
  $('first-time').addEventListener('click', () => {
    course().placed = true;
    store.save();
    openLesson(lessonOfLevel(1));
  });
  $('take-test').addEventListener('click', startTest);
  $('test-again').addEventListener('click', startTest);
  $('test-quit').addEventListener('click', goHome);
  $('test-skip').addEventListener('click', () => answerTest(false));
  testChoices.forEach((button, i) => button.addEventListener('click', () => answerTest(test.q.choices[i].right)));
  $('placed-restart').addEventListener('click', () => {
    course().cleared = 0;
    course().shops = {};
    store.save();
    openLesson(lessonOfLevel(1));
  });
  $('review-mode').addEventListener('click', () => startRound(reviewSpecs(), 'review'));
  $('attack-mode').addEventListener('click', () => startRound(attackSpecs(), 'attack'));
  options.forEach((button, i) => button.addEventListener('click', () => answer(i)));
  $('sound-toggle').addEventListener('click', () => {
    store.data.sound = !store.data.sound;
    store.save();
    renderSoundSetting();
    sound.play('tap'); // オンにしたときだけ鳴る
  });
  $('speak-toggle').addEventListener('click', () => {
    store.data.speak = !store.data.speak;
    store.save();
    renderSoundSetting();
  });
  $('music-toggle').addEventListener('click', () => {
    store.data.music = !store.data.music;
    store.save();
    renderSoundSetting();
    sound.setMusic();
  });
  // 選択肢は正解・不正解の音を鳴らすので、それ以外のボタンで「コツッ」と鳴らす。
  // 押した処理でボタンが無効になることがあるので、処理より先に判定する
  // BGM は、最初に画面を押したときから鳴らし始める（ブラウザは押す前に音を出させない）
  document.addEventListener('click', event => {
    sound.wake();
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (!button.classList.contains('option') && button.id !== 'sound-toggle') sound.play('tap');
  }, true);
  document.addEventListener('keydown', () => sound.wake(), true);
  el.next.addEventListener('click', advance);
  $('quit').addEventListener('click', goHome);
  $('back').addEventListener('click', goHome);
  $('records-open').addEventListener('click', openRecords);
  $('records-back').addEventListener('click', goHome);
  $('export').addEventListener('click', copyStudyData);
  for (const id of ['load', 'welcome-load']) $(id).addEventListener('click', event => loadStudyData(event.currentTarget));
  $('load-text').addEventListener('input', ({ target }) => takeStudyText(target.previousElementSibling, target.value));
  $('erase').addEventListener('click', () => {
    const erase = $('erase');
    if (erase.dataset.armed === undefined) {
      erase.dataset.armed = '';
      erase.textContent = 'もう一度押すと消します。元に戻せません';
      return;
    }
    const { sound: effects, speak, music: bgm } = store.data;
    store.reset();
    Object.assign(store.data, { sound: effects, speak, music: bgm });
    store.save();
    disarmErase();
    renderRecords();
  });
  el.play.addEventListener('click', () => playQuestion());
  $('slow').addEventListener('click', () => playQuestion(true));
  $('peek').addEventListener('click', () => {
    setGlyph(round.q.word, 'ko');
    el.listen.classList.add('peeked');
  });
  el.say.addEventListener('click', () => {
    clearTimeout(round.readTimer);
    speech.speak(round.q.say, {
      onFail() {
        if (!el.reveal.querySelector('.say-failed')) {
          el.reveal.append(make('p', 'how say-failed', '音声を再生できませんでした'));
        }
      },
    });
  });

  // 1〜4キーでも答えられる
  document.addEventListener('keydown', e => {
    if (screens.quiz.hidden || !round || round.answered || e.repeat) return;
    const i = ['1', '2', '3', '4'].indexOf(e.key);
    if (i >= 0) answer(i);
  });

  goHome();
  opened = true;
  // 音声の一覧は遅れて届くことがあるので、少し待ってから案内を判断する
  setTimeout(updateVoiceNote, 1500);
  if (speech.supported && window.speechSynthesis.addEventListener) {
    window.speechSynthesis.addEventListener('voiceschanged', updateVoiceNote);
  }

  /* ━━ 11. アプリとして使う（PWA） ━━
     Service Worker はファイルを端末に保存し、通信がなくても開けるようにする裏方の仕組み。
     https で公開した本来のページでだけ動かす。 */

  const isOwnPage = window.top === window.self && /^https?:$/.test(location.protocol);
  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isAppleTouch = /iPhone|iPad/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEvent = null;

  function renderInstall() {
    $('install').hidden = !installEvent;
    $('install-note').hidden = !(isOwnPage && isAppleTouch && !isInstalled());
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    renderInstall();
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    renderInstall();
  });
  $('install').addEventListener('click', () => {
    const event = installEvent;
    installEvent = null;
    renderInstall();
    if (event) event.prompt();
  });
  renderInstall();

  if (isOwnPage && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* 使えなくても普通のページとして動く */ });
    });
  }

  // 自動テスト用の入口。テストのときだけ外から渡される
  if (window.__QUIZ_HOOK__) {
    window.__QUIZ_HOOK__({
      build, store, sound, music, LESSONS, attackSpecs, nextLesson, reviewSpecs,
      similarSpec, contrastSpec, followUps, nearNumber, nearPrice, nearDate, isMix, canBuild,
      ITEMS, MORE_ITEMS, GOODS, PHRASES, MORE_PHRASES, STAFF, NOUNS, VERBS, HARD_WORDS, LINE_ITEMS, CLOCK_VERBS,
      ROUND_BIG, DAYS_IN_MONTH, range,
      playSpec: spec => startRound([spec], 'attempt'),
      playSpecs: specs => startRound(specs, 'attempt'),
      goHome,
      playLesson: id => playLesson(lessonById(id)),
      testRight: () => test.q.choices.findIndex(c => c.right),
      testLevel: () => test.level,
      rightIndex: () => round.q.choices.findIndex(c => c.right),
      currentKey: () => round.q.key,
      currentRound: () => round,
    });
  }
})();

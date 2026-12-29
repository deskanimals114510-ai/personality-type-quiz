'use strict';
// preload+media="print"で読み込んだGoogle Fontsを適用する(CSPでインラインonloadが使えないためJS側で切り替え、script.jsと同じ)
if (typeof document !== 'undefined') {
  const fontLink = document.getElementById('font-link');
  if (fontLink) fontLink.media = 'all';
}
// ===== 沼らせ度診断 本格版(全10問、2026-11-30) =====
// 診断メーカー版(ID:1271664、名前だけ・日替わり)が4日で861人の当たり候補になったので、同じ5タイプ・同じ動物で行動から決める本格版。
// エンジンは何系にメロる?診断(meroru.js)の流用。絵はメロい度/メロるの5匹(img/types/meroi-*.jpg)を共用。
// 買う導線はLINE絵文字(同じ5匹)だけ。Amazonの商品欄は置かない(10代向け・No.76の方針、11/30概念レビュー)。
// ===== 沼らせ度診断 本格版(全10問)の設問・結果文(2026-11-30、Fable執筆) =====
// 軸: dasu=気持ち・反応を外に出す(+) / 内に秘める(-)
//     muki=意識が目の前の相手に向く(+) / 自分の好きなことに向く(-)
// 判定(meroru.jsと同じ形): |dasu|+|muki|<=1 → rare
//   dasu+ × muki+ → wanko(リアクション系) / dasu- × muki+ → kuma(聞き上手系)
//   dasu- × muki- → neko(マイペース系)   / dasu+ × muki- → kitsune(ギャップ系)
// 守ること: かけひき・じらし・わざと夢中にさせる方法は書かない。全タイプ「本人は自然にしているだけ」。

// ---- 設問データ: 2軸×各5問、4択(weight -2/-1/+1/+2) ----
const NUMARASE_QUESTIONS = [
  { axis: 'dasu', text: '友達から、おみやげのお菓子をもらった。あなたはどうする?', opts: [
    { text: '「ありがとう、これ好き」と笑って受けとる', weight: 1 },
    { text: '小さくうなずいて受けとる。うれしさは心の中でかみしめる', weight: -2 },
    { text: '「えっ、うれしい!」と声が出て、その場で開ける', weight: 2 },
    { text: '「ありがと」と短く言って、家でゆっくり味わう', weight: -1 },
  ]},
  { axis: 'muki', text: '学校やバイトの休み時間。あなたはどうしてることが多い?', opts: [
    { text: '好きな本や動画、らくがきに夢中。チャイムの音でやっと気づく', weight: -2 },
    { text: '友達の席まで行って、「今日どうだった?」と聞く', weight: 2 },
    { text: '自分の席で好きなことをしてる。話しかけられたら手を止める', weight: -1 },
    { text: '近くにいる人と、なんとなく話している', weight: 1 },
  ]},
  { axis: 'dasu', text: '推しや好きなものに、うれしい知らせが出た日。あなたはどうする?', opts: [
    { text: 'すぐだれかに「見た!?」と送る。「!」が止まらない', weight: 2 },
    { text: 'だれにも言わず、ひとりで何回も見返す', weight: -2 },
    { text: '会った友達に「聞いて、いいことあった」と話す', weight: 1 },
    { text: '聞かれたら「うん、よかった」と答える。顔は少しゆるんでる', weight: -1 },
  ]},
  { axis: 'muki', text: '友達との帰り道。相手が今日あったことを話しはじめた。あなたはどうする?', opts: [
    { text: '聞いてはいるけど、頭の半分は帰ってからやりたいことを考えてる', weight: -1 },
    { text: 'あいづちを打ちながら聞く。ときどき自分の話もまぜる', weight: 1 },
    { text: '聞いているうちに好きなものを思い出して、つい自分の話になる', weight: -2 },
    { text: '相手の顔を見て聞く。気になったところは、もっとくわしく聞く', weight: 2 },
  ]},
  { axis: 'dasu', text: 'バイトや部活で、先輩にほめられた。あなたはどうする?', opts: [
    { text: '「いえいえ」と軽く返す。帰り道でこっそりにやける', weight: -1 },
    { text: '「ほんとですか!やった!」と、その場でよろこぶ', weight: 2 },
    { text: 'ぺこっと頭を下げるだけ。うれしさは日記やメモに残す', weight: -2 },
    { text: '「ありがとうございます」と笑う。うれしいのは顔でわかる', weight: 1 },
  ]},
  { axis: 'muki', text: 'グループで文化祭やイベントの準備をすることに。あなたはどうする?', opts: [
    { text: 'となりの人としゃべりながら、いっしょに進める', weight: 1 },
    { text: '自分の担当をもくもくと進める。聞かれたら答える', weight: -1 },
    { text: 'みんなのようすを見て、手が足りなそうな人に声をかける', weight: 2 },
    { text: '気に入った作業にこだわって、気づくと時間がたってる', weight: -2 },
  ]},
  { axis: 'dasu', text: '友達からLINEで、ちょっとおもしろい写真がとどいた。あなたはどうする?', opts: [
    { text: '画面の前でひとり笑う。返事はあとで、短めに', weight: -2 },
    { text: '「なにこれ笑」と、思ったことをそのまま返す', weight: 1 },
    { text: 'スタンプをひとつだけ返す。じつは、けっこう笑ってる', weight: -1 },
    { text: 'スタンプと「!」をたくさんつけて、すぐに返す', weight: 2 },
  ]},
  { axis: 'muki', text: '予定のない休みの日。あなたはどうする?', opts: [
    { text: 'だれかに「今日あいてる?」と連絡して、会いに行く', weight: 2 },
    { text: 'まず自分の好きなことをする。夕方から少しだれかと話す', weight: -1 },
    { text: '一日じゅう、好きなことにどっぷり。スマホはほとんど見ない', weight: -2 },
    { text: 'さそわれたら出かける。なければ、だれかと通話する', weight: 1 },
  ]},
  { axis: 'dasu', text: '映画やライブを見て、心が動いた。終わったあと、あなたはどうする?', opts: [
    { text: '「よかった」とひとこと。くわしいことは、聞かれたら話す', weight: -1 },
    { text: 'しばらくだまって歩く。気持ちをひとりで味わいたい', weight: -2 },
    { text: '「あの場面よかったね」と、好きなところを話す', weight: 1 },
    { text: '出てすぐ「よかったー!」と、感想が止まらない', weight: 2 },
  ]},
  { axis: 'muki', text: '新しいクラスや集まりで、話したことのない人がとなりになった。あなたはどうする?', opts: [
    { text: '持ってきた本やノートに夢中。となりに気づくのは少しあと', weight: -2 },
    { text: '自分から「何が好き?」と聞いて、相手の話を広げる', weight: 2 },
    { text: '目が合ったら、あいさつをして少し話す', weight: 1 },
    { text: '話しかけられたら答える。それまでは自分のことをしてる', weight: -1 },
  ]},
];

// ---- タイプ定義(name・emojiは診断メーカー版 ID:1271664 と同じ。colorはmeroru.js/meroi.jsの同じ動物の色) ----
const NUMARASE_TYPES = {
  wanko: {
    emoji: '🐶', kei: 'リアクション系', name: 'よろこびわんこ',
    nickname: 'その「うれしい!」をまた見たくなる人',
    tagline: '小さなことも、全力でよろこぶ',
    color: '#d9481c',
    description: 'おみやげのお菓子ひとつで「えっ、うれしい!」と声が出る。友達の話には、目を丸くして「それで、それで?」。バイト先で「助かったよ」と言われた日は、帰るまでずっとにこにこしてる。あなたは、うれしい気持ちがそのまま外に出て、しかも目の前の人にまっすぐ向く人です。だから、まわりはつい「またよろこぶ顔が見たい」と思ってしまう。何かを見せたくなるし、話したくなる。それが、まわりが沼る理由です。本人はただ、うれしいからよろこんでいるだけ。その自然な反応が、いっしょにいる人の一日を明るくしています。',
    howto: 'たまに相手にも「どう思った?」と聞くと、もっとなかよくなれる',
  },
  kuma: {
    emoji: '🐻', kei: '聞き上手系', name: 'うなずきくま',
    nickname: '気づけばみんな、また話しにくる人',
    tagline: 'どんな話も、うんうん聞く',
    color: '#8a5a1e',
    description: '友達が話しはじめると、あなたは手を止めて顔を向ける。「うん」「それで?」と小さくうなずいて、最後までさえぎらない。前に聞いた話もちゃんと覚えていて、「あのあと、どうなった?」と聞いてくれる。自分の気持ちは大きく出さないけれど、意識はいつも目の前の人にある人です。だから話した人は、「ちゃんと聞いてもらえた」とほっとする。気づけばみんな、また話しにくる。それが、まわりが沼る理由です。本人は、ただ気になるから聞いているだけ。そのしずかな聞き方が、まわりの人の安心できる場所になっています。',
    howto: '聞いたあとに自分の話もひとつ。相手もあなたを知りたいかも',
  },
  neko: {
    emoji: '🐱', kei: 'マイペース系', name: '気ままなねこ',
    nickname: '好きに夢中な姿から、目がはなせない人',
    tagline: '自分の好きに、夢中なだけ',
    color: '#6a3fa0',
    description: '休み時間は、好きな本やらくがきに夢中。チャイムが鳴ってやっと顔を上げる。みんなが同じ話でもりあがっていても、自分のペースはそのまま。うれしいことがあっても大きくは言わず、ひとりで何回も見返して、こっそり笑ってる。あなたは、気持ちを内にしまって、自分の好きなものをまっすぐ大事にする人です。だれかに合わせて変えないその姿が、まわりには自由に見える。「何をそんなに楽しそうにしてるんだろう」と、つい目で追ってしまう。本人はただ、好きなことをしているだけ。そのぶれなさが、あなたのいちばんの魅力です。',
    howto: '夢中になっているものを、たまにひとつだけ見せてあげる',
  },
  kitsune: {
    emoji: '🦊', kei: 'ギャップ系', name: 'ときどき本気のきつね',
    nickname: 'ゆるいのに好きな話だけ、急に熱くなる人',
    tagline: 'ふだんと本気の差に、沼る',
    color: '#1f5f8b',
    description: 'ふだんは「どっちでもいいよ」とゆるい返事。集まりでも、のんびり自分のことをしてる。なのに、好きなものの話になったとたん、声が大きくなって、身を乗りだして語りだす。おすすめを聞かれた日は、帰り道までずっとその話をしている。あなたは、自分の好きに夢中で、その熱がそのまま外に出る人です。まわりは「こんなに楽しそうに話すんだ」とおどろいて、もっと聞きたくなる。その差が、沼る理由です。本人は、好きだから熱くなっているだけ。かくさないその「好き」が、聞く人までわくわくさせています。',
    howto: '熱く話したあとは「そっちは何が好き?」と聞いてみる',
  },
  rare: {
    emoji: '🦦', kei: '全方位系', name: '沼のぬしカワウソ',
    nickname: '会う人ごとに、ちがう「好き」が見つかる人',
    tagline: 'どこにいても、なぜか人が集まる',
    color: '#b5175a',
    rare: true,
    description: 'よろこぶ、聞く、夢中になる、熱くなる。その四つが、ちょうど同じくらいまざっている人です。めったに出ない結果。友達のいい知らせにはいっしょによろこび、こまっている話にはだまって耳をかたむける。ひとりで好きなことに夢中な日もあれば、好きな話で急に熱くなる日もある。その場その場で、ふるまいが自然に変わります。だから、いっしょにいる人ごとに「ここが好き」がちがう。気づけば、いろんな人がまわりに集まってくる。本人は、いつもどおりにしているだけ。ひとつの型に決まらないことこそ、あなたのいちばんの魅力です。',
    howto: '「ここが好き」と言われたら、そのまま「ありがとう」で受けとる',
  },
};

// ---- このタイプと気が合いやすいのは何系か(左のタイプと気が合いやすい系統が右。「落とす」攻略表に読めないよう『気が合う』と書く、11/30法務レビュー)→「何系にメロる?診断」への導線 ----
const NUMARASE_FAN = { wanko: 'kuma', kuma: 'wanko', neko: 'kitsune', kitsune: 'neko', rare: 'rare' };

const NUMARASE_COMPAT_NOTE = {
  wanko:   'このタイプと気が合いやすいのは、聞き上手系かも。じっくり聞く人ほど、大きなよろこびがうれしい。あなたが何系にメロるかも見てみる?',
  kuma:    'このタイプと気が合いやすいのは、リアクション系かも。たくさん話したい人ほど、最後まで聞いてもらえるとうれしい。あなたが何系にメロるかも見てみる?',
  neko:    'このタイプと気が合いやすいのは、ギャップ系かも。好きなものに熱い人ほど、好きを大事にする姿にひかれる。あなたが何系にメロるかも見てみる?',
  kitsune: 'このタイプと気が合いやすいのは、マイペース系かも。しずかに好きを大事にする人ほど、熱く語る姿がまぶしい。あなたが何系にメロるかも見てみる?',
  rare:    'このタイプと気が合いやすいのは、同じ全方位系かも。だれとでも自然にいられる者どうし、気づけばとなりにいる。あなたが何系にメロるかも見てみる?',
};

// ---- X共有文の1行目(各30字以内) ----
const NUMARASE_SHARE_HEAD = {
  wanko:   '私の沼らせタイプは🐶よろこびわんこ(リアクション系)',
  kuma:    '私の沼らせタイプは🐻うなずきくま(聞き上手系)',
  neko:    '私の沼らせタイプは🐱気ままなねこ(マイペース系)',
  kitsune: '私の沼らせタイプは🦊ときどき本気のきつね(ギャップ系)',
  rare:    '私の沼らせタイプは🦦沼のぬしカワウソ(全方位系)',
};

// ---- スコア計算(純粋関数。Node側でも総当たり検証できるよう副作用なし) ----
function computeNumaScores(answers) {
  let dasu = 0, muki = 0;
  answers.forEach((a) => {
    if (a.axis === 'dasu') dasu += a.weight;
    else muki += a.weight;
  });
  return { dasu, muki };
}

function computeNumaType(dasu, muki) {
  if (Math.abs(dasu) + Math.abs(muki) <= 1) return 'rare';
  if (dasu > 0 && muki > 0) return 'wanko';
  if (muki > 0) return 'kuma';
  if (dasu > 0) return 'kitsune';
  // ここに来るのは dasu<=0 かつ muki<=0(dasu=0かつmuki>0はくま、muki=0かつdasu>0はきつねに入る)
  return 'neko';
}

// 傾向の強さ(0〜100)を85〜115%の「沼らせ度」に変換(だれも下げない。診断メーカー版の78〜114%と並ぶよう100%超えを残す)
function computeNumaPercent(dasu, muki) {
  const p = (Math.abs(dasu) / 10) * 50 + (Math.abs(muki) / 10) * 50;
  return 85 + Math.round(Math.max(0, Math.min(100, p)) * 0.3);
}

// 絵はメロい度/メロるの同じ動物を使う(くま=anshin、ねこ=gap、きつね=mystery)
const NUMA_IMG = { wanko: 'wanko', kuma: 'anshin', neko: 'gap', kitsune: 'mystery', rare: 'rare' };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    NUMARASE_QUESTIONS, NUMARASE_TYPES, NUMARASE_FAN,
    computeNumaScores, computeNumaType, computeNumaPercent,
  };
}

// ===== ここから先はブラウザ実行のみ(DOM操作) =====
if (typeof document !== 'undefined') {
  (function () {
    const screens = {
      start: document.getElementById('screen-start'),
      chat: document.getElementById('screen-chat'),
      result: document.getElementById('screen-result'),
    };
    const chatLog = document.getElementById('chat-log');
    const chatOptions = document.getElementById('chat-options');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    let currentIndex = 0;
    let answers = [];
    let lastResult = null; // { id, dasu, muki, purity }
    // シェアされた結果URLから開いた時はtrue(絵文字欄を「友達に贈るなら」に切り替える)
    let sharedView = false;

    // GA4イベント送信(ローカル開発時・GA未読込時は何もしない)
    function track(name, params) {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
    }

    function showScreen(name) {
      Object.values(screens).forEach((s) => s.classList.remove('active'));
      screens[name].classList.add('active');
    }

    function startQuiz() {
      track('quiz_start', { quiz_name: 'numarase' });
      currentIndex = 0;
      answers = [];
      chatLog.innerHTML = '';
      showScreen('chat');
      askNext();
    }

    function askNext() {
      if (currentIndex >= NUMARASE_QUESTIONS.length) {
        showResult();
        return;
      }
      const q = NUMARASE_QUESTIONS[currentIndex];
      progressFill.style.width = `${(currentIndex / NUMARASE_QUESTIONS.length) * 100}%`;
      progressFill.parentElement.setAttribute('aria-valuenow', String(currentIndex + 1));
      progressFill.parentElement.setAttribute('aria-valuemax', String(NUMARASE_QUESTIONS.length));
      progressText.textContent = `${currentIndex + 1} / ${NUMARASE_QUESTIONS.length}`;
      addBubble(q.text, 'ai');
      renderOptions(q);
    }

    function addBubble(text, who) {
      const wrap = document.createElement('div');
      wrap.className = `bubble-row ${who}`;
      if (who === 'ai') {
        wrap.innerHTML = `<div class="avatar" aria-hidden="true">💗</div><div class="bubble ai">${text}</div>`;
      } else {
        wrap.innerHTML = `<div class="bubble user">${text}</div>`;
      }
      chatLog.appendChild(wrap);
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    function renderOptions(q) {
      chatOptions.innerHTML = '';
      q.opts.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="option-num">${i + 1}</span><span class="option-text">${opt.text}</span>`;
        btn.addEventListener('click', () => selectOption(q, opt));
        chatOptions.appendChild(btn);
      });
      const first = chatOptions.querySelector('.option-btn');
      if (first) first.focus({ preventScroll: true });
      // 選択肢が出ると会話欄が縮むので、もう一度下まで送って質問文を見せる(2026-12-30)
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    function selectOption(q, opt) {
      addBubble(opt.text, 'user');
      answers.push({ axis: q.axis, weight: opt.weight });
      chatOptions.innerHTML = '';
      currentIndex++;
      setTimeout(askNext, 320);
    }

    function showResult() {
      const { dasu, muki } = computeNumaScores(answers);
      const id = computeNumaType(dasu, muki);
      const purity = computeNumaPercent(dasu, muki);
      lastResult = { id, dasu, muki, purity };
      track('quiz_complete', { quiz_name: 'numarase', result_type: id, score: `${dasu},${muki}` });
      showScreen('result');
      renderResult(lastResult);
      renderCardPreview(lastResult);
      // 結果に切り替わったことを読み上げで伝える(選択肢ボタンが消えてフォーカスが迷子にならないように)
      document.querySelector('#screen-result .result-title').focus();
    }

    function renderResult(result) {
      const t = NUMARASE_TYPES[result.id];
      const fanId = NUMARASE_FAN[result.id];
      const fan = NUMARASE_TYPES[fanId];

      setTypeIllust(document.getElementById('nandere-emoji'), result.id, t, 'type-illust');
      document.getElementById('nandere-name').textContent = t.name;
      document.querySelector('#screen-result .result-title').innerHTML =
        `あなたの沼らせタイプは<wbr><span class="grad-text" style="white-space:nowrap">「${t.kei}」</span>`;
      document.getElementById('nandere-nickname').textContent = t.nickname;
      document.getElementById('nandere-tagline').textContent = t.tagline;
      document.getElementById('nandere-desc').textContent = t.description;
      document.getElementById('numa-howto').textContent = t.howto;

      const card = document.getElementById('nandere-card');
      card.style.setProperty('--accent', t.color);

      const purityWrap = document.getElementById('nandere-purity-wrap');
      const rarityWrap = document.getElementById('nandere-rarity-wrap');
      if (t.rare) {
        purityWrap.style.display = 'none';
        rarityWrap.style.display = 'block';
      } else {
        rarityWrap.style.display = 'none';
        purityWrap.style.display = 'block';
        // バーは100%で頭打ち(数字は115%まで出る)
        document.getElementById('nandere-purity-fill').style.width = `${Math.min(100, result.purity)}%`;
        document.getElementById('nandere-purity-label').textContent = `沼らせ度 ${result.purity}%`;
      }

      // 気が合いやすい系統(攻略表に読めないよう「気が合う」で書く)。何系にメロる?診断へ送る
      setTypeIllust(document.getElementById('compat-emoji'), fanId, fan, 'compat-illust');
      document.getElementById('compat-name').textContent = `${fan.name}(${fan.kei})`;
      document.getElementById('compat-note').textContent = NUMARASE_COMPAT_NOTE[result.id];

      // LINE絵文字(同じ5匹)。本人画面=自分のタイプの子もいる、の1行。シェア閲覧画面=友だちに贈れる、の1行
      const selfEmoji = document.getElementById('numa-emoji-self');
      const giftEmoji = document.getElementById('numa-emoji-gift');
      if (selfEmoji) selfEmoji.hidden = sharedView;
      if (giftEmoji) giftEmoji.hidden = !sharedView;
      if (!sharedView && selfEmoji) {
        document.getElementById('numa-emoji-self-icon').textContent = `${t.emoji} `;
        document.getElementById('numa-emoji-self-name').textContent = t.name;
        giftObserveOnce(selfEmoji, () => track('section_view', { quiz_name: 'numarase', result_type: result.id, placement: 'emoji_self', mode: 'self' }));
      } else if (sharedView && giftEmoji) {
        giftObserveOnce(giftEmoji, () => track('section_view', { quiz_name: 'numarase', result_type: result.id, placement: 'emoji_card', mode: 'gift' }));
      }
      giftObserveOnce(document.querySelector('.compat-card'), () => {
        track('section_view', { quiz_name: 'numarase', result_type: result.id, placement: 'compat_card', mode: sharedView ? 'gift' : 'self' });
      });
      // 「次はこれ」欄の表示計測(next_quiz_clickの分母)。結果を出すたびに数え直す
      giftObserveOnce(document.querySelector('.next-quiz'), () => {
        track('section_view', { quiz_name: 'numarase', result_type: result.id, placement: 'next_card', mode: sharedView ? 'gift' : 'self' });
      });
    }

    function resultUrl(result) {
      return `${location.origin}${location.pathname}?d=${result.dasu}&m=${result.muki}`;
    }

    let copyTimer = null;
    function copyResultUrl() {
      if (!lastResult || !navigator.clipboard) return;
      const btn = document.getElementById('btn-copy-url');
      navigator.clipboard.writeText(resultUrl(lastResult)).then(() => {
        track('copy_url', { quiz_name: 'numarase', result_type: lastResult.id });
        btn.textContent = 'コピーしました!';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => { btn.textContent = '結果URLをコピー 🔗'; }, 2000);
      }).catch(() => {
        btn.textContent = 'コピーできませんでした';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => { btn.textContent = '結果URLをコピー 🔗'; }, 2000);
      });
    }

    function shareText(result) {
      const t = NUMARASE_TYPES[result.id];
      const fan = NUMARASE_TYPES[NUMARASE_FAN[result.id]];
      const pct = t.rare ? '沼らせ度 測定不能' : `沼らせ度${result.purity}%`;
      return `${NUMARASE_SHARE_HEAD[result.id]}
${pct}「${t.tagline}」
気が合いやすいのは${fan.emoji}${fan.kei}らしい。あなたは?
#沼らせ度診断`;
    }

    function shareResultX() {
      if (!lastResult) return;
      const text = shareText(lastResult);
      const url = encodeURIComponent(resultUrl(lastResult));
      const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${url}`;
      track('share', { method: 'x', quiz_name: 'numarase', content_type: 'numarase', item_id: lastResult.id });
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }

    function shareResultLine() {
      if (!lastResult) return;
      const text = shareText(lastResult);
      const url = encodeURIComponent(resultUrl(lastResult));
      const shareUrl = `https://social-plugins.line.me/lineit/share?url=${url}&text=${encodeURIComponent(text)}`;
      track('share', { method: 'line', quiz_name: 'numarase', content_type: 'numarase', item_id: lastResult.id });
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }

    // 「次はこれ」カードのクリック計測(どの診断へ回せているか)
    // カード(next_card)と下の文字リンク(follow_links)を同じイベントで数え、placementで区別する。
    // 同じタブで遷移するので beacon で送り、遷移で送信が消えないようにする
    document.querySelectorAll('.next-quiz-card, .follow-links a[data-next]').forEach((el) => {
      el.addEventListener('click', () => {
        track('next_quiz_click', {
          quiz_name: 'numarase', target: el.dataset.next, mode: sharedView ? 'gift' : 'self',
          placement: el.classList.contains('compat-cta') ? 'compat_card' : el.classList.contains('next-quiz-card') ? 'next_card' : 'follow_links', transport_type: 'beacon',
        });
      });
    });

    // 結果ではなく「診断の入口」を友達にLINEで送る(タイプ名は出さない)
    function inviteFriendLine() {
      const url = `${location.origin}${location.pathname}?utm_source=line&utm_medium=social&utm_campaign=numarase_invite`;
      const text = '沼らせ度診断やってみて!10問1分。結果見せ合お👀';
      const shareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
      track('invite_send', { quiz_name: 'numarase', result_type: lastResult ? lastResult.id : undefined, mode: sharedView ? 'gift' : 'self' });
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }

    function restartQuiz() {
      lastResult = null;
      sharedView = false;
      // シェアURL経由で入れ替えたボタンの並び・役割を元に戻す
      const restartBtn = document.getElementById('btn-restart');
      const shareBtn = document.getElementById('btn-share');
      shareBtn.className = 'btn-primary';
      restartBtn.className = 'btn-secondary';
      shareBtn.parentNode.prepend(shareBtn);
      restartBtn.parentNode.appendChild(restartBtn);
      const sendWrap = document.getElementById('send-quiz-wrap');
      if (sendWrap) shareBtn.after(sendWrap);
      document.getElementById('btn-restart').textContent = 'もう一度診断する';
      history.replaceState(null, '', location.pathname);
      startQuiz();
    }

    // ===== 結果カード画像生成(script.jsのcardRoundRect/cardDrawBackground/cardFitTextMultilineを
    // 「3ブロック構成の性格タイプ用」から「単一タイプ+純度スコア+相性」向けに一般化して移植) =====
    const CARD_PAL = {
      bg1: '#fff0f5', bg2: '#ffe8ef', bg3: '#fff3e6',
      primaryDark: '#e0507e', text: '#55404f', sub: '#a3899e',
    };

    function cardRoundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function cardDrawBackground(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, CARD_PAL.bg1);
      g.addColorStop(0.55, CARD_PAL.bg2);
      g.addColorStop(1, CARD_PAL.bg3);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const blobs = [
        [w * 0.85, h * 0.15, w * 0.30, '#ffd3e2'],
        [w * 0.15, h * 0.92, w * 0.28, '#ffe3cc'],
        [w * 0.65, h * 0.88, w * 0.22, '#ffd8ec'],
      ];
      blobs.forEach(([x, y, r, c]) => {
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, c);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function cardWrapAtSize(ctx, text, maxWidth, weight, family, size) {
      ctx.font = `${weight} ${size}px ${family}`;
      const hasSpaces = /\s/.test(text);
      const units = hasSpaces ? text.split(' ') : text.split('');
      const sep = hasSpaces ? ' ' : '';
      const lines = [];
      let cur = '';
      units.forEach((u) => {
        const trial = cur ? cur + sep + u : u;
        if (!cur || ctx.measureText(trial).width <= maxWidth) {
          cur = trial;
        } else {
          lines.push(cur);
          cur = u;
        }
      });
      if (cur) lines.push(cur);
      return lines;
    }

    function cardFitTextMultiline(ctx, text, maxWidth, weight, family, maxSize, minSize, maxLines) {
      let size = maxSize;
      let lines = cardWrapAtSize(ctx, text, maxWidth, weight, family, size);
      while (lines.length > maxLines && size > minSize) {
        size -= 1;
        lines = cardWrapAtSize(ctx, text, maxWidth, weight, family, size);
      }
      if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);
        ctx.font = `${weight} ${size}px ${family}`;
        let last = lines[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) {
          last = last.slice(0, -1);
        }
        lines[maxLines - 1] = last + '…';
      }
      return { size, lines };
    }

    function cardPill(ctx, x, y, text, color, fontSize) {
      ctx.font = `700 ${fontSize}px 'Zen Maru Gothic', sans-serif`;
      const tw = ctx.measureText(text).width;
      const pw = tw + fontSize * 1.6, ph = fontSize * 1.9;
      ctx.fillStyle = color;
      cardRoundRect(ctx, x, y, pw, ph, ph / 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(text, x + fontSize * 0.8, y + ph / 2 + 1);
      return pw;
    }

    // タイプ別イラスト(Midjourney生成、img/types/)。読み込めない時は絵文字のまま
    function typeImgSrc(id) {
      return `img/types/meroi-${NUMA_IMG[id]}.jpg`;
    }

    const typeImgCache = {};
    function loadTypeImage(id) {
      // file://で開くとcanvasが汚染されて書き出せないので、その時は絵文字で描く
      if (location.protocol === 'file:') return Promise.resolve(null);
      if (!typeImgCache[id]) {
        typeImgCache[id] = new Promise((resolve) => {
          const img = new Image();
          const timer = setTimeout(() => resolve(null), 3000);
          img.onload = () => { clearTimeout(timer); resolve(img); };
          img.onerror = () => {
            clearTimeout(timer);
            delete typeImgCache[id];
            resolve(null);
          };
          img.src = typeImgSrc(id);
        });
      }
      return typeImgCache[id];
    }

    function setTypeIllust(el, id, t, cls) {
      // 読み込み中は空の丸のまま待ち、読めなかった時だけ絵文字を出す
      el.textContent = '';
      el.dataset.illust = id;
      loadTypeImage(id).then((img) => {
        // 読み込み中に別の結果へ切り替わっていたら差し替えない
        if (el.dataset.illust !== id) return;
        if (!img) { el.textContent = t.emoji; return; }
        const c = img.cloneNode();
        c.className = cls;
        c.alt = '';
        el.replaceChildren(c);
      });
    }

    function drawNumaCard(ctx, W, H, result, opts) {
      const t = NUMARASE_TYPES[result.id];
      const fan = NUMARASE_TYPES[NUMARASE_FAN[result.id]];
      cardDrawBackground(ctx, W, H);
      ctx.textBaseline = 'middle';

      // 中央上部の大きな絵文字サークル
      const circleY = opts.circleY, circleR = opts.circleR;
      ctx.save();
      ctx.shadowColor = 'rgba(120,90,130,0.28)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(W / 2, circleY, circleR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.textAlign = 'center';
      if (opts.illust) {
        const r = circleR - 6;
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, circleY, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(opts.illust, W / 2 - r, circleY - r, r * 2, r * 2);
        ctx.restore();
      } else {
        ctx.font = `${circleR * 1.15}px 'Segoe UI Emoji', sans-serif`;
        ctx.fillText(t.emoji, W / 2, circleY + circleR * 0.06);
      }

      let y = circleY + circleR + opts.gapAfterCircle;

      ctx.font = "700 26px 'Zen Maru Gothic', sans-serif";
      ctx.fillStyle = CARD_PAL.sub;
      ctx.fillText(`沼らせ度診断 RESULT|${t.kei}`, W / 2, y);
      y += opts.eyebrowGap;

      const fit = cardFitTextMultiline(ctx, t.name, W - 140, '900', "'Zen Maru Gothic', sans-serif", opts.nameSize, opts.nameMinSize, 1);
      ctx.font = `900 ${fit.size}px 'Zen Maru Gothic', sans-serif`;
      ctx.fillStyle = t.color;
      ctx.fillText(fit.lines[0], W / 2, y);
      y += opts.nameGap;

      ctx.font = `700 ${opts.nicknameSize}px 'Zen Maru Gothic', sans-serif`;
      ctx.fillStyle = CARD_PAL.text;
      const nickFit = cardFitTextMultiline(ctx, t.nickname, W - 160, '700', "'Zen Maru Gothic', sans-serif", opts.nicknameSize, opts.nicknameSize - 8, 1);
      ctx.font = `700 ${nickFit.size}px 'Zen Maru Gothic', sans-serif`;
      ctx.fillText(nickFit.lines[0], W / 2, y);
      y += opts.nicknameGap;

      // 純度 or レアバッジ
      const badgeText = t.rare ? '沼らせ度 測定不能(出現率 約5%)' : `沼らせ度 ${result.purity}%`;
      ctx.font = `700 ${opts.badgeFont}px 'Zen Maru Gothic', sans-serif`;
      const bw = ctx.measureText(badgeText).width + opts.badgeFont * 2;
      const bh = opts.badgeFont * 2;
      ctx.fillStyle = t.color;
      cardRoundRect(ctx, W / 2 - bw / 2, y - bh / 2, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(badgeText, W / 2, y + 2);
      y += opts.badgeGap;

      // 相性
      ctx.font = `600 ${opts.compatFont}px 'Zen Maru Gothic', sans-serif`;
      ctx.fillStyle = CARD_PAL.sub;
      ctx.fillText(`気が合いやすいのは ${fan.emoji} ${fan.kei}`, W / 2, y);
      y += opts.compatGap;

      ctx.strokeStyle = 'rgba(160,130,175,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - opts.lineHalf, y);
      ctx.lineTo(W / 2 + opts.lineHalf, y);
      ctx.stroke();
      y += opts.ctaGap;

      ctx.fillStyle = CARD_PAL.primaryDark;
      ctx.font = `700 ${opts.ctaSize}px 'Zen Maru Gothic', sans-serif`;
      ctx.fillText('あなたの沼らせタイプは? 無料1分診断', W / 2, y);
      ctx.fillStyle = CARD_PAL.sub;
      ctx.font = `600 ${opts.brandSize}px Poppins, sans-serif`;
      ctx.fillText('Desk Animals | 「沼らせ度診断」で検索', W / 2, y + opts.brandOffset);
      ctx.textAlign = 'left';
    }

    function buildNumaCardCanvas(result, mode, illust) {
      const canvas = document.createElement('canvas');
      if (mode === 'story') {
        canvas.width = 1080; canvas.height = 1920;
        drawNumaCard(canvas.getContext('2d'), 1080, 1920, result, {
          illust,
          circleY: 480, circleR: 230, gapAfterCircle: 110, eyebrowGap: 60,
          nameSize: 84, nameMinSize: 50, nameGap: 100,
          nicknameSize: 40, nicknameGap: 90,
          badgeFont: 32, badgeGap: 90,
          compatFont: 32, compatGap: 60,
          lineHalf: 360, ctaGap: 70, ctaSize: 40, brandSize: 28, brandOffset: 46,
        });
      } else {
        canvas.width = 1200; canvas.height = 630;
        drawNumaCard(canvas.getContext('2d'), 1200, 630, result, {
          illust,
          // 下端のCTA・ブランド行が630px内に収まるよう詰めた値(2026-10-10、旧値ではy=642/672で見切れていた)
          circleY: 140, circleR: 90, gapAfterCircle: 48, eyebrowGap: 40,
          nameSize: 52, nameMinSize: 32, nameGap: 58,
          nicknameSize: 26, nicknameGap: 50,
          badgeFont: 22, badgeGap: 52,
          compatFont: 21, compatGap: 34,
          lineHalf: 300, ctaGap: 40, ctaSize: 26, brandSize: 18, brandOffset: 28,
        });
      }
      return canvas;
    }

    async function renderCardPreview(result) {
      const preview = document.getElementById('result-card-preview');
      if (!preview) return; // 前回の生成失敗で要素ごと外した後は描かない
      preview.innerHTML = '';
      try {
        const illust = loadTypeImage(result.id);
        if (document.fonts && document.fonts.ready) {
          try { await document.fonts.ready; } catch (e) { /* フォント待ち失敗時は既定フォントで続行 */ }
        }
        const canvas = buildNumaCardCanvas(result, 'x', await illust);
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        img.alt = `沼らせ度診断の結果カード:${NUMARASE_TYPES[result.id].name}(${NUMARASE_TYPES[result.id].kei})`;
        img.width = 1200;
        img.height = 630;
        preview.appendChild(img);
      } catch (e) {
        console.error('結果カードプレビューの生成に失敗しました', e);
        preview.remove();
      }
    }

    async function downloadResultCard(mode) {
      if (!lastResult) return;
      const btnId = mode === 'story' ? 'btn-save-card-story' : 'btn-save-card';
      const btn = document.getElementById(btnId);
      const original = btn.textContent;
      btn.textContent = '生成中…';
      btn.disabled = true;
      track('save_card', { quiz_name: 'numarase', card_format: mode });
      try {
        const canvas = buildNumaCardCanvas(lastResult, mode, await loadTypeImage(lastResult.id));
        await new Promise((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (!blob) { reject(new Error('toBlobがnullを返しました')); return; }
            const a = document.createElement('a');
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = `numarase-shindan-${lastResult.id}-${mode}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            resolve();
          }, 'image/png');
        });
      } catch (e) {
        console.error('結果カード生成に失敗しました', e);
      } finally {
        btn.textContent = original;
        btn.disabled = false;
      }
    }

    // ===== 初期化 =====
    document.getElementById('btn-start').addEventListener('click', startQuiz);
    document.getElementById('btn-share').addEventListener('click', shareResultX);
    document.getElementById('btn-share-line').addEventListener('click', shareResultLine);
    document.getElementById('btn-copy-url').addEventListener('click', copyResultUrl);
    const inviteBtn = document.getElementById('btn-invite-line');
    if (inviteBtn) inviteBtn.addEventListener('click', inviteFriendLine);
    document.getElementById('btn-restart').addEventListener('click', restartQuiz);
    // LINE絵文字の入口(古いHTMLのキャッシュに新しいJSが当たっても止まらないよう、要素がある時だけ紐づける)
    [['numa-emoji-self-link', 'emoji_self', 'self'], ['numa-emoji-gift-link', 'emoji_card', 'gift']].forEach(([elId, placement, mode]) => {
      const link = document.getElementById(elId);
      if (link) link.addEventListener('click', () => {
        track('emoji_store_click', {
          quiz_name: 'numarase', result_type: lastResult ? lastResult.id : '',
          placement, mode, transport_type: 'beacon',
        });
      });
    });
    document.getElementById('btn-save-card').addEventListener('click', () => downloadResultCard('x'));
    document.getElementById('btn-save-card-story').addEventListener('click', () => downloadResultCard('story'));

    // 結果URL(?d=&m=)から直接開かれた場合は、その場で同じ結果を再現する
    (function loadFromResultParams() {
      const params = new URLSearchParams(location.search);
      const dRaw = params.get('d');
      const mRaw = params.get('m');
      if (!/^-?\d{1,2}$/.test(dRaw || '') || !/^-?\d{1,2}$/.test(mRaw || '')) return;
      const dasu = parseInt(dRaw, 10);
      const muki = parseInt(mRaw, 10);
      if (!Number.isFinite(dasu) || !Number.isFinite(muki)) return;
      if (Math.abs(dasu) > 10 || Math.abs(muki) > 10) return;
      const id = computeNumaType(dasu, muki);
      const purity = computeNumaPercent(dasu, muki);
      lastResult = { id, dasu, muki, purity };
      sharedView = true;
      showScreen('result');
      renderResult(lastResult);
      renderCardPreview(lastResult);
      // シェアされたURLから来た人向けに、見出しとボタンを「自分も診断する」導線にする
      document.querySelector('#screen-result .result-title').innerHTML = `シェアされたのは<wbr><span class="grad-text" style="white-space:nowrap">「${NUMARASE_TYPES[id].name}」</span>`;
      document.getElementById('btn-restart').textContent = '自分の沼らせタイプを診断する 💗';
      // 他人の結果を「私は〜」とシェアしないよう、自分で診断するボタンを先頭・主ボタンにする
      const restartBtn = document.getElementById('btn-restart');
      const shareBtn = document.getElementById('btn-share');
      restartBtn.className = 'btn-primary';
      shareBtn.className = 'btn-secondary';
      restartBtn.parentNode.prepend(restartBtn);
      const sendWrap = document.getElementById('send-quiz-wrap');
      if (sendWrap) restartBtn.parentNode.appendChild(sendWrap);
    })();

    // ===== アクセス解析(メインサイトと同一GA4プロパティ) =====
    const GA_MEASUREMENT_ID = 'G-GH850PJWLP';
    const isLocalDev = ['localhost', '127.0.0.1', ''].includes(location.hostname);
    if (GA_MEASUREMENT_ID && !isLocalDev && !document.getElementById('ga-gtag-script')) {
      const gaScript = document.createElement('script');
      gaScript.id = 'ga-gtag-script';
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      document.head.appendChild(gaScript);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA_MEASUREMENT_ID);
    }
  })();
}

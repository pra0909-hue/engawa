// ENGAWA v0.1 — Autonomous 3-Person Triadic Conversation Director & Hybrid BYOK Engine
// Zero forbidden jargon. Hardened Japanese tail grammar & child-safe kanji rewriting.

import { ARCHETYPES, EVENT_IDS, RiverbedState, SEASON_NAMES, WEATHER_NAMES } from './riverbed.js';

export const FORBIDDEN_TERMS = [
  '川底', 'L0', 'L1', 'L2', 'L3', 'SRP', 'DeltaNet', 'WASM', 'gut_tone', 'OU過程',
  'パラメータ', 'アルゴリズム', 'シミュレーション', 'エージェント', 'NPC', 'プロンプト', 'システム',
  'IQ', '知能指数', 'ギフテッド', 'cog_potential', '6シグマ', '偏差値', '異才の匠',
  '暴君', '救世主', 'カリスマ', '支配度', '好感度', '妊娠率',
];

export const CHILD_WORD_MAP = [
  ['展覧会', 'えのかい'], ['美術館', 'えのおへや'], ['図書館', 'ほんのおへや'],
  ['商店街', 'おみせのみち'], ['天体', 'ほし'], ['望遠鏡', 'とおめがね'],
  ['惑星', 'ほし'], ['水平線', 'うみのさかい'], ['季節', 'ころ'],
  ['静寂', 'しずか'], ['記憶', 'おぼえ'], ['雰囲気', 'くうき'],
  ['話題', 'おはなし'], ['不思議', 'ふしぎ'], ['想像', 'そうぞう'],
  ['風景', 'けしき'], ['陽気', 'あたたかさ'], ['気配', 'けはい'],
  ['夕凪', 'ゆうなぎ'], ['薄曇り', 'うすぐもり'], ['通り雨', 'とおりあめ'],
  ['焚き火', 'たきび'], ['風鈴', 'ふうりん'], ['軒先', 'のきさき'],
  ['縁側', 'えんがわ'], ['香り', 'かおり'], ['湯気', 'ゆげ'],
  ['潮騒', 'なみ'], ['海岸', 'はま'], ['約束', 'やくそく'],
  ['宇宙', 'そらのうえ'], ['科学', 'しらべごと'], ['発見', 'みつけたこと'],
  ['観察', 'ながめること'], ['一緒', 'いっしょ'], ['明日', 'あした'],
  ['今日', 'きょう'], ['昨日', 'きのう'], ['本当', 'ほんと'],
  ['大丈夫', 'だいじょうぶ'], ['少し', 'すこし'], ['寒い', 'さむい'],
  ['暖かい', 'あたたかい'], ['温かい', 'あたたかい'], ['嬉しい', 'うれしい'],
];

export function sanitizeJargon(text) {
  let out = String(text || '').trim();
  for (const term of FORBIDDEN_TERMS) {
    if (out.includes(term)) out = out.split(term).join('島の空気');
  }
  return out;
}

export function countKanji(text) {
  const m = String(text || '').match(/[\u4E00-\u9FFF]/g);
  return m ? m.length : 0;
}

export function applyChildSafe(text, age) {
  if (Number(age) >= 15) return String(text || '');
  let out = String(text || '');
  for (const [kanji, easy] of CHILD_WORD_MAP) {
    out = out.replaceAll(kanji, easy);
  }
  if (Number(age) < 12) {
    out = out
      .replaceAll('私たち', 'みんな')
      .replaceAll('私', 'わたし')
      .replaceAll('俺', 'ぼく')
      .replaceAll('海辺', 'うみべ')
      .replaceAll('お茶', 'おちゃ')
      .replaceAll('星', 'ほし')
      .replaceAll('空', 'そら')
      .replaceAll('雨', 'あめ')
      .replaceAll('風', 'かぜ')
      .replaceAll('町', 'まち')
      .replaceAll('音', 'おと')
      .replaceAll('声', 'こえ')
      .replaceAll('雲', 'くも')
      .replaceAll('波', 'なみ')
      .replaceAll('夜', 'よる')
      .replaceAll('朝', 'あさ')
      .replaceAll('昼', 'ひる');
  }
  return out;
}

export function voiceProfile(age, sex) {
  const f = sex === 0;
  if (age < 15) return f ? 'child_f' : 'child_m';
  if (age < 27) return f ? 'youth_f' : 'youth_m';
  if (age < 52) return f ? 'adult_f' : 'adult_m';
  return f ? 'elder_f' : 'elder_m';
}

export function tailForProfile(profile, seed = 0) {
  const pools = {
    child_f: ['だよ。', 'なの。', 'かな。'],
    child_m: ['だな。', 'だよ。', 'かな。'],
    youth_f: ['ね。', 'かな。', 'よ。'],
    youth_m: ['な。', 'よ。', 'さ。'],
    adult_f: ['ね。', 'かな。', 'よ。'],
    adult_m: ['な。', 'よ。', 'さ。'],
    elder_f: ['ねえ。', 'もんさ。', 'よ。'],
    elder_m: ['のう。', 'もんよ。', 'かな。'],
  };
  const pool = pools[profile] || pools.adult_m;
  return pool[Math.abs(seed | 0) % pool.length];
}

// Hardened Japanese tail attachment guard (carries over DRIFT v0.3.2 fixes including そう/い/verbs)
export function cleanJoinVoice(body, tail) {
  const b = String(body || '').trim().replace(/[。、！？」]+$/g, '');
  if (!b) return tail;
  if (/[よねなさかぞわだの]$/.test(b) || /(もん|よう|くれ|ろ|なきゃ|ないと|ありがとう|いい|ない|かも)$/.test(b)) {
    return `${b}。`;
  }
  if (/(そう|みたい)$/.test(b)) {
    const sm = { 'な。': 'だな。', 'ね。': 'だね。', 'よ。': 'だよ。', 'かな。': 'かな。', 'だよ。': 'だよ。', 'だな。': 'だな。' };
    return `${b}${sm[tail] || 'だ。'}`;
  }
  if (b.endsWith('い')) {
    return /^[なねよの]/.test(tail) ? `${b}${tail}` : `${b}。`;
  }
  if (/[るたうくすむぶぐぬ]$/.test(b)) {
    if (['な。', 'ね。', 'よ。', 'ねえ。', 'のう。', 'かな。'].includes(tail)) {
      return `${b}${tail}`;
    }
    return `${b}。`;
  }
  return `${b}${tail}`;
}

function polishLine(resident, body, seed = 0, useTail = true) {
  const prof = voiceProfile(resident.age, resident.sex);
  const raw = useTail ? cleanJoinVoice(body, tailForProfile(prof, seed)) : `${String(body).replace(/[。！]+$/g, '')}。`;
  return sanitizeJargon(applyChildSafe(raw, resident.age));
}

function pick(arr, seed) {
  return arr[Math.abs(seed | 0) % arr.length];
}

function selectRoleOrder(world, triggerKind) {
  const p = [
    triggerKind === 'offering_tea' ? 0.8 : triggerKind === 'offering_memo' ? 0.6 : 0.2,
    triggerKind === 'daily_word' ? 0.9 : triggerKind === 'offering_chime' ? 0.7 : 0.2,
    triggerKind === 'offering_weather' ? 0.8 : 0.3,
    triggerKind === 'atmosphere' ? 0.8 : 0.2,
  ];
  const scores = world.residents.map((r) => {
    const arch = ARCHETYPES.find((a) => a.key === r.archetypeKey) || ARCHETYPES[0];
    const S = r.riverbed.evaluate(world.epoch);
    const z = RiverbedState.computeResponse(S, p, arch.bedrock);
    let score = arch.talkWeight * 0.45 + z[2] * 0.35 + z[1] * 0.2 + (world.rng() - 0.5) * 0.45;
    if (triggerKind === 'daily_word' || triggerKind === 'offering_memo') {
      if (r.archetypeKey === 'curious' || r.archetypeKey === 'dreamer') score += 0.38;
    }
    if (triggerKind === 'offering_tea' || triggerKind === 'offering_weather') {
      if (r.archetypeKey === 'caring' || r.archetypeKey === 'calm') score += 0.36;
    }
    if (r.archetypeKey === 'quiet') score -= 0.28;
    return { idx: r.idx, score };
  });
  scores.sort((a, b) => b.score - a.score);
  return scores.map((s) => s.idx);
}

function reactionByArch(archKey, topicWord, kind, seed) {
  if (kind === 'daily_word') {
    const map = {
      calm: [`波の音と並んで聞くと、${topicWord}も悪くない`, `そういう話が聞こえる日って、なんだか落ち着く`],
      curious: [`ほんと？ もう少しその${topicWord}のこと、知りたい`, `${topicWord}って名前だけでも、気になってくる`],
      quiet: [`……${topicWord}、か`, `ふうん。ちょっと覚えておく`],
      caring: [`みんなが好きそうな話だね。${topicWord}、いいね`, `お茶でも飲みながら聞きたい${topicWord}の話だ`],
      dreamer: [`${topicWord}って言葉、遠くの海と似合う`, `その先にはきっと、まだ見ぬ景色がある`],
      breezy: [`へえ、${topicWord}ね。縁側にも風で届いたみたい`, `まあ、のんびり${topicWord}の話でもしよう`],
    };
    return pick(map[archKey] || map.calm, seed);
  }
  const gen = {
    calm: ['うん、ちょうどいい間合い', 'この静けさも好き'],
    curious: ['へえ、もっと聞いてみたい', '次はどうなるんだろう'],
    quiet: ['……そうだな', '悪くない'],
    caring: ['無理しないでゆっくりしよう', 'あったかくしてようね'],
    dreamer: ['雲の形もちょっと変わった気がする', 'まるで物語の一ページみたい'],
    breezy: ['まあ、そんな日もあるさ', '肩の力が抜ける'],
  };
  return pick(gen[archKey] || gen.calm, seed);
}

export function composeOfflineScene(world, trigger = { kind: 'atmosphere' }, topicObj = null) {
  const order = selectRoleOrder(world, trigger.kind);
  const [iA, iB, iC] = order;
  const rA = world.residents[iA];
  const rB = world.residents[iB];
  const rC = world.residents[iC];
  const seed = Math.floor(world.rng() * 10000);
  const sea = SEASON_NAMES[world.season] || '春';
  const ph = world.getTimePhase();
  const wx = WEATHER_NAMES[world.weather] || '晴れ';

  const turns = [];
  let topicLabel = '';
  let eventId = EVENT_IDS.warm_agreement;

  if (trigger.kind === 'daily_word' && topicObj && topicObj.word) {
    const w = topicObj.word;
    topicLabel = w;
    eventId = EVENT_IDS.news_spark;
    const openers = {
      sky: [`ラジオで「${w}」って言葉が流れてたよ`, `海の向こうは今、「${w}」が話題みたい`],
      food: [`町の方では「${w}」がはやってるってさ`, `さっきの風便りで「${w}」の話を聞いた`],
      art: [`町で「${w}」の話がにぎわってるらしい`, `「${w}」って、なんだか絵になりそう`],
      science: [`遠くの便りに「${w}」ってあったよ`, `「${w}」の話を聞いて、ちょっと空を見上げた`],
      town: [`向こうの町で「${w}」のことを話してた`, `今度もし出かけたら「${w}」を見てみたい`],
      daily: [`今日聞いた言葉だけど、「${w}」っていい響き`, `さっきふと「${w}」って言葉を思い出した`],
    };
    const closers = {
      sky: ['この縁側からも、少し見えるかな', '今度ゆっくり空を眺めてみよう'],
      food: ['ここにも一つあったら嬉しい', 'なんだかお腹がすいてきた'],
      art: ['今度、波の合間に思い出してみよう', 'それぞれの見え方がありそう'],
      science: ['知らないことってまだ多い', '海も空も広いもんだ'],
      town: ['まあ、ここは静かでそれがいい', 'いつか話だけ聞きに行ってみたい'],
      daily: ['また気が向いたら話そう', 'こうしてしゃべるのもいい時間'],
    };
    turns.push({ speakerIdx: iA, text: polishLine(rA, pick(openers[topicObj.tag] || openers.daily, seed), seed, true), poseHint: 'idle', emotion: 'curious' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, reactionByArch(rB.archetypeKey, w, 'daily_word', seed + 1), seed + 1, true), poseHint: 'idle', emotion: 'warm' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, reactionByArch(rC.archetypeKey, w, 'daily_word', seed + 2), seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'lookup', emotion: 'calm' });
    if (seed % 2 === 0) {
      turns.push({ speakerIdx: iA, text: polishLine(rA, pick(closers[topicObj.tag] || closers.daily, seed + 3), seed + 3, true), poseHint: 'idle', emotion: 'smile' });
    }
    world.pushMemory('news', `「${w}」の話をした`);
  } else if (trigger.kind === 'offering_tea') {
    topicLabel = 'お茶';
    eventId = EVENT_IDS.tea_shared;
    turns.push({ speakerIdx: iA, text: polishLine(rA, pick(['あ、テーブルにお茶が置いてある', 'いい香り。誰かが温かいお茶を淹れてくれたみたい'], seed), seed, true), poseHint: 'sip', emotion: 'warm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, pick(['湯気がやわらかくてほっとする', `${sea}の風に、このお茶がよく合う`], seed + 1), seed + 1, true), poseHint: 'sip', emotion: 'smile' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, pick(['……ちょうど一息つきたかった', 'ゆっくり冷めないうちにいただこう'], seed + 2), seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'sip', emotion: 'calm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, pick(['みんなで飲むとおいしく感じる', 'おかわりは急がなくていい'], seed + 3), seed + 3, true), poseHint: 'sit', emotion: 'warm' });
  } else if (trigger.kind === 'offering_chime') {
    topicLabel = '風鈴';
    eventId = EVENT_IDS.wind_chime;
    turns.push({ speakerIdx: iA, text: polishLine(rA, pick(['……今、風鈴が鳴ったね', '軒先の音がすごく澄んでる'], seed), seed, true), poseHint: 'lookup', emotion: 'calm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, pick([`海からの${sea}風が通った合図`, 'ガラスの揺れる音、いつ聞いてもいい'], seed + 1), seed + 1, true), poseHint: 'lookup', emotion: 'warm' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, pick(['……いい音だ', 'もう一回だけ、風にまかせて鳴らないかな'], seed + 2), seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'lookup', emotion: 'calm' });
  } else if (trigger.kind === 'offering_weather') {
    topicLabel = wx;
    eventId = world.weather === 2 ? EVENT_IDS.rain_shelter : EVENT_IDS.sunset_watch;
    if (world.weather === 2) {
      turns.push({ speakerIdx: iA, text: polishLine(rA, 'ぽつりと来たね。縁側に入ろう', seed, true), poseHint: 'sit', emotion: 'calm' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, '屋根から落ちる雨の音、意外と心地いい', seed + 1, true), poseHint: 'sit', emotion: 'warm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, rC.archetypeKey === 'quiet' ? '……雨宿りも悪くない' : '雨上がりの海、きれいになりそう', seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'lookup', emotion: 'calm' });
    } else if (world.weather === 3) {
      turns.push({ speakerIdx: iA, text: polishLine(rA, '風がぴたりと凪いだね。空の色がやわらかい', seed, true), poseHint: 'lookup', emotion: 'calm' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, '海面まで茜色に映ってる', seed + 1, true), poseHint: 'sit', emotion: 'warm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, '……しばらくこのまま眺めてよう', seed + 2, false), poseHint: 'sit', emotion: 'calm' });
    } else {
      turns.push({ speakerIdx: iA, text: polishLine(rA, `空が${wx}に変わったよ`, seed, true), poseHint: 'lookup', emotion: 'curious' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, '風が入れ替わる匂いがする', seed + 1, true), poseHint: 'idle', emotion: 'warm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, reactionByArch(rC.archetypeKey, wx, 'gen', seed + 2), seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'idle', emotion: 'calm' });
    }
  } else if (trigger.kind === 'offering_memo' && trigger.memo) {
    const memo = String(trigger.memo).trim();
    topicLabel = memo;
    eventId = EVENT_IDS.memo_read;
    world.memoRead = true;
    turns.push({ speakerIdx: iA, text: polishLine(rA, `あ、机に小さなメモがある。「${memo}」だって`, seed, false), poseHint: 'sit', emotion: 'curious' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, pick([`「${memo}」かあ。誰の落書きだろう`, `なんだか気になる一言。${memo}、ね`], seed + 1), seed + 1, false), poseHint: 'sit', emotion: 'warm' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, pick(['……ちょっと好きかも、その言葉', '潮風と一緒に覚えとく'], seed + 2), seed + 2, false), poseHint: 'lookup', emotion: 'smile' });
    turns.push({ speakerIdx: iA, text: polishLine(rA, 'お返事じゃなくて、ここで少し話しておこう', seed + 3, true), poseHint: 'sit', emotion: 'warm' });
  } else if (trigger.kind === 'goodnight') {
    topicLabel = 'おやすみ';
    eventId = EVENT_IDS.quiet_silence;
    turns.push({ speakerIdx: iA, text: polishLine(rA, 'そろそろ遅いし、布団を敷こうか', seed, false), poseHint: 'idle', emotion: 'calm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, '波の音が子守唄みたいだね', seed + 1, false), poseHint: 'idle', emotion: 'warm' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, '……おやすみ。また明日', seed + 2, false), poseHint: 'idle', emotion: 'calm' });
  } else if (trigger.kind === 'morning_wake') {
    topicLabel = 'おはよう';
    eventId = EVENT_IDS.morning_sun;
    turns.push({ speakerIdx: iA, text: polishLine(rA, 'おはよう。よく眠れたかな', seed, false), poseHint: 'idle', emotion: 'warm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, '朝の潮風が気持ちいいね', seed + 1, false), poseHint: 'lookup', emotion: 'smile' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, '……ん、今日もいい日になりそう', seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'idle', emotion: 'calm' });
  } else if (trigger.kind === 'sleep_mumble') {
    topicLabel = trigger.hint || '寝言';
    eventId = EVENT_IDS.quiet_silence;
    const line = trigger.hint === '風鈴'
      ? '……ん……風鈴……かな……'
      : pick(['……すぅ……', '……ん……波のおと……', '……ふぁ……あったかい……'], seed);
    turns.push({ speakerIdx: iA, text: sanitizeJargon(applyChildSafe(line, rA.age)), poseHint: 'sleep', emotion: 'calm' });
  } else if (trigger.kind === 'memory_callback' && world.memories.length > 0) {
    const mem = world.memories[Math.floor(world.rng() * Math.min(4, world.memories.length))];
    topicLabel = mem.label;
    eventId = EVENT_IDS.quiet_silence;
    turns.push({ speakerIdx: iA, text: polishLine(rA, `そういえば前に、${mem.label}ってあったよね`, seed, false), poseHint: 'sit', emotion: 'calm' });
    turns.push({ speakerIdx: iB, text: polishLine(rB, 'ああ、覚えてる。不思議と残ってる', seed + 1, true), poseHint: 'sit', emotion: 'warm' });
    turns.push({ speakerIdx: iC, text: polishLine(rC, `こういう縁側って、小さなことを覚えてる`, seed + 2, true), poseHint: 'lookup', emotion: 'calm' });
  } else {
    // Atmosphere & triadic banter tailored to time of day
    eventId = ph.night > 0.5 ? EVENT_IDS.night_fire : ph.twilight > 0.5 ? EVENT_IDS.sunset_watch : EVENT_IDS.sea_breeze;
    if (ph.night > 0.5) {
      turns.push({ speakerIdx: iA, text: polishLine(rA, '焚き火がぱちって鳴った。星もよく見える', seed, true), poseHint: 'sit', emotion: 'warm' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, '昼より波の音が近く聞こえる気がする', seed + 1, true), poseHint: 'lookup', emotion: 'calm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, '……このくらい静かな夜、嫌いじゃない', seed + 2, false), poseHint: 'sit', emotion: 'calm' });
    } else if (ph.twilight > 0.5) {
      turns.push({ speakerIdx: iA, text: polishLine(rA, '空がだいぶ橙色になってきた', seed, true), poseHint: 'lookup', emotion: 'warm' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, 'もうすぐ障子に明かりがともる頃', seed + 1, true), poseHint: 'sit', emotion: 'calm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, reactionByArch(rC.archetypeKey, '夕暮れ', 'gen', seed + 2), seed + 2, rC.archetypeKey !== 'quiet'), poseHint: 'lookup', emotion: 'calm' });
    } else {
      turns.push({ speakerIdx: iA, text: polishLine(rA, `今日もいい${sea}の${ph.label}。${rC.name}もゆっくりしてる`, seed, true), poseHint: 'idle', emotion: 'warm' });
      turns.push({ speakerIdx: iC, text: polishLine(rC, 'ん、日だまりがちょうどいい', seed + 1, true), poseHint: 'sit', emotion: 'calm' });
      turns.push({ speakerIdx: iB, text: polishLine(rB, '潮の匂いが今日は少し甘い気がする', seed + 2, true), poseHint: 'lookup', emotion: 'smile' });
    }
  }

  return {
    source: 'offline-riverbed',
    topic: topicLabel,
    eventId,
    turns: turns.slice(0, 5),
  };
}

export class EngawaConversationDirector {
  constructor(topicBank, opts = {}) {
    this.topicBank = topicBank;
    this.onTurn = opts.onTurn || (() => {});
    this.onSceneComplete = opts.onSceneComplete || (() => {});
    this.queue = [];
    this.turnTimer = 0;
    this.pauseTimer = 2.0; // first scene begins gently 2 seconds after landing
    this.recentWords = [];
    this.history = []; // last 36 lines { speakerName, speakerIdx, text, tag, timeLabel }
    this.fetching = false;
    this.sceneCount = 0;
    this.lastSceneSource = 'offline-riverbed';
    this.activeSceneTopic = '';
  }

  restoreHistory(lines) {
    if (Array.isArray(lines)) {
      this.history = lines.slice(-36);
    }
  }

  interruptForOffering() {
    this.queue.length = 0;
    this.turnTimer = 0;
    this.pauseTimer = Math.min(this.pauseTimer, 1.15);
  }

  _chooseNextTrigger(world) {
    if (world.pendingTrigger) {
      const tr = world.pendingTrigger;
      world.pendingTrigger = null;
      return tr;
    }
    if (world.isAllAsleep()) {
      return { kind: 'sleep_mumble' };
    }
    if (world.memoText && !world.memoRead && world.memoTimer > 4) {
      return { kind: 'offering_memo', memo: world.memoText };
    }
    this.sceneCount += 1;
    const roll = world.rng();
    if (this.sceneCount === 1 || roll < 0.48) {
      const topic = this.topicBank.pickTopic(world.season, this.recentWords, world.rng);
      if (topic && topic.word) {
        this.recentWords.unshift(topic.word);
        if (this.recentWords.length > 8) this.recentWords.length = 8;
        return { kind: 'daily_word', topic };
      }
    }
    if (world.memories.length > 0 && roll < 0.68) {
      return { kind: 'memory_callback' };
    }
    return { kind: 'atmosphere' };
  }

  async _startNextScene(world, aiConfig) {
    const tr = this._chooseNextTrigger(world);
    const topicObj = tr.topic || null;
    let scene = null;

    // Skip Gemini BYOK while everyone is asleep or during brief sleep murmurs
    const quietTrigger = tr.kind === 'sleep_mumble' || world.isAllAsleep();
    const canOnline = !quietTrigger && aiConfig && aiConfig.apiKey && typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol);
    if (canOnline) {
      this.fetching = true;
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 6500);
        const snap = world.getSnapshot();
        const res = await fetch('/api/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            api_key: aiConfig.apiKey,
            model: aiConfig.model || 'gemini-4-hydrogen',
            trigger: tr.kind,
            topic_word: topicObj?.word || tr.memo || '',
            topic_tag: topicObj?.tag || '',
            season: snap.seasonName,
            phase: snap.phaseLabel,
            weather: snap.weatherName,
            tea_active: snap.teaTimer > 2,
            memo_text: snap.memoText || '',
            recent_lines: this.history.slice(-6).map((h) => `${h.speakerName}「${h.text}」`),
            residents: snap.residents.map((r) => ({
              idx: r.idx,
              name: r.name,
              age: r.age,
              sex: r.sex,
              archetype: r.archetypeLabel,
              mood: r.gutTone > 0.2 ? '穏やかで上機嫌' : r.gutTone < -0.2 ? '少しもの思い' : '落ち着いている',
            })),
          }),
        });
        clearTimeout(tid);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.turns) && data.turns.length >= 2) {
            scene = {
              source: data.source || 'gemini-byok',
              topic: topicObj?.word || tr.memo || '',
              eventId: EVENT_IDS.warm_agreement,
              turns: data.turns.slice(0, 5).map((t) => {
                const idx = Math.max(0, Math.min(2, Math.trunc(Number(t.speaker_idx) || 0)));
                const resi = world.residents[idx];
                return {
                  speakerIdx: idx,
                  text: sanitizeJargon(applyChildSafe(String(t.text || '').trim(), resi.age)),
                  poseHint: ['idle', 'sit', 'sip', 'lookup'].includes(t.pose_hint) ? t.pose_hint : 'idle',
                  emotion: String(t.emotion || 'calm'),
                };
              }).filter((t) => t.text.length > 0),
            };
          }
        }
      } catch (_) {
        // Silent seamless fallback to offline Riverbed dialogue
      } finally {
        this.fetching = false;
      }
    }

    if (!scene || scene.turns.length === 0) {
      scene = composeOfflineScene(world, tr, topicObj);
    }

    this.lastSceneSource = scene.source;
    this.activeSceneTopic = scene.topic || '';
    this.queue = scene.turns.slice();
    this.turnTimer = 0.05;

    // Record shared Riverbed interaction across the 3 residents
    world.recordCollectiveEvent(scene.eventId, 1);
    if (!quietTrigger) {
      const speakers = new Set(scene.turns.map((t) => t.speakerIdx));
      for (const r of world.residents) {
        if (!speakers.has(r.idx)) r.riverbed.recordEvent(world.epoch, EVENT_IDS.left_out_briefly, 1);
        else r.riverbed.recordEvent(world.epoch, EVENT_IDS.chimed_in, 1);
      }
      const spArr = Array.from(speakers);
      if (spArr.length >= 2) world.shiftAffinity(spArr[0], spArr[1], 0.03);
      if (spArr.length >= 3) world.shiftAffinity(spArr[1], spArr[2], 0.03);
    }
  }

  step(dtSec, world, aiConfig, paused = false) {
    if (paused || this.fetching) return;
    if (this.queue.length > 0) {
      this.turnTimer -= dtSec;
      if (this.turnTimer <= 0) {
        const turn = this.queue.shift();
        const r = world.residents[turn.speakerIdx] || world.residents[0];
        world.activeSpeakerIdx = r.asleep ? -1 : r.idx;
        if (!r.asleep && (turn.poseHint === 'lookup' || turn.poseHint === 'sip')) {
          r.pose = turn.poseHint;
          r.poseTimer = 4.2;
        }
        const entry = {
          speakerIdx: r.idx,
          speakerName: r.name,
          text: turn.text,
          topic: this.activeSceneTopic,
          timeLabel: `${SEASON_NAMES[world.season]}・${world.getTimePhase().label}`,
          source: this.lastSceneSource,
        };
        this.history.push(entry);
        if (this.history.length > 36) this.history.shift();
        this.onTurn(entry, turn);
        this.turnTimer = Math.max(4.1, Math.min(5.6, 2.8 + turn.text.length * 0.095));
        if (this.queue.length === 0) {
          this.pauseTimer = world.isAllAsleep() ? (38 + world.rng() * 20) : (7.5 + world.rng() * 5.0);
          this.onSceneComplete(entry);
        }
      }
      return;
    }

    if (world.isAllAsleep()) {
      if (world.pendingTrigger && world.pendingTrigger.kind === 'sleep_mumble') {
        this._startNextScene(world, aiConfig);
        return;
      }
      this.pauseTimer -= dtSec;
      if (this.pauseTimer <= 0) {
        world.activeSpeakerIdx = -1;
        this.pauseTimer = 38 + world.rng() * 20;
        this._startNextScene(world, aiConfig);
      }
      return;
    }

    this.pauseTimer -= dtSec;
    if (this.pauseTimer <= 0) {
      world.activeSpeakerIdx = -1;
      this._startNextScene(world, aiConfig);
    }
  }
}

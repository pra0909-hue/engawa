// ENGAWA v0.1 — Daily News Word Extraction & Offline Topic Bank
// Extracts gentle, conversation-friendly Japanese words from public RSS headlines while rejecting
// dark/hard-news items, caches them in localStorage, and blends with curated seasonal packs.

export const SEASONAL_FALLBACKS = {
  1: [
    { word: '菜の花', tag: 'creature', angle: 'もう道ばたに菜の花が咲く頃なんだって', hint: '季節の便り' },
    { word: '桜餅', tag: 'food', angle: '町のお菓子屋に桜餅が並びはじめたらしい', hint: '季節の便り' },
    { word: '春風', tag: 'sky', angle: '今日は少しだけ春風っぽい匂いがした', hint: '季節の便り' },
    { word: 'つくし', tag: 'creature', angle: '裏の空き地につくしが出てるかも', hint: '季節の便り' },
    { word: '新茶', tag: 'food', angle: 'もうすぐ新茶の季節だって話だった', hint: '季節の便り' },
    { word: '花びら', tag: 'sky', angle: 'さっき軒先を花びらが一枚だけ通った', hint: '季節の便り' },
    { word: 'つばめ', tag: 'creature', angle: '向こうの港に、今年もつばめが来たらしい', hint: '季節の便り' },
    { word: '潮干狩り', tag: 'town', angle: '浜の方で潮干狩りの話が出てたよ', hint: '季節の便り' },
    { word: '霞んだ空', tag: 'sky', angle: '朝の水平線、今日は少し霞んでたね', hint: '季節の便り' },
    { word: '古本市', tag: 'art', angle: '駅前の広場で古本市があるらしい', hint: '季節の便り' },
    { word: '朝露', tag: 'sky', angle: '今朝は草に朝露がびっしり残ってた', hint: '季節の便り' },
    { word: '豆ごはん', tag: 'food', angle: '春になると一度は豆ごはんが食べたくなる', hint: '季節の便り' },
  ],
  2: [
    { word: '入道雲', tag: 'sky', angle: '海の向こうに大きな入道雲が立ってた', hint: '季節の便り' },
    { word: 'ラムネ', tag: 'food', angle: 'こういう暑い日は冷えたラムネの話が出る', hint: '季節の便り' },
    { word: '朝顔', tag: 'creature', angle: '朝早く起きたら朝顔がきれいに開いてた', hint: '季節の便り' },
    { word: '夕立', tag: 'sky', angle: '午後のどこかで夕立が来るかもしれない', hint: '季節の便り' },
    { word: '麦茶', tag: 'food', angle: 'やかんの麦茶、そろそろ冷えてる頃かな', hint: '季節の便り' },
    { word: '花火大会', tag: 'town', angle: '向こうの町で今年も花火大会があるらしい', hint: '季節の便り' },
    { word: '天の川', tag: 'science', angle: '雲がなかったら今夜は天の川が見えるかも', hint: '季節の便り' },
    { word: 'スイカ', tag: 'food', angle: '冷やしたスイカの塩、かける派かけない派', hint: '季節の便り' },
    { word: 'せみの声', tag: 'creature', angle: 'さっきからせみの声が一段とにぎやか', hint: '季節の便り' },
    { word: '線香花火', tag: 'living', angle: '夕方に線香花火がちょっとだけしたくなる', hint: '季節の便り' },
    { word: '水平線', tag: 'sky', angle: '夏の水平線はなんだかずっと先まで見える', hint: '季節の便り' },
    { word: '蚊取り線香', tag: 'living', angle: '蚊取り線香の匂いって夏そのものだよね', hint: '季節の便り' },
  ],
  3: [
    { word: '金木犀', tag: 'creature', angle: 'どこからか金木犀の甘い香りが流れてきた', hint: '季節の便り' },
    { word: '焼き芋', tag: 'food', angle: 'そろそろ焼き芋がおいしい季節だね', hint: '季節の便り' },
    { word: 'うろこ雲', tag: 'sky', angle: 'さっき上を見たら空がうろこ雲だらけ', hint: '季節の便り' },
    { word: 'お月見', tag: 'science', angle: '今夜の月、お月見にぴったりらしい', hint: '季節の便り' },
    { word: 'ほうじ茶', tag: 'food', angle: '少し冷えてきたらほうじ茶が恋しくなる', hint: '季節の便り' },
    { word: '展覧会', tag: 'art', angle: '町の小さな美術館で展覧会をやってるらしい', hint: '季節の便り' },
    { word: 'いちょう並木', tag: 'town', angle: '向こうの通りのいちょう並木が色づいたって', hint: '季節の便り' },
    { word: '栗ごはん', tag: 'food', angle: '栗ごはんの皮むきって意外と根気がいる', hint: '季節の便り' },
    { word: '読書の秋', tag: 'art', angle: '読書の秋って言うけど、すぐ眠くなっちゃう', hint: '季節の便り' },
    { word: '夕焼け空', tag: 'sky', angle: '秋の夕焼けはなんだか色が深い気がする', hint: '季節の便り' },
    { word: '虫の音', tag: 'creature', angle: '夜になると草むらから虫の音が聞こえる', hint: '季節の便り' },
    { word: 'さんま', tag: 'food', angle: '今年もさんまの時期になったって聞いた', hint: '季節の便り' },
  ],
  4: [
    { word: 'みかん', tag: 'food', angle: '冬になるといつの間にかみかんが恋しくなる', hint: '季節の便り' },
    { word: 'ゆず湯', tag: 'living', angle: '今夜あたりゆず湯にでも入りたい気分', hint: '季節の便り' },
    { word: '冬の星座', tag: 'science', angle: '寒い夜は冬の星座がくっきり見えるね', hint: '季節の便り' },
    { word: '初日の出', tag: 'sky', angle: '海からの初日の出って毎年見てみたいと思う', hint: '季節の便り' },
    { word: 'あったかいお茶', tag: 'food', angle: '手がかじかむ日はあったかいお茶が一番', hint: '季節の便り' },
    { word: '雪だるま', tag: 'daily', angle: 'この海辺だと雪だるまはめったに作れないね', hint: '季節の便り' },
    { word: '霜柱', tag: 'sky', angle: '朝いちばんの庭に霜柱、できるかな', hint: '季節の便り' },
    { word: 'お雑煮', tag: 'food', angle: 'お雑煮って家ごとにけっこう違うらしい', hint: '季節の便り' },
    { word: '毛糸のマフラー', tag: 'living', angle: '毛糸のマフラー、そろそろ出す頃かも', hint: '季節の便り' },
    { word: '朝焼け', tag: 'sky', angle: '冬の朝焼けって、空がすごく澄んで見える', hint: '季節の便り' },
    { word: '水仙の花', tag: 'creature', angle: '寒いのに水仙の花ってちゃんと咲くんだね', hint: '季節の便り' },
    { word: '図書館', tag: 'town', angle: '寒い日は静かな図書館で過ごしたくなる', hint: '季節の便り' },
  ],
};

export const DARK_NEWS_RE = /死亡|死去|殺害|殺人|逮捕|容疑|起訴|遺体|重体|事故|事件|墜落|暴行|詐欺|戦争|攻撃|爆撃|ミサイル|不祥事|横領|火災|死傷|自殺|虐待|地震|津波|土砂|遭難|けが|負傷|通行止め|トランプ|大統領|首相|政権|国会|選挙|与党|野党|捜査|泥棒|裁判|被害|警視庁|容疑者|倒木|警報|不審|強盗|停電|破産|解雇|訴訟|炎上|暴落|関税|軍隊|核|制裁|紛争|テロ|襲撃|撃墜|出血|病死|不正アクセス|漏えい|サイバー|流出|スキャンダル|不正行為|死刑|遺恨|抗議|警察|ヤンキー|心霊|呪物|逃走/;

const STOPWORDS = new Set([
  '日本', '全国', '東京', '大阪', '今日', '今年', '来年', '去年', '昨日', '明日',
  '発表', '開始', '開催', '公開', '紹介', '特集', '情報', '話題', '最新', '注目',
  'ニュース', '天気', '予想', '予定', '時間', '場所', '方法', '理由', '意味',
  '写真', '動画', '記事', '番組', '放送', '一覧', '案内', '結果', '可能',
  '必要', '自分', '世界', '今回', '現在', '過去', '未来', '午前', '午後',
  '元日', '元旦', '年度', '初体', '体験', '驚愕', '衝撃', '速報', '解説', '独自',
  '特別', '記念', '完全', '徹底', '無料', '公式', '限定', '新規', '企画', '配信',
  'ドッキリ', 'バトル', 'スペシャル', 'リクエスト', 'スケジュール', 'レポート',
  'オンライン', 'キャンペーン', 'シリーズ', 'ランキング', 'チャンネル', 'コメント',
  '好き', '嫌い', 'サービス', 'エラー', 'リスト', 'データ', 'ユーザー', 'アプリ',
  'サイト', 'ページ', 'ボタン', 'リンク', 'ホテルアフターヌ', '人々', '問題',
  '対策', '確認', '対応', '利用', '提供', '実施', '変更', '追加', '削除', '更新',
  '設定', '機能', '状態', '内容', '状況', '影響', '効果', '価値', '意見', '感想',
  '評判', '人気',
]);

const TITLE_SUFFIX_RE = /(?:氏|さん|君|殿|長|士|員|者|社|庁|省|党|軍|隊|署|閣|府|県|市|区|町|村)$/;

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();
}

export function classifyTopicTag(word, headline = '') {
  const ctx = `${word} ${headline}`;
  if (/猫|ネコ|犬|イヌ|鳥|つばめ|ツバメ|ペンギン|動物|昆虫|蝶|花|桜|水仙|金木犀|植物|森|魚|鯨|クジラ|せみ|虫/.test(ctx)) return 'creature';
  if (/茶|珈琲|コーヒー|パン|餅|菓子|スイーツ|料理|鍋|雑煮|麺|果物|りんご|みかん|苺|いちご|食文化|旬|市場|カフェ|甘味|味|ブリ|重|芋|栗|さんま|スイカ|ラムネ/.test(ctx)) return 'food';
  if (/道具|暮らし|掃除|手仕事|家事|家具|器|陶芸|布|毛糸|マフラー|服|線香|湯|日用品|ノート|手帳|台所/.test(ctx)) return 'living';
  if (/美術|展覧|絵画|屏風|彫刻|映画|音楽|合唱|本|小説|図書館|文学|工芸|建築|詩|写真展|舞台|古本/.test(ctx)) return 'art';
  if (/宇宙|望遠鏡|観測|惑星|恒星|大気|化石|深海|研究|科学|発見|実験|天文|銀河|流星|星座|ISS/.test(ctx)) return 'science';
  if (/星空|星|月|気象|朝焼け|夕焼け|虹|雲|雪|雨|潮|海|風|紅葉|季節|霧|霞|霜|春風|夕立|水平線/.test(ctx)) return 'sky';
  if (/祭|縁日|商店街|灯り|温泉|宿|散歩|駅|港|公園|橋|島|灯台|旅|電車|町|並木/.test(ctx)) return 'town';
  return 'daily';
}

export function buildTopicAngle(word, tag, headline = '') {
  const w = String(word || '').trim();
  const cleanHead = String(headline || '')
    .replace(/[0-9０-９]+[%％円万人件個位回年]/g, '')
    .replace(/[「」『』()（）【】[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const context = cleanHead.length >= 6 && cleanHead.length <= 28 ? cleanHead : '';
  const map = {
    food: `季節の「${w}」って話、さっき聞いた`,
    sky: `「${w}」の話を聞いて、ちょっと空を見た`,
    town: `向こうの町で「${w}」の話がにぎわってるらしい`,
    art: `町の方で「${w}」の催しがあるらしい`,
    science: `遠くの便りに「${w}」って載ってたよ`,
    creature: `「${w}」のちょっとした便り、聞こえてきた`,
    living: `暮らしの話で「${w}」って言葉を聞いた`,
    daily: `さっきの風便りで「${w}」って言葉が流れてた`,
  };
  return {
    angle: map[tag] || map.daily,
    context,
  };
}

function isCleanTopicWord(w) {
  if (!w) return false;
  const s = w.trim();
  if (s.length < 2 || s.length > 8) return false;
  if (STOPWORDS.has(s)) return false;
  if (DARK_NEWS_RE.test(s)) return false;
  if (TITLE_SUFFIX_RE.test(s)) return false;
  if (/[0-9０-９%％¥￥$℃]/.test(s)) return false;
  if (/[a-zA-Z]/.test(s)) return false;
  if (/^[ぁ-ん]+$/.test(s) && s.length < 3) return false;
  return true;
}

export function extractTopicsFromRssXml(xmlList, nowIso = new Date().toISOString(), maxItems = 20) {
  const seen = new Set();
  const candidates = [];
  const tagCounts = { sky: 0, food: 0, art: 0, science: 0, town: 0, creature: 0, living: 0, daily: 0 };

  const pushCandidate = (word, headline, priority) => {
    const clean = word.trim();
    if (!isCleanTopicWord(clean)) return;
    if (seen.has(clean)) return;
    const tag = classifyTopicTag(clean, headline);
    const { angle, context } = buildTopicAngle(clean, tag, headline);
    seen.add(clean);
    candidates.push({
      word: clean,
      tag,
      angle,
      context,
      hint: '今日の風便り',
      priority,
    });
  };

  for (const xml of xmlList || []) {
    const str = String(xml || '');
    const itemRe = /<item\b[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<\/item>/gi;
    let m;
    while ((m = itemRe.exec(str)) !== null) {
      let title = decodeXmlEntities(m[1]);
      // Strip publisher suffix (" - 読売新聞" etc.)
      title = title.replace(/\s+[-|｜–—]\s+[^-|｜–—]+$/, '').trim();
      title = title.replace(/【[^】]*】/g, ' ').replace(/\[[^\]]*\]/g, ' ').trim();
      if (!title || DARK_NEWS_RE.test(title)) continue;

      // 1. Quoted poetic phrases inside 「…」 / 『…』 (skip conversational/snark chatter)
      const qRe = /[「『]([^」』]{2,8})[」』]/g;
      let qm;
      while ((qm = qRe.exec(title)) !== null) {
        const phrase = qm[1].trim();
        if (/[！？!?…、。wｗ\s]/.test(phrase)) continue;
        if (/あんた|お前|テメェ|舐め/.test(phrase)) continue;
        if (/(?:だよ|だろ|って|ない|する|した|ます|です|から|ので|けど|やん|かな|よね|すべき|すぎる|てるな|せい|じゃ|じゃん|しろ|やめろ|おかしい)$/.test(phrase)) continue;
        pushCandidate(phrase, title, 3);
      }

      // 2. Meaningful whole Katakana words (reject truncated fragments of longer words)
      const kataRe = /[\u30A1-\u30FC]+/g;
      let km;
      while ((km = kataRe.exec(title)) !== null) {
        const token = km[0];
        if (token.length < 3 || token.length > 8) continue;
        pushCandidate(token, title, 2);
      }

      // 3. Kanji compounds (2..6 chars)
      const kanjiRe = /[\u4E00-\u9FFF]{2,6}/g;
      let jm;
      while ((jm = kanjiRe.exec(title)) !== null) {
        pushCandidate(jm[0], title, 1);
      }
    }
  }

  // Balance across categories so 3 residents get lively, varied topics
  candidates.sort((a, b) => b.priority - a.priority);
  const picked = [];
  for (const cand of candidates) {
    if (picked.length >= maxItems) break;
    if (tagCounts[cand.tag] >= 4 && picked.length < maxItems - 4) continue;
    tagCounts[cand.tag] += 1;
    picked.push({ word: cand.word, tag: cand.tag, angle: cand.angle, context: cand.context, hint: cand.hint });
  }
  if (picked.length < maxItems) {
    for (const cand of candidates) {
      if (picked.length >= maxItems) break;
      if (picked.some((p) => p.word === cand.word)) continue;
      picked.push({ word: cand.word, tag: cand.tag, angle: cand.angle, context: cand.context, hint: cand.hint });
    }
  }

  return {
    updatedAt: nowIso,
    items: picked,
  };
}

function normalizeCachedTopic(x) {
  if (!x || typeof x.word !== 'string' || DARK_NEWS_RE.test(x.word)) return null;
  const tag = x.tag || classifyTopicTag(x.word, x.context || '');
  const angle = x.angle || buildTopicAngle(x.word, tag, x.context || '').angle;
  return {
    word: x.word,
    tag,
    angle,
    context: typeof x.context === 'string' ? x.context : '',
    hint: x.hint || '今日の風便り',
  };
}

const TOPICS_STORAGE_KEY = 'engawa_topics_v1';

export class DailyTopicBank {
  constructor() {
    this.items = [];
    this.updatedAt = '';
    this.updatedAtJst = '';
    this.source = 'seasonal';
    this.loadCache();
  }

  loadCache() {
    try {
      const raw = localStorage.getItem(TOPICS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.items)) {
        this.items = parsed.items.map(normalizeCachedTopic).filter(Boolean).slice(0, 24);
        this.updatedAt = String(parsed.updatedAt || '');
        this.updatedAtJst = String(parsed.updatedAtJst || '');
        this.source = String(parsed.source || 'cache');
      }
    } catch (_) {}
  }

  saveCache() {
    try {
      localStorage.setItem(TOPICS_STORAGE_KEY, JSON.stringify({
        updatedAt: this.updatedAt,
        updatedAtJst: this.updatedAtJst,
        source: this.source,
        items: this.items,
      }));
    } catch (_) {}
  }

  async syncFromServer(forceRefresh = false) {
    if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) {
      return { ok: false, reason: 'offline_file' };
    }
    try {
      const endpoint = forceRefresh ? '/api/topics/refresh' : '/api/topics';
      const res = await fetch(endpoint, {
        method: forceRefresh ? 'POST' : 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return { ok: false, status: res.status };
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length > 0) {
        this.items = data.items.map(normalizeCachedTopic).filter(Boolean).slice(0, 24);
        this.updatedAt = String(data.updatedAt || new Date().toISOString());
        this.updatedAtJst = String(data.updatedAtJst || '');
        this.source = String(data.source || 'rss-kv');
        this.saveCache();
        return { ok: true, count: this.items.length, source: this.source };
      }
      return { ok: false, reason: 'empty' };
    } catch (_) {
      return { ok: false, reason: 'network' };
    }
  }

  getHeaderPreview(count = 3) {
    if (this.items.length > 0) {
      return this.items.slice(0, count).map((x) => x.word);
    }
    return SEASONAL_FALLBACKS[1].slice(0, count).map((x) => x.word);
  }

  pickTopic(season = 1, recentWords = [], rng = Math.random) {
    const recent = new Set(recentWords || []);
    const livePool = this.items.filter((x) => !recent.has(x.word));
    const seaPool = (SEASONAL_FALLBACKS[season] || SEASONAL_FALLBACKS[1]).filter((x) => !recent.has(x.word));

    const useLive = livePool.length > 0 && (seaPool.length === 0 || rng() < 0.65);
    const pool = useLive ? livePool : seaPool.length > 0 ? seaPool : (this.items.length > 0 ? this.items : SEASONAL_FALLBACKS[1]);
    const picked = pool[Math.floor(rng() * pool.length)];
    return { ...picked, isLive: useLive && this.items.includes(picked) };
  }
}

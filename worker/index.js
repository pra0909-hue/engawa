/**
 * ENGAWA v0.1 — Cloudflare Worker
 * - Serves HD-2D Three.js + watercolor 2D assets from GitHub raw/jsDelivr with edge caching
 * - Scheduled Cron Trigger (2x/day) extracts gentle Japanese topic words from public RSS feeds -> ENGAWA_TOPICS_KV
 * - GET  /api/health          : Service status, version, asset ref, KV binding state
 * - GET  /api/topics          : Cached daily news-extracted words (auto-refreshes if missing or >6h stale)
 * - POST /api/topics/refresh  : Rate-limited manual refresh (1 per 180s globally)
 * - POST /api/scene           : Hybrid 3-person scene generator (optional Gemini BYOK + deterministic fallback)
 */

const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
const ALLOWED_BYOK_MODELS = new Set([
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
]);

const RSS_FEEDS = [
  "https://www.nhk.or.jp/rss/news/cat3.xml",
  "https://www.nhk.or.jp/rss/news/cat0.xml",
  "https://b.hatena.ne.jp/hotentry/life.rss",
  "https://b.hatena.ne.jp/hotentry/knowledge.rss",
  "https://gigazine.net/news/rss_2.0/",
];

const SEASONAL_FALLBACK = {
  1: [
    { word: "菜の花", tag: "sky", hint: "季節の便り" },
    { word: "桜餅", tag: "food", hint: "季節の便り" },
    { word: "新茶", tag: "food", hint: "季節の便り" },
    { word: "つばめ", tag: "sky", hint: "季節の便り" },
    { word: "古本市", tag: "art", hint: "季節の便り" },
    { word: "朝露", tag: "science", hint: "季節の便り" },
  ],
  2: [
    { word: "入道雲", tag: "sky", hint: "季節の便り" },
    { word: "ラムネ", tag: "food", hint: "季節の便り" },
    { word: "麦茶", tag: "food", hint: "季節の便り" },
    { word: "天の川", tag: "science", hint: "季節の便り" },
    { word: "線香花火", tag: "art", hint: "季節の便り" },
    { word: "水平線", tag: "sky", hint: "季節の便り" },
  ],
  3: [
    { word: "金木犀", tag: "daily", hint: "季節の便り" },
    { word: "焼き芋", tag: "food", hint: "季節の便り" },
    { word: "うろこ雲", tag: "sky", hint: "季節の便り" },
    { word: "お月見", tag: "science", hint: "季節の便り" },
    { word: "展覧会", tag: "art", hint: "季節の便り" },
    { word: "ほうじ茶", tag: "food", hint: "季節の便り" },
  ],
  4: [
    { word: "みかん", tag: "food", hint: "季節の便り" },
    { word: "ゆず湯", tag: "daily", hint: "季節の便り" },
    { word: "冬の星座", tag: "science", hint: "季節の便り" },
    { word: "初日の出", tag: "sky", hint: "季節の便り" },
    { word: "お雑煮", tag: "food", hint: "季節の便り" },
    { word: "図書館", tag: "town", hint: "季節の便り" },
  ],
};

const FORBIDDEN_TERMS = [
  "川底", "L0", "L1", "L2", "L3", "SRP", "DeltaNet", "WASM", "gut_tone", "OU過程",
  "パラメータ", "アルゴリズム", "シミュレーション", "エージェント", "NPC", "プロンプト", "システム",
  "IQ", "知能指数", "ギフテッド", "cog_potential", "6シグマ", "偏差値", "異才の匠",
  "暴君", "救世主", "カリスマ", "支配度", "好感度", "妊娠率",
];

const DARK_NEWS_RE = /死亡|死去|殺害|殺人|逮捕|容疑|起訴|遺体|重体|事故|事件|墜落|暴行|詐欺|戦争|攻撃|爆撃|ミサイル|不祥事|横領|火災|死傷|自殺|虐待|地震|津波|土砂|遭難|けが|負傷|通行止め|トランプ|大統領|首相|政権|国会|選挙|与党|野党|捜査|泥棒|裁判|被害|警視庁|容疑者|倒木|警報|不審|強盗|停電|破産|解雇|訴訟|炎上|暴落|関税|軍隊|核|制裁|紛争|テロ|襲撃|撃墜|出血|病死|不正アクセス|漏えい|サイバー|流出|スキャンダル|不正行為|死刑|遺恨|抗議|警察|ヤンキー|心霊|呪物|逃走/;

const STOPWORDS = new Set([
  "日本", "全国", "東京", "大阪", "今日", "今年", "来年", "去年", "昨日", "明日",
  "発表", "開始", "開催", "公開", "紹介", "特集", "情報", "話題", "最新", "注目",
  "ニュース", "天気", "予想", "予定", "時間", "場所", "方法", "理由", "意味",
  "写真", "動画", "記事", "番組", "放送", "一覧", "案内", "結果", "可能",
  "必要", "自分", "世界", "今回", "現在", "過去", "未来", "午前", "午後",
  "元日", "元旦", "年度", "初体", "体験", "驚愕", "衝撃", "速報", "解説", "独自",
  "特別", "記念", "完全", "徹底", "無料", "公式", "限定", "新規", "企画", "配信",
  "ドッキリ", "バトル", "スペシャル", "リクエスト", "スケジュール", "レポート",
  "オンライン", "キャンペーン", "シリーズ", "ランキング", "チャンネル", "コメント",
  "好き", "嫌い", "サービス", "エラー", "リスト", "データ", "ユーザー", "アプリ",
  "サイト", "ページ", "ボタン", "リンク", "ホテルアフターヌ", "人々", "問題",
  "対策", "確認", "対応", "利用", "提供", "実施", "変更", "追加", "削除", "更新",
  "設定", "機能", "状態", "内容", "状況", "影響", "効果", "価値", "意見", "感想",
  "評判", "人気",
]);

const TITLE_SUFFIX_RE = /(?:氏|さん|君|殿|長|士|員|者|社|庁|省|党|軍|隊|署|閣|府|県|市|区|町|村)$/;

const CHILD_WORD_MAP = [
  ["展覧会", "えのかい"], ["美術館", "えのおへや"], ["図書館", "ほんのおへや"],
  ["商店街", "おみせのみち"], ["望遠鏡", "とおめがね"], ["惑星", "ほし"],
  ["水平線", "うみのさかい"], ["季節", "ころ"], ["記憶", "おぼえ"],
  ["話題", "おはなし"], ["不思議", "ふしぎ"], ["風景", "けしき"],
  ["夕凪", "ゆうなぎ"], ["通り雨", "とおりあめ"], ["焚き火", "たきび"],
  ["風鈴", "ふうりん"], ["縁側", "えんがわ"], ["宇宙", "そらのうえ"],
];

const ASSET_MAP = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/css/engawa.css": ["css/engawa.css", "text/css; charset=utf-8"],
  "/js/riverbed.js": ["js/riverbed.js", "application/javascript; charset=utf-8"],
  "/js/topics.js": ["js/topics.js", "application/javascript; charset=utf-8"],
  "/js/scenes_offline.js": ["js/scenes_offline.js", "application/javascript; charset=utf-8"],
  "/js/conversation.js": ["js/conversation.js", "application/javascript; charset=utf-8"],
  "/js/storage.js": ["js/storage.js", "application/javascript; charset=utf-8"],
  "/js/sprites2d.js": ["js/sprites2d.js", "application/javascript; charset=utf-8"],
  "/js/renderer3d.js": ["js/renderer3d.js", "application/javascript; charset=utf-8"],
  "/js/audio.js": ["js/audio.js", "application/javascript; charset=utf-8"],
  "/js/main.js": ["js/main.js", "application/javascript; charset=utf-8"],
  "/vendor/three.module.min.js": ["vendor/three.module.min.js", "application/javascript; charset=utf-8"],
};

function sanitizeJargon(text) {
  let out = String(text || "").trim();
  for (const term of FORBIDDEN_TERMS) {
    if (out.includes(term)) out = out.split(term).join("島の空気");
  }
  return out;
}

function applyChildSafe(text, age) {
  if (Number(age) >= 15) return String(text || "");
  let out = String(text || "");
  for (const [k, v] of CHILD_WORD_MAP) out = out.replaceAll(k, v);
  return out;
}

function cleanJoinVoice(body, tail) {
  const b = String(body || "").trim().replace(/[。、！？」]+$/g, "");
  if (!b) return tail;
  if (/[よねなさかぞわだの]$/.test(b) || /(もん|よう|くれ|ろ|なきゃ|ないと|ありがとう|いい|ない|かも)$/.test(b)) {
    return b + "。";
  }
  if (/(そう|みたい)$/.test(b)) {
    const sm = { "な。": "だな。", "ね。": "だね。", "よ。": "だよ。", "かな。": "かな。", "だよ。": "だよ。", "だな。": "だな。" };
    return b + (sm[tail] || "だ。");
  }
  if (b.endsWith("い")) {
    return /^[なねよの]/.test(tail) ? b + tail : b + "。";
  }
  if (/[るたうくすむぶぐぬ]$/.test(b)) {
    if (["な。", "ね。", "よ。", "ねえ。", "のう。", "かな。"].includes(tail)) return b + tail;
    return b + "。";
  }
  return b + tail;
}

function tailForVoice(age, sex) {
  if (age < 15) return sex === 0 ? "だよ。" : "だな。";
  if (age < 52) return sex === 0 ? "ね。" : "な。";
  return sex === 0 ? "ねえ。" : "のう。";
}

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();
}

function classifyTopicTag(word, headline = "") {
  const ctx = word + " " + headline;
  if (/猫|ネコ|犬|イヌ|鳥|つばめ|ツバメ|ペンギン|動物|昆虫|蝶|花|桜|水仙|金木犀|植物|森|魚|鯨|クジラ|せみ|虫/.test(ctx)) return "creature";
  if (/茶|珈琲|コーヒー|パン|餅|菓子|スイーツ|料理|鍋|雑煮|麺|果物|りんご|みかん|苺|いちご|食文化|旬|市場|カフェ|甘味|味|ブリ|重|芋|栗|さんま|スイカ|ラムネ/.test(ctx)) return "food";
  if (/道具|暮らし|掃除|手仕事|家事|家具|器|陶芸|布|毛糸|マフラー|服|線香|湯|日用品|ノート|手帳|台所/.test(ctx)) return "living";
  if (/美術|展覧|絵画|屏風|彫刻|映画|音楽|合唱|本|小説|図書館|文学|工芸|建築|詩|写真展|舞台|古本/.test(ctx)) return "art";
  if (/宇宙|望遠鏡|観測|惑星|恒星|大気|化石|深海|研究|科学|発見|実験|天文|銀河|流星|星座|ISS/.test(ctx)) return "science";
  if (/星空|星|月|気象|朝焼け|夕焼け|虹|雲|雪|雨|潮|海|風|紅葉|季節|霧|霞|霜|春風|夕立|水平線/.test(ctx)) return "sky";
  if (/祭|縁日|商店街|灯り|温泉|宿|散歩|駅|港|公園|橋|島|灯台|旅|電車|町|並木/.test(ctx)) return "town";
  return "daily";
}

function buildTopicAngle(word, tag, headline = "") {
  const w = String(word || "").trim();
  const cleanHead = String(headline || "")
    .replace(/[0-9０-９]+[%％円万人件個位回年]/g, "")
    .replace(/[「」『』()（）【】[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const context = cleanHead.length >= 6 && cleanHead.length <= 28 ? cleanHead : "";
  const map = {
    food: "季節の「" + w + "」って話、さっき聞いた",
    sky: "「" + w + "」の話を聞いて、ちょっと空を見た",
    town: "向こうの町で「" + w + "」の話がにぎわってるらしい",
    art: "町の方で「" + w + "」の催しがあるらしい",
    science: "遠くの便りに「" + w + "」って載ってたよ",
    creature: "「" + w + "」のちょっとした便り、聞こえてきた",
    living: "暮らしの話で「" + w + "」って言葉を聞いた",
    daily: "さっきの風便りで「" + w + "」って言葉が流れてた",
  };
  return {
    angle: map[tag] || map.daily,
    context,
  };
}

function isCleanWord(w) {
  const s = String(w || "").trim();
  if (s.length < 2 || s.length > 8) return false;
  if (STOPWORDS.has(s)) return false;
  if (DARK_NEWS_RE.test(s)) return false;
  if (TITLE_SUFFIX_RE.test(s)) return false;
  if (/[0-9０-９%％¥￥$℃a-zA-Z]/.test(s)) return false;
  if (/^[ぁ-ん]+$/.test(s) && s.length < 3) return false;
  return true;
}

function extractTopicsFromRssXml(xmlList, nowIso, maxItems = 20) {
  const seen = new Set();
  const candidates = [];
  const tagCounts = { sky: 0, food: 0, art: 0, science: 0, town: 0, creature: 0, living: 0, daily: 0 };

  const push = (word, headline, priority) => {
    const clean = String(word || "").trim();
    if (!isCleanWord(clean) || seen.has(clean)) return;
    const tag = classifyTopicTag(clean, headline);
    const { angle, context } = buildTopicAngle(clean, tag, headline);
    seen.add(clean);
    candidates.push({ word: clean, tag, angle, context, hint: "今日の風便り", priority });
  };

  for (const xml of xmlList || []) {
    const str = String(xml || "");
    const itemRe = /<item\b[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<\/item>/gi;
    let m;
    while ((m = itemRe.exec(str)) !== null) {
      let title = decodeXmlEntities(m[1]);
      title = title.replace(/\s+[-|｜–—]\s+[^-|｜–—]+$/, "").trim();
      title = title.replace(/【[^】]*】/g, " ").replace(/\[[^\]]*\]/g, " ").trim();
      if (!title || DARK_NEWS_RE.test(title)) continue;

      const qRe = /[「『]([^」』]{2,8})[」』]/g;
      let qm;
      while ((qm = qRe.exec(title)) !== null) {
        const phrase = qm[1].trim();
        if (/[！？!?…、。wｗ\s]/.test(phrase)) continue;
        if (/あんた|お前|テメェ|舐め/.test(phrase)) continue;
        if (/(?:だよ|だろ|って|ない|する|した|ます|です|から|ので|けど|やん|かな|よね|すべき|すぎる|てるな|せい|じゃ|じゃん|しろ|やめろ|おかしい)$/.test(phrase)) continue;
        push(phrase, title, 3);
      }
      const kataRe = /[\u30A1-\u30FC]+/g;
      let km;
      while ((km = kataRe.exec(title)) !== null) {
        const token = km[0];
        if (token.length < 3 || token.length > 8) continue;
        push(token, title, 2);
      }
      const kanjiRe = /[\u4E00-\u9FFF]{2,6}/g;
      let jm;
      while ((jm = kanjiRe.exec(title)) !== null) push(jm[0], title, 1);
    }
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const picked = [];
  for (const c of candidates) {
    if (picked.length >= maxItems) break;
    if (tagCounts[c.tag] >= 4 && picked.length < maxItems - 4) continue;
    tagCounts[c.tag] += 1;
    picked.push({ word: c.word, tag: c.tag, angle: c.angle, context: c.context, hint: c.hint });
  }
  if (picked.length < maxItems) {
    for (const c of candidates) {
      if (picked.length >= maxItems) break;
      if (picked.some((p) => p.word === c.word)) continue;
      picked.push({ word: c.word, tag: c.tag, angle: c.angle, context: c.context, hint: c.hint });
    }
  }
  return { updatedAt: nowIso, items: picked };
}

function formatJstStamp(date) {
  const jst = new Date(date.getTime() + 9 * 3600 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(jst.getUTCDate()).padStart(2, "0");
  const hh = String(jst.getUTCHours()).padStart(2, "0");
  const mm = String(jst.getUTCMinutes()).padStart(2, "0");
  return y + "/" + m + "/" + d + " " + hh + ":" + mm + " JST";
}

function seasonFromDate(date) {
  const m = date.getUTCMonth() + 1;
  if (m >= 3 && m <= 5) return 1;
  if (m >= 6 && m <= 8) return 2;
  if (m >= 9 && m <= 11) return 3;
  return 4;
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 7000) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal, redirect: "follow" });
  } finally {
    clearTimeout(tid);
  }
}

async function refreshDailyTopics(env) {
  const now = new Date();
  const nowIso = now.toISOString();
  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (u) => {
      const res = await fetchWithTimeout(u, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; EngawaReader/1.0)", Accept: "application/rss+xml, application/xml, text/xml, */*" },
      }, 7000);
      if (!res.ok) throw new Error("status " + res.status);
      return await res.text();
    })
  );
  const xmlList = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const extracted = extractTopicsFromRssXml(xmlList, nowIso, 20);
  const season = seasonFromDate(now);
  const pack = extracted.items.length > 0
    ? {
        updatedAt: nowIso,
        updatedAtJst: formatJstStamp(now),
        source: "rss-kv",
        feedCount: xmlList.length,
        items: extracted.items,
      }
    : {
        updatedAt: nowIso,
        updatedAtJst: formatJstStamp(now),
        source: "seasonal-fallback",
        feedCount: xmlList.length,
        items: SEASONAL_FALLBACK[season] || SEASONAL_FALLBACK[1],
      };

  if (env && env.ENGAWA_TOPICS_KV) {
    await env.ENGAWA_TOPICS_KV.put("daily_topics", JSON.stringify(pack));
    await env.ENGAWA_TOPICS_KV.put("daily_topics_last_refresh", String(now.getTime()));
  }
  return pack;
}

function corsHeaders(methods = "GET, POST, OPTIONS") {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(), ...extraHeaders },
  });
}

function resolveModel(env, reqModel) {
  const m = String(reqModel || "").trim();
  if (m && ALLOWED_BYOK_MODELS.has(m)) return m;
  const em = env && env.LLM_MODEL ? String(env.LLM_MODEL).trim() : "";
  if (em && ALLOWED_BYOK_MODELS.has(em)) return em;
  return DEFAULT_GEMINI_MODEL;
}

function synthesizeFallbackScene(body) {
  const residents = Array.isArray(body.residents) && body.residents.length === 3
    ? body.residents
    : [
        { idx: 0, name: "ハルカ", age: 24, sex: 0 },
        { idx: 1, name: "レン", age: 31, sex: 1 },
        { idx: 2, name: "シオリ", age: 62, sex: 0 },
      ];
  const word = String(body.topic_word || body.memo_text || "").trim();
  const season = String(body.season || "春");
  const phase = String(body.phase || "昼下がり");
  const intent = String(body.scene_intent || "").trim();
  const r0 = residents[0], r1 = residents[1], r2 = residents[2];

  const makeTurn = (idx, text, pose = "idle", emotion = "calm", pause = 0.6, pace = "normal", whisper = false) => {
    if (idx < 0) {
      return {
        speaker_idx: -1,
        text: "……",
        pause_before: pause,
        pace: "slow",
        pose_hint: "sit",
        emotion: "calm",
        whisper: true,
      };
    }
    const r = residents[idx] || r0;
    const age = Number(r.age) || 24;
    const sex = Number(r.sex) || 0;
    const polished = sanitizeJargon(applyChildSafe(cleanJoinVoice(text, tailForVoice(age, sex)), age));
    return {
      speaker_idx: Number(r.idx ?? idx),
      text: polished,
      pause_before: pause,
      pace,
      pose_hint: pose,
      emotion,
      whisper,
    };
  };

  let turns;
  let relationNote = "";
  let unresolvedThread = "";
  let tensionDelta = 0;

  if (intent === "rift" || intent === "friction") {
    turns = [
      makeTurn(0, word ? "さっき「" + word + "」って聞いたけど、どう思う" : "なんだかさっきから、言い方が少し急ぎすぎじゃないかな", "sit", "uneasy", 0.5, "normal"),
      makeTurn(1, "別に急いでないよ。思ったことを言っただけ", "sit", "uneasy", 0.8, "quick"),
      makeTurn(-1, "……", "sit", "calm", 3.6, "slow", true),
      makeTurn(2, "……まあ、波の音でも少し聞いてよう", "lookup", "calm", 1.2, "slow", true),
      makeTurn(0, "……ん。少しだけ海を見てくる", "idle", "uneasy", 1.1, "slow"),
    ];
    relationNote = r0.name + "と" + r1.name + "のあいだに、少し黙る時間が流れた";
    unresolvedThread = "さっき言いかけたこと";
    tensionDelta = intent === "rift" ? 0.14 : 0.08;
  } else if (intent === "mending") {
    turns = [
      makeTurn(2, "……さっきの湯呑み、まだちょっと温かかったよ", "sip", "calm", 1.0, "slow"),
      makeTurn(-1, "……", "sit", "calm", 2.6, "slow", true),
      makeTurn(0, "……あー、さっきはちょっと言葉が強かったかも", "sit", "shy", 0.9, "normal"),
      makeTurn(1, "ううん、こっちも聞き返せばよかった", "sit", "shy", 0.7, "normal"),
      makeTurn(2, "ん、それでいい。風も少しやわらかくなった", "lookup", "warm", 1.2, "slow"),
    ];
    relationNote = "ぎこちなさのあと、" + r0.name + "と" + r1.name + "が少しずつ言葉を交わした";
    tensionDelta = -0.22;
  } else if (word) {
    // Strictly mention topic_word ONLY in Turn 0
    turns = [
      makeTurn(0, "さっき風便りで「" + word + "」って言葉を聞いたよ", "idle", "curious", 0.4, "normal"),
      makeTurn(1, "え、それってどういう感じの話なんだろう", "idle", "curious", 0.5, "quick"),
      makeTurn(2, "……まあ、この" + season + "の" + phase + "とは少し遠い話かも", "lookup", "calm", 1.1, "slow"),
      makeTurn(0, "あ、でもそう言われたらなんだかお腹すいてきた", "sit", "smile", 0.8, "normal"),
      makeTurn(1, "話が急にとんだな", "sit", "smile", 0.4, "quick"),
    ];
    relationNote = r0.name + "が持ち出した話から、いつの間にか別の雑談になった";
  } else {
    turns = [
      makeTurn(0, "今日もいい" + season + "の" + phase + "だね", "idle", "calm", 0.5, "normal"),
      makeTurn(1, "ん、波の音がちょうどいい間で響いてる", "sit", "calm", 1.1, "slow"),
      makeTurn(-1, "……", "sit", "calm", 2.4, "slow", true),
      makeTurn(2, "このまま少し、何もしないでいたい", "lookup", "warm", 0.9, "slow"),
    ];
  }

  return {
    source: "cf-worker-fallback",
    turns,
    relation_note: sanitizeJargon(relationNote),
    unresolved_thread: sanitizeJargon(unresolvedThread),
    tension_delta: tensionDelta,
  };
}

function extractCandidateJson(data) {
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  if (!Array.isArray(parts)) return null;
  let text = parts.filter((pt) => pt && !pt.thought && typeof pt.text === "string").map((pt) => pt.text).join("").trim();
  if (!text) return null;
  // Strip optional markdown code fences (```json ... ``` or ``` ... ```)
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(text);
  } catch (_) {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    }
    throw _;
  }
}

export default {
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(refreshDailyTopics(env));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (path === "/api/health" && request.method === "GET") {
      return jsonResp({
        status: "ok",
        service: "engawa-terrarium",
        version: "0.3.0",
        default_model: DEFAULT_GEMINI_MODEL,
        asset_ref: (env && env.ASSET_GIT_REF) || "main",
        kv_bound: Boolean(env && env.ENGAWA_TOPICS_KV),
        features: [
          "hd2d_seaside_engawa_diorama",
          "random_trio_riverbed_engine",
          "daily_rss_news_word_cron_kv",
          "hybrid_gemini_byok_scene_upgrade",
          "four_gentle_offerings",
          "procedural_furin_soundscape",
          "nighttime_tatami_sleep",
          "obstacle_avoidance_nav",
          "hybrid_beat_chain_drama",
          "value_friction_reconciliation",
          "relation_diary_memory",
        ],
      });
    }

    if (path === "/api/topics" && request.method === "GET") {
      let pack = null;
      if (env && env.ENGAWA_TOPICS_KV) {
        try {
          const cached = await env.ENGAWA_TOPICS_KV.get("daily_topics", "json");
          if (cached && Array.isArray(cached.items) && cached.items.length > 0) {
            const ageMs = Date.now() - Date.parse(cached.updatedAt || "1970-01-01");
            const maxAgeMs = cached.source === "rss-kv" ? 6 * 3600 * 1000 : 120 * 1000;
            if (Number.isFinite(ageMs) && ageMs < maxAgeMs) {
              pack = cached;
            }
          }
        } catch (_) {}
      }
      if (!pack) {
        pack = await refreshDailyTopics(env);
      }
      return jsonResp(pack, 200, { "Cache-Control": "public, max-age=300" });
    }

    if (path === "/api/topics/refresh" && request.method === "POST") {
      if (env && env.ENGAWA_TOPICS_KV) {
        try {
          const lastStr = await env.ENGAWA_TOPICS_KV.get("daily_topics_last_refresh");
          const elapsed = Date.now() - Number(lastStr || 0);
          if (Number.isFinite(elapsed) && elapsed < 180 * 1000) {
            const cached = await env.ENGAWA_TOPICS_KV.get("daily_topics", "json");
            if (cached && cached.source === "rss-kv") {
              return jsonResp({ ...cached, rateLimited: true });
            }
          }
        } catch (_) {}
      }
      const fresh = await refreshDailyTopics(env);
      return jsonResp(fresh);
    }

    if (path === "/api/scene" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResp({ error: "Invalid JSON" }, 400);
      }
      if (!body || !Array.isArray(body.residents) || body.residents.length !== 3) {
        return jsonResp({ error: "residents[3] required" }, 400);
      }

      const apiKey = String(body.api_key || (env && env.GEMINI_API_KEY) || "").trim();
      if (!apiKey) {
        return jsonResp(synthesizeFallbackScene(body));
      }

      const model = resolveModel(env, body.model);
      const trioDesc = body.residents.map((r, i) => {
        const parts = [
          "[" + i + "] " + String(r.name || ""),
          Number(r.age || 24) + "歳・" + (r.sex === 0 ? "女" : "男"),
          "気質:" + String(r.archetype || "穏やか"),
          r.persona_trait ? "価値観:" + String(r.persona_trait) : "",
          r.clash_tendency ? "引っかかり方:" + String(r.clash_tendency) : "",
          r.speech_habit ? "口癖:" + String(r.speech_habit) : "",
          r.pet_peeve ? "小さな苦手:" + String(r.pet_peeve) : "",
          "気分:" + String(r.mood || "落ち着いている"),
          typeof r.drowsiness === "number" && r.drowsiness > 0.55 ? "少し眠そう" : "",
          r.spot_area ? "場所:" + String(r.spot_area) : "",
        ].filter(Boolean);
        return parts.join(" / ");
      }).join("\n");

      const rel = body.relation && typeof body.relation === "object" ? body.relation : {};
      const relStage = String(rel.stage || "calm");
      const relPair = Array.isArray(rel.rift_pair_names) && rel.rift_pair_names.length === 2
        ? rel.rift_pair_names.join("と")
        : "";
      const relNotes = Array.isArray(rel.recent_notes) ? rel.recent_notes.slice(-4).map((n) => "・" + String(n)).join("\n") : "";
      const threads = Array.isArray(rel.unresolved_threads) ? rel.unresolved_threads.slice(-3).map((t) => "・" + String(t)).join("\n") : "";

      const intent = String(body.scene_intent || body.trigger || "atmosphere").trim();
      const word = String(body.topic_word || body.memo_text || "").trim();
      const angle = String(body.topic_angle || "").trim();
      const recent = Array.isArray(body.recent_lines) ? body.recent_lines.slice(-8).join("\n") : "";

      const prompt = [
        "あなたは日常系インディーズ映画の脚本家です。海辺の古い縁側で暮らす3人の、飾らない短い一場面を書いてください。",
        "",
        "【絶対に守る作法（AIっぽさの排除）】",
        "1. 毎回きれいにまとめない。教訓・名言・詩的すぎるポエム・全員の納得で締めない。",
        "2. 3人に均等な回数喋らせない。2人だけで続いて3人目が最後ボソッと入る、誰かが言い直す、途中で脱線して終わる、なども自然に入れる。",
        "3. 「話題ワード」を使う場合でも、出すのは最初の1発話目（turns[0]）のみ。2発話目以降で同じ単語を繰り返さない。",
        "4. 言葉は短く日常的に（8〜36文字中心）。言い差し（……、あー、ん、）や小さな勘違い・すれ違いも自然な温度で混ぜる。",
        "5. 沈黙も演技の一部。気まずい間や波待ちの間があるなら speaker_idx: -1, text: \"……\", pause_before: 2.8〜4.5 のターンを入れる（0〜2個まで）。",
        "6. 禁止: メタ発言・解説・技術用語・AI/パラメータ/システム/IQ等の語・暗いニュース・過度な暴言。",
        "7. 15歳未満の人物のセリフはひらがな多め・やさしい語彙にする。",
        "",
        "【登場人物】",
        trioDesc,
        "",
        "【現在の空気・関係メモ】",
        "場面の意図: " + intent + " / 関係段階: " + relStage + (relPair ? "（すれ違い気味の組: " + relPair + "）" : ""),
        rel.rift_topic ? "前回の引っかかり: " + String(rel.rift_topic) : "",
        relNotes ? "最近のメモ:\n" + relNotes : "",
        threads ? "言い残していること:\n" + threads : "",
        "環境: 季節=" + String(body.season || "春") + ", 時間=" + String(body.phase || "昼下がり") + ", 天気=" + String(body.weather || "晴れ") + ", お茶=" + (body.tea_active ? "あり" : "なし"),
        word ? "きっかけワード（1発話目のみ使用可）: 「" + word + "」" + (angle ? "（切り口: " + angle + "）" : "") : "きっかけ: 特別な話題なし（その場の空気・手元・過去の記憶から）",
        recent ? "直前の会話（繰り返さないこと）:\n" + recent : "",
        "",
        "【出力】",
        "5〜9ターンのJSONのみ（コードフェンス不要）。",
        'スキーマ: {"turns":[{"speaker_idx":0,"text":"...","pause_before":0.6,"pace":"quick|normal|slow","pose_hint":"idle|sit|sip|lookup","emotion":"warm|calm|curious|smile|uneasy|shy","whisper":false}],"relation_note":"この場面の1行メモ（なければ空文字）","unresolved_thread":"言い残した話題（なければ空文字）","tension_delta":0.0}',
        "tension_delta は -0.35〜0.30 の範囲（摩擦・気まずさは正、お茶や雨宿りや歩み寄りは負、普段は 0.0 付近）。",
      ].filter((line) => line !== undefined && line !== null).join("\n");

      try {
        const gRes = await fetchWithTimeout(
          "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(apiKey),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.95, maxOutputTokens: 1100 },
            }),
          },
          10000
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          const parsed = extractCandidateJson(gData);
          if (parsed && Array.isArray(parsed.turns) && parsed.turns.length >= 2) {
            const safeTurns = parsed.turns.slice(0, 9).map((t) => {
              const rawIdx = Math.trunc(Number(t.speaker_idx));
              const isSilence = rawIdx === -1;
              const idx = isSilence ? -1 : Math.max(0, Math.min(2, Number.isFinite(rawIdx) ? rawIdx : 0));
              const pause = Math.max(0, Math.min(6.0, Number(t.pause_before) || (isSilence ? 3.2 : 0.6)));
              const pace = ["quick", "normal", "slow"].includes(t.pace) ? t.pace : (isSilence ? "slow" : "normal");
              const pose = ["idle", "sit", "sip", "lookup"].includes(t.pose_hint) ? t.pose_hint : (isSilence ? "sit" : "idle");
              const emotion = ["warm", "calm", "curious", "smile", "uneasy", "shy"].includes(t.emotion) ? t.emotion : "calm";
              const whisper = Boolean(t.whisper || isSilence);
              if (isSilence) {
                return { speaker_idx: -1, text: "……", pause_before: pause, pace: "slow", pose_hint: "sit", emotion: "calm", whisper: true };
              }
              const r = body.residents[idx];
              return {
                speaker_idx: idx,
                text: sanitizeJargon(applyChildSafe(String(t.text || "").trim(), Number(r.age) || 24)),
                pause_before: pause,
                pace,
                pose_hint: pose,
                emotion,
                whisper,
              };
            }).filter((t) => t.speaker_idx === -1 || t.text.length > 0);
            if (safeTurns.length >= 2) {
              const rawTd = Number(parsed.tension_delta);
              const tensionDelta = Number.isFinite(rawTd) ? Math.max(-0.5, Math.min(0.5, rawTd)) : 0;
              return jsonResp({
                source: "gemini:" + model,
                turns: safeTurns,
                relation_note: sanitizeJargon(String(parsed.relation_note || "").trim().slice(0, 48)),
                unresolved_thread: sanitizeJargon(String(parsed.unresolved_thread || "").trim().slice(0, 24)),
                tension_delta: tensionDelta,
              });
            }
          }
        }
      } catch (_) {}

      return jsonResp(synthesizeFallbackScene(body));
    }

    // Static asset proxy with edge cache (keyed by ASSET_GIT_REF) and browser cache-busting
    const meta = ASSET_MAP[path];
    if (!meta || (request.method !== "GET" && request.method !== "HEAD")) {
      return new Response("Not Found", { status: 404 });
    }
    const [relPath, contentType] = meta;
    const ref = (env && env.ASSET_GIT_REF) || "main";
    const shortRef = String(ref).slice(0, 8);
    const clientCacheControl = relPath.startsWith("vendor/")
      ? "public, max-age=604800, immutable"
      : "no-cache";
    const cacheKey = new Request("https://engawa-cache.local/" + ref + "/" + relPath);
    const cache = typeof caches !== "undefined" ? caches.default : null;
    if (cache) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        return new Response(hit.body, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": clientCacheControl,
          },
        });
      }
    }

    const sources = [
      "https://raw.githubusercontent.com/pra0909-hue/engawa/" + ref + "/web/" + relPath,
      "https://cdn.jsdelivr.net/gh/pra0909-hue/engawa@" + ref + "/web/" + relPath,
    ];
    for (const srcUrl of sources) {
      try {
        const up = await fetchWithTimeout(srcUrl, {}, 6500);
        if (!up.ok) continue;
        let payload;
        if (relPath === "index.html" || relPath.startsWith("js/")) {
          const text = await up.text();
          payload = rewriteAssetForRef(relPath, text, shortRef);
        } else {
          payload = await up.arrayBuffer();
        }
        const edgeResp = new Response(payload, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=86400",
          },
        });
        const clientResp = new Response(edgeResp.clone().body, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": clientCacheControl,
          },
        });
        if (cache && ctx && typeof ctx.waitUntil === "function") {
          ctx.waitUntil(cache.put(cacheKey, edgeResp));
        }
        return clientResp;
      } catch (_) {}
    }
    return new Response("ENGAWA upstream asset temporarily unavailable", { status: 502 });
  },
};

function rewriteAssetForRef(relPath, text, shortRef) {
  const s = String(text || "");
  if (!shortRef) return s;
  if (relPath === "index.html") {
    return s
      .replace('href="css/engawa.css"', 'href="css/engawa.css?v=' + shortRef + '"')
      .replace('src="js/main.js"', 'src="js/main.js?v=' + shortRef + '"');
  }
  if (relPath.startsWith("js/")) {
    return s.replace(/(from\s+['"]\.\/[a-zA-Z0-9_-]+\.js)(['"])/g, "$1?v=" + shortRef + "$2");
  }
  return s;
}

export { extractTopicsFromRssXml, refreshDailyTopics, cleanJoinVoice, rewriteAssetForRef };

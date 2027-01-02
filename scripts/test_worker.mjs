// ENGAWA v0.3 — Cloudflare Worker Contract Tests (mock KV & scheduled cron)
import assert from 'node:assert/strict';
import worker, { extractTopicsFromRssXml, cleanJoinVoice, rewriteAssetForRef } from '../worker/index.js';

function makeMockKv() {
  const store = new Map();
  return {
    store,
    async get(key, type) {
      const v = store.get(key);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, val) {
      store.set(key, String(val));
    },
  };
}

const mockKv = makeMockKv();
const env = { ASSET_GIT_REF: 'testsha', ENGAWA_TOPICS_KV: mockKv };

async function call(path, opts = {}) {
  const req = new Request(`https://engawa-terrarium.example${path}`, opts);
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  return { status: res.status, json, text };
}

// 1. /api/health (v0.3.0)
const h = await call('/api/health');
assert.equal(h.status, 200);
assert.equal(h.json.service, 'engawa-terrarium');
assert.equal(h.json.version, '0.3.0');
assert.equal(h.json.asset_ref, 'testsha');
assert.equal(h.json.kv_bound, true);
assert.ok(h.json.features.includes('nighttime_tatami_sleep'));
assert.ok(h.json.features.includes('obstacle_avoidance_nav'));
assert.ok(h.json.features.includes('hybrid_beat_chain_drama'));
assert.ok(h.json.features.includes('value_friction_reconciliation'));
assert.ok(h.json.features.includes('relation_diary_memory'));

// 2. Grammar guard mirrored identically
assert.equal(cleanJoinVoice('今日もなんとかやっていけそう', 'な。'), '今日もなんとかやっていけそうだな。');
assert.equal(cleanJoinVoice('ありがたい', 'な。'), 'ありがたいな。');
assert.equal(cleanJoinVoice('ちょっと好きかも', 'かな。'), 'ちょっと好きかも。');

// 3. RSS extractor dark-news, hygiene filter & 8-tag angle in Worker
const sampleXml = `<rss><channel>
  <item><title>地震と火災で被害 - 速報</title></item>
  <item><title>森美術館で「光の庭」展覧会 季節の紅茶も人気 - 美術ナビ</title></item>
  <item><title>猫と暮らす台所の道具と手仕事 - 暮らし便り</title></item>
  <item><title>ホテルアフターヌーンティー 「舐めてるな」「あんたのせい」 サービス エラー</title></item>
</channel></rss>`;
const ext = extractTopicsFromRssXml([sampleXml], '2027-01-01T00:00:00.000Z', 12);
assert.ok(ext.items.some((x) => x.word === '光の庭'));
assert.ok(ext.items.some((x) => x.tag === 'creature' || x.tag === 'living'));
assert.ok(ext.items.every((x) => typeof x.angle === 'string' && x.angle.length > 0));
assert.equal(ext.items.some((x) => /地震|火災|被害|ホテルアフターヌ|ーンティー|舐めてるな|あんたのせい|サービス|エラー/.test(x.word)), false);

// 4. Seed KV and test GET /api/topics + POST /api/topics/refresh rate limit
await mockKv.put('daily_topics', JSON.stringify({
  updatedAt: new Date().toISOString(),
  updatedAtJst: '2027/01/01 12:00 JST',
  source: 'rss-kv',
  feedCount: 5,
  items: [{ word: '星空散歩', tag: 'sky', angle: 'さっき「星空散歩」の話を聞いた', hint: '今日の風便り' }],
}));
await mockKv.put('daily_topics_last_refresh', String(Date.now()));
const t1 = await call('/api/topics');
assert.equal(t1.status, 200);
assert.equal(t1.json.items[0].word, '星空散歩');

const t2 = await call('/api/topics/refresh', { method: 'POST' });
assert.equal(t2.status, 200);
assert.equal(t2.json.rateLimited, true);

// 5. POST /api/scene v0.3 fallback & schema validation (no Turn 1+ word repeat!)
const bad = await call('/api/scene', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
assert.equal(bad.status, 400);

const baseResidents = [
  { idx: 0, name: 'ハルカ', age: 11, sex: 0, archetype: '好奇心' },
  { idx: 1, name: 'レン', age: 29, sex: 1, archetype: '飄々' },
  { idx: 2, name: 'シオリ', age: 64, sex: 0, archetype: '寡黙' },
];
const sc = await call('/api/scene', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic_word: '星空散歩',
    season: '冬',
    phase: '夜',
    residents: baseResidents,
  }),
});
assert.equal(sc.status, 200);
assert.ok(Array.isArray(sc.json.turns) && sc.json.turns.length >= 4);
assert.ok(sc.json.turns[0].text.includes('星空散歩'));
for (let i = 1; i < sc.json.turns.length; i++) {
  assert.equal(sc.json.turns[i].text.includes('星空散歩'), false, `Turn ${i} repeated topic_word: ${sc.json.turns[i].text}`);
}
assert.equal(sc.json.turns.some((t) => /川底|IQ|そう[なねよさ]。/.test(t.text)), false);
assert.ok(typeof sc.json.relation_note === 'string' && sc.json.relation_note.length > 0);
assert.ok(typeof sc.json.tension_delta === 'number');

// Rift & mending fallback checks
const riftSc = await call('/api/scene', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ scene_intent: 'rift', residents: baseResidents }),
});
assert.equal(riftSc.status, 200);
assert.ok(riftSc.json.turns.some((t) => t.speaker_idx === -1), 'rift scene must include silence beat');
assert.ok(riftSc.json.tension_delta > 0);
assert.ok(riftSc.json.unresolved_thread.length > 0);

const mendSc = await call('/api/scene', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ scene_intent: 'mending', residents: baseResidents }),
});
assert.equal(mendSc.status, 200);
assert.ok(mendSc.json.tension_delta < 0);

// 6. Cache-busting asset rewriting (including scenes_offline.js)
const rwHtml = rewriteAssetForRef('index.html', '<link href="css/engawa.css" /><script src="js/main.js"></script>', 'abcd1234');
assert.ok(rwHtml.includes('href="css/engawa.css?v=abcd1234"'));
assert.ok(rwHtml.includes('src="js/main.js?v=abcd1234"'));
const rwJs = rewriteAssetForRef('js/conversation.js', "import { x } from './scenes_offline.js';", 'abcd1234');
assert.equal(rwJs, "import { x } from './scenes_offline.js?v=abcd1234';");
const rwVendor = rewriteAssetForRef('vendor/three.module.min.js', "from './foo.js'", 'abcd1234');
assert.equal(rwVendor, "from './foo.js'");

// 7. scheduled() handler exists and calls waitUntil
let waited = null;
await worker.scheduled({}, { ENGAWA_TOPICS_KV: makeMockKv() }, { waitUntil(p) { waited = p; } });
assert.ok(waited && typeof waited.then === 'function');

console.log('ENGAWA Worker v0.3 tests PASSED: /api/health (0.3.0), 8-tag RSS angle, /api/topics, rate-limit, /api/scene v0.3/rift/mending/no-repeat, rewriteAssetForRef, scheduled() OK.');

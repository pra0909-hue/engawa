// ENGAWA v0.1 — Cloudflare Worker Contract Tests (mock KV & scheduled cron)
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

// 1. /api/health
const h = await call('/api/health');
assert.equal(h.status, 200);
assert.equal(h.json.service, 'engawa-terrarium');
assert.equal(h.json.version, '0.2.0');
assert.equal(h.json.asset_ref, 'testsha');
assert.equal(h.json.kv_bound, true);
assert.ok(h.json.features.includes('nighttime_tatami_sleep'));
assert.ok(h.json.features.includes('obstacle_avoidance_nav'));

// 2. Grammar guard mirrored identically
assert.equal(cleanJoinVoice('今日もなんとかやっていけそう', 'な。'), '今日もなんとかやっていけそうだな。');
assert.equal(cleanJoinVoice('ありがたい', 'な。'), 'ありがたいな。');
assert.equal(cleanJoinVoice('ちょっと好きかも', 'かな。'), 'ちょっと好きかも。');

// 3. RSS extractor dark-news & hygiene filter in Worker
const sampleXml = `<rss><channel>
  <item><title>地震と火災で被害 - 速報</title></item>
  <item><title>森美術館で「光の庭」展覧会 季節の紅茶も人気 - 美術ナビ</title></item>
  <item><title>ホテルアフターヌーンティー 「舐めてるな」「あんたのせい」 サービス エラー</title></item>
</channel></rss>`;
const ext = extractTopicsFromRssXml([sampleXml], '2027-01-01T00:00:00.000Z', 10);
assert.ok(ext.items.some((x) => x.word === '光の庭'));
assert.equal(ext.items.some((x) => /地震|火災|被害|ホテルアフターヌ|ーンティー|舐めてるな|あんたのせい|サービス|エラー/.test(x.word)), false);

// 4. Seed KV and test GET /api/topics + POST /api/topics/refresh rate limit
await mockKv.put('daily_topics', JSON.stringify({
  updatedAt: new Date().toISOString(),
  updatedAtJst: '2027/01/01 12:00 JST',
  source: 'rss-kv',
  feedCount: 4,
  items: [{ word: '星空散歩', tag: 'sky', hint: '今日の風便り' }],
}));
await mockKv.put('daily_topics_last_refresh', String(Date.now()));
const t1 = await call('/api/topics');
assert.equal(t1.status, 200);
assert.equal(t1.json.items[0].word, '星空散歩');

const t2 = await call('/api/topics/refresh', { method: 'POST' });
assert.equal(t2.status, 200);
assert.equal(t2.json.rateLimited, true);

// 5. POST /api/scene fallback & validation
const bad = await call('/api/scene', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
assert.equal(bad.status, 400);

const sc = await call('/api/scene', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic_word: '星空散歩',
    season: '冬',
    phase: '夜',
    residents: [
      { idx: 0, name: 'ハルカ', age: 11, sex: 0, archetype: '好奇心' },
      { idx: 1, name: 'レン', age: 29, sex: 1, archetype: '飄々' },
      { idx: 2, name: 'シオリ', age: 64, sex: 0, archetype: '寡黙' },
    ],
  }),
});
assert.equal(sc.status, 200);
assert.ok(Array.isArray(sc.json.turns) && sc.json.turns.length >= 2);
assert.equal(sc.json.turns.some((t) => /川底|IQ|そう[なねよさ]。/.test(t.text)), false);

// 6. Cache-busting asset rewriting
const rwHtml = rewriteAssetForRef('index.html', '<link href="css/engawa.css" /><script src="js/main.js"></script>', 'abcd1234');
assert.ok(rwHtml.includes('href="css/engawa.css?v=abcd1234"'));
assert.ok(rwHtml.includes('src="js/main.js?v=abcd1234"'));
const rwJs = rewriteAssetForRef('js/main.js', "import { x } from './renderer3d.js';", 'abcd1234');
assert.equal(rwJs, "import { x } from './renderer3d.js?v=abcd1234';");
const rwVendor = rewriteAssetForRef('vendor/three.module.min.js', "from './foo.js'", 'abcd1234');
assert.equal(rwVendor, "from './foo.js'");

// 7. scheduled() handler exists and calls waitUntil
let waited = null;
await worker.scheduled({}, { ENGAWA_TOPICS_KV: makeMockKv() }, { waitUntil(p) { waited = p; } });
assert.ok(waited && typeof waited.then === 'function');

console.log('ENGAWA Worker tests PASSED: /api/health, /api/topics, /api/topics/refresh rate-limit, /api/scene, rewriteAssetForRef, scheduled() OK.');

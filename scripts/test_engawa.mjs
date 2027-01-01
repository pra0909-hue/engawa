// ENGAWA v0.1 — Pure Core, Dialogue, Topics & Shader Contract Tests
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RB_HORIZON, RB_SIZE, EVENT_IDS, RiverbedState, truncDecay,
  generateRandomTrio, EngawaWorld, terrainHeightAt,
} from '../web/js/riverbed.js';
import { extractTopicsFromRssXml, DARK_NEWS_RE } from '../web/js/topics.js';
import {
  composeOfflineScene, cleanJoinVoice, countKanji, FORBIDDEN_TERMS,
} from '../web/js/conversation.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FORBIDDEN_RE = new RegExp(FORBIDDEN_TERMS.join('|'));

// 1. Fixed-point Riverbed determinism & shuffle invariance
assert.equal(truncDecay(32768, -5), -2, 'truncDecay must truncate toward zero symmetrically');
assert.equal(truncDecay(32768, 5), 2);

const events = [];
for (let i = 0; i < 48; i++) events.push([100 + (i % 12), i % 16, 1]);
const rbA = new RiverbedState();
const rbB = new RiverbedState();
for (const [e, k, c] of events) rbA.recordEvent(e, k, c);
for (const [e, k, c] of events.slice().reverse()) rbB.recordEvent(e, k, c);
const sA = rbA.evaluate(112);
const sB = rbB.evaluate(112);
assert.equal(sA.length, RB_SIZE);
for (let i = 0; i < RB_SIZE; i++) assert.equal(sA[i], sB[i], 'Riverbed must be shuffle-invariant');

// Finite-horizon GC check
const rbOld = new RiverbedState();
rbOld.recordEvent(10, EVENT_IDS.tea_shared, 3);
const sExp = rbOld.evaluate(10 + RB_HORIZON);
for (let i = 0; i < RB_SIZE; i++) assert.equal(sExp[i], 0, 'expired epoch must decay to exact 0');
assert.equal(rbOld.log.size, 0, 'GC must remove expired epochs');

// 2. Random trio diversity across 20 seeds
for (let seed = 100; seed < 120; seed++) {
  const trio = generateRandomTrio(seed * 73);
  assert.equal(trio.length, 3);
  assert.equal(new Set(trio.map((r) => r.name)).size, 3, 'names must be unique');
  assert.equal(new Set(trio.map((r) => r.archetypeKey)).size, 3, 'archetypes must be unique');
  assert.equal(new Set(trio.map((r) => r.tunicIdx)).size, 3, 'tunics must be unique');
  const sexes = new Set(trio.map((r) => r.sex));
  assert.equal(sexes.size, 2, 'must include mixed sex');
  const brackets = new Set(trio.map((r) => r.ageBracket));
  assert.ok(brackets.size >= 2, 'must span at least 2 age brackets');
}

// 3. Terrain grounding sanity
const yYard = terrainHeightAt(0.2, 1.1);
const yShore = terrainHeightAt(0.8, 5.65);
const yOcean = terrainHeightAt(0, 14);
assert.ok(yYard > 0.8 && yYard < 1.3, `yard height ${yYard}`);
assert.ok(yShore > 0.05 && yShore < yYard, `shore height ${yShore}`);
assert.ok(yOcean < 0.0, `ocean height ${yOcean}`);

// 4. Hardened Japanese tail grammar checks
assert.equal(cleanJoinVoice('今日もなんとかやっていけそう', 'な。'), '今日もなんとかやっていけそうだな。');
assert.equal(cleanJoinVoice('なんだか絵になりそう', 'ね。'), 'なんだか絵になりそうだね。');
assert.equal(cleanJoinVoice('ありがたい', 'な。'), 'ありがたいな。');
assert.equal(cleanJoinVoice('ありがとう', 'だ。'), 'ありがとう。');
assert.equal(cleanJoinVoice('波が静かみたい', 'だ。'), '波が静かみたいだ。');

// 5. Autonomous 3-person scene coverage (30+ scenes)
const w = new EngawaWorld(2027);
const triggers = [
  { kind: 'daily_word' },
  { kind: 'offering_tea' },
  { kind: 'offering_chime' },
  { kind: 'offering_weather' },
  { kind: 'offering_memo', memo: '流れ星が見えたよ' },
  { kind: 'memory_callback' },
  { kind: 'atmosphere' },
];
const badGrammar = /undefined|NaN|\.\.\.\.|。。|(?<!みた|くら)いだ。|(?<!みた|くら|な|た|か)いか。|るだ。|ただ。|ねね。|かよ。|だだ。|なな。|よよ。|かか。|ようなの。|そう[なねよさ]。/;
const sampleTopics = [
  { word: '星空散歩', tag: 'sky', hint: '今日の風便り' },
  { word: '新茶', tag: 'food', hint: '今日の風便り' },
  { word: '美術館', tag: 'art', hint: '今日の風便り' },
  { word: '望遠鏡', tag: 'science', hint: '今日の風便り' },
  { word: '灯台', tag: 'town', hint: '今日の風便り' },
  { word: '古本市', tag: 'daily', hint: '今日の風便り' },
];
let sceneTotal = 0;
for (let s = 0; s < 5; s++) {
  for (const tr of triggers) {
    const topic = sampleTopics[(sceneTotal) % sampleTopics.length];
    if (tr.kind === 'offering_weather') w.cycleWeather();
    if (tr.kind === 'offering_tea') w.offerTea();
    const sc = composeOfflineScene(w, tr, topic);
    assert.ok(sc.turns.length >= 2 && sc.turns.length <= 5, `bad turn count on ${tr.kind}`);
    for (const turn of sc.turns) {
      assert.equal(badGrammar.test(turn.text), false, `bad grammar: ${turn.text}`);
      assert.equal(FORBIDDEN_RE.test(turn.text), false, `forbidden term in: ${turn.text}`);
      const res = w.residents[turn.speakerIdx];
      if (res.age < 15) {
        assert.ok(countKanji(turn.text) <= 14, `too many kanji for age ${res.age}: ${turn.text}`);
      }
    }
    sceneTotal += 1;
  }
}
assert.ok(sceneTotal >= 35);

// 6. RSS news-word extraction & dark-news filtering
const fakeXml = `
<rss><channel>
  <item><title>事故で2人死亡 交通規制続く - 毎日新聞</title></item>
  <item><title>トランプ大統領が新関税を発表 - 読売新聞</title></item>
  <item><title>明石市立天文科学館で「星空散歩」開催 惑星観測が人気 - 朝日新聞</title></item>
  <item><title>森美術館で虹色の彫刻展 季節のコーヒーとともに楽しむ - 美術展ナビ</title></item>
  <item><title>海辺の商店街で焼きたてパンと新茶の朝市 - 地域便り</title></item>
  <item rdf:about="https://example.com/1"><title>&#x300C;&#x8336;&#x3068;&#x661F;&#x7A7A;&#x300D;&#x304C;&#x4EBA;&#x6C17; &#x300C;&#x4F55;&#x898B;&#x3068;&#x3093;&#x3058;&#x3083;&#xFF01;&#x300D;</title></item>
  <item><title>ミンカブに不正アクセス 個人情報が漏えい - 速報</title></item>
</channel></rss>`;
const ext = extractTopicsFromRssXml([fakeXml], '2027-01-01T00:00:00.000Z', 12);
assert.ok(ext.items.length >= 4, `expected extracted words, got ${JSON.stringify(ext.items)}`);
assert.ok(ext.items.some((x) => x.word === '星空散歩'), 'should extract quoted poetic word');
assert.ok(ext.items.some((x) => x.word === '茶と星空'), 'should decode Hatena hex XML entities');
assert.ok(ext.items.some((x) => x.word === 'コーヒー'), 'should extract Katakana food word');
assert.equal(ext.items.some((x) => /何見とんじゃ|不正アクセス|漏えい/.test(x.word)), false, 'should filter chatty quotes and cyber leaks');
for (const it of ext.items) {
  assert.equal(DARK_NEWS_RE.test(it.word), false, `dark word leaked: ${it.word}`);
}

// 7. GLSL3 Shader compliance & Three.js vendored
const rSrc = fs.readFileSync(path.join(ROOT, 'web/js/renderer3d.js'), 'utf8');
assert.equal(rSrc.includes('#version 300 es'), false, 'must omit #version 300 es for Three.js ShaderMaterial');
assert.equal((rSrc.match(/precision highp float;/g) || []).length, 4, 'must declare precision in all 4 GLSL3 shaders');
assert.ok(fs.existsSync(path.join(ROOT, 'web/vendor/three.module.min.js')), 'Three.js must be vendored');

console.log(`ENGAWA v0.1 contract tests PASSED: Riverbed deterministic, 20 trios diverse, ${sceneTotal} scenes grammar/child-safe, RSS extractor filtered ${ext.items.length} words, GLSL3 OK.`);

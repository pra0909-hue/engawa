// ENGAWA v0.2 — Pure Core, Navigation, Night Sleep, Dialogue, Topics & Shader Contract Tests
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RB_HORIZON, RB_SIZE, EVENT_IDS, RiverbedState, truncDecay,
  generateRandomTrio, EngawaWorld, terrainHeightAt,
  COTTAGE_Y, SPOTS, spotWorldY, YARD_OBSTACLES, signedDistObstacle,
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
assert.equal(cleanJoinVoice('ちょっと好きかも', 'かな。'), 'ちょっと好きかも。');

// 5. Autonomous 3-person scene coverage (including bedtime, wake, sleep mumble)
const w = new EngawaWorld(2027);
const triggers = [
  { kind: 'daily_word' },
  { kind: 'offering_tea' },
  { kind: 'offering_chime' },
  { kind: 'offering_weather' },
  { kind: 'offering_memo', memo: '流れ星が見えたよ' },
  { kind: 'memory_callback' },
  { kind: 'atmosphere' },
  { kind: 'goodnight' },
  { kind: 'morning_wake' },
  { kind: 'sleep_mumble' },
];
const badGrammar = /undefined|NaN|\.\.\.\.|。。|(?<!みた|くら)いだ。|(?<!みた|くら|な|た|か)いか。|るだ。|ただ。|ねね。|かよ。|だだ。|なな。|よよ。|かか。|ようなの。|そう[なねよさ]。|かもかな。/;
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
    const minTurns = tr.kind === 'sleep_mumble' ? 1 : 2;
    assert.ok(sc.turns.length >= minTurns && sc.turns.length <= 5, `bad turn count on ${tr.kind}`);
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
assert.ok(sceneTotal >= 50);

// 6. RSS news-word extraction, dark-news filtering & v0.2 hygiene
const fakeXml = `
<rss><channel>
  <item><title>事故で2人死亡 交通規制続く - 毎日新聞</title></item>
  <item><title>トランプ大統領が新関税を発表 - 読売新聞</title></item>
  <item><title>明石市立天文科学館で「星空散歩」開催 惑星観測が人気 - 朝日新聞</title></item>
  <item><title>森美術館で虹色の彫刻展 季節のコーヒーとともに楽しむ - 美術展ナビ</title></item>
  <item><title>海辺の商店街で焼きたてパンと新茶の朝市 - 地域便り</title></item>
  <item rdf:about="https://example.com/1"><title>&#x300C;&#x8336;&#x3068;&#x661F;&#x7A7A;&#x300D;&#x304C;&#x4EBA;&#x6C17; &#x300C;&#x4F55;&#x898B;&#x3068;&#x3093;&#x3058;&#x3083;&#xFF01;&#x300D;</title></item>
  <item><title>ミンカブに不正アクセス 個人情報が漏えい - 速報</title></item>
  <item><title>冬のホテルアフターヌーンティー特集 「舐めてるな」「あんたのせい」 サービス エラー</title></item>
</channel></rss>`;
const ext = extractTopicsFromRssXml([fakeXml], '2027-01-01T00:00:00.000Z', 16);
assert.ok(ext.items.length >= 4, `expected extracted words, got ${JSON.stringify(ext.items)}`);
assert.ok(ext.items.some((x) => x.word === '星空散歩'), 'should extract quoted poetic word');
assert.ok(ext.items.some((x) => x.word === '茶と星空'), 'should decode Hatena hex XML entities');
assert.ok(ext.items.some((x) => x.word === 'コーヒー'), 'should extract Katakana food word');
assert.equal(ext.items.some((x) => /何見とんじゃ|不正アクセス|漏えい|ホテルアフターヌ|ーンティー|舐めてるな|あんたのせい|サービス|エラー/.test(x.word)), false, `dirty word leaked: ${JSON.stringify(ext.items)}`);
for (const it of ext.items) {
  assert.equal(DARK_NEWS_RE.test(it.word), false, `dark word leaked: ${it.word}`);
}

// 7. Exhaustive Zero-Clipping Navigation Test
const navPairs = [
  ['engawa_0', 'table_2'],
  ['engawa_2', 'fire_1'],
  ['table_0', 'table_2'],
  ['table_1', 'shore_0'],
  ['fire_0', 'fire_2'],
  ['fire_2', 'bench_0'],
  ['bench_1', 'garden_0'],
  ['garden_0', 'chime_0'],
  ['chime_0', 'bed_1'],
  ['bed_0', 'table_0'],
  ['bed_2', 'fire_2'],
  ['shore_1', 'bed_2'],
];
for (const [fromKey, toKey] of navPairs) {
  const nw = new EngawaWorld(2027, { daySeconds: 39600 });
  const rIdx = toKey.startsWith('bed_') ? Number(toKey.slice(4)) : (fromKey.startsWith('bed_') ? Number(fromKey.slice(4)) : 0);
  const r = nw.residents[rIdx];
  const spFrom = SPOTS[fromKey];
  const spTo = SPOTS[toKey];
  // Park other residents out of the way in inside/far beds so we test pure prop navigation
  for (const o of nw.residents) {
    if (o.idx === rIdx) continue;
    o.spot = `bed_${o.idx}`; o.targetSpot = `bed_${o.idx}`; o.zone = 'inside';
    o.x = SPOTS[`bed_${o.idx}`].x; o.z = SPOTS[`bed_${o.idx}`].z; o.y = spotWorldY(SPOTS[`bed_${o.idx}`]);
    o.waypoints = []; o.dwellSec = 999;
  }
  r.spot = fromKey; r.zone = spFrom.zone; r.x = spFrom.x; r.z = spFrom.z; r.y = spotWorldY(spFrom);
  r.dwellSec = 999;
  nw.daySeconds = toKey.startsWith('bed_') ? 81000 : 39600;
  nw._setTargetSpot(r, toKey);

  let arrived = false;
  for (let step = 0; step < 600; step++) {
    nw.daySeconds = toKey.startsWith('bed_') ? 81000 : 39600;
    for (const o of nw.residents) {
      if (o.idx !== rIdx) o.dwellSec = 999;
    }
    nw.step(0.05);
    if (r.zone === 'yard') {
      const benchExempt = toKey.startsWith('bench_') || fromKey.startsWith('bench_');
      for (const ob of YARD_OBSTACLES) {
        if (benchExempt && ob.exemptArea === 'bench' && Math.hypot(r.x - SPOTS.bench_0.x, r.z - SPOTS.bench_0.z) < 2.2) continue;
        const hit = signedDistObstacle(r.x, r.z, ob);
        assert.ok(hit.sd >= -0.02, `clipping ${fromKey}->${toKey} into ${ob.id} at (${r.x.toFixed(2)}, ${r.z.toFixed(2)}), sd=${hit.sd.toFixed(3)}`);
      }
    }
    if (r.x > -6.3 && r.x < -0.9 && r.z < -1.30) {
      assert.ok(r.y >= COTTAGE_Y + 0.43, `sunk below veranda deck ${fromKey}->${toKey} at (${r.x.toFixed(2)}, ${r.z.toFixed(2)}), y=${r.y.toFixed(3)}`);
    }
    if (Math.hypot(r.x - spTo.x, r.z - spTo.z) <= 0.12) {
      arrived = true;
      break;
    }
  }
  assert.ok(arrived, `did not arrive ${fromKey} -> ${toKey}, ended at (${r.x.toFixed(2)}, ${r.z.toFixed(2)}) zone=${r.zone} wps=${JSON.stringify(r.waypoints)}`);
}

// 8. Nighttime Sleep & Morning Wake Lifecycle Test
const sw = new EngawaWorld(2027, { daySeconds: 81000 }); // 22:30 夜
for (let step = 0; step < 500; step++) sw.step(0.05); // 25s
assert.equal(sw.isAllAsleep(), true, 'all 3 residents must be asleep at 22:30');
assert.equal(sw.isFireLit(), false, 'campfire must go out once all 3 sleep');
for (let i = 0; i < 3; i++) {
  assert.equal(sw.residents[i].spot, `bed_${i}`);
  assert.equal(sw.residents[i].pose, 'sleep');
}
// Offerings during sleep must NOT wake residents
const teaRes = sw.offerTea();
assert.equal(teaRes.sleeping, true);
assert.equal(sw.isAllAsleep(), true, 'offering tea must not wake sleeping residents');
sw.placeMemo('おはよう');
assert.equal(sw.isAllAsleep(), true, 'placing memo must not wake sleeping residents');
assert.equal(sw.memoText, 'おはよう');

// Advance to morning -> all 3 wake up and walk out to engawa cleanly
const nextPh = sw.advanceTimeOfDay();
assert.equal(nextPh.key, 'morning');
assert.equal(sw.isAllAsleep(), false, 'residents must wake up in the morning');
for (let step = 0; step < 500; step++) {
  sw.step(0.05);
  for (const r of sw.residents) {
    if (r.zone === 'yard') {
      for (const ob of YARD_OBSTACLES) {
        const hit = signedDistObstacle(r.x, r.z, ob);
        assert.ok(hit.sd >= -0.02, `morning wake clip into ${ob.id}: sd=${hit.sd}`);
      }
    }
  }
}
for (let i = 0; i < 3; i++) {
  assert.equal(sw.residents[i].asleep, false);
  assert.ok(sw.residents[i].zone === 'engawa' || sw.residents[i].zone === 'yard', `expected awake outside, got ${sw.residents[i].zone}`);
}

// 9. GLSL3 Shader compliance & Three.js vendored
const rSrc = fs.readFileSync(path.join(ROOT, 'web/js/renderer3d.js'), 'utf8');
assert.equal(rSrc.includes('#version 300 es'), false, 'must omit #version 300 es for Three.js ShaderMaterial');
assert.equal((rSrc.match(/precision highp float;/g) || []).length, 4, 'must declare precision in all 4 GLSL3 shaders');
assert.ok(fs.existsSync(path.join(ROOT, 'web/vendor/three.module.min.js')), 'Three.js must be vendored');

console.log(`ENGAWA v0.2 contract tests PASSED: Riverbed deterministic, 20 trios diverse, ${sceneTotal} scenes grammar/child-safe, RSS hygiene OK (${ext.items.length} words), ${navPairs.length} nav routes 0-clipping, sleep/wake lifecycle OK, GLSL3 OK.`);

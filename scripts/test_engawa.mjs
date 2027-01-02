// ENGAWA v0.3 — Pure Core, Traits, Relation Dynamics, Drama Library, Navigation, Sleep & Shader Tests
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RB_HORIZON, RB_SIZE, EVENT_IDS, RiverbedState, truncDecay,
  generateRandomTrio, EngawaWorld, terrainHeightAt,
  COTTAGE_Y, SPOTS, spotWorldY, YARD_OBSTACLES, signedDistObstacle,
  VALUE_AXES,
} from '../web/js/riverbed.js';
import { extractTopicsFromRssXml, DARK_NEWS_RE, DailyTopicBank } from '../web/js/topics.js';
import { MINI_DRAMAS } from '../web/js/scenes_offline.js';
import {
  composeOfflineScene, cleanJoinVoice, countKanji, FORBIDDEN_TERMS, EngawaConversationDirector,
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

// 2. Random trio diversity & opposing value-axis trait checks across 20 seeds
assert.ok(VALUE_AXES.length === 6);
assert.ok(MINI_DRAMAS.length >= 37, `expected >= 37 handcrafted dramas, got ${MINI_DRAMAS.length}`);
assert.ok(MINI_DRAMAS.filter((d) => d.intent === 'rift').length >= 3, 'expected >= 3 dedicated rift dramas');
for (let seed = 100; seed < 120; seed++) {
  const trio = generateRandomTrio(seed * 73);
  assert.equal(trio.length, 3);
  assert.equal(new Set(trio.map((r) => r.name)).size, 3, 'names must be unique');
  assert.equal(new Set(trio.map((r) => r.archetypeKey)).size, 3, 'archetypes must be unique');
  assert.equal(new Set(trio.map((r) => r.tunicIdx)).size, 3, 'tunics must be unique');
  assert.equal(new Set(trio.map((r) => r.sex)).size, 2, 'must include mixed sex');
  assert.ok(new Set(trio.map((r) => r.ageBracket)).size >= 2, 'must span at least 2 age brackets');

  // Verify guaranteed opposing value-axis pair + distinct mediator axis + clean traits
  let clashPairs = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      if (trio[i].valueAxisKey === trio[j].valueAxisKey && trio[i].valuePole !== trio[j].valuePole) {
        clashPairs += 1;
      }
    }
  }
  assert.equal(clashPairs, 1, `seed ${seed} must have exactly 1 opposing value-axis pair`);
  for (const r of trio) {
    for (const field of [r.personaTrait, r.clashTendency, r.speechHabit, r.petPeeve, r.valueLabel]) {
      assert.ok(field && field.length > 0, 'trait field must be non-empty');
      assert.equal(FORBIDDEN_RE.test(field), false, `forbidden term in trait: ${field}`);
    }
  }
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

// 5. Autonomous 3-person rich scene coverage (100+ scenes, silence & pacing beats, child safety)
const w = new EngawaWorld(2027);
w.pushMemory('tea', '温かいお茶を囲んだ');
const triggers = [
  { kind: 'daily_word' },
  { kind: 'offering_tea' },
  { kind: 'offering_chime' },
  { kind: 'offering_weather' },
  { kind: 'offering_memo', memo: '流れ星が見えたよ' },
  { kind: 'memory_callback' },
  { kind: 'slice' },
  { kind: 'friction' },
  { kind: 'rift' },
  { kind: 'mending' },
  { kind: 'solo_monologue' },
  { kind: 'duo_plus_late_join' },
  { kind: 'thread_callback', thread: { topic: '欠けた急須', angle: 'さっきの急須の話', speakerIdx: 0, tag: 'things' } },
  { kind: 'goodnight' },
  { kind: 'morning_wake' },
  { kind: 'sleep_mumble' },
];
const badGrammar = /undefined|NaN|\.\.\.\.|。。|(?<!みた|くら)いだ。|(?<!みた|くら|な|た|か)いか。|るだ。|ただ。|ねね。|かよ。|だだ。|なな。|よよ。|かか。|ようなの。|そう[なねよさ]。|かもかな。/;
const sampleTopics = [
  { word: '星空散歩', tag: 'sky', angle: 'さっき「星空散歩」の話を聞いた', hint: '今日の風便り' },
  { word: '新茶', tag: 'food', angle: '季節の「新茶」って話、さっき聞いた', hint: '今日の風便り' },
  { word: '美術館', tag: 'art', angle: '町の方で「美術館」の催しがあるらしい', hint: '今日の風便り' },
  { word: '望遠鏡', tag: 'science', angle: '遠くの便りに「望遠鏡」って載ってたよ', hint: '今日の風便り' },
  { word: '灯台', tag: 'town', angle: '向こうの町で「灯台」の話がにぎわってるらしい', hint: '今日の風便り' },
  { word: '古本市', tag: 'daily', angle: 'さっきの風便りで「古本市」って言葉が流れてた', hint: '今日の風便り' },
  { word: 'つばめ', tag: 'creature', angle: '向こうの港に、今年もつばめが来たらしい', hint: '今日の風便り' },
  { word: '蚊取り線香', tag: 'living', angle: '蚊取り線香の匂いって夏そのものだよね', hint: '今日の風便り' },
];
let sceneTotal = 0;
let silenceBeats = 0;
let quickBeats = 0;
const recentDramas = [];
for (let s = 0; s < 7; s++) {
  for (const tr of triggers) {
    const topic = sampleTopics[sceneTotal % sampleTopics.length];
    if (tr.kind === 'offering_weather') w.cycleWeather();
    if (tr.kind === 'offering_tea') w.offerTea();
    const sc = composeOfflineScene(w, tr, topic, recentDramas);
    if (sc.dramaId) {
      recentDramas.unshift(sc.dramaId);
      if (recentDramas.length > 12) recentDramas.length = 12;
    }
    const minTurns = (tr.kind === 'sleep_mumble' || tr.kind === 'solo_monologue') ? 1 : 2;
    assert.ok(sc.turns.length >= minTurns && sc.turns.length <= 9, `bad turn count ${sc.turns.length} on ${tr.kind}`);
    for (const turn of sc.turns) {
      if (turn.speakerIdx < 0) {
        silenceBeats += 1;
        assert.ok(turn.pauseBefore >= 1.5, 'silence beat must pause meaningfully');
        continue;
      }
      if (turn.pace === 'quick') quickBeats += 1;
      assert.equal(badGrammar.test(turn.text), false, `bad grammar: ${turn.text}`);
      assert.equal(FORBIDDEN_RE.test(turn.text), false, `forbidden term in: ${turn.text}`);
      const res = w.residents[turn.speakerIdx];
      if (res.age < 15) {
        assert.ok(countKanji(turn.text) <= 14, `too many kanji for age ${res.age}: ${turn.text}`);
      }
    }
    if (sc.relationUpdate?.note) {
      assert.equal(FORBIDDEN_RE.test(sc.relationUpdate.note), false, `forbidden term in note: ${sc.relationUpdate.note}`);
    }
    sceneTotal += 1;
  }
}
assert.ok(sceneTotal >= 100, `expected >= 100 scenes, got ${sceneTotal}`);
assert.ok(silenceBeats > 0, 'expected explicit silence beats in offline dramas');
assert.ok(quickBeats > 0, 'expected quick-paced beats in offline dramas');
assert.ok(new Set(recentDramas).size >= 2, 'recentDramaIds dedup should rotate dramas');

// 6. Word-stuffing regression: topic.word strictly ONLY in Turn 0 across 40 daily_word scenes
for (let i = 0; i < 40; i++) {
  const topic = sampleTopics[i % sampleTopics.length];
  const sc = composeOfflineScene(w, { kind: 'daily_word' }, topic, []);
  let totalHits = 0;
  for (let t = 0; t < sc.turns.length; t++) {
    const turn = sc.turns[t];
    if (turn.speakerIdx < 0) continue;
    const count = turn.text.split(topic.word).length - 1;
    totalHits += count;
    if (t >= 1) {
      assert.equal(count, 0, `word-stuffing regression: "${topic.word}" repeated in turn ${t}: ${turn.text}`);
    }
  }
  assert.ok(totalHits <= 1, `word-stuffing regression: "${topic.word}" appeared ${totalHits} times`);
}

// 7. Relation tension lifecycle (rift -> tea thaw, rain thaw, morning wake thaw) + diary notes
const rw = new EngawaWorld(3033, { daySeconds: 39600 });
rw.applyRelationShift(0.60, { note: '少し空気が硬くなった', topic: '段取り' });
assert.equal(rw.relation.stage, 'rift');
assert.ok(rw.relation.notes.length >= 1);
rw.offerTea();
assert.ok(rw.relation.tension < 0.62, 'tea must soften tension');
assert.equal(rw.relation.stage, 'mending');
assert.ok(rw.relation.notes[0].text.includes('お茶'));

rw.applyRelationShift(0.50, { note: 'また少し黙り込んだ' });
assert.equal(rw.relation.stage, 'rift');
rw.cycleWeather(2); // passing rain shelter
assert.ok(rw.relation.tension < 0.62, 'rain shelter must soften tension');
assert.ok(rw.relation.notes[0].text.includes('雨宿り'));

// Night -> morning wake softens tension too
rw.daySeconds = 81000;
rw.applyRelationShift(0.50, { note: '気まずいまま夜になった' });
assert.equal(rw.relation.stage, 'rift');
const prevT = rw.relation.tension;
rw.advanceTimeOfDay();
assert.ok(rw.relation.tension < prevT, 'overnight sleep must soften tension');
assert.ok(rw.relation.notes[0].text.includes('一晩'));

// 8. v2 Serialize / Deserialize round-trip + v1 backward compatibility
rw.pushUnresolvedThread({ topic: '欠けた急須', angle: 'さっきの話', speakerIdx: 0, tag: 'things' });
const savedV2 = rw.serialize();
assert.equal(savedV2.v, 2);
const loadedV2 = EngawaWorld.deserialize(savedV2);
assert.ok(loadedV2);
assert.equal(loadedV2.relation.stage, rw.relation.stage);
assert.equal(loadedV2.relation.unresolvedThreads[0].topic, '欠けた急須');
assert.equal(loadedV2.residents[0].personaTrait, rw.residents[0].personaTrait);

const legacyV1 = {
  v: 1,
  seed: 555,
  dayCount: 3,
  daySeconds: 39600,
  season: 2,
  weather: 0,
  epoch: 45,
  residents: [0, 1, 2].map((i) => ({
    idx: i, id: i + 1, name: ['ミサキ', 'レン', 'ハルキ'][i], sex: i === 0 ? 0 : 1,
    age: [22, 34, 65][i], archetypeKey: ['calm', 'curious', 'quiet'][i],
    archetypeLabel: ['穏やか', '好奇心', '寡黙'][i], archetypeDesc: '昔の記憶。',
    tunicIdx: i, scarfIdx: i, hairStyle: i, spot: `engawa_${i}`, targetSpot: `engawa_${i}`,
    riverbed: [],
  })),
};
const loadedV1 = EngawaWorld.deserialize(legacyV1);
assert.ok(loadedV1);
assert.ok(loadedV1.relation && loadedV1.relation.stage === 'calm');
let v1Clash = 0;
for (let i = 0; i < 3; i++) {
  assert.ok(loadedV1.residents[i].personaTrait.length > 0);
  for (let j = i + 1; j < 3; j++) {
    if (loadedV1.residents[i].valueAxisKey === loadedV1.residents[j].valueAxisKey && loadedV1.residents[i].valuePole !== loadedV1.residents[j].valuePole) {
      v1Clash += 1;
    }
  }
}
assert.equal(v1Clash, 1, 'v1 backward-compat load must assign an opposing value-axis pair');

// 9. RSS news-word extraction (8 categories + angle + hygiene filter)
const fakeXml = `
<rss><channel>
  <item><title>事故で2人死亡 交通規制続く - 毎日新聞</title></item>
  <item><title>トランプ大統領が新関税を発表 - 読売新聞</title></item>
  <item><title>明石市立天文科学館で「星空散歩」開催 惑星観測が人気 - 朝日新聞</title></item>
  <item><title>森美術館で虹色の彫刻展 季節のコーヒーとともに楽しむ - 美術展ナビ</title></item>
  <item><title>猫と暮らす台所の道具と手仕事 - 暮らし便り</title></item>
  <item><title>海辺の商店街で焼きたてパンと新茶の朝市 - 地域便り</title></item>
  <item rdf:about="https://example.com/1"><title>&#x300C;&#x8336;&#x3068;&#x661F;&#x7A7A;&#x300D;&#x304C;&#x4EBA;&#x6C17; &#x300C;&#x4F55;&#x898B;&#x3068;&#x3093;&#x3058;&#x3083;&#xFF01;&#x300D;</title></item>
  <item><title>ミンカブに不正アクセス 個人情報が漏えい - 速報</title></item>
  <item><title>冬のホテルアフターヌーンティー特集 「舐めてるな」「あんたのせい」 サービス エラー</title></item>
</channel></rss>`;
const ext = extractTopicsFromRssXml([fakeXml], '2027-01-01T00:00:00.000Z', 18);
assert.ok(ext.items.length >= 5, `expected extracted words, got ${JSON.stringify(ext.items)}`);
assert.ok(ext.items.some((x) => x.word === '星空散歩'), 'should extract quoted poetic word');
assert.ok(ext.items.some((x) => x.word === '茶と星空'), 'should decode Hatena hex XML entities');
assert.ok(ext.items.some((x) => x.word === 'コーヒー'), 'should extract Katakana food word');
assert.ok(ext.items.some((x) => x.tag === 'creature' || x.tag === 'living'), 'should classify creature or living tags');
assert.equal(ext.items.some((x) => /何見とんじゃ|不正アクセス|漏えい|ホテルアフターヌ|ーンティー|舐めてるな|あんたのせい|サービス|エラー/.test(x.word)), false, `dirty word leaked: ${JSON.stringify(ext.items)}`);
for (const it of ext.items) {
  assert.equal(DARK_NEWS_RE.test(it.word), false, `dark word leaked: ${it.word}`);
  assert.ok(typeof it.angle === 'string' && it.angle.length > 0, `missing angle on ${it.word}`);
  assert.equal(FORBIDDEN_RE.test(it.angle), false, `forbidden term in angle: ${it.angle}`);
}

// 10. Exhaustive Zero-Clipping Navigation Test (12 routes)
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

// 11. Nighttime Sleep & Morning Wake Lifecycle Test
const sw = new EngawaWorld(2027, { daySeconds: 81000 });
for (let step = 0; step < 500; step++) sw.step(0.05);
assert.equal(sw.isAllAsleep(), true, 'all 3 residents must be asleep at 22:30');
assert.equal(sw.isFireLit(), false, 'campfire must go out once all 3 sleep');
for (let i = 0; i < 3; i++) {
  assert.equal(sw.residents[i].spot, `bed_${i}`);
  assert.equal(sw.residents[i].pose, 'sleep');
}
const teaRes = sw.offerTea();
assert.equal(teaRes.sleeping, true);
assert.equal(sw.isAllAsleep(), true, 'offering tea must not wake sleeping residents');
sw.placeMemo('おはよう');
assert.equal(sw.isAllAsleep(), true, 'placing memo must not wake sleeping residents');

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

// 12. GLSL3 Shader compliance & Three.js vendored
const rSrc = fs.readFileSync(path.join(ROOT, 'web/js/renderer3d.js'), 'utf8');
assert.equal(rSrc.includes('#version 300 es'), false, 'must omit #version 300 es for Three.js ShaderMaterial');
assert.equal((rSrc.match(/precision highp float;/g) || []).length, 4, 'must declare precision in all 4 GLSL3 shaders');
assert.ok(fs.existsSync(path.join(ROOT, 'web/vendor/three.module.min.js')), 'Three.js must be vendored');

// 13. 10-minute director soak test (no consecutive duplicate dramaId + organic rift->mending recovery)
const soakBank = new DailyTopicBank();
const soakW = new EngawaWorld(2027, { daySeconds: 36000 });
const seenDramaSeq = [];
let lastCompletedDrama = '';
const soakDir = new EngawaConversationDirector(soakBank, {
  onSceneComplete: () => {
    const cur = soakDir.recentDramaIds[0] || '';
    if (cur && cur !== lastCompletedDrama) {
      seenDramaSeq.push(cur);
    } else if (cur && cur === lastCompletedDrama) {
      seenDramaSeq.push(cur);
    }
    lastCompletedDrama = cur;
  },
});
let prevDramaSeen = '';
const origRemember = soakDir._rememberDrama.bind(soakDir);
soakDir._rememberDrama = (id) => {
  if (id) {
    assert.notEqual(id, prevDramaSeen, `consecutive duplicate dramaId detected: ${id}`);
    prevDramaSeen = id;
  }
  origRemember(id);
};
for (let i = 0; i < 12000; i++) {
  if (soakW.daySeconds > 72000) soakW.daySeconds = 36000; // keep daytime for active dialogue soak
  soakW.step(0.05);
  soakDir.step(0.05, soakW, { apiKey: '' }, false);
}
assert.ok(soakDir.sceneCount >= 8, `expected >= 8 soak scenes, got ${soakDir.sceneCount}`);

// Organic rift -> mending recovery without user offerings
const recW = new EngawaWorld(4044, { daySeconds: 36000 });
recW.applyRelationShift(0.65, { note: '少し気まずくなった', topic: '段取り' });
assert.equal(recW.relation.stage, 'rift');
const recDir = new EngawaConversationDirector(soakBank, {});
let recoveredToMendingOrCalm = false;
for (let i = 0; i < 8000; i++) {
  if (recW.daySeconds > 72000) recW.daySeconds = 36000;
  recW.step(0.05);
  recDir.step(0.05, recW, { apiKey: '' }, false);
  if (recW.relation.stage === 'mending' || recW.relation.stage === 'calm') {
    recoveredToMendingOrCalm = true;
    break;
  }
}
assert.equal(recoveredToMendingOrCalm, true, `expected organic rift->mending/calm recovery, stayed ${recW.relation.stage} (t=${recW.relation.tension.toFixed(2)})`);

console.log(`ENGAWA v0.3 contract tests PASSED: Riverbed deterministic, 20 trios opposing-axis OK, ${MINI_DRAMAS.length} dramas, ${sceneTotal} scenes grammar/child-safe/silence(${silenceBeats})/quick(${quickBeats}), 40 word-stuffing checks OK, rift/thaw/diary/v1-v2 OK, 8-tag RSS hygiene OK (${ext.items.length} words), ${navPairs.length} nav routes 0-clipping, sleep/wake OK, GLSL3 OK, 10m soak (${soakDir.sceneCount} scenes, no repeat) + organic rift recovery OK.`);

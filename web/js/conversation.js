// ENGAWA v0.3 — Autonomous 3-Person Triadic Conversation Director & Hybrid BYOK Engine
// Zero forbidden jargon. Hybrid mini-dramas + dynamic beat-chaining + asymmetric silences/pacing.

import { EVENT_IDS, SEASON_NAMES } from './riverbed.js';
import { composeOfflineRichScene } from './scenes_offline.js';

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
  ['洗濯', 'せんたく'], ['結論', 'こたえ'], ['反対', 'はんたい'],
  ['相手', 'あいて'], ['自慢', 'じまん'], ['確認', 'たしかめ'],
  ['手順', 'じゅんばん'], ['予定', 'よてい'], ['買い物', 'かいもの'],
  ['急須', 'きゅうす'], ['道具', 'どうぐ'], ['素朴', 'そぼく'],
  ['曖昧', 'あいまい'], ['正直', 'しょうじき'], ['現実', 'ほんとう'],
  ['湿っぽ', 'しめっぽ'], ['履物', 'はきもの'], ['戸棚', 'とだな'],
  ['湯呑み', 'ゆのみ'], ['最後', 'さいご'], ['普通', 'ふつう'],
  ['順番', 'じゅんばん'], ['片付', 'かたづ'], ['遅く', 'おそく'],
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

// Hardened Japanese tail attachment guard (carries over DRIFT v0.3.2 fixes including そう/い/verbs/かも)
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

function _polishRichScene(world, scene) {
  const turns = (scene.turns || []).map((t) => {
    if (t.speakerIdx < 0) {
      return {
        speakerIdx: -1,
        text: '……',
        pauseBefore: Math.max(0.6, Math.min(6.0, Number(t.pauseBefore) || 3.4)),
        pace: 'slow',
        poseHint: 'sit',
        emotion: 'calm',
        whisper: true,
      };
    }
    const idx = Math.max(0, Math.min(2, Math.trunc(Number(t.speakerIdx) || 0)));
    const r = world.residents[idx] || world.residents[0];
    const clean = sanitizeJargon(applyChildSafe(String(t.text || '').trim(), r.age));
    return {
      speakerIdx: idx,
      text: clean,
      pauseBefore: Math.max(0, Math.min(4.0, Number(t.pauseBefore) || 0.55)),
      pace: ['quick', 'normal', 'slow'].includes(t.pace) ? t.pace : 'normal',
      poseHint: ['idle', 'sit', 'sip', 'lookup', 'sleep'].includes(t.poseHint) ? t.poseHint : 'sit',
      emotion: ['warm', 'calm', 'curious', 'smile', 'uneasy', 'shy'].includes(t.emotion) ? t.emotion : 'calm',
      whisper: Boolean(t.whisper),
    };
  }).filter((t) => t.speakerIdx < 0 || t.text.length > 0);

  const relUp = scene.relationUpdate
    ? {
        tensionDelta: Number(scene.relationUpdate.tensionDelta) || 0,
        note: sanitizeJargon(String(scene.relationUpdate.note || '').trim().slice(0, 48)),
        pair: Array.isArray(scene.relationUpdate.pair) ? scene.relationUpdate.pair.slice(0, 2) : null,
        unresolvedThread: scene.relationUpdate.unresolvedThread || null,
      }
    : null;

  return {
    source: scene.source || 'offline-drama',
    dramaId: scene.dramaId || '',
    topic: sanitizeJargon(String(scene.topic || '')),
    eventId: scene.eventId ?? EVENT_IDS.warm_agreement,
    turns: turns.slice(0, 9),
    relationUpdate: relUp,
  };
}

export function composeOfflineScene(world, trigger = { kind: 'atmosphere' }, topicObj = null, recentDramaIds = []) {
  const raw = composeOfflineRichScene(world, trigger, topicObj, recentDramaIds);
  return _polishRichScene(world, raw);
}

function _holdDurationForTurn(turn) {
  const len = (turn.text || '').length;
  if (turn.pace === 'quick') {
    return Math.max(1.5, Math.min(2.4, 1.2 + len * 0.055));
  }
  if (turn.pace === 'slow') {
    return Math.max(4.8, Math.min(6.8, 3.6 + len * 0.095));
  }
  return Math.max(3.3, Math.min(5.4, 2.3 + len * 0.085));
}

export class EngawaConversationDirector {
  constructor(topicBank, opts = {}) {
    this.topicBank = topicBank;
    this.onTurn = opts.onTurn || (() => {});
    this.onSilence = opts.onSilence || (() => {});
    this.onSceneComplete = opts.onSceneComplete || (() => {});
    this.queue = [];
    this.pendingTurn = null;
    this.pauseWaitTimer = 0;
    this.turnTimer = 0;
    this.pauseTimer = 2.0;
    this.recentWords = [];
    this.recentDramaIds = [];
    this.history = []; // last 36 lines
    this.fetching = false;
    this.prefetchedScene = null;
    this.prefetchPromise = null;
    this.offeringSeq = 0;
    this.sceneCount = 0;
    this.apiSceneCounter = 0;
    this.lastWasNews = false;
    this.lastSceneSource = 'offline-drama';
    this.activeSceneTopic = '';
    this.activeSceneDramaId = '';
    this.activeRelationUpdate = null;
    this.lastEmittedEntry = null;
    this.lastIntent = '';
  }

  restoreHistory(lines) {
    if (Array.isArray(lines)) {
      this.history = lines.slice(-36);
    }
  }

  interruptForOffering() {
    this.offeringSeq += 1;
    this.queue.length = 0;
    this.pendingTurn = null;
    this.pauseWaitTimer = 0;
    this.prefetchedScene = null;
    this.activeRelationUpdate = null;
    this.activeSceneDramaId = '';
    this.lastIntent = '';
    this.turnTimer = 0;
    this.pauseTimer = Math.min(this.pauseTimer, 1.0);
  }

  _rememberDrama(dramaId) {
    if (!dramaId) return;
    this.recentDramaIds.unshift(dramaId);
    if (this.recentDramaIds.length > 12) this.recentDramaIds.length = 12;
  }

  _chooseNextTrigger(world) {
    const finish = (tr) => {
      this.lastIntent = tr.kind;
      return tr;
    };
    if (world.pendingTrigger) {
      const tr = world.pendingTrigger;
      world.pendingTrigger = null;
      this.lastWasNews = false;
      return finish(tr);
    }
    if (world.isAllAsleep()) {
      this.lastWasNews = false;
      return finish({ kind: 'sleep_mumble' });
    }
    if (world.memoText && !world.memoRead && world.memoTimer > 4) {
      this.lastWasNews = false;
      return finish({ kind: 'offering_memo', memo: world.memoText });
    }

    this.sceneCount += 1;
    const rel = world.relation || { stage: 'calm', tension: 0.1, scenesInStage: 0, unresolvedThreads: [] };
    const roll = world.rng();
    const prevWasTense = this.lastIntent === 'friction' || this.lastIntent === 'rift';

    // 1. Relation lifecycle priority (with organic 3rd-person mediator reconciliation & breathing room)
    if (rel.stage === 'mending') {
      this.lastWasNews = false;
      return finish({ kind: 'mending' });
    }
    if (rel.stage === 'rift') {
      const sis = rel.scenesInStage || 0;
      if (sis >= 1 && roll < (sis >= 2 ? 0.85 : 0.55)) {
        this.lastWasNews = false;
        return finish({ kind: 'mending' });
      }
      if (!prevWasTense && roll < 0.70) {
        this.lastWasNews = false;
        return finish({ kind: 'rift' });
      }
    }
    if (rel.stage === 'friction' && !prevWasTense && roll < 0.38) {
      this.lastWasNews = false;
      return finish({ kind: 'friction' });
    }

    // 2. Aged unresolved thread callback
    if (Array.isArray(rel.unresolvedThreads) && rel.unresolvedThreads.some((t) => (t.ageScenes || 0) >= 1) && roll < 0.30) {
      const thread = world.consumeUnresolvedThread();
      if (thread) {
        this.lastWasNews = false;
        return finish({ kind: 'thread_callback', thread });
      }
    }

    // 3. Occasional organic value friction while calm (never back-to-back)
    if (rel.stage === 'calm' && !prevWasTense && this.sceneCount >= 2 && roll < 0.24) {
      this.lastWasNews = false;
      return finish({ kind: 'friction' });
    }

    // 4. News capped ~30-35%, never back-to-back
    if (!this.lastWasNews && roll < 0.56) {
      const topic = this.topicBank.pickTopic(world.season, this.recentWords, world.rng);
      if (topic && topic.word) {
        this.recentWords.unshift(topic.word);
        if (this.recentWords.length > 8) this.recentWords.length = 8;
        this.lastWasNews = true;
        return finish({ kind: 'daily_word', topic });
      }
    }

    // 5. Everyday variety mix (solo monologue / duo + late join / memory / slice)
    this.lastWasNews = false;
    const vRoll = world.rng();
    if (vRoll < 0.18) return finish({ kind: 'solo_monologue' });
    if (vRoll < 0.42) return finish({ kind: 'duo_plus_late_join' });
    if (world.memories.length > 0 && vRoll < 0.58) return finish({ kind: 'memory_callback' });
    return finish({ kind: 'slice' });
  }

  _canUseOnline(world, tr, aiConfig) {
    if (!aiConfig || !aiConfig.apiKey) return false;
    if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) return false;
    if (world.isAllAsleep() || tr.kind === 'sleep_mumble' || tr.kind === 'solo_monologue') return false;
    return true;
  }

  async _fetchOnlineScene(world, tr, topicObj, aiConfig) {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 11000);
    try {
      const snap = world.getSnapshot();
      const rel = snap.relation || { stage: 'calm', riftPair: [0, 1], riftTopic: '', notes: [], unresolvedThreads: [] };
      const pairNames = Array.isArray(rel.riftPair)
        ? rel.riftPair.map((i) => snap.residents[i]?.name || '').filter(Boolean)
        : [];
      const res = await fetch('/api/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          api_key: aiConfig.apiKey,
          model: aiConfig.model || 'gemini-4-hydrogen',
          scene_intent: tr.kind,
          trigger: tr.kind,
          topic_word: topicObj?.word || tr.memo || tr.thread?.topic || '',
          topic_angle: topicObj?.angle || tr.thread?.angle || '',
          topic_tag: topicObj?.tag || tr.thread?.tag || '',
          season: snap.seasonName,
          phase: snap.phaseLabel,
          weather: snap.weatherName,
          tea_active: snap.teaTimer > 2,
          memo_text: snap.memoText || '',
          recent_lines: this.history.slice(-8).map((h) => `${h.speakerName}「${h.text}」`),
          relation: {
            stage: rel.stage,
            rift_pair_names: pairNames,
            rift_topic: rel.riftTopic || '',
            recent_notes: (rel.notes || []).slice(0, 4).map((n) => n.text),
            unresolved_threads: (rel.unresolvedThreads || []).slice(0, 3).map((t) => t.topic),
          },
          residents: snap.residents.map((r) => ({
            idx: r.idx,
            name: r.name,
            age: r.age,
            sex: r.sex,
            archetype: r.archetypeLabel,
            persona_trait: r.personaTrait || '',
            clash_tendency: r.clashTendency || '',
            speech_habit: r.speechHabit || '',
            pet_peeve: r.petPeeve || '',
            mood: r.gutTone > 0.2 ? '穏やかで上機嫌' : r.gutTone < -0.2 ? '少しもの思い' : '落ち着いている',
            drowsiness: r.drowsiness,
            spot_area: r.spot || '',
          })),
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data.turns) || data.turns.length < 2) return null;
      const turns = data.turns.slice(0, 9).map((t) => {
        const rawIdx = Math.trunc(Number(t.speaker_idx));
        if (rawIdx === -1) {
          return {
            speakerIdx: -1,
            text: '……',
            pauseBefore: Math.max(1.2, Math.min(5.2, Number(t.pause_before) || 3.2)),
            pace: 'slow',
            poseHint: 'sit',
            emotion: 'calm',
            whisper: true,
          };
        }
        const idx = Math.max(0, Math.min(2, Number.isFinite(rawIdx) ? rawIdx : 0));
        return {
          speakerIdx: idx,
          text: String(t.text || '').trim(),
          pauseBefore: Math.max(0, Math.min(3.0, Number(t.pause_before) || 0.6)),
          pace: ['quick', 'normal', 'slow'].includes(t.pace) ? t.pace : 'normal',
          poseHint: ['idle', 'sit', 'sip', 'lookup'].includes(t.pose_hint) ? t.pose_hint : 'idle',
          emotion: ['warm', 'calm', 'curious', 'smile', 'uneasy', 'shy'].includes(t.emotion) ? t.emotion : 'calm',
          whisper: Boolean(t.whisper),
        };
      });
      const td = Number(data.tension_delta);
      const rawNote = String(data.relation_note || '').trim();
      const rawThread = String(data.unresolved_thread || '').trim();
      return _polishRichScene(world, {
        source: data.source || 'gemini-byok',
        dramaId: '',
        topic: topicObj?.word || tr.memo || tr.thread?.topic || '',
        eventId: td >= 0.12 ? EVENT_IDS.mild_disagree : td <= -0.15 ? EVENT_IDS.warm_agreement : EVENT_IDS.sea_breeze,
        turns,
        relationUpdate: (rawNote || rawThread || (Number.isFinite(td) && td !== 0)) ? {
          tensionDelta: Number.isFinite(td) ? Math.max(-0.45, Math.min(0.45, td)) : 0,
          note: rawNote,
          pair: rel.riftPair,
          unresolvedThread: rawThread ? {
            topic: rawThread.slice(0, 22),
            angle: `さっき言い残した「${rawThread.slice(0, 18)}」の話`,
            speakerIdx: 0,
            tag: 'daily',
          } : null,
        } : null,
      });
    } catch (_) {
      return null;
    } finally {
      clearTimeout(tid);
    }
  }

  _maybePrefetch(world, aiConfig) {
    if (this.prefetchedScene || this.prefetchPromise) return;
    if (world.isAllAsleep() || world.pendingTrigger) return;
    if (!aiConfig || !aiConfig.apiKey) return;
    if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) return;

    const seq = this.offeringSeq;
    const nextTr = this._chooseNextTrigger(world);
    if (!this._canUseOnline(world, nextTr, aiConfig)) return;
    this.apiSceneCounter += 1;
    const casual = ['slice', 'duo_plus_late_join', 'daily_word', 'memory_callback'].includes(nextTr.kind);
    if (casual && this.apiSceneCounter % 3 === 2) {
      this.prefetchedScene = composeOfflineScene(world, nextTr, nextTr.topic || null, this.recentDramaIds);
      return;
    }

    this.prefetchPromise = this._fetchOnlineScene(world, nextTr, nextTr.topic || null, aiConfig)
      .then((sc) => {
        if (seq !== this.offeringSeq) return;
        this.prefetchedScene = sc || composeOfflineScene(world, nextTr, nextTr.topic || null, this.recentDramaIds);
      })
      .finally(() => {
        if (seq === this.offeringSeq) this.prefetchPromise = null;
      });
  }

  async _startNextScene(world, aiConfig) {
    if (this.prefetchedScene && !world.pendingTrigger && !world.isAllAsleep()) {
      const sc = this.prefetchedScene;
      this.prefetchedScene = null;
      this._activateScene(world, sc, false);
      return;
    }

    const tr = this._chooseNextTrigger(world);
    const topicObj = tr.topic || null;
    const quietTrigger = tr.kind === 'sleep_mumble' || world.isAllAsleep();
    let scene = null;

    if (this._canUseOnline(world, tr, aiConfig)) {
      this.apiSceneCounter += 1;
      const casual = ['slice', 'duo_plus_late_join', 'daily_word', 'memory_callback'].includes(tr.kind);
      const interleaveOffline = casual && this.apiSceneCounter % 3 === 2;
      if (!interleaveOffline) {
        this.fetching = true;
        const seq = this.offeringSeq;
        try {
          const online = await this._fetchOnlineScene(world, tr, topicObj, aiConfig);
          if (seq !== this.offeringSeq) return;
          scene = online;
        } finally {
          this.fetching = false;
        }
      }
    }

    if (!scene || scene.turns.length === 0) {
      scene = composeOfflineScene(world, tr, topicObj, this.recentDramaIds);
    }

    this._activateScene(world, scene, quietTrigger);
  }

  _activateScene(world, scene, quietTrigger) {
    this.lastSceneSource = scene.source;
    this.activeSceneTopic = scene.topic || '';
    this.activeSceneDramaId = scene.dramaId || '';
    this.activeRelationUpdate = quietTrigger ? null : scene.relationUpdate;
    this.queue = scene.turns.slice();
    this.pendingTurn = null;
    this.pauseWaitTimer = 0;
    this.turnTimer = 0.05;

    world.recordCollectiveEvent(scene.eventId, 1);
    if (!quietTrigger) {
      const speakers = new Set(scene.turns.filter((t) => t.speakerIdx >= 0).map((t) => t.speakerIdx));
      for (const r of world.residents) {
        if (!speakers.has(r.idx)) r.riverbed.recordEvent(world.epoch, EVENT_IDS.left_out_briefly, 1);
        else r.riverbed.recordEvent(world.epoch, EVENT_IDS.chimed_in, 1);
      }
      const spArr = Array.from(speakers);
      if (spArr.length >= 2) world.shiftAffinity(spArr[0], spArr[1], 0.03);
      if (spArr.length >= 3) world.shiftAffinity(spArr[1], spArr[2], 0.03);
    }
  }

  _finishScene(world) {
    if (this.activeSceneDramaId) this._rememberDrama(this.activeSceneDramaId);
    if (this.activeRelationUpdate && !world.isAllAsleep()) {
      const ru = this.activeRelationUpdate;
      if (ru.tensionDelta !== 0 || ru.note) {
        world.applyRelationShift(ru.tensionDelta || 0, {
          pair: ru.pair,
          topic: this.activeSceneTopic,
          note: ru.note,
          forceMending: (ru.tensionDelta || 0) <= -0.18,
        });
      }
      if (ru.unresolvedThread) world.pushUnresolvedThread(ru.unresolvedThread);
    }
    if (!world.isAllAsleep()) {
      world.ageUnresolvedThreads();
      world.relation.scenesInStage = (world.relation.scenesInStage || 0) + 1;
    }
    this.activeRelationUpdate = null;
    this.activeSceneDramaId = '';
    const relStage = world.relation?.stage || 'calm';
    this.pauseTimer = world.isAllAsleep()
      ? (38 + world.rng() * 20)
      : relStage === 'rift'
        ? (9.0 + world.rng() * 5.0)
        : (6.5 + world.rng() * 4.5);
    this.onSceneComplete(this.lastEmittedEntry);
  }

  _emitTurn(world, turn) {
    if (turn.speakerIdx < 0) {
      world.activeSpeakerIdx = -1;
      this.onSilence(turn, world.relation);
      this.turnTimer = Math.max(2.2, Math.min(5.2, turn.pauseBefore || 3.4));
      return;
    }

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
      whisper: Boolean(turn.whisper),
      emotion: turn.emotion || 'calm',
      pace: turn.pace || 'normal',
    };
    this.lastEmittedEntry = entry;
    this.history.push(entry);
    if (this.history.length > 36) this.history.shift();
    this.onTurn(entry, turn);
    this.turnTimer = _holdDurationForTurn(turn);
  }

  step(dtSec, world, aiConfig, paused = false) {
    if (paused || this.fetching) return;

    // Breathing pause before a spoken line
    if (this.pendingTurn) {
      this.pauseWaitTimer -= dtSec;
      if (this.pauseWaitTimer > 0.35) {
        world.activeSpeakerIdx = -1;
      }
      if (this.pauseWaitTimer <= 0) {
        const next = this.pendingTurn;
        this.pendingTurn = null;
        this._emitTurn(world, next);
        if (this.queue.length === 2) {
          this._maybePrefetch(world, aiConfig);
        }
        if (this.queue.length === 0) {
          this._finishScene(world);
        }
      }
      return;
    }

    if (this.queue.length > 0) {
      this.turnTimer -= dtSec;
      if (this.turnTimer <= 0) {
        const next = this.queue.shift();
        if (next.speakerIdx < 0) {
          this._emitTurn(world, next);
          if (this.queue.length === 0) this._finishScene(world);
          return;
        }
        const pre = Math.max(0, Math.min(2.2, Number(next.pauseBefore) || 0));
        if (pre >= 0.25) {
          this.pendingTurn = next;
          this.pauseWaitTimer = pre;
          world.activeSpeakerIdx = -1;
          return;
        }
        this._emitTurn(world, next);
        if (this.queue.length === 2) {
          this._maybePrefetch(world, aiConfig);
        }
        if (this.queue.length === 0) {
          this._finishScene(world);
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

// ENGAWA v0.1 — Pure Deterministic Fixed-Point Riverbed Engine & 3-Person Seaside Veranda World
// Zero DOM dependencies. Shared elevation function guarantees exact grounding of props and residents.

export const RB_D = 6;
export const RB_R = 4;
export const RB_SIZE = RB_D * RB_R; // 24
export const RB_SCALE = 65536; // 2^16
export const RB_HORIZON = 64;
export const RB_LAMBDA = 0.08;
export const RB_EPOCH_SEC = 900; // 15 min logical epoch (accelerated softly on away/day skips)

export const EVENT_IDS = {
  warm_agreement: 0,
  gentle_tease: 1,
  quiet_silence: 2,
  tea_shared: 3,
  wind_chime: 4,
  rain_shelter: 5,
  sunset_watch: 6,
  night_fire: 7,
  memo_read: 8,
  news_spark: 9,
  left_out_briefly: 10,
  chimed_in: 11,
  sea_breeze: 12,
  morning_sun: 13,
  mild_disagree: 14,
  laughter: 15,
};

// Precomputed fixed-point decay table alpha_tau = round(2^16 * (1 - 0.08)^tau)
export const ALPHA_TABLE = new Int32Array(RB_HORIZON);
for (let t = 0; t < RB_HORIZON; t++) {
  ALPHA_TABLE[t] = Math.round(RB_SCALE * Math.pow(1 - RB_LAMBDA, t));
}

// Fixed integer update matrices G_int(k) in Z^(6x4) (stored row-major length 24)
// Rows represent latent axes: [warmth, curiosity, sociability, calm, playfulness, wistfulness]
export const G_INT = Array.from({ length: 16 }, (_, k) => {
  const m = new Int32Array(RB_SIZE);
  const raw = [
    // 0: warm_agreement
    [4200, 1200, 800, 0,   600, 1800, 200, 0,   3800, 900, 600, 0,   2400, 400, 0, 0,    1200, 600, 0, 0,    -800, -200, 0, 0],
    // 1: gentle_tease
    [1200, 600, 400, 0,    2200, 900, 400, 0,   3200, 1200, 600, 0, -1400, -400, 0, 0,  4600, 1400, 800, 0,  -900, -300, 0, 0],
    // 2: quiet_silence
    [400, 0, 0, 400,       -600, 0, 0, 200,     -1600, 0, 0, -600,  4800, 1200, 0, 800, -1200, 0, 0, -400,  1800, 600, 0, 600],
    // 3: tea_shared
    [5200, 1400, 0, 800,   600, 200, 0, 0,      3400, 1000, 400, 0,  4200, 1000, 0, 600, 800, 400, 0, 0,     400, 200, 0, 0],
    // 4: wind_chime
    [1000, 0, 0, 600,      2800, 400, 0, 1200,  800, 0, 0, 400,      4400, 800, 0, 1400, 1400, 0, 0, 600,    2600, 400, 0, 1200],
    // 5: rain_shelter
    [1800, 800, 0, 800,    800, 0, 0, 400,      2600, 900, 0, 600,   3600, 800, 0, 1200, -800, 0, 0, -400,   2800, 600, 0, 1000],
    // 6: sunset_watch
    [2200, 400, 0, 1000,   600, 0, 0, 400,      1200, 200, 0, 400,   3800, 800, 0, 1200, -600, 0, 0, -200,   4200, 800, 0, 1400],
    // 7: night_fire
    [4600, 1200, 0, 1200,  1000, 400, 0, 600,   2800, 800, 0, 800,   3400, 600, 0, 1000, 600, 200, 0, 200,   2600, 600, 0, 1000],
    // 8: memo_read
    [2000, 600, 1400, 0,   4800, 1200, 2200, 0, 2800, 800, 1200, 0, -400, 0, 200, 0,    2200, 600, 1000, 0,  1600, 400, 800, 0],
    // 9: news_spark
    [400, 200, 400, 0,     5400, 1600, 1800, 0, 2600, 800, 1000, 0, -800, -200, 0, 0,   2400, 600, 800, 0,   800, 200, 400, 0],
    // 10: left_out_briefly
    [-1400, -400, 0, 0,    -400, 0, 0, 0,       -2600, -800, -400,0, 1200, 200, 0, 400,  -1600, -400, 0, 0,  2600, 800, 0, 600],
    // 11: chimed_in
    [2200, 800, 600, 0,    2400, 800, 400, 0,   3800, 1200, 800, 0, -200, 0, 0, 0,      2000, 600, 400, 0,   -1000, -200, 0, 0],
    // 12: sea_breeze
    [1200, 0, 0, 800,      1400, 0, 0, 600,     600, 0, 0, 200,      3800, 600, 0, 1200, 1000, 0, 0, 400,    1200, 0, 0, 600],
    // 13: morning_sun
    [2400, 400, 0, 1000,   2200, 400, 0, 800,   2000, 400, 0, 600,   1400, 400, 0, 600,  2600, 400, 0, 800,   -1200, -200, 0, -400],
    // 14: mild_disagree
    [-1600, -600, 0, 0,    2800, 800, 400, 0,   -800, -200, 0, 0,   -1200, -400, 0, 0,  400, 200, 0, 0,     1400, 400, 0, 0],
    // 15: laughter
    [4800, 1600, 1000, 0,  1800, 600, 400, 0,   4400, 1400, 800, 0, 600, 200, 0, 0,     5200, 1600, 800, 0, -2200, -600, 0, 0],
  ][k];
  for (let i = 0; i < RB_SIZE; i++) m[i] = raw[i];
  return m;
});

// Symmetric truncation toward zero — NEVER use bitwise shift on negative integers
export function truncDecay(alpha, val) {
  if (val === 0 || alpha === 0) return 0;
  const prod = Math.abs(alpha) * Math.abs(val);
  const q = Math.trunc(prod / RB_SCALE);
  return (alpha < 0) !== (val < 0) ? -q : q;
}

export class RiverbedState {
  constructor() {
    this.log = new Map(); // key `${epoch}:${eventId}` -> integer count
  }

  recordEvent(epoch, eventId, count = 1) {
    const e = Math.trunc(epoch);
    const k = Math.trunc(eventId);
    const c = Math.trunc(count);
    if (k < 0 || k >= 16 || c <= 0) return;
    const key = `${e}:${k}`;
    this.log.set(key, (this.log.get(key) || 0) + c);
  }

  gc(currentEpoch) {
    const minEpoch = Math.trunc(currentEpoch) - RB_HORIZON + 1;
    for (const key of Array.from(this.log.keys())) {
      const e = Number(key.slice(0, key.indexOf(':')));
      if (e < minEpoch) this.log.delete(key);
    }
  }

  evaluate(currentEpoch) {
    const W = Math.trunc(currentEpoch);
    this.gc(W);
    const buckets = Array.from({ length: RB_HORIZON }, () => new Float64Array(RB_SIZE));
    for (const [key, count] of this.log.entries()) {
      const sep = key.indexOf(':');
      const e = Number(key.slice(0, sep));
      const k = Number(key.slice(sep + 1));
      const tau = W - e;
      if (tau < 0 || tau >= RB_HORIZON) continue;
      const g = G_INT[k];
      const b = buckets[tau];
      for (let i = 0; i < RB_SIZE; i++) {
        b[i] += g[i] * count;
      }
    }
    const S = new Int32Array(RB_SIZE);
    for (let tau = 0; tau < RB_HORIZON; tau++) {
      const a = ALPHA_TABLE[tau];
      const b = buckets[tau];
      for (let i = 0; i < RB_SIZE; i++) {
        const v = Math.trunc(b[i]);
        if (v !== 0) S[i] += truncDecay(a, v);
      }
    }
    return S;
  }

  static dequantize(S) {
    const out = new Float32Array(RB_SIZE);
    for (let i = 0; i < RB_SIZE; i++) out[i] = S[i] / RB_SCALE;
    return out;
  }

  // Asymmetric bedrock response: z = tanh(W0 * p + b0 + alpha_S * S_bar * u(p))
  static computeResponse(S, p, bedrock) {
    const sBar = RiverbedState.dequantize(S);
    const wu = bedrock.wu; // 4x4 flattened
    const uRaw = new Float32Array(RB_R);
    let normSq = 0;
    for (let j = 0; j < RB_R; j++) {
      let acc = 0;
      for (let c = 0; c < RB_R; c++) acc += wu[j * RB_R + c] * (p[c] || 0);
      uRaw[j] = acc;
      normSq += acc * acc;
    }
    const denom = Math.sqrt(normSq + 0.04);
    const u = new Float32Array(RB_R);
    for (let j = 0; j < RB_R; j++) u[j] = uRaw[j] / denom;

    const z = new Float32Array(RB_D);
    for (let r = 0; r < RB_D; r++) {
      let sum = bedrock.b0[r];
      for (let c = 0; c < RB_R; c++) {
        sum += bedrock.w0[r * RB_R + c] * (p[c] || 0);
        sum += bedrock.alphaS * sBar[r * RB_R + c] * u[c];
      }
      z[r] = Math.tanh(sum);
    }
    return z;
  }

  serialize() {
    const entries = [];
    for (const [k, v] of this.log.entries()) entries.push([k, v]);
    entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    return entries;
  }

  static deserialize(entries) {
    const rb = new RiverbedState();
    if (Array.isArray(entries)) {
      for (const pair of entries) {
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        const [k, v] = pair;
        if (typeof k === 'string' && /^\-?\d+:\d+$/.test(k) && Number.isFinite(v) && v > 0) {
          rb.log.set(k, Math.trunc(v));
        }
      }
    }
    return rb;
  }
}

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SEASON_NAMES = ['', '春', '夏', '秋', '冬'];
export const WEATHER_NAMES = ['晴れ', '薄曇り', '通り雨', '夕凪'];

export function describeTimePhase(daySeconds) {
  const hr = (((Number(daySeconds) || 0) / 3600) % 24 + 24) % 24;
  if (hr < 5.5) return { key: 'night', label: '深夜', night: 0.92, twilight: 0 };
  if (hr < 7.5) return { key: 'dawn', label: '朝ぼらけ', night: 0.25, twilight: 0.85 };
  if (hr < 11.5) return { key: 'morning', label: '朝', night: 0, twilight: 0 };
  if (hr < 15.8) return { key: 'afternoon', label: '昼下がり', night: 0, twilight: 0 };
  if (hr < 18.6) return { key: 'dusk', label: '夕暮れ', night: 0.22, twilight: 0.92 };
  if (hr < 21.0) return { key: 'evening', label: '宵', night: 0.72, twilight: 0.25 };
  return { key: 'night', label: '夜', night: 0.94, twilight: 0 };
}

export const ARCHETYPES = [
  {
    key: 'calm',
    label: '穏やか',
    desc: '波の音や季節の匂いに敏感で、場をそっと和ませる。',
    talkWeight: 0.95,
    bedrock: {
      alphaS: 0.42,
      b0: [0.35, 0.05, 0.15, 0.55, -0.05, 0.10],
      w0: [0.3, 0.1, 0.0, 0.2,  0.1, 0.2, 0.0, 0.1,  0.2, 0.1, 0.1, 0.0,  0.4, 0.1, 0.0, 0.3,  0.1, 0.2, 0.0, 0.0,  0.0, 0.0, 0.1, 0.2],
      wu: [0.9, 0.1, 0.0, 0.2,  0.1, 0.8, 0.1, 0.1,  0.0, 0.2, 0.7, 0.1,  0.2, 0.1, 0.1, 0.9],
    },
  },
  {
    key: 'curious',
    label: '好奇心',
    desc: '町から届く噂やメモの言葉に真っ先に目を輝かせる。',
    talkWeight: 1.25,
    bedrock: {
      alphaS: 0.48,
      b0: [0.20, 0.62, 0.42, -0.10, 0.35, -0.15],
      w0: [0.2, 0.3, 0.2, 0.0,  0.4, 0.4, 0.3, 0.1,  0.3, 0.2, 0.3, 0.0,  0.0, 0.0, 0.0, 0.2,  0.3, 0.3, 0.2, 0.0,  -0.1, 0.0, 0.0, 0.1],
      wu: [0.7, 0.3, 0.2, 0.0,  0.3, 0.9, 0.4, 0.1,  0.2, 0.4, 0.9, 0.1,  0.0, 0.1, 0.1, 0.7],
    },
  },
  {
    key: 'quiet',
    label: '寡黙',
    desc: '多くは語らないけれど、ふと核心をつく短い一言を落とす。',
    talkWeight: 0.58,
    bedrock: {
      alphaS: 0.55,
      b0: [0.05, 0.12, -0.35, 0.65, -0.25, 0.35],
      w0: [0.1, 0.0, 0.0, 0.2,  0.1, 0.2, 0.1, 0.3,  -0.1, 0.0, 0.1, 0.0, 0.4, 0.1, 0.0, 0.5,  -0.1, 0.0, 0.0, 0.0,  0.1, 0.0, 0.1, 0.4],
      wu: [0.6, 0.0, 0.0, 0.4,  0.1, 0.7, 0.2, 0.2,  0.0, 0.1, 0.6, 0.2,  0.3, 0.1, 0.0, 0.95],
    },
  },
  {
    key: 'caring',
    label: '世話焼き',
    desc: 'お茶の温かさや雨宿りにいち早く気づき、皆を気にかける。',
    talkWeight: 1.12,
    bedrock: {
      alphaS: 0.44,
      b0: [0.58, 0.10, 0.46, 0.25, 0.15, -0.08],
      w0: [0.4, 0.2, 0.1, 0.3,  0.1, 0.2, 0.2, 0.1,  0.4, 0.2, 0.2, 0.1,  0.2, 0.1, 0.0, 0.2,  0.2, 0.1, 0.0, 0.0,  -0.1, 0.0, 0.0, 0.1],
      wu: [0.95, 0.1, 0.2, 0.2, 0.1, 0.7, 0.2, 0.1,  0.2, 0.2, 0.85, 0.1, 0.2, 0.1, 0.1, 0.8],
    },
  },
  {
    key: 'dreamer',
    label: '夢想家',
    desc: '雲や星、言葉の裏側から小さな物語を膨らませるのが好き。',
    talkWeight: 1.0,
    bedrock: {
      alphaS: 0.52,
      b0: [0.18, 0.45, 0.08, 0.30, 0.22, 0.42],
      w0: [0.1, 0.2, 0.1, 0.2,  0.3, 0.4, 0.2, 0.3,  0.1, 0.1, 0.1, 0.1,  0.2, 0.1, 0.0, 0.4,  0.2, 0.2, 0.1, 0.1,  0.2, 0.2, 0.2, 0.4],
      wu: [0.7, 0.2, 0.1, 0.3,  0.2, 0.85, 0.2, 0.4, 0.1, 0.2, 0.75, 0.2, 0.2, 0.2, 0.1, 0.9],
    },
  },
  {
    key: 'breezy',
    label: '飄々',
    desc: '肩の力が抜けていて、ちょっとした軽口で空気をほどく。',
    talkWeight: 1.15,
    bedrock: {
      alphaS: 0.40,
      b0: [0.24, 0.28, 0.30, 0.10, 0.58, -0.25],
      w0: [0.2, 0.3, 0.1, 0.1,  0.2, 0.2, 0.2, 0.1,  0.3, 0.3, 0.2, 0.0,  0.1, 0.1, 0.0, 0.1,  0.5, 0.3, 0.2, 0.2,  -0.2, -0.1, 0.0, 0.0],
      wu: [0.8, 0.2, 0.1, 0.1,  0.2, 0.75, 0.2, 0.2, 0.2, 0.3, 0.85, 0.1, 0.1, 0.1, 0.1, 0.75],
    },
  },
];

const FEMALE_NAMES = [
  'ハルカ', 'ミナモ', 'コハク', 'スズネ', 'アカリ', 'ヒヨリ', 'ノドカ', 'ツムギ',
  'ユズハ', 'ナギサ', 'ミサキ', 'カエデ', 'ホノカ', 'サヤカ', 'チドリ', 'フウカ',
  'マホ', 'シオリ',
];
const MALE_NAMES = [
  'ソウスケ', 'ハヤテ', 'レン', 'アオバ', 'ミチル', 'ナギ', 'コウヘイ', 'タクト',
  'イオリ', 'シンヤ', 'マコト', 'ケイ', 'ツバサ', 'ヨウヘイ', 'リク', 'ユウマ',
  'トモル', 'ハルキ',
];

const AGE_BRACKETS = [
  { key: 'child', min: 8, max: 13 },
  { key: 'youth', min: 18, max: 25 },
  { key: 'adult', min: 29, max: 44 },
  { key: 'elder', min: 58, max: 73 },
];

export function ageBracketOf(age) {
  if (age < 15) return 'child';
  if (age < 27) return 'youth';
  if (age < 52) return 'adult';
  return 'elder';
}

// Single source of truth for the seaside cove elevation shared by terrain mesh, props & residents
export function terrainHeightAt(x, z) {
  // Oval coastal headland centered slightly back around (0, -2.5), sloping smoothly to sandy cove at +z
  const dx = x / 11.8;
  const dz = (z + 1.8) / 10.6;
  const r2 = dx * dx + dz * dz;
  const ridge = Math.exp(-Math.pow((x + 1.2) / 9.2, 2) - Math.pow((z + 7.2) / 5.4, 2)) * 2.15;
  const westKnoll = Math.exp(-Math.pow((x + 7.8) / 5.0, 2) - Math.pow((z + 1.5) / 5.8, 2)) * 0.95;
  const eastKnoll = Math.exp(-Math.pow((x - 8.2) / 4.8, 2) - Math.pow((z + 2.2) / 5.6, 2)) * 0.85;
  const padFlat = Math.exp(-Math.pow((x - 0.0) / 7.2, 2) - Math.pow((z - 0.2) / 5.6, 2));
  const undul = (Math.sin(x * 0.34) * Math.cos(z * 0.31) * 0.14 + Math.sin(x * 0.18 - z * 0.22) * 0.10) * (1 - padFlat * 0.78);
  const raw = (1.58 - r2 * 1.48) + ridge + westKnoll + eastKnoll + undul;
  // Blend the cottage/table/fire yard smoothly around comfortable veranda ground y ~ 1.05
  const yardTarget = 1.02 + Math.max(0, -(z + 1.0)) * 0.04;
  return raw * (1 - padFlat * 0.72) + yardTarget * (padFlat * 0.72);
}

// Named diorama anchor spots (x, z, seated, faceYaw)
export const SPOTS = {
  engawa_0: { x: -4.85, z: -2.05, yOff: 0.44, seated: true, faceYaw: 0.24, area: 'engawa' },
  engawa_1: { x: -3.55, z: -2.05, yOff: 0.44, seated: true, faceYaw: 0.08, area: 'engawa' },
  engawa_2: { x: -2.25, z: -2.05, yOff: 0.44, seated: true, faceYaw: -0.18, area: 'engawa' },
  table_0:  { x: -1.10, z: 1.15,  yOff: 0.02, seated: true, faceYaw: 1.48, area: 'table' },
  table_1:  { x: 0.20,  z: -0.15, yOff: 0.02, seated: true, faceYaw: 0.0,  area: 'table' },
  table_2:  { x: 1.50,  z: 1.15,  yOff: 0.02, seated: true, faceYaw: -1.48, area: 'table' },
  fire_0:   { x: 3.10,  z: 1.95,  yOff: 0.0,  seated: true, faceYaw: 1.25, area: 'fire' },
  fire_1:   { x: 4.35,  z: 0.30,  yOff: 0.0,  seated: true, faceYaw: 0.05, area: 'fire' },
  fire_2:   { x: 5.55,  z: 1.85,  yOff: 0.0,  seated: true, faceYaw: -1.35, area: 'fire' },
  bench_0:  { x: -3.85, z: 4.15,  yOff: 0.14, seated: true, faceYaw: 0.45, area: 'bench' },
  bench_1:  { x: -2.85, z: 4.25,  yOff: 0.14, seated: true, faceYaw: 0.25, area: 'bench' },
  shore_0:  { x: 0.80,  z: 5.65,  yOff: 0.0,  seated: false, faceYaw: 0.10, area: 'shore' },
  shore_1:  { x: 2.35,  z: 5.35,  yOff: 0.0,  seated: false, faceYaw: -0.35, area: 'shore' },
  garden_0: { x: 3.45,  z: -1.85, yOff: 0.0,  seated: false, faceYaw: -0.55, area: 'garden' },
  chime_0:  { x: -1.45, z: -1.55, yOff: 0.0,  seated: false, faceYaw: -0.75, area: 'engawa' },
};

export function generateRandomTrio(seed = 2027) {
  const rng = mulberry32(seed >>> 0);
  const pickIdx = (len) => Math.floor(rng() * len);
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  // Guarantee mixed sex: at least 1 female (0) and 1 male (1)
  const sexes = shuffle([0, 1, rng() < 0.5 ? 0 : 1]);
  // Guarantee at least 2 distinct age brackets
  const bPool = shuffle(AGE_BRACKETS);
  const chosenBrackets = [bPool[0], bPool[1], AGE_BRACKETS[pickIdx(AGE_BRACKETS.length)]];
  const archPool = shuffle(ARCHETYPES).slice(0, 3);
  const tunicPool = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
  const scarfPool = shuffle([0, 1, 2, 3, 4, 5]);
  const hairPool = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
  const fNames = shuffle(FEMALE_NAMES);
  const mNames = shuffle(MALE_NAMES);
  let fi = 0;
  let mi = 0;

  return [0, 1, 2].map((i) => {
    const sex = sexes[i];
    const br = chosenBrackets[i];
    const age = br.min + Math.floor(rng() * (br.max - br.min + 1));
    const arch = archPool[i];
    const name = sex === 0 ? fNames[fi++] : mNames[mi++];
    const startSpot = [`engawa_0`, `table_1`, `engawa_2`][i];
    const sp = SPOTS[startSpot];
    const baseY = terrainHeightAt(sp.x, sp.z) + sp.yOff;
    return {
      idx: i,
      id: (seed % 1000) * 10 + i + 1,
      name,
      sex,
      age,
      ageBracket: ageBracketOf(age),
      archetypeKey: arch.key,
      archetypeLabel: arch.label,
      archetypeDesc: arch.desc,
      appearanceSeed: Math.floor(rng() * 0xffffff) + 1,
      tunicIdx: tunicPool[i],
      scarfIdx: scarfPool[i],
      hairStyle: hairPool[i],
      spot: startSpot,
      targetSpot: startSpot,
      x: sp.x,
      z: sp.z,
      y: baseY,
      dirX: i === 2 ? -1 : 1,
      pose: sp.seated ? 'sit' : 'idle', // 'idle' | 'walk' | 'sit' | 'sip' | 'lookup'
      poseTimer: 0,
      walkPhase: rng() * 6.28,
      dwellSec: 12 + rng() * 14,
      warmth: 0.68 + rng() * 0.14,
      drowsiness: 0.12 + rng() * 0.16,
      restlessness: 0.25 + rng() * 0.25,
      gutTone: (rng() - 0.45) * 0.4,
      riverbed: new RiverbedState(),
      speaking: false,
    };
  });
}

export class EngawaWorld {
  constructor(seed = 2027, opts = {}) {
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed ^ 0x9e3779b9);
    this.residents = generateRandomTrio(this.seed);
    this.dayCount = 1;
    this.daySeconds = typeof opts.daySeconds === 'number' ? opts.daySeconds : 39600; // 11:00 sunlit late morning
    this.season = opts.season || 1; // 1=春, 2=夏, 3=秋, 4=冬
    this.weather = opts.weather ?? 0; // 0=晴れ, 1=薄曇り, 2=通り雨, 3=夕凪
    this.epoch = opts.epoch ?? 40;
    this.epochAccumSec = 0;
    this.pairAffinity = [0.18, 0.12, 0.16]; // [AB, BC, CA]
    this.teaTimer = 0;
    this.teaCups = 0;
    this.chimeRingTimer = 0;
    this.chimePhase = 0;
    this.memoText = '';
    this.memoTimer = 0;
    this.memoRead = false;
    this.memories = []; // last 12 short memory records
    this.awayStats = { teas: 0, scenes: 0, words: [] };
    this.weatherAutoSec = 140 + this.rng() * 100;
    this.pendingTrigger = null;
    this.activeSpeakerIdx = -1;
    this.elapsedSec = 0;

    // Seed gentle opening Riverbed history so the trio already feels slightly lived-in
    for (const r of this.residents) {
      r.riverbed.recordEvent(this.epoch - 2, EVENT_IDS.morning_sun, 1);
      r.riverbed.recordEvent(this.epoch - 1, EVENT_IDS.sea_breeze, 1);
    }
  }

  getTimePhase() {
    return describeTimePhase(this.daySeconds);
  }

  getPairIndex(a, b) {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    if (lo === 0 && hi === 1) return 0;
    if (lo === 1 && hi === 2) return 1;
    return 2;
  }

  shiftAffinity(a, b, delta) {
    if (a === b) return;
    const idx = this.getPairIndex(a, b);
    this.pairAffinity[idx] = Math.max(-1, Math.min(1, this.pairAffinity[idx] + delta));
  }

  recordCollectiveEvent(eventId, count = 1) {
    for (const r of this.residents) r.riverbed.recordEvent(this.epoch, eventId, count);
  }

  pushMemory(kind, label) {
    const clean = String(label || '').trim().slice(0, 28);
    if (!clean) return;
    this.memories.unshift({ kind, label: clean, day: this.dayCount, season: this.season });
    if (this.memories.length > 12) this.memories.length = 12;
  }

  isFireLit() {
    const ph = this.getTimePhase();
    return ph.night > 0.25 || ph.twilight > 0.35 || this.season === 4 || this.weather === 2;
  }

  assignGathering(groupPrefix, poseOnArrive = 'sit', dwellSec = 24) {
    const taken = [0, 1, 2].map((i) => `${groupPrefix}_${i}`);
    for (let i = 0; i < 3; i++) {
      const r = this.residents[i];
      r.targetSpot = taken[i];
      r.dwellSec = dwellSec + this.rng() * 8;
      if (poseOnArrive === 'sip') r.poseTimer = 5.0;
    }
  }

  // Soft offerings from the quiet observer
  offerTea() {
    this.teaTimer = 78;
    this.teaCups = 3;
    this.recordCollectiveEvent(EVENT_IDS.tea_shared, 1);
    this.shiftAffinity(0, 1, 0.08);
    this.shiftAffinity(1, 2, 0.08);
    this.shiftAffinity(0, 2, 0.08);
    this.assignGathering('table', 'sip', 34);
    for (const r of this.residents) {
      r.warmth = Math.min(1, r.warmth + 0.16);
      r.gutTone = Math.min(1, r.gutTone + 0.22);
    }
    this.pushMemory('tea', '温かいお茶を囲んだ');
    this.pendingTrigger = { kind: 'offering_tea', label: 'お茶' };
  }

  ringWindChime() {
    this.chimeRingTimer = 8.5;
    this.recordCollectiveEvent(EVENT_IDS.wind_chime, 1);
    for (const r of this.residents) {
      r.pose = 'lookup';
      r.poseTimer = 3.2;
      r.gutTone = Math.min(1, r.gutTone + 0.12);
    }
    this.pushMemory('chime', '軒先の風鈴が澄んで鳴った');
    this.pendingTrigger = { kind: 'offering_chime', label: '風鈴' };
  }

  cycleWeather(nextWeather = null) {
    this.weather = typeof nextWeather === 'number'
      ? ((nextWeather % 4) + 4) % 4
      : (this.weather + 1) % 4;
    this.weatherAutoSec = 150 + this.rng() * 90;
    if (this.weather === 2) {
      this.recordCollectiveEvent(EVENT_IDS.rain_shelter, 1);
      this.assignGathering('engawa', 'sit', 38);
      this.pushMemory('weather', '通り雨を縁側でやり過ごした');
    } else if (this.weather === 3) {
      this.daySeconds = Math.max(this.daySeconds, 60000); // golden dusk calm
      this.recordCollectiveEvent(EVENT_IDS.sunset_watch, 1);
      this.assignGathering('bench', 'sit', 28);
      this.residents[2].targetSpot = 'shore_0';
      this.pushMemory('weather', '夕凪の海を眺めた');
    } else if (this.weather === 0) {
      this.recordCollectiveEvent(EVENT_IDS.morning_sun, 1);
      this.pushMemory('weather', '晴れ間が戻った');
    }
    this.pendingTrigger = { kind: 'offering_weather', weather: this.weather, label: WEATHER_NAMES[this.weather] };
    return this.weather;
  }

  placeMemo(text) {
    const clean = String(text || '').trim().replace(/[\r\n\t]+/g, ' ').slice(0, 36);
    if (!clean) return false;
    this.memoText = clean;
    this.memoTimer = 95;
    this.memoRead = false;
    this.recordCollectiveEvent(EVENT_IDS.memo_read, 1);
    this.assignGathering('table', 'sit', 32);
    this.pushMemory('memo', `メモ「${clean}」`);
    this.pendingTrigger = { kind: 'offering_memo', memo: clean };
    return true;
  }

  advanceTimeOfDay() {
    const hr = (this.daySeconds / 3600) % 24;
    if (hr < 11.5) this.daySeconds = 49000; // ~13:36 afternoon
    else if (hr < 15.8) this.daySeconds = 61800; // ~17:10 dusk
    else if (hr < 18.6) this.daySeconds = 74000; // ~20:33 night
    else {
      this.daySeconds = 29400; // ~08:10 morning
      this.dayCount += 1;
      this.epoch += 1;
      this.recordCollectiveEvent(EVENT_IDS.morning_sun, 1);
    }
    const ph = this.getTimePhase();
    if (ph.night > 0.5) {
      this.assignGathering('fire', 'sit', 32);
      this.recordCollectiveEvent(EVENT_IDS.night_fire, 1);
    } else if (ph.twilight > 0.5) {
      this.assignGathering('engawa', 'sit', 26);
      this.recordCollectiveEvent(EVENT_IDS.sunset_watch, 1);
    }
    this.pendingTrigger = { kind: 'atmosphere', phase: ph.key, label: ph.label };
    return ph;
  }

  advanceSeason() {
    this.season = (this.season % 4) + 1;
    this.dayCount += 15;
    this.epoch += 6;
    this.recordCollectiveEvent(EVENT_IDS.sea_breeze, 1);
    this.pushMemory('season', `${SEASON_NAMES[this.season]}の風が吹いた`);
    this.pendingTrigger = { kind: 'atmosphere', season: this.season, label: SEASON_NAMES[this.season] };
    return this.season;
  }

  simulateAwayHours(hours, sampleWords = []) {
    const clamped = Math.max(0, Math.min(72, Number(hours) || 0));
    if (clamped < 0.08) return null;
    const daysAdded = Math.floor(clamped / 6); // 6 real hours = 1 gentle day in terrarium
    const epochStep = Math.max(1, Math.min(32, Math.round(clamped * 1.4)));
    this.daySeconds = (this.daySeconds + clamped * 5400) % 86400;
    this.dayCount += daysAdded;
    this.epoch += epochStep;
    const seasonSteps = Math.floor(clamped / 24);
    if (seasonSteps > 0) this.season = ((this.season - 1 + seasonSteps) % 4) + 1;
    const teas = Math.min(4, Math.max(1, Math.floor(clamped / 2)));
    const usedWords = sampleWords.slice(0, 2);
    for (let t = 0; t < Math.min(3, teas); t++) {
      this.residents[t % 3].riverbed.recordEvent(this.epoch - 1, EVENT_IDS.tea_shared, 1);
    }
    if (usedWords.length > 0) {
      this.recordCollectiveEvent(EVENT_IDS.news_spark, 1);
      this.pushMemory('news', `「${usedWords[0]}」を語り合った`);
    }
    this.awayStats = { teas, scenes: Math.max(1, Math.round(clamped * 2)), words: usedWords };
    return this.awayStats;
  }

  _chooseNextSpotFor(r) {
    if (this.weather === 2) return `engawa_${r.idx}`;
    if (this.teaTimer > 8 || (this.memoTimer > 12 && !this.memoRead)) return `table_${r.idx}`;
    if (this.isFireLit() && this.rng() < 0.72) return `fire_${r.idx}`;
    const choices = [
      `engawa_${r.idx}`,
      `table_${r.idx}`,
      `fire_${r.idx}`,
      r.idx % 2 === 0 ? 'bench_0' : 'bench_1',
      r.idx % 2 === 0 ? 'shore_0' : 'shore_1',
      'garden_0',
      'chime_0',
    ];
    const occupied = new Set(this.residents.filter((o) => o.idx !== r.idx).map((o) => o.targetSpot));
    const free = choices.filter((s) => !occupied.has(s));
    return free[Math.floor(this.rng() * free.length)] || `engawa_${r.idx}`;
  }

  step(dtSec) {
    const dt = Math.max(0, Math.min(0.1, dtSec));
    this.elapsedSec += dt;

    // 1 full terrarium day = ~360 real seconds (calm, observable diurnal cycle)
    this.daySeconds += dt * (86400 / 360);
    if (this.daySeconds >= 86400) {
      this.daySeconds -= 86400;
      this.dayCount += 1;
      if (this.dayCount % 12 === 0) this.season = (this.season % 4) + 1;
    }

    this.epochAccumSec += dt;
    if (this.epochAccumSec >= 75) {
      this.epochAccumSec -= 75;
      this.epoch += 1;
      const ph = this.getTimePhase();
      if (ph.night > 0.5) this.recordCollectiveEvent(EVENT_IDS.night_fire, 1);
      else if (ph.twilight > 0.5) this.recordCollectiveEvent(EVENT_IDS.sunset_watch, 1);
      else this.recordCollectiveEvent(EVENT_IDS.sea_breeze, 1);
    }

    if (this.teaTimer > 0) this.teaTimer = Math.max(0, this.teaTimer - dt);
    if (this.memoTimer > 0) {
      this.memoTimer = Math.max(0, this.memoTimer - dt);
      if (this.memoTimer === 0) this.memoText = '';
    }
    if (this.chimeRingTimer > 0) {
      this.chimeRingTimer = Math.max(0, this.chimeRingTimer - dt);
      this.chimePhase += dt * 9.5;
    } else {
      this.chimePhase += dt * (this.weather === 2 ? 3.8 : 1.7);
    }

    this.weatherAutoSec -= dt;
    if (this.weatherAutoSec <= 0) {
      this.weatherAutoSec = 160 + this.rng() * 110;
      const roll = this.rng();
      const next = roll < 0.52 ? 0 : roll < 0.72 ? 1 : roll < 0.88 ? 2 : 3;
      if (next !== this.weather) {
        this.weather = next;
        if (next === 2) {
          this.recordCollectiveEvent(EVENT_IDS.rain_shelter, 1);
          this.assignGathering('engawa', 'sit', 34);
          this.pendingTrigger = { kind: 'offering_weather', weather: 2, label: WEATHER_NAMES[2] };
        }
      }
    }

    const ph = this.getTimePhase();
    for (const r of this.residents) {
      // Gentle Ornstein-Uhlenbeck body-noise drift
      const noise = (this.rng() - 0.5) * 0.14;
      const targetWarmth = this.isFireLit() || this.teaTimer > 0 ? 0.78 : this.weather === 2 ? 0.48 : 0.68;
      r.warmth = Math.max(0.15, Math.min(1, r.warmth + (targetWarmth - r.warmth) * dt * 0.08 + noise * dt));
      const targetDrowse = ph.night > 0.6 ? 0.62 : 0.16;
      r.drowsiness = Math.max(0.05, Math.min(0.95, r.drowsiness + (targetDrowse - r.drowsiness) * dt * 0.06 + noise * dt));
      r.gutTone = Math.max(-0.8, Math.min(0.8, r.gutTone + (-r.gutTone * 0.04 + (this.rng() - 0.48) * 0.22) * dt));

      const tsp = SPOTS[r.targetSpot] || SPOTS[`engawa_${r.idx}`];
      const dx = tsp.x - r.x;
      const dz = tsp.z - r.z;
      const dist = Math.hypot(dx, dz);

      if (r.poseTimer > 0) r.poseTimer = Math.max(0, r.poseTimer - dt);

      if (dist > 0.09) {
        const speed = r.ageBracket === 'elder' ? 0.92 : r.ageBracket === 'child' ? 1.38 : 1.15;
        const stepLen = Math.min(dist, speed * dt);
        r.x += (dx / dist) * stepLen;
        r.z += (dz / dist) * stepLen;
        r.y = terrainHeightAt(r.x, r.z);
        r.dirX = dx >= -0.02 ? 1 : -1;
        r.walkPhase += dt * (r.ageBracket === 'child' ? 4.8 : 3.6);
        r.pose = 'walk';
      } else {
        r.spot = r.targetSpot;
        r.x = tsp.x;
        r.z = tsp.z;
        r.y = terrainHeightAt(tsp.x, tsp.z) + tsp.yOff;
        if (r.poseTimer > 0 && (r.pose === 'lookup' || r.pose === 'sip')) {
          // hold expressive pose briefly
        } else if (this.teaTimer > 2 && tsp.area === 'table') {
          r.pose = this.activeSpeakerIdx === r.idx ? 'sit' : 'sip';
        } else {
          r.pose = tsp.seated ? 'sit' : 'idle';
        }
        r.walkPhase += dt * 0.85;
        r.dwellSec -= dt;
        if (r.dwellSec <= 0 && this.activeSpeakerIdx !== r.idx) {
          r.targetSpot = this._chooseNextSpotFor(r);
          r.dwellSec = 18 + this.rng() * 18;
        }
      }
    }
  }

  getSnapshot() {
    const ph = this.getTimePhase();
    return {
      seed: this.seed,
      dayCount: this.dayCount,
      daySeconds: this.daySeconds,
      season: this.season,
      seasonName: SEASON_NAMES[this.season] || '春',
      weather: this.weather,
      weatherName: WEATHER_NAMES[this.weather] || '晴れ',
      phaseKey: ph.key,
      phaseLabel: ph.label,
      night: ph.night,
      twilight: ph.twilight,
      epoch: this.epoch,
      pairAffinity: this.pairAffinity.slice(),
      teaTimer: this.teaTimer,
      teaCups: this.teaCups,
      chimeRingTimer: this.chimeRingTimer,
      chimePhase: this.chimePhase,
      memoText: this.memoText,
      memoTimer: this.memoTimer,
      fireLit: this.isFireLit(),
      memories: this.memories.slice(0, 8),
      residents: this.residents.map((r) => ({
        idx: r.idx,
        id: r.id,
        name: r.name,
        sex: r.sex,
        age: r.age,
        ageBracket: r.ageBracket,
        archetypeKey: r.archetypeKey,
        archetypeLabel: r.archetypeLabel,
        archetypeDesc: r.archetypeDesc,
        appearanceSeed: r.appearanceSeed,
        tunicIdx: r.tunicIdx,
        scarfIdx: r.scarfIdx,
        hairStyle: r.hairStyle,
        spot: r.spot,
        x: r.x,
        y: r.y,
        z: r.z,
        dirX: r.dirX,
        pose: r.pose,
        walkPhase: r.walkPhase,
        warmth: r.warmth,
        drowsiness: r.drowsiness,
        gutTone: r.gutTone,
        speaking: this.activeSpeakerIdx === r.idx,
      })),
    };
  }

  serialize() {
    return {
      v: 1,
      seed: this.seed,
      dayCount: this.dayCount,
      daySeconds: this.daySeconds,
      season: this.season,
      weather: this.weather,
      epoch: this.epoch,
      pairAffinity: this.pairAffinity,
      teaTimer: this.teaTimer,
      memoText: this.memoText,
      memoTimer: this.memoTimer,
      memories: this.memories,
      residents: this.residents.map((r) => ({
        idx: r.idx,
        id: r.id,
        name: r.name,
        sex: r.sex,
        age: r.age,
        ageBracket: r.ageBracket,
        archetypeKey: r.archetypeKey,
        archetypeLabel: r.archetypeLabel,
        archetypeDesc: r.archetypeDesc,
        appearanceSeed: r.appearanceSeed,
        tunicIdx: r.tunicIdx,
        scarfIdx: r.scarfIdx,
        hairStyle: r.hairStyle,
        spot: r.spot,
        targetSpot: r.targetSpot,
        warmth: r.warmth,
        drowsiness: r.drowsiness,
        restlessness: r.restlessness,
        gutTone: r.gutTone,
        riverbed: r.riverbed.serialize(),
      })),
    };
  }

  static deserialize(data) {
    if (!data || data.v !== 1 || !Array.isArray(data.residents) || data.residents.length !== 3) return null;
    const w = new EngawaWorld(data.seed || 2027, {
      daySeconds: data.daySeconds,
      season: data.season || 1,
      weather: data.weather ?? 0,
      epoch: data.epoch ?? 40,
    });
    w.dayCount = Math.max(1, Math.trunc(data.dayCount || 1));
    w.pairAffinity = Array.isArray(data.pairAffinity) && data.pairAffinity.length === 3
      ? data.pairAffinity.map((v) => Math.max(-1, Math.min(1, Number(v) || 0)))
      : [0.16, 0.12, 0.14];
    w.teaTimer = Math.max(0, Number(data.teaTimer) || 0);
    w.memoText = String(data.memoText || '').slice(0, 36);
    w.memoTimer = Math.max(0, Number(data.memoTimer) || 0);
    w.memories = Array.isArray(data.memories) ? data.memories.slice(0, 12) : [];
    w.residents = data.residents.map((rd, i) => {
      const spKey = SPOTS[rd.spot] ? rd.spot : `engawa_${i}`;
      const sp = SPOTS[spKey];
      return {
        idx: i,
        id: Number(rd.id) || i + 1,
        name: String(rd.name || `旅人${i + 1}`).slice(0, 12),
        sex: rd.sex === 0 ? 0 : 1,
        age: Math.max(6, Math.min(95, Math.trunc(rd.age || 24))),
        ageBracket: ageBracketOf(Math.trunc(rd.age || 24)),
        archetypeKey: String(rd.archetypeKey || 'calm'),
        archetypeLabel: String(rd.archetypeLabel || '穏やか'),
        archetypeDesc: String(rd.archetypeDesc || ''),
        appearanceSeed: (rd.appearanceSeed >>> 0) || (i * 997 + 17),
        tunicIdx: Math.max(0, Math.min(7, Math.trunc(rd.tunicIdx ?? i))),
        scarfIdx: Math.max(0, Math.min(5, Math.trunc(rd.scarfIdx ?? i))),
        hairStyle: Math.max(0, Math.min(7, Math.trunc(rd.hairStyle ?? i))),
        spot: spKey,
        targetSpot: SPOTS[rd.targetSpot] ? rd.targetSpot : spKey,
        x: sp.x,
        z: sp.z,
        y: terrainHeightAt(sp.x, sp.z) + sp.yOff,
        dirX: i === 2 ? -1 : 1,
        pose: sp.seated ? 'sit' : 'idle',
        poseTimer: 0,
        walkPhase: i * 1.4,
        dwellSec: 12 + i * 5,
        warmth: Number.isFinite(rd.warmth) ? rd.warmth : 0.7,
        drowsiness: Number.isFinite(rd.drowsiness) ? rd.drowsiness : 0.2,
        restlessness: Number.isFinite(rd.restlessness) ? rd.restlessness : 0.3,
        gutTone: Number.isFinite(rd.gutTone) ? rd.gutTone : 0.05,
        riverbed: RiverbedState.deserialize(rd.riverbed),
        speaking: false,
      };
    });
    return w;
  }
}

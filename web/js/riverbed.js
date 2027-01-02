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

// Shared exact prop elevation anchors (source of truth for renderer3d.js & SPOTS)
export const COTTAGE_POS = { x: -3.6, z: -3.5 };
export const COTTAGE_Y = terrainHeightAt(-3.6, -2.8);
export const TABLE_POS = { x: 0.2, z: 1.1 };
export const TABLE_Y = terrainHeightAt(0.2, 1.1);
export const FIRE_POS = { x: 4.4, z: 1.6 };
export const BENCH_POS = { x: -3.35, z: 4.25, rotY: 0.24 };
export const BENCH_Y = terrainHeightAt(-3.35, 4.25);

// Named diorama anchor spots with exact prop-top grounding and zone tags
export const SPOTS = {
  engawa_0: { x: -4.85,  z: -1.56, yAbs: COTTAGE_Y + 0.445, seated: true,  faceYaw: 0.24,  zone: 'engawa', area: 'engawa' },
  engawa_1: { x: -3.60,  z: -1.56, yAbs: COTTAGE_Y + 0.445, seated: true,  faceYaw: 0.08,  zone: 'engawa', area: 'engawa' },
  engawa_2: { x: -2.35,  z: -1.56, yAbs: COTTAGE_Y + 0.445, seated: true,  faceYaw: -0.18, zone: 'engawa', area: 'engawa' },
  bed_0:    { x: -4.78,  z: -4.38, yAbs: COTTAGE_Y + 0.53,  seated: false, sleeping: true, faceYaw: 0.0, zone: 'inside', area: 'bed' },
  bed_1:    { x: -3.60,  z: -4.38, yAbs: COTTAGE_Y + 0.53,  seated: false, sleeping: true, faceYaw: 0.0, zone: 'inside', area: 'bed' },
  bed_2:    { x: -2.42,  z: -4.38, yAbs: COTTAGE_Y + 0.53,  seated: false, sleeping: true, faceYaw: 0.0, zone: 'inside', area: 'bed' },
  table_0:  { x: -1.22,  z: 1.22,  yAbs: TABLE_Y + 0.225,   seated: true,  faceYaw: 1.48,  zone: 'yard',   area: 'table' },
  table_1:  { x: 0.20,   z: -0.32, yAbs: TABLE_Y + 0.225,   seated: true,  faceYaw: 0.0,   zone: 'yard',   area: 'table' },
  table_2:  { x: 1.62,   z: 1.22,  yAbs: TABLE_Y + 0.225,   seated: true,  faceYaw: -1.48, zone: 'yard',   area: 'table' },
  fire_0:   { x: 2.95,   z: 2.05,  yOff: 0.0,               seated: true,  faceYaw: 1.25,  zone: 'yard',   area: 'fire' },
  fire_1:   { x: 4.40,   z: 0.05,  yOff: 0.0,               seated: true,  faceYaw: 0.05,  zone: 'yard',   area: 'fire' },
  fire_2:   { x: 5.85,   z: 2.05,  yOff: 0.0,               seated: true,  faceYaw: -1.35, zone: 'yard',   area: 'fire' },
  bench_0:  { x: -3.855, z: 4.374, yAbs: BENCH_Y + 0.365,   seated: true,  faceYaw: 0.45,  zone: 'yard',   area: 'bench' },
  bench_1:  { x: -2.845, z: 4.126, yAbs: BENCH_Y + 0.365,   seated: true,  faceYaw: 0.25,  zone: 'yard',   area: 'bench' },
  shore_0:  { x: 0.80,   z: 5.65,  yOff: 0.0,               seated: false, faceYaw: 0.10,  zone: 'yard',   area: 'shore' },
  shore_1:  { x: 2.35,   z: 5.35,  yOff: 0.0,               seated: false, faceYaw: -0.35, zone: 'yard',   area: 'shore' },
  garden_0: { x: 2.65,   z: -2.35, yOff: 0.0,               seated: false, faceYaw: -0.55, zone: 'yard',   area: 'garden' },
  chime_0:  { x: -1.55,  z: -0.45, yOff: 0.0,               seated: false, faceYaw: -0.75, zone: 'yard',   area: 'chime' },
};

export function spotWorldY(sp) {
  return typeof sp.yAbs === 'number' ? sp.yAbs : terrainHeightAt(sp.x, sp.z) + (sp.yOff || 0);
}

// Solid yard obstacles (kept in exact sync with renderer3d.js)
export const YARD_OBSTACLES = [
  { kind: 'box', id: 'cottage', minX: -6.75, maxX: -0.45, minZ: -6.30, maxZ: -0.95 },
  { kind: 'circle', id: 'lantern', x: -6.50, z: -1.00, r: 0.65 },
  { kind: 'circle', id: 'tea_table', x: 0.20, z: 1.10, r: 1.12 },
  { kind: 'circle', id: 'campfire', x: 4.40, z: 1.60, r: 1.02 },
  { kind: 'obox', id: 'bench', cx: -3.35, cz: 4.25, halfW: 1.24, halfD: 0.52, angle: 0.24, exemptArea: 'bench' },
  // Near-yard fruit trees
  { kind: 'circle', id: 'fruit_0', x: 2.6, z: -5.2, r: 0.80 },
  { kind: 'circle', id: 'fruit_1', x: 6.2, z: -1.8, r: 0.80 },
  { kind: 'circle', id: 'fruit_2', x: -8.4, z: 1.8, r: 0.80 },
  // Near-yard shrubs
  { kind: 'circle', id: 'shrub_0', x: 4.4, z: -3.5, r: 0.68 },
  { kind: 'circle', id: 'shrub_1', x: 5.6, z: -2.7, r: 0.68 },
  { kind: 'circle', id: 'shrub_2', x: 3.0, z: -4.4, r: 0.68 },
  { kind: 'circle', id: 'shrub_3', x: 6.5, z: -0.8, r: 0.68 },
  { kind: 'circle', id: 'shrub_4', x: -7.3, z: -0.4, r: 0.68 },
  { kind: 'circle', id: 'shrub_5', x: -7.0, z: -2.8, r: 0.68 },
  { kind: 'circle', id: 'shrub_6', x: -0.2, z: -5.6, r: 0.68 },
  { kind: 'circle', id: 'shrub_7', x: 1.6, z: -5.3, r: 0.68 },
  { kind: 'circle', id: 'shrub_8', x: -5.5, z: 3.6, r: 0.68 },
  { kind: 'circle', id: 'shrub_9', x: 6.6, z: 2.9, r: 0.68 },
];

export function signedDistObstacle(x, z, ob) {
  if (ob.kind === 'circle') {
    const dx = x - ob.x;
    const dz = z - ob.z;
    const d = Math.hypot(dx, dz);
    if (d < 1e-6) return { sd: -ob.r, nx: 0, nz: 1 };
    return { sd: d - ob.r, nx: dx / d, nz: dz / d };
  }
  if (ob.kind === 'box') {
    const cx = Math.max(ob.minX, Math.min(ob.maxX, x));
    const cz = Math.max(ob.minZ, Math.min(ob.maxZ, z));
    const dx = x - cx;
    const dz = z - cz;
    const outD = Math.hypot(dx, dz);
    if (outD > 1e-6) {
      return { sd: outD, nx: dx / outD, nz: dz / outD };
    }
    const dLeft = x - ob.minX;
    const dRight = ob.maxX - x;
    const dMinZ = z - ob.minZ;
    const dMaxZ = ob.maxZ - z;
    const m = Math.min(dLeft, dRight, dMinZ, dMaxZ);
    if (m === dMaxZ) return { sd: -dMaxZ, nx: 0, nz: 1 };
    if (m === dMinZ) return { sd: -dMinZ, nx: 0, nz: -1 };
    if (m === dLeft) return { sd: -dLeft, nx: -1, nz: 0 };
    return { sd: -dRight, nx: 1, nz: 0 };
  }
  // Oriented box rotated by ob.angle around Y (matching Three.js rotation.y)
  const cos = Math.cos(ob.angle || 0);
  const sin = Math.sin(ob.angle || 0);
  const dx = x - ob.cx;
  const dz = z - ob.cz;
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  const qx = Math.max(-ob.halfW, Math.min(ob.halfW, lx));
  const qz = Math.max(-ob.halfD, Math.min(ob.halfD, lz));
  const ox = lx - qx;
  const oz = lz - qz;
  const outD = Math.hypot(ox, oz);
  let lnx = 0, lnz = 1, sd = 0;
  if (outD > 1e-6) {
    sd = outD;
    lnx = ox / outD;
    lnz = oz / outD;
  } else {
    const dL = lx + ob.halfW;
    const dR = ob.halfW - lx;
    const dB = lz + ob.halfD;
    const dF = ob.halfD - lz;
    const m = Math.min(dL, dR, dB, dF);
    if (m === dF) { sd = -dF; lnx = 0; lnz = 1; }
    else if (m === dB) { sd = -dB; lnx = 0; lnz = -1; }
    else if (m === dL) { sd = -dL; lnx = -1; lnz = 0; }
    else { sd = -dR; lnx = 1; lnz = 0; }
  }
  return {
    sd,
    nx: lnx * cos + lnz * sin,
    nz: -lnx * sin + lnz * cos,
  };
}

export function resolveYardObstacles(x, z, exemptAreas = null) {
  let px = x;
  let pz = z;
  for (let iter = 0; iter < 3; iter++) {
    for (const ob of YARD_OBSTACLES) {
      if (exemptAreas && ob.exemptArea && exemptAreas.has(ob.exemptArea)) continue;
      const hit = signedDistObstacle(px, pz, ob);
      if (hit.sd < 0.005) {
        const push = 0.005 - hit.sd;
        px += hit.nx * push;
        pz += hit.nz * push;
      }
    }
  }
  return { x: px, z: pz };
}

// Structured corridor waypoints guaranteeing residents walk through doorway & stepping stone
const WP_STEP_OUT = { x: -3.55, z: -0.55, zone: 'yard' };
const WP_VERANDA  = { x: -3.60, z: -1.62, zone: 'engawa' };
const WP_DOOR     = { x: -3.60, z: -2.78, zone: 'inside' };
const WP_BENCH_0  = { x: -3.72, z: 3.45,  zone: 'yard' };
const WP_BENCH_1  = { x: -2.72, z: 3.25,  zone: 'yard' };

export function shouldResidentSleep(r, daySeconds) {
  const hr = (((Number(daySeconds) || 0) / 3600) % 24 + 24) % 24;
  const br = r && r.ageBracket ? r.ageBracket : 'adult';
  const bedHr = br === 'child' ? 20.85 : br === 'elder' ? 21.0 : 21.25;
  const wakeHr = br === 'elder' ? 5.45 : br === 'child' ? 5.90 : 5.65;
  return hr >= bedHr || hr < wakeHr;
}

export const VALUE_AXES = [
  {
    key: 'pace',
    a: { id: 'planner', label: '段取り派', trait: '予定や手順を先に決めておくと安心する', clash: '行き当たりばったりを見ると少しそわそわする' },
    b: { id: 'wanderer', label: '行き当たりばったり', trait: 'その場の風向きでふらっと決めるのが好き', clash: '細かく決められると息が詰まりそうになる' },
  },
  {
    key: 'things',
    a: { id: 'mender', label: '古い物好き', trait: '古い道具を直して長く使うのが好き', clash: 'すぐ買い替えようとする話に少し引っかかる' },
    b: { id: 'novel', label: '新しい物好き', trait: '町から届く新しい道具や流行に目がない', clash: '昔ながらにこだわりすぎるとつい茶化したくなる' },
  },
  {
    key: 'rhythm',
    a: { id: 'earlybird', label: '朝型', trait: '朝いちばんの涼しい空気を大事にしている', clash: '夜更かしや昼まで寝る話に小言が出がち' },
    b: { id: 'nightowl', label: '夜更かし', trait: '夜の静かな時間になると頭が冴えてくる', clash: '早起きの自慢を聞くとつい目をそらす' },
  },
  {
    key: 'taste',
    a: { id: 'plain', label: '素朴派', trait: '濃い味付けより、素材そのままの素朴さが好き', clash: '凝った流行りの食べ物の話を半信半疑で聞く' },
    b: { id: 'treat', label: '甘味・贅沢好き', trait: 'たまには変わった甘いものやご馳走を楽しみたい', clash: '質素すぎる話だとちょっと物足りなくなる' },
  },
  {
    key: 'talk',
    a: { id: 'direct', label: 'はっきり言う派', trait: '思ったことは遠回しにせずそのまま口にする', clash: '濁した返事をされると少しもどかしくなる' },
    b: { id: 'soft', label: 'ぼかす派', trait: '角が立たないように言葉を柔らかく選びたい', clash: 'ズバッと言われすぎると黙り込んでしまう' },
  },
  {
    key: 'horizon',
    a: { id: 'homebody', label: '縁側派', trait: '遠くへ行くより、この海辺の毎日が一番落ち着く', clash: '遠くの町の話ばかり続くと少し寂しくなる' },
    b: { id: 'faraway', label: '遠出派', trait: 'いつかは海の向こうの知らない町を歩いてみたい', clash: 'ずっとここでいいと言われると少しむず痒い' },
  },
];

export const SPEECH_HABITS = [
  '「まあ、それはそうだけど」と一度引く',
  '話の途中で空や海を見て間が空く',
  '気になることがあると「え、それって…」とすぐ聞き返す',
  '照れると「べつに」と短く切る',
  '昔のことを「たしか前の…」と曖昧に思い出す',
  'うなずくときに「ん、」と小さく入る',
  'お茶や食べ物の話になると少し前のめりになる',
  '言葉に詰まると「なんだっけ、ほら…」と探す',
];

export const PET_PEEVES = [
  'お茶がぬるくなるとちょっと気になる',
  '履物の向きがそろっていないと直したくなる',
  '同じ話を二度聞かれると少し黙る',
  '話の途中で急かされると黙り込みがち',
  '雨の前は少し眠くなりやすい',
  '珍しい食べ物の名前をうっかり言い間違える',
  '風鈴が鳴りやむと少し寂しくなる',
  '熱い湯呑みを持つのが少し苦手',
];

export const RELATION_STAGE_LABELS = {
  calm: '穏やかにほどけている',
  friction: '少しだけ話が噛み合わない気配',
  rift: 'ちょっと気まずい沈黙が混じる',
  mending: 'ぎこちなさが少しずつほどけている',
};

function _shuffleWithRng(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function assignDefaultTraits(residents, seed = 2027) {
  if (!Array.isArray(residents) || residents.length !== 3) return { riftPair: [0, 1], mediatorIdx: 2 };
  const rng = mulberry32((seed >>> 0) ^ 0x517cc1b7);
  const axes = _shuffleWithRng(VALUE_AXES, rng);
  const clashAxis = axes[0];
  const thirdAxis = axes[1];
  const slots = _shuffleWithRng([0, 1, 2], rng); // [poleA, poleB, mediator]
  const habitPool = _shuffleWithRng(SPEECH_HABITS, rng);
  const peevePool = _shuffleWithRng(PET_PEEVES, rng);
  const thirdPole = rng() < 0.5 ? 'a' : 'b';

  const specs = {};
  specs[slots[0]] = { axis: clashAxis, pole: 'a' };
  specs[slots[1]] = { axis: clashAxis, pole: 'b' };
  specs[slots[2]] = { axis: thirdAxis, pole: thirdPole };

  for (let i = 0; i < 3; i++) {
    const r = residents[i];
    if (!r) continue;
    const sp = specs[i];
    const pObj = sp.axis[sp.pole];
    if (!r.valueAxisKey) r.valueAxisKey = sp.axis.key;
    if (!r.valuePole) r.valuePole = sp.pole;
    if (!r.valueLabel) r.valueLabel = pObj.label;
    if (!r.personaTrait) r.personaTrait = pObj.trait;
    if (!r.clashTendency) r.clashTendency = pObj.clash;
    if (!r.speechHabit) r.speechHabit = habitPool[i];
    if (!r.petPeeve) r.petPeeve = peevePool[i];
  }
  return _detectClashPair(residents);
}

function _detectClashPair(residents) {
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      if (residents[i].valueAxisKey && residents[i].valueAxisKey === residents[j].valueAxisKey && residents[i].valuePole !== residents[j].valuePole) {
        const mediatorIdx = [0, 1, 2].find((k) => k !== i && k !== j) ?? 2;
        return { riftPair: [i, j], mediatorIdx };
      }
    }
  }
  return { riftPair: [0, 1], mediatorIdx: 2 };
}

export function generateRandomTrio(seed = 2027) {
  const rng = mulberry32(seed >>> 0);
  const pickIdx = (len) => Math.floor(rng() * len);
  const shuffle = (arr) => _shuffleWithRng(arr, rng);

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

  const trio = [0, 1, 2].map((i) => {
    const sex = sexes[i];
    const br = chosenBrackets[i];
    const age = br.min + Math.floor(rng() * (br.max - br.min + 1));
    const arch = archPool[i];
    const name = sex === 0 ? fNames[fi++] : mNames[mi++];
    const startSpot = [`engawa_0`, `table_1`, `engawa_2`][i];
    const sp = SPOTS[startSpot];
    const baseY = spotWorldY(sp);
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
      valueAxisKey: '',
      valuePole: '',
      valueLabel: '',
      personaTrait: '',
      clashTendency: '',
      speechHabit: '',
      petPeeve: '',
      appearanceSeed: Math.floor(rng() * 0xffffff) + 1,
      tunicIdx: tunicPool[i],
      scarfIdx: scarfPool[i],
      hairStyle: hairPool[i],
      spot: startSpot,
      targetSpot: startSpot,
      zone: sp.zone,
      waypoints: [],
      asleep: false,
      x: sp.x,
      z: sp.z,
      y: baseY,
      dirX: i === 2 ? -1 : 1,
      pose: sp.seated ? 'sit' : 'idle', // 'idle' | 'walk' | 'sit' | 'sip' | 'lookup' | 'sleep'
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
  assignDefaultTraits(trio, seed);
  return trio;
}

export class EngawaWorld {
  constructor(seed = 2027, opts = {}) {
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed ^ 0x9e3779b9);
    this.residents = generateRandomTrio(this.seed);
    const pairInfo = _detectClashPair(this.residents);
    this.dayCount = 1;
    this.daySeconds = typeof opts.daySeconds === 'number' ? opts.daySeconds : 39600; // 11:00 sunlit late morning
    this.season = opts.season || 1; // 1=春, 2=夏, 3=秋, 4=冬
    this.weather = opts.weather ?? 0; // 0=晴れ, 1=薄曇り, 2=通り雨, 3=夕凪
    this.epoch = opts.epoch ?? 40;
    this.epochAccumSec = 0;
    this.pairAffinity = [0.18, 0.12, 0.16]; // [AB, BC, CA]
    this.relation = {
      stage: 'calm',
      tension: 0.12,
      riftPair: pairInfo.riftPair.slice(),
      mediatorIdx: pairInfo.mediatorIdx,
      riftTopic: '',
      scenesInStage: 0,
      notes: [],
      unresolvedThreads: [],
    };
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
    this._goodnightSentToday = false;
    this._morningWakeSentToday = false;

    // Seed gentle opening Riverbed history so the trio already feels slightly lived-in
    for (const r of this.residents) {
      r.riverbed.recordEvent(this.epoch - 2, EVENT_IDS.morning_sun, 1);
      r.riverbed.recordEvent(this.epoch - 1, EVENT_IDS.sea_breeze, 1);
    }
  }

  getTimePhase() {
    return describeTimePhase(this.daySeconds);
  }

  isAllAsleep() {
    return this.residents.every((r) => Boolean(r.asleep));
  }

  isAnyAsleep() {
    return this.residents.some((r) => Boolean(r.asleep));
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

  pushRelationNote(text) {
    const clean = String(text || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 48);
    if (!clean) return;
    if (this.relation.notes.length > 0 && this.relation.notes[0].text === clean) return;
    const ph = this.getTimePhase();
    this.relation.notes.unshift({
      text: clean,
      day: this.dayCount,
      season: this.season,
      phaseLabel: ph.label,
    });
    if (this.relation.notes.length > 8) this.relation.notes.length = 8;
  }

  pushUnresolvedThread(thread) {
    if (!thread || !thread.topic) return;
    const topic = String(thread.topic).trim().slice(0, 22);
    if (!topic) return;
    if (this.relation.unresolvedThreads.some((t) => t.topic === topic)) return;
    this.relation.unresolvedThreads.unshift({
      topic,
      angle: String(thread.angle || '').trim().slice(0, 32),
      speakerIdx: Number.isInteger(thread.speakerIdx) ? Math.max(0, Math.min(2, thread.speakerIdx)) : 0,
      tag: String(thread.tag || 'daily'),
      ageScenes: 0,
    });
    if (this.relation.unresolvedThreads.length > 4) this.relation.unresolvedThreads.length = 4;
  }

  consumeUnresolvedThread() {
    const idx = this.relation.unresolvedThreads.findIndex((t) => (t.ageScenes || 0) >= 1);
    if (idx < 0) return null;
    return this.relation.unresolvedThreads.splice(idx, 1)[0];
  }

  ageUnresolvedThreads() {
    for (const t of this.relation.unresolvedThreads) t.ageScenes = (t.ageScenes || 0) + 1;
    this.relation.unresolvedThreads = this.relation.unresolvedThreads.filter((t) => (t.ageScenes || 0) <= 8);
  }

  applyRelationShift(delta, opts = {}) {
    const d = Number(delta) || 0;
    const prevStage = this.relation.stage;
    this.relation.tension = Math.max(0, Math.min(0.85, this.relation.tension + d));
    if ((opts.forceMending || prevStage === 'rift') && d < 0) {
      this.relation.tension = Math.min(this.relation.tension, 0.54);
    }
    const t = this.relation.tension;
    if (Array.isArray(opts.pair) && opts.pair.length === 2) {
      this.relation.riftPair = opts.pair.slice(0, 2);
      this.relation.mediatorIdx = [0, 1, 2].find((k) => !this.relation.riftPair.includes(k)) ?? 2;
    }
    let nextStage = prevStage;
    if ((prevStage === 'rift' || opts.forceMending) && d < 0) {
      nextStage = t < 0.16 ? 'calm' : 'mending';
    } else if (t >= 0.62) {
      nextStage = 'rift';
      if (opts.topic) this.relation.riftTopic = String(opts.topic).slice(0, 24);
      if (prevStage !== 'rift') {
        const [pa, pb] = this.relation.riftPair;
        if (this.residents[pa]) this.residents[pa].gutTone = Math.max(-0.8, this.residents[pa].gutTone - 0.24);
        if (this.residents[pb]) {
          this.residents[pb].gutTone = Math.max(-0.8, this.residents[pb].gutTone - 0.24);
          if (!this.isAllAsleep() && this.weather !== 2 && !this.residents[pb].asleep) {
            const awayOptions = ['bench_0', 'shore_0', 'garden_0'];
            const awaySpot = awayOptions[this.residents[pb].idx % awayOptions.length];
            this._setTargetSpot(this.residents[pb], awaySpot);
            this.residents[pb].dwellSec = 26;
          }
        }
      }
    } else if (prevStage === 'mending' && d <= 0 && this.relation.scenesInStage < 2 && t >= 0.16) {
      nextStage = 'mending';
    } else if (t >= 0.30) {
      nextStage = 'friction';
    } else {
      nextStage = 'calm';
      if (t < 0.15) this.relation.riftTopic = '';
    }
    if (nextStage !== prevStage) {
      this.relation.stage = nextStage;
      this.relation.scenesInStage = 0;
    }
    if (opts.note) this.pushRelationNote(opts.note);
  }

  softenTension(amount, noteText = '') {
    this.applyRelationShift(-Math.abs(amount), { note: noteText, forceMending: this.relation.stage === 'rift' });
    for (const r of this.residents) {
      r.gutTone = Math.min(0.8, r.gutTone + 0.12);
    }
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
    if (this.isAllAsleep()) return false;
    const ph = this.getTimePhase();
    return ph.night > 0.25 || ph.twilight > 0.35 || this.season === 4 || this.weather === 2;
  }

  _buildRoute(r, targetSpotKey) {
    const tsp = SPOTS[targetSpotKey] || SPOTS[`engawa_${r.idx}`];
    const fromZone = r.zone || (SPOTS[r.spot] ? SPOTS[r.spot].zone : 'yard');
    const toZone = tsp.zone || 'yard';
    const wps = [];

    // Leave bench seat cleanly via the yard front approach
    if (r.spot && r.spot.startsWith('bench_') && tsp.area !== 'bench' && Math.hypot(r.x - BENCH_POS.x, r.z - BENCH_POS.z) < 1.65) {
      const bp = r.spot === 'bench_0' ? WP_BENCH_0 : WP_BENCH_1;
      wps.push({ x: bp.x, z: bp.z, zone: 'yard', exemptBench: true });
    }

    // Structured doorway & veranda stepping-stone corridor across zones
    if (fromZone !== toZone) {
      if (fromZone === 'inside' && toZone === 'yard') {
        wps.push({ ...WP_DOOR }, { ...WP_VERANDA }, { ...WP_STEP_OUT });
      } else if (fromZone === 'inside' && toZone === 'engawa') {
        wps.push({ ...WP_DOOR });
      } else if (fromZone === 'engawa' && toZone === 'yard') {
        wps.push({ ...WP_VERANDA }, { ...WP_STEP_OUT });
      } else if (fromZone === 'engawa' && toZone === 'inside') {
        wps.push({ ...WP_VERANDA }, { ...WP_DOOR });
      } else if (fromZone === 'yard' && toZone === 'engawa') {
        wps.push({ ...WP_STEP_OUT }, { ...WP_VERANDA });
      } else if (fromZone === 'yard' && toZone === 'inside') {
        wps.push({ ...WP_STEP_OUT }, { ...WP_VERANDA }, { ...WP_DOOR });
      }
    }

    // Approach bench seats from the yard front so residents never clip the backrest
    if (tsp.area === 'bench' && !(r.spot === targetSpotKey && Math.hypot(r.x - tsp.x, r.z - tsp.z) < 0.25)) {
      const bp = targetSpotKey === 'bench_0' ? WP_BENCH_0 : WP_BENCH_1;
      wps.push({ x: bp.x, z: bp.z, zone: 'yard' });
    }

    wps.push({ x: tsp.x, z: tsp.z, zone: toZone, isFinal: true, exemptBench: tsp.area === 'bench' });
    return wps;
  }

  _setTargetSpot(r, targetSpotKey) {
    const key = SPOTS[targetSpotKey] ? targetSpotKey : `engawa_${r.idx}`;
    r.targetSpot = key;
    r.waypoints = this._buildRoute(r, key);
  }

  assignGathering(groupPrefix, poseOnArrive = 'sit', dwellSec = 24) {
    const taken = [0, 1, 2].map((i) => `${groupPrefix}_${i}`);
    for (let i = 0; i < 3; i++) {
      const r = this.residents[i];
      this._setTargetSpot(r, taken[i]);
      r.dwellSec = dwellSec + this.rng() * 8;
      if (poseOnArrive === 'sip') r.poseTimer = 5.0;
    }
  }

  // Soft offerings from the quiet observer
  offerTea() {
    this.teaTimer = this.isAllAsleep() ? 95 : 78;
    this.teaCups = 3;
    this.recordCollectiveEvent(EVENT_IDS.tea_shared, 1);
    this.shiftAffinity(0, 1, 0.08);
    this.shiftAffinity(1, 2, 0.08);
    this.shiftAffinity(0, 2, 0.08);
    this.pushMemory('tea', '温かいお茶を囲んだ');
    if (this.isAllAsleep()) {
      return { sleeping: true };
    }
    if (this.relation.tension >= 0.28) {
      this.softenTension(0.38, '温かいお茶を挟んで、少しだけ肩の力が抜けた');
    }
    this.assignGathering('table', 'sip', 34);
    for (const r of this.residents) {
      r.warmth = Math.min(1, r.warmth + 0.16);
      r.gutTone = Math.min(1, r.gutTone + 0.22);
    }
    this.pendingTrigger = { kind: 'offering_tea', label: 'お茶' };
    return { sleeping: false };
  }

  ringWindChime() {
    this.chimeRingTimer = 8.5;
    this.recordCollectiveEvent(EVENT_IDS.wind_chime, 1);
    for (const r of this.residents) {
      if (!r.asleep) {
        r.pose = 'lookup';
        r.poseTimer = 3.2;
      }
      r.gutTone = Math.min(1, r.gutTone + 0.12);
    }
    this.pushMemory('chime', '軒先の風鈴が澄んで鳴った');
    if (this.isAllAsleep()) {
      this.pendingTrigger = { kind: 'sleep_mumble', hint: '風鈴' };
      return { sleeping: true };
    }
    this.pendingTrigger = { kind: 'offering_chime', label: '風鈴' };
    return { sleeping: false };
  }

  cycleWeather(nextWeather = null) {
    this.weather = typeof nextWeather === 'number'
      ? ((nextWeather % 4) + 4) % 4
      : (this.weather + 1) % 4;
    this.weatherAutoSec = 150 + this.rng() * 90;
    const allAsleep = this.isAllAsleep();
    if (this.weather === 2) {
      this.recordCollectiveEvent(EVENT_IDS.rain_shelter, 1);
      if (!allAsleep) {
        if (this.relation.tension >= 0.28) {
          this.softenTension(0.26, '雨宿りで縁側に並んだら、ぎこちなさが少し薄れた');
        }
        this.assignGathering('engawa', 'sit', 38);
      }
      this.pushMemory('weather', '通り雨を縁側でやり過ごした');
    } else if (this.weather === 3) {
      if (!allAsleep) {
        this.daySeconds = Math.max(this.daySeconds, 60000); // golden dusk calm
        this.assignGathering('bench', 'sit', 28);
        this._setTargetSpot(this.residents[2], 'shore_0');
      }
      this.recordCollectiveEvent(EVENT_IDS.sunset_watch, 1);
      this.pushMemory('weather', '夕凪の海を眺めた');
    } else if (this.weather === 0) {
      this.recordCollectiveEvent(EVENT_IDS.morning_sun, 1);
      this.pushMemory('weather', '晴れ間が戻った');
    }
    if (!allAsleep) {
      this.pendingTrigger = { kind: 'offering_weather', weather: this.weather, label: WEATHER_NAMES[this.weather] };
    }
    return this.weather;
  }

  placeMemo(text) {
    const clean = String(text || '').trim().replace(/[\r\n\t]+/g, ' ').slice(0, 36);
    if (!clean) return false;
    this.memoText = clean;
    this.memoTimer = this.isAllAsleep() ? 140 : 95;
    this.memoRead = false;
    this.recordCollectiveEvent(EVENT_IDS.memo_read, 1);
    this.pushMemory('memo', `メモ「${clean}」`);
    if (!this.isAllAsleep()) {
      this.assignGathering('table', 'sit', 32);
      this.pendingTrigger = { kind: 'offering_memo', memo: clean };
    }
    return true;
  }

  advanceTimeOfDay() {
    const hr = (((this.daySeconds / 3600) % 24) + 24) % 24;
    if (hr < 5.5 || hr >= 21.0) {
      this.daySeconds = 29400;                   // ~08:10 朝 (next day wake up)
      if (hr >= 21.0) this.dayCount += 1;
      this.epoch += 1;
      this._goodnightSentToday = false;
      this._morningWakeSentToday = true;
      this.recordCollectiveEvent(EVENT_IDS.morning_sun, 1);
      if (this.relation.tension >= 0.24) {
        this.softenTension(0.45, '一晩ぐっすり眠ったら、昨日の引っかかりが少し遠くなった');
      }
      for (const r of this.residents) {
        r.asleep = false;
        this._setTargetSpot(r, `engawa_${r.idx}`);
        r.dwellSec = 18 + this.rng() * 8;
        r.drowsiness = 0.12;
      }
      this.pendingTrigger = { kind: 'morning_wake', label: 'おはよう' };
      return this.getTimePhase();
    } else if (hr < 11.5) this.daySeconds = 49000;      // ~13:36 昼下がり
    else if (hr < 15.8) this.daySeconds = 61800;        // ~17:10 夕暮れ
    else if (hr < 18.6) this.daySeconds = 70200;        // ~19:30 宵 (campfire gathering)
    else this.daySeconds = 81000;                       // ~22:30 夜 (bedtime in futons)
    const ph = this.getTimePhase();
    if (ph.key === 'night') {
      this._goodnightSentToday = true;
      this._morningWakeSentToday = false;
      for (const r of this.residents) {
        this._setTargetSpot(r, `bed_${r.idx}`);
        r.dwellSec = 24;
      }
      this.pendingTrigger = { kind: 'goodnight', label: 'おやすみ' };
    } else if (ph.key === 'evening' || ph.night > 0.5) {
      this.assignGathering('fire', 'sit', 32);
      this.recordCollectiveEvent(EVENT_IDS.night_fire, 1);
      this.pendingTrigger = { kind: 'atmosphere', phase: ph.key, label: ph.label };
    } else if (ph.twilight > 0.5) {
      this.assignGathering('engawa', 'sit', 26);
      this.recordCollectiveEvent(EVENT_IDS.sunset_watch, 1);
      this.pendingTrigger = { kind: 'atmosphere', phase: ph.key, label: ph.label };
    } else {
      this.pendingTrigger = { kind: 'atmosphere', phase: ph.key, label: ph.label };
    }
    return ph;
  }

  advanceSeason() {
    this.season = (this.season % 4) + 1;
    this.dayCount += 15;
    this.epoch += 6;
    this.recordCollectiveEvent(EVENT_IDS.sea_breeze, 1);
    this.pushMemory('season', `${SEASON_NAMES[this.season]}の風が吹いた`);
    if (!this.isAllAsleep()) {
      this.pendingTrigger = { kind: 'atmosphere', season: this.season, label: SEASON_NAMES[this.season] };
    }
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
    if (shouldResidentSleep(r, this.daySeconds)) return `bed_${r.idx}`;
    if (this.weather === 2) return `engawa_${r.idx}`;
    if (this.teaTimer > 8 || (this.memoTimer > 12 && !this.memoRead)) return `table_${r.idx}`;
    // When slightly estranged, avoid sitting right in the same area as the other person
    if (this.relation.stage === 'rift' && this.relation.riftPair.includes(r.idx)) {
      const otherIdx = this.relation.riftPair.find((k) => k !== r.idx);
      const other = this.residents[otherIdx];
      const otherArea = other ? (SPOTS[other.targetSpot]?.area || '') : '';
      const apartChoices = ['bench_0', 'shore_0', 'shore_1', 'garden_0', 'chime_0', `engawa_${r.idx}`];
      const occupiedApart = new Set(this.residents.filter((o) => o.idx !== r.idx).map((o) => o.targetSpot));
      const freeApart = apartChoices.filter((s) => !occupiedApart.has(s) && SPOTS[s]?.area !== otherArea);
      if (freeApart.length > 0) return freeApart[Math.floor(this.rng() * freeApart.length)];
    }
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

  _corridorElevation(r) {
    if (r.z <= -1.25) {
      const targetBed = SPOTS[`bed_${r.idx}`];
      const dBed = targetBed ? Math.hypot(r.x - targetBed.x, r.z - targetBed.z) : 9;
      if (r.targetSpot === `bed_${r.idx}` && dBed < 0.42) {
        const t = Math.max(0, Math.min(1, 1 - dBed / 0.42));
        return (COTTAGE_Y + 0.445) * (1 - t) + (COTTAGE_Y + 0.53) * t;
      }
      return COTTAGE_Y + 0.445;
    }
    if (r.z < -0.75) {
      const t = Math.max(0, Math.min(1, (-0.75 - r.z) / 0.50));
      const gy = terrainHeightAt(r.x, r.z);
      return gy * (1 - t) + (COTTAGE_Y + 0.445) * t;
    }
    return terrainHeightAt(r.x, r.z);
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
          if (!this.isAllAsleep()) {
            if (this.relation.tension >= 0.28) {
              this.softenTension(0.26, '雨宿りで縁側に並んだら、ぎこちなさが少し薄れた');
            }
            this.assignGathering('engawa', 'sit', 34);
            this.pendingTrigger = { kind: 'offering_weather', weather: 2, label: WEATHER_NAMES[2] };
          }
        }
      }
    }

    const ph = this.getTimePhase();
    for (const r of this.residents) {
      // Gentle Ornstein-Uhlenbeck body-noise drift
      const noise = (this.rng() - 0.5) * 0.14;
      const targetWarmth = r.asleep ? 0.84 : (this.isFireLit() || this.teaTimer > 0 ? 0.78 : this.weather === 2 ? 0.48 : 0.68);
      r.warmth = Math.max(0.15, Math.min(1, r.warmth + (targetWarmth - r.warmth) * dt * 0.08 + noise * dt));
      const targetDrowse = r.asleep ? 0.90 : ph.night > 0.6 ? 0.68 : 0.16;
      r.drowsiness = Math.max(0.05, Math.min(0.95, r.drowsiness + (targetDrowse - r.drowsiness) * dt * 0.06 + noise * dt));
      r.gutTone = Math.max(-0.8, Math.min(0.8, r.gutTone + (-r.gutTone * 0.04 + (this.rng() - 0.48) * 0.22) * dt));

      // Nighttime sleep & morning wake transitions
      const shouldSleep = shouldResidentSleep(r, this.daySeconds);
      const bedKey = `bed_${r.idx}`;
      if (shouldSleep) {
        if (r.targetSpot !== bedKey) {
          this._setTargetSpot(r, bedKey);
          r.dwellSec = 24;
          if (!this._goodnightSentToday) {
            this._goodnightSentToday = true;
            this._morningWakeSentToday = false;
            this.pendingTrigger = { kind: 'goodnight', label: 'おやすみ' };
          }
        }
      } else if (r.asleep || r.targetSpot.startsWith('bed_')) {
        r.asleep = false;
        this._setTargetSpot(r, `engawa_${r.idx}`);
        r.dwellSec = 16 + this.rng() * 10;
        r.warmth = Math.min(1, r.warmth + 0.10);
        r.drowsiness = 0.12;
        if (!this._morningWakeSentToday) {
          this._morningWakeSentToday = true;
          this._goodnightSentToday = false;
          this.recordCollectiveEvent(EVENT_IDS.morning_sun, 1);
          if (this.relation.tension >= 0.24) {
            this.softenTension(0.45, '一晩ぐっすり眠ったら、昨日の引っかかりが少し遠くなった');
          }
          this.pendingTrigger = { kind: 'morning_wake', label: 'おはよう' };
        }
      }

      if (!Array.isArray(r.waypoints) || r.waypoints.length === 0) {
        const tspCheck = SPOTS[r.targetSpot] || SPOTS[`engawa_${r.idx}`];
        if (Math.hypot(tspCheck.x - r.x, tspCheck.z - r.z) > 0.09) {
          r.waypoints = this._buildRoute(r, r.targetSpot);
        }
      }

      const tsp = SPOTS[r.targetSpot] || SPOTS[`engawa_${r.idx}`];
      const wp = r.waypoints && r.waypoints.length > 0 ? r.waypoints[0] : null;
      if (r.poseTimer > 0) r.poseTimer = Math.max(0, r.poseTimer - dt);

      if (wp) {
        const dx = wp.x - r.x;
        const dz = wp.z - r.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 0.08) {
          r.x = wp.x;
          r.z = wp.z;
          r.zone = wp.zone;
          r.waypoints.shift();
          if (r.waypoints.length === 0) {
            r.spot = r.targetSpot;
            r.x = tsp.x;
            r.z = tsp.z;
            r.y = spotWorldY(tsp);
            r.zone = tsp.zone;
            if (shouldSleep && r.targetSpot === bedKey) {
              r.asleep = true;
              r.pose = 'sleep';
              r.dwellSec = 20;
            }
          } else {
            r.y = wp.zone === 'yard' && r.zone === 'yard' ? terrainHeightAt(r.x, r.z) : this._corridorElevation(r);
          }
          continue;
        }

        const speed = r.ageBracket === 'elder' ? 0.92 : r.ageBracket === 'child' ? 1.38 : 1.15;
        const stepLen = Math.min(dist, speed * dt);
        const ux = dx / dist;
        const uz = dz / dist;

        if (r.zone === 'yard' && wp.zone === 'yard') {
          let sx = ux;
          let sz = uz;
          const exempt = new Set();
          if (wp.exemptBench || (r.spot && r.spot.startsWith('bench_') && Math.hypot(r.x - BENCH_POS.x, r.z - BENCH_POS.z) < 1.35)) {
            exempt.add('bench');
          }

          // Tangential obstacle steering
          for (const ob of YARD_OBSTACLES) {
            if (ob.exemptArea && exempt.has(ob.exemptArea)) continue;
            const hit = signedDistObstacle(r.x, r.z, ob);
            if (hit.sd < 0.68) {
              const tLx = -hit.nz, tLz = hit.nx;
              const tRx = hit.nz,  tRz = -hit.nx;
              const dotL = tLx * ux + tLz * uz;
              const dotR = tRx * ux + tRz * uz;
              let tx = tLx, tz = tLz;
              if (Math.abs(dotL - dotR) < 0.18) {
                if (r.idx % 2 === 1) { tx = tRx; tz = tRz; }
              } else if (dotR > dotL) {
                tx = tRx; tz = tRz;
              }
              const w = Math.max(0, (0.68 - hit.sd) / 0.68);
              sx += tx * w * 1.45;
              sz += tz * w * 1.45;
              if (hit.sd < 0.18) {
                const push = (0.18 - hit.sd) * 2.4;
                sx += hit.nx * push;
                sz += hit.nz * push;
              }
              // Prevent direct pull from canceling wall slide when close
              const into = sx * hit.nx + sz * hit.nz;
              if (hit.sd < 0.28 && into < 0) {
                sx -= hit.nx * into;
                sz -= hit.nz * into;
              }
            }
          }

          // Gentle resident-to-resident separation while walking in yard
          for (const other of this.residents) {
            if (other.idx === r.idx || other.zone !== 'yard') continue;
            const odx = r.x - other.x;
            const odz = r.z - other.z;
            const od = Math.hypot(odx, odz);
            if (od > 0.01 && od < 0.78 && dist > 0.45) {
              const sep = ((0.78 - od) / 0.78) * 0.55;
              sx += (odx / od) * sep;
              sz += (odz / od) * sep;
            }
          }

          const sLen = Math.hypot(sx, sz) || 1;
          const nx = r.x + (sx / sLen) * stepLen;
          const nz = r.z + (sz / sLen) * stepLen;
          const resolved = resolveYardObstacles(nx, nz, exempt);
          r.x = resolved.x;
          r.z = resolved.z;
          r.y = terrainHeightAt(r.x, r.z);
          r.dirX = (sx / sLen) >= -0.02 ? 1 : -1;
        } else {
          // Structured corridor walk on veranda deck / tatami interior
          r.x += ux * stepLen;
          r.z += uz * stepLen;
          if (wp.zone === 'engawa' && r.z <= -0.75 && Math.abs(r.x - WP_VERANDA.x) < 0.75) {
            r.zone = 'engawa';
          }
          r.y = this._corridorElevation(r);
          r.dirX = ux >= -0.02 ? 1 : -1;
        }

        r.asleep = false;
        r.walkPhase += dt * (r.ageBracket === 'child' ? 4.8 : 3.6);
        r.pose = 'walk';
      } else {
        r.spot = r.targetSpot;
        r.x = tsp.x;
        r.z = tsp.z;
        r.y = spotWorldY(tsp);
        r.zone = tsp.zone;
        if (shouldSleep && r.spot === bedKey) {
          r.asleep = true;
          r.pose = 'sleep';
          r.walkPhase += dt * 0.4;
          r.dwellSec = 20;
        } else {
          r.asleep = false;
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
            this._setTargetSpot(r, this._chooseNextSpotFor(r));
            r.dwellSec = 18 + this.rng() * 18;
          }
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
      relation: {
        stage: this.relation.stage,
        stageLabel: RELATION_STAGE_LABELS[this.relation.stage] || RELATION_STAGE_LABELS.calm,
        tension: this.relation.tension,
        riftPair: this.relation.riftPair.slice(),
        mediatorIdx: this.relation.mediatorIdx,
        riftTopic: this.relation.riftTopic,
        scenesInStage: this.relation.scenesInStage,
        notes: this.relation.notes.slice(0, 8),
        unresolvedThreads: this.relation.unresolvedThreads.slice(0, 4),
      },
      teaTimer: this.teaTimer,
      teaCups: this.teaCups,
      chimeRingTimer: this.chimeRingTimer,
      chimePhase: this.chimePhase,
      memoText: this.memoText,
      memoTimer: this.memoTimer,
      fireLit: this.isFireLit(),
      allAsleep: this.isAllAsleep(),
      anyAsleep: this.isAnyAsleep(),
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
        valueAxisKey: r.valueAxisKey,
        valuePole: r.valuePole,
        valueLabel: r.valueLabel,
        personaTrait: r.personaTrait,
        clashTendency: r.clashTendency,
        speechHabit: r.speechHabit,
        petPeeve: r.petPeeve,
        appearanceSeed: r.appearanceSeed,
        tunicIdx: r.tunicIdx,
        scarfIdx: r.scarfIdx,
        hairStyle: r.hairStyle,
        spot: r.spot,
        targetSpot: r.targetSpot,
        zone: r.zone,
        asleep: Boolean(r.asleep),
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
      v: 2,
      seed: this.seed,
      dayCount: this.dayCount,
      daySeconds: this.daySeconds,
      season: this.season,
      weather: this.weather,
      epoch: this.epoch,
      pairAffinity: this.pairAffinity,
      relation: {
        stage: this.relation.stage,
        tension: this.relation.tension,
        riftPair: this.relation.riftPair,
        mediatorIdx: this.relation.mediatorIdx,
        riftTopic: this.relation.riftTopic,
        scenesInStage: this.relation.scenesInStage,
        notes: this.relation.notes.slice(0, 8),
        unresolvedThreads: this.relation.unresolvedThreads.slice(0, 4),
      },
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
        valueAxisKey: r.valueAxisKey,
        valuePole: r.valuePole,
        valueLabel: r.valueLabel,
        personaTrait: r.personaTrait,
        clashTendency: r.clashTendency,
        speechHabit: r.speechHabit,
        petPeeve: r.petPeeve,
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
    if (!data || (data.v !== 1 && data.v !== 2) || !Array.isArray(data.residents) || data.residents.length !== 3) return null;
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
      const age = Math.max(6, Math.min(95, Math.trunc(rd.age || 24)));
      const ageBracket = ageBracketOf(age);
      const sleepingNow = shouldResidentSleep({ ageBracket }, w.daySeconds);
      let spKey = SPOTS[rd.spot] ? rd.spot : `engawa_${i}`;
      if (sleepingNow) spKey = `bed_${i}`;
      else if (spKey.startsWith('bed_')) spKey = `engawa_${i}`;
      const sp = SPOTS[spKey];
      const tgtKey = sleepingNow ? `bed_${i}` : (SPOTS[rd.targetSpot] && !rd.targetSpot.startsWith('bed_') ? rd.targetSpot : spKey);
      return {
        idx: i,
        id: Number(rd.id) || i + 1,
        name: String(rd.name || `旅人${i + 1}`).slice(0, 12),
        sex: rd.sex === 0 ? 0 : 1,
        age,
        ageBracket,
        archetypeKey: String(rd.archetypeKey || 'calm'),
        archetypeLabel: String(rd.archetypeLabel || '穏やか'),
        archetypeDesc: String(rd.archetypeDesc || ''),
        valueAxisKey: String(rd.valueAxisKey || ''),
        valuePole: rd.valuePole === 'b' ? 'b' : (rd.valuePole === 'a' ? 'a' : ''),
        valueLabel: String(rd.valueLabel || ''),
        personaTrait: String(rd.personaTrait || ''),
        clashTendency: String(rd.clashTendency || ''),
        speechHabit: String(rd.speechHabit || ''),
        petPeeve: String(rd.petPeeve || ''),
        appearanceSeed: (rd.appearanceSeed >>> 0) || (i * 997 + 17),
        tunicIdx: Math.max(0, Math.min(7, Math.trunc(rd.tunicIdx ?? i))),
        scarfIdx: Math.max(0, Math.min(5, Math.trunc(rd.scarfIdx ?? i))),
        hairStyle: Math.max(0, Math.min(7, Math.trunc(rd.hairStyle ?? i))),
        spot: spKey,
        targetSpot: tgtKey,
        zone: sp.zone,
        waypoints: [],
        asleep: sp.area === 'bed' || sleepingNow,
        x: sp.x,
        z: sp.z,
        y: spotWorldY(sp),
        dirX: i === 2 ? -1 : 1,
        pose: (sp.area === 'bed' || sleepingNow) ? 'sleep' : sp.seated ? 'sit' : 'idle',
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
    const pairInfo = assignDefaultTraits(w.residents, w.seed);
    if (data.relation && typeof data.relation === 'object') {
      const stage = RELATION_STAGE_LABELS[data.relation.stage] ? data.relation.stage : 'calm';
      const rp = Array.isArray(data.relation.riftPair) && data.relation.riftPair.length === 2
        ? data.relation.riftPair.map((v) => Math.max(0, Math.min(2, Math.trunc(v))))
        : pairInfo.riftPair;
      w.relation = {
        stage,
        tension: Math.max(0, Math.min(1, Number(data.relation.tension) || 0.12)),
        riftPair: rp,
        mediatorIdx: [0, 1, 2].find((k) => !rp.includes(k)) ?? pairInfo.mediatorIdx,
        riftTopic: String(data.relation.riftTopic || '').slice(0, 24),
        scenesInStage: Math.max(0, Math.trunc(data.relation.scenesInStage || 0)),
        notes: Array.isArray(data.relation.notes) ? data.relation.notes.slice(0, 8) : [],
        unresolvedThreads: Array.isArray(data.relation.unresolvedThreads) ? data.relation.unresolvedThreads.slice(0, 4) : [],
      };
    } else {
      w.relation = {
        stage: 'calm',
        tension: 0.12,
        riftPair: pairInfo.riftPair.slice(),
        mediatorIdx: pairInfo.mediatorIdx,
        riftTopic: '',
        scenesInStage: 0,
        notes: [],
        unresolvedThreads: [],
      };
    }
    for (const r of w.residents) {
      if (r.targetSpot !== r.spot) w._setTargetSpot(r, r.targetSpot);
    }
    w._goodnightSentToday = w.isAnyAsleep();
    w._morningWakeSentToday = !w.isAnyAsleep();
    return w;
  }
}

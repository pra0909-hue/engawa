// ENGAWA v0.1 — Local Auto-Save & Away-Time Revisit Postcard

import { EngawaWorld } from './riverbed.js';

const WORLD_STORAGE_KEY = 'engawa_world_v1';

export function saveEngawaState(world, history = [], opts = {}) {
  try {
    const payload = {
      savedAtMs: Date.now(),
      world: world.serialize(),
      history: history.slice(-24),
      soundEnabled: Boolean(opts.soundEnabled),
    };
    localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

export function loadEngawaState(topicWords = []) {
  try {
    const raw = localStorage.getItem(WORLD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const world = EngawaWorld.deserialize(parsed.world);
    if (!world) return null;
    const elapsedMs = Math.max(0, Date.now() - (Number(parsed.savedAtMs) || Date.now()));
    const awayHours = elapsedMs / 3600000;
    let postcard = '';
    if (awayHours >= 5 / 60) {
      const stats = world.simulateAwayHours(awayHours, topicWords);
      if (stats) {
        const wText = stats.words && stats.words.length > 0
          ? `、『${stats.words[0]}』の話をしていたみたいです`
          : '、海を眺めながらのんびり過ごしていたみたいです';
        postcard = `留守のあいだに、3人で${stats.teas}杯ほどお茶を囲み${wText}。`;
      }
    }
    return {
      world,
      history: Array.isArray(parsed.history) ? parsed.history.slice(-24) : [],
      soundEnabled: Boolean(parsed.soundEnabled),
      postcard,
    };
  } catch (_) {
    return null;
  }
}

export function clearEngawaState() {
  try {
    localStorage.removeItem(WORLD_STORAGE_KEY);
  } catch (_) {}
}

// ENGAWA v0.1 — Fullscreen Seaside Veranda 3-Person Terrarium Loop

import { EngawaWorld, WEATHER_NAMES } from './riverbed.js';
import { DailyTopicBank } from './topics.js';
import { EngawaConversationDirector } from './conversation.js';
import { EngawaRenderer3D } from './renderer3d.js';
import { EngawaSoundscape } from './audio.js';
import { saveEngawaState, loadEngawaState, clearEngawaState } from './storage.js';

const $ = (id) => document.getElementById(id);

const SVG_SOUND_ON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
const SVG_SOUND_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
const SVG_VIEW_INTIMATE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/></svg>';
const SVG_VIEW_GARDEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18l5-5 4 4 3-3 6 4"/><circle cx="16.5" cy="7.5" r="2.2"/><rect x="2.5" y="4" width="19" height="16" rx="2"/></svg>';

function currentSeasonFromClock() {
  const m = new Date().getMonth() + 1;
  if (m >= 3 && m <= 5) return 1;
  if (m >= 6 && m <= 8) return 2;
  if (m >= 9 && m <= 11) return 3;
  return 4;
}

class EngawaApp {
  constructor() {
    this.topicBank = new DailyTopicBank();
    this.audio = new EngawaSoundscape();
    this.renderer = null;
    this.world = null;
    this.director = null;
    this.paused = false;
    this.lastFrameMs = 0;
    this.lastUiMs = 0;
    this.lastSaveMs = 0;
    this.dragging = false;
    this.lastPointer = [0, 0];
    this.noticeTimer = null;
    this.awayTimer = null;
    this.hasNativePopover = typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
  }

  _getAiConfig() {
    try {
      return {
        apiKey: localStorage.getItem('engawa_gemini_key') || '',
        model: localStorage.getItem('engawa_gemini_model') || 'gemini-4-hydrogen',
      };
    } catch (_) {
      return { apiKey: '', model: 'gemini-4-hydrogen' };
    }
  }

  _showNotice(msg) {
    const el = $('noticeToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  _showAwayCard(text) {
    const el = $('awayCard');
    const body = $('awayCardText');
    if (!el || !body || !text) return;
    body.textContent = text;
    el.classList.add('show');
    clearTimeout(this.awayTimer);
    this.awayTimer = setTimeout(() => el.classList.remove('show'), 8000);
  }

  _hideOfferPopover() {
    const pop = $('offerPopover');
    if (!pop) return;
    if (this.hasNativePopover) {
      try { if (pop.matches(':popover-open')) pop.hidePopover(); } catch (_) {}
    } else {
      pop.classList.remove(':popover-open');
    }
  }

  _setMenuOpen(open) {
    const menu = $('quietMenu');
    const btn = $('menuBtn');
    if (!menu || !btn) return;
    menu.hidden = !open;
    btn.classList.toggle('active', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      this._hideOfferPopover();
      this._renderMenuDetails();
    }
  }

  _syncViewButton() {
    const btn = $('viewBtn');
    if (!btn) return;
    const isIntimate = this.renderer.viewMode === 'intimate';
    btn.innerHTML = isIntimate ? SVG_VIEW_GARDEN : SVG_VIEW_INTIMATE;
    btn.title = isIntimate ? '庭全体を見る' : '寄り視点へ';
    btn.setAttribute('aria-label', btn.title);
    btn.classList.toggle('active', isIntimate);
  }

  _renderHistory() {
    const list = $('historyList');
    if (!list) return;
    list.innerHTML = '';
    const rows = this.director.history.slice(-18).reverse();
    if (rows.length === 0) {
      const p = document.createElement('div');
      p.className = 'hist-row';
      p.textContent = 'まだ会話は始まったばかりです。';
      list.appendChild(p);
      return;
    }
    for (const h of rows) {
      const div = document.createElement('div');
      div.className = 'hist-row';
      const st = document.createElement('strong');
      st.textContent = h.speakerName;
      const sp = document.createElement('span');
      sp.textContent = h.text;
      const sm = document.createElement('small');
      sm.textContent = h.timeLabel || '';
      div.append(st, sp, sm);
      list.appendChild(div);
    }
  }

  _renderMenuDetails() {
    const snap = this.world.getSnapshot();
    const cards = $('trioCards');
    if (cards) {
      cards.innerHTML = '';
      for (const r of snap.residents) {
        const card = document.createElement('div');
        card.className = 'trio-card';
        const top = document.createElement('div');
        top.className = 'trio-card-top';
        const nm = document.createElement('strong');
        nm.textContent = `${r.name}（${r.age}歳・${r.sex === 0 ? '女' : '男'}）`;
        const arch = document.createElement('span');
        arch.textContent = r.asleep ? `${r.archetypeLabel}・おやすみ中` : r.archetypeLabel;
        top.append(nm, arch);
        const desc = document.createElement('p');
        desc.textContent = r.personaTrait || r.archetypeDesc;
        card.append(top, desc);
        cards.appendChild(card);
      }
    }

    const rel = snap.relation || { stageLabel: '穏やかにほどけている', notes: [], unresolvedThreads: [] };
    const stageLine = $('relationStageLine');
    if (stageLine) {
      stageLine.textContent = rel.stageLabel || '穏やかにほどけている';
    }
    const notesList = $('relationNotesList');
    if (notesList) {
      notesList.innerHTML = '';
      const notes = Array.isArray(rel.notes) ? rel.notes.slice(0, 6) : [];
      if (notes.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'menu-hint';
        empty.textContent = 'まだ特別な出来事はありません。';
        notesList.appendChild(empty);
      } else {
        for (const n of notes) {
          const row = document.createElement('div');
          row.className = 'relation-note-row';
          const sm = document.createElement('small');
          sm.textContent = `${n.day ? `${n.day}日目` : ''}${n.phaseLabel ? `・${n.phaseLabel}` : ''}`;
          const tx = document.createElement('span');
          tx.textContent = n.text || '';
          row.append(sm, tx);
          notesList.appendChild(row);
        }
      }
    }
    const unres = $('unresolvedHint');
    if (unres) {
      const threads = Array.isArray(rel.unresolvedThreads) ? rel.unresolvedThreads : [];
      if (threads.length > 0 && threads[0].topic) {
        unres.hidden = false;
        unres.textContent = `言い残したこと: 「${threads[0].topic}」`;
      } else {
        unres.hidden = true;
        unres.textContent = '';
      }
    }

    const meta = $('topicMeta');
    const chips = $('topicChips');
    if (meta) {
      if (this.topicBank.items.length > 0) {
        const when = this.topicBank.updatedAtJst || (this.topicBank.updatedAt ? this.topicBank.updatedAt.slice(0, 10) : '最新');
        meta.textContent = `${when} 更新 · 穏やかな話題 ${this.topicBank.items.length}件（オフライン保存済）`;
      } else {
        meta.textContent = '季節の言葉パックを使用中（接続時に自動取得）';
      }
    }
    if (chips) {
      chips.innerHTML = '';
      const words = this.topicBank.items.length > 0
        ? this.topicBank.items.slice(0, 14).map((x) => x.word)
        : this.topicBank.getHeaderPreview(6);
      for (const w of words) {
        const sp = document.createElement('span');
        sp.className = 'topic-chip';
        sp.textContent = w;
        chips.appendChild(sp);
      }
    }
  }

  _refreshHeader() {
    const snap = this.world.getSnapshot();
    $('clockLine').textContent = `${snap.seasonName}・${snap.phaseLabel}`;
    $('weatherText').textContent = snap.weatherName;
    const prev = this.topicBank.getHeaderPreview(2).join('・');
    $('windTopicHint').textContent = prev ? `今日の風便り: ${prev}` : '今日の風便り: 凪';
    if (snap.allAsleep && this.director && this.director.queue.length === 0 && !this.director.pendingTurn && this.renderer && this.renderer.bubbles.length === 0) {
      const subText = $('subText');
      if ($('subSpeaker')) $('subSpeaker').textContent = '縁側';
      if (subText) {
        subText.textContent = '波の音を聞きながら、3人はぐっすり眠っています…';
        subText.classList.remove('whisper', 'silence');
      }
    }
  }

  _saveNow() {
    saveEngawaState(this.world, this.director.history, { soundEnabled: !this.audio.muted });
    this.lastSaveMs = performance.now();
  }

  _createDirector() {
    this.director = new EngawaConversationDirector(this.topicBank, {
      onTurn: (entry, turn) => {
        const subText = $('subText');
        if ($('subSpeaker')) $('subSpeaker').textContent = entry.speakerName;
        if (subText) {
          subText.textContent = entry.text;
          subText.classList.toggle('whisper', Boolean(turn && turn.whisper));
          subText.classList.remove('silence');
        }
        const ttl = turn && turn.pace === 'quick' ? 2.9 : turn && turn.pace === 'slow' ? 6.4 : 4.9;
        this.renderer.showBubble(entry.speakerIdx, entry.speakerName, entry.text, ttl, {
          whisper: Boolean(turn && turn.whisper),
          emotion: (turn && turn.emotion) || 'calm',
        });
        if (!$('historyPanel')?.hidden) this._renderHistory();
      },
      onSilence: (turn, relation) => {
        const subText = $('subText');
        if ($('subSpeaker')) $('subSpeaker').textContent = '縁側';
        if (subText) {
          subText.textContent = '……';
          subText.classList.remove('whisper');
          subText.classList.add('silence');
        }
        this.renderer.showSilenceCue(Math.max(2.2, (turn && turn.pauseBefore) || 3.4), relation);
      },
      onSceneComplete: () => {
        this._saveNow();
        if (!$('quietMenu')?.hidden) this._renderMenuDetails();
      },
    });
  }

  _spawnNewTrio(seed) {
    this.world = new EngawaWorld(seed, {
      season: currentSeasonFromClock(),
      daySeconds: 39600,
    });
    this._createDirector();
    if ($('subSpeaker')) $('subSpeaker').textContent = '縁側';
    if ($('subText')) $('subText').textContent = `${this.world.residents.map((r) => r.name).join('・')}が集まりました。`;
    this._renderHistory();
    this._renderMenuDetails();
    this._refreshHeader();
    this._saveNow();
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.renderer.resize());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this._saveNow(); });
    window.addEventListener('pagehide', () => this._saveNow());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this._setMenuOpen(false);
        this._hideOfferPopover();
        if ($('historyPanel')) {
          $('historyPanel').hidden = true;
          $('historyToggleBtn')?.setAttribute('aria-expanded', 'false');
        }
      }
    });

    $('awayCard')?.addEventListener('click', () => $('awayCard').classList.remove('show'));

    // Popover fallback if native popover unsupported
    if (!this.hasNativePopover) {
      $('offerBtn')?.addEventListener('click', () => {
        $('offerPopover')?.classList.toggle(':popover-open');
      });
    }

    $('soundBtn')?.addEventListener('click', () => {
      const on = this.audio.toggleMute();
      const b = $('soundBtn');
      if (b) {
        b.innerHTML = on ? SVG_SOUND_ON : SVG_SOUND_OFF;
        b.classList.toggle('active', on);
      }
      this._showNotice(on ? '環境音をオンにしました' : '環境音を静かにしました');
    });

    $('viewBtn')?.addEventListener('click', () => {
      const next = this.renderer.viewMode === 'intimate' ? 'garden' : 'intimate';
      this.renderer.setViewMode(next);
      this._syncViewButton();
    });

    $('menuBtn')?.addEventListener('click', () => {
      this._setMenuOpen($('quietMenu')?.hidden ?? true);
    });
    $('menuCloseBtn')?.addEventListener('click', () => this._setMenuOpen(false));

    $('historyToggleBtn')?.addEventListener('click', () => {
      const panel = $('historyPanel');
      const open = panel.hidden;
      panel.hidden = !open;
      $('historyToggleBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) this._renderHistory();
    });
    $('historyCloseBtn')?.addEventListener('click', () => {
      $('historyPanel').hidden = true;
      $('historyToggleBtn').setAttribute('aria-expanded', 'false');
    });

    // Offerings
    $('offerTeaBtn')?.addEventListener('click', () => {
      const res = this.world.offerTea();
      if (!res?.sleeping) this.director.interruptForOffering();
      this.renderer.addRipple(0.2, 1.1, '#f7df9d');
      this.audio.playTeaPour();
      this._hideOfferPopover();
      this._showNotice(res?.sleeping
        ? '3人は眠っています。丸テーブルにそっとお茶を置きました'
        : '丸テーブルに温かいお茶を置きました');
      this._saveNow();
    });

    $('offerChimeBtn')?.addEventListener('click', () => {
      const res = this.world.ringWindChime();
      this.director.interruptForOffering();
      this.renderer.addRipple(-1.45, -1.55, '#a8e6f0');
      this.audio.playWindChime();
      this._hideOfferPopover();
      this._showNotice(res?.sleeping
        ? '眠っている3人の軒先で、風鈴が静かに鳴りました'
        : '軒先の風鈴が澄んで鳴りました');
      this._saveNow();
    });

    $('offerWeatherBtn')?.addEventListener('click', () => {
      const asleep = this.world.isAllAsleep();
      const wIdx = this.world.cycleWeather();
      if (!asleep) this.director.interruptForOffering();
      this._refreshHeader();
      this._hideOfferPopover();
      this._showNotice(`空模様を「${WEATHER_NAMES[wIdx]}」に変えました`);
      this._saveNow();
    });

    $('memoForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('memoInput');
      const txt = inp.value.trim();
      if (!txt) return;
      const asleep = this.world.isAllAsleep();
      if (this.world.placeMemo(txt)) {
        inp.value = '';
        if (!asleep) this.director.interruptForOffering();
        this.renderer.addRipple(0.2, 1.1, '#fff3cd');
        this.audio.playMemoRustle();
        this._hideOfferPopover();
        this._showNotice(asleep
          ? `眠っている3人のために、机に「${txt}」のメモを置いておきました`
          : `机に「${txt}」のメモを置きました`);
        this._saveNow();
      }
    });

    // Menu actions
    $('nextPhaseBtn')?.addEventListener('click', () => {
      const ph = this.world.advanceTimeOfDay();
      this.director.interruptForOffering();
      this._refreshHeader();
      this._showNotice(`時間帯を「${ph.label}」へ進めました`);
      this._saveNow();
    });
    $('nextSeasonBtn')?.addEventListener('click', () => {
      this.world.advanceSeason();
      this.director.interruptForOffering();
      this._refreshHeader();
      this._showNotice('次の季節の風が吹きました');
      this._saveNow();
    });
    $('pauseBtn')?.addEventListener('click', () => {
      this.paused = !this.paused;
      $('pauseBtn').textContent = this.paused ? '再開' : '一時停止';
      $('pauseBtn').classList.toggle('active', this.paused);
    });

    $('refreshTopicsBtn')?.addEventListener('click', async () => {
      const btn = $('refreshTopicsBtn');
      btn.disabled = true;
      btn.textContent = '更新中…';
      const res = await this.topicBank.syncFromServer(true);
      this._renderMenuDetails();
      this._refreshHeader();
      btn.disabled = false;
      btn.textContent = '今すぐ更新';
      this._showNotice(res.ok ? `今日の話題ワードを${res.count}件更新しました` : '現在はキャッシュ・季節の言葉を使用中です');
    });

    $('aiKeyInput')?.addEventListener('change', (e) => {
      try { localStorage.setItem('engawa_gemini_key', e.target.value.trim()); } catch (_) {}
      this._showNotice(e.target.value.trim() ? 'AI設定を保存しました' : 'オフライン会話へ戻しました');
    });
    $('aiModelSelect')?.addEventListener('change', (e) => {
      try { localStorage.setItem('engawa_gemini_model', e.target.value); } catch (_) {}
    });

    $('newTrioBtn')?.addEventListener('click', () => {
      clearEngawaState();
      const seed = Math.floor(Math.random() * 99999) + 1;
      this._spawnNewTrio(seed);
      this._setMenuOpen(false);
      this._showNotice('新しい3人を迎えました');
    });

    // Smooth camera drag & zoom
    const cv = $('glCanvas');
    cv.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastPointer = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPointer[0];
      const dy = e.clientY - this.lastPointer[1];
      this.lastPointer = [e.clientX, e.clientY];
      this.renderer.yaw -= dx * 0.0065;
      this.renderer.desiredPitch = Math.max(0.14, Math.min(0.88, this.renderer.desiredPitch + dy * 0.0045));
    });
    cv.addEventListener('pointerup', () => { this.dragging = false; });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.renderer.desiredDistance = Math.max(6.8, Math.min(26.0, this.renderer.desiredDistance + e.deltaY * 0.02));
    }, { passive: false });
  }

  async init() {
    this.renderer = new EngawaRenderer3D($('glCanvas'), $('hudCanvas'));
    const cfg = this._getAiConfig();
    if ($('aiKeyInput')) $('aiKeyInput').value = cfg.apiKey;
    if ($('aiModelSelect')) $('aiModelSelect').value = cfg.model;

    const loaded = loadEngawaState(this.topicBank.getHeaderPreview(2));
    if (loaded) {
      this.world = loaded.world;
      this._createDirector();
      this.director.restoreHistory(loaded.history);
      if (loaded.history.length > 0) {
        const last = loaded.history[loaded.history.length - 1];
        if ($('subSpeaker')) $('subSpeaker').textContent = last.speakerName;
        if ($('subText')) $('subText').textContent = last.text;
      }
      if (loaded.postcard) this._showAwayCard(loaded.postcard);
    } else {
      const seed = (Date.now() & 0xffffff) || 2027;
      this._spawnNewTrio(seed);
    }

    this._syncViewButton();
    this._refreshHeader();
    this._renderMenuDetails();
    this._bindEvents();

    // Sync today's extracted news words asynchronously without blocking frame 1
    this.topicBank.syncFromServer(false).then((res) => {
      if (res.ok) {
        this._refreshHeader();
        if (!$('quietMenu')?.hidden) this._renderMenuDetails();
      }
    });

    this.lastFrameMs = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(nowMs) {
    const dtSec = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (!this.paused) {
      this.world.step(dtSec);
    }
    this.director.step(dtSec, this.world, this._getAiConfig(), this.paused);

    const snap = this.world.getSnapshot();
    this.renderer.render(snap, nowMs / 1000, dtSec);
    this.audio.update(snap, nowMs / 1000);

    if (nowMs - this.lastUiMs >= 900) {
      this.lastUiMs = nowMs;
      this._refreshHeader();
    }
    if (nowMs - this.lastSaveMs >= 12000) {
      this._saveNow();
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new EngawaApp();
  app.init().catch((err) => {
    console.error('[ENGAWA init error]', err);
    const cl = $('clockLine');
    if (cl) cl.textContent = '初期化に失敗しました: ' + err.message;
  });
});

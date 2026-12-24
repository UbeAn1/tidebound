// Deterministic game state: fixed-step movement, tide easing, time, camera, interactions, quests, toasts and UI.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, TIDE_COUNT, SCALE_COUNTS, START_TIME_SEC, TIDE_EASE, CODEX_LAYOUT, UI_HIT, hitBox } from './config.js';
import { clamp } from './random.js';
import { TIDES, tideSeaY, tideLevelOf, dialLevelFromPoint } from './tides.js';
import { clockParts, isNight, advanceTime } from './daynight.js';
import { groundYAt, regionIndexAt } from './terrain.js';
import { createPlayer, stepPlayer, reconcileMode } from './player.js';
import { REGIONS } from './regions.js';
import { SHRINES } from './shrines.js';
import { SPECIES, speciesVisible, speciesY } from './species.js';
import { NPCS, npcById } from './npcs.js';
import { QUESTS, evaluateQuest } from './quests.js';
import { regionStatus } from './world.js';

export class GameState {
  constructor(o = {}) {
    this.audio = o.audio ?? null; this.seed = o.seed ?? 1; this.muted = false; this.panel = 'title'; this.started = false; this.dialogue = null;
    this.dialDrag = false; this._down = null; this._downOnDial = false; this.pendingJump = false; this.stepTimer = 0; this.codexScroll = 0;
    this.toasts = []; this.prompt = null; this.cameraLocked = false; this.timeSec = START_TIME_SEC; this.tide = 3; this.targetTide = 3;
    this.player = createPlayer(120, tideSeaY(3)); this.camera = { x: 0, y: 80 }; this.respawnShrine = null;
    this.state = { shrines: new Set(), species: new Set(), relics: new Set(), npcsMet: new Set(), questsDone: new Set(), sailedRegions: new Set() };
    if (o.titleBackdrop !== false) this._setupTitleBackdrop();
  }
  _setupTitleBackdrop() {
    Object.assign(this, { panel: 'title', started: false, tide: 4, targetTide: 4, timeSec: (18.27 / 24) * 300, cameraLocked: true, dialogue: null, prompt: null, toasts: [] });
    this.player = createPlayer(600, tideSeaY(4)); Object.assign(this.player, { x: 600, y: this.seaY, mode: 'boat', dir: 1 }); this.camera = { x: 40, y: 310 };
  }
  get seaY() { return tideSeaY(this.tide); }
  get tideLevel() { return tideLevelOf(this.tide); }
  get hours() { return clockParts(this.timeSec).hours; }
  get regionIndex() { return regionIndexAt(this.player.x); }
  get region() { return REGIONS[this.regionIndex]; }
  progress() { const s = this.state; return { shrines: s.shrines.size, species: s.species.size, relics: s.relics.size, questsDone: s.questsDone.size, npcsMet: s.npcsMet.size }; }
  codexViewHeight() { return CODEX_LAYOUT.h - 112; }
  codexMaxScroll() { return Math.max(0, REGIONS.length * CODEX_LAYOUT.regionH - this.codexViewHeight()); }
  sfx(n) { if (this.audio) this.audio.play(n); }
  pushToast(text, kind = 'info', ttl = 2.2) { this.toasts.push({ text, kind, ttl, maxTtl: ttl }); if (this.toasts.length > 4) this.toasts.shift(); }
  start() {
    if (this.panel !== 'title' && this.started) return;
    Object.assign(this, { started: true, panel: null, dialogue: null, cameraLocked: false, timeSec: START_TIME_SEC, tide: 3, targetTide: 3, toasts: [] });
    this.player = createPlayer(120, tideSeaY(3)); this.camera = { x: 0, y: 80 };
    this.pushToast('TIDE 3/7 · HALF TIDE — WELCOME TO THE DROWNED BAZAAR', 'tide', 3.2); this.sfx('start'); this.snapCamera(); this.updatePrompt();
  }
  cameraTarget() { const p = this.player; return { x: clamp(p.x - VIEW_W * .5 + p.dir * 70 + clamp(p.vx * .35, -45, 45), 0, WORLD_W - VIEW_W), y: clamp(p.y - 390, 0, WORLD_H - VIEW_H) }; }
  snapCamera() { const t = this.cameraTarget(); this.camera.x = t.x; this.camera.y = t.y; }
  updateCamera(dt) { if (this.cameraLocked) return; const t = this.cameraTarget(), k = 1 - Math.exp(-dt * 4.2); this.camera.x += (t.x - this.camera.x) * k; this.camera.y += (t.y - this.camera.y) * k; }

  evaluateQuests() {
    for (const q of QUESTS) if (!this.state.questsDone.has(q.id) && evaluateQuest(q, this.state).done) {
      this.state.questsDone.add(q.id); this.pushToast(`QUEST COMPLETE — ${q.title}`, 'quest', 3); this.sfx('quest');
    }
  }
  _onTransition(t) { this.pushToast(t === 'float' ? 'THE FLOOD LIFTS THE BOAT FREE' : 'THE KEEL TOUCHES GROUND — WALK ON', 'info', 1.7); this.sfx('beach'); }
  _reconcile(announce = true) {
    const t = reconcileMode(this.player, this.seaY); if (t && announce) this._onTransition(t);
    if (this.player.mode === 'boat') this.player.y = this.seaY; else if (this.player.grounded) this.player.y = groundYAt(this.player.x);
    return t;
  }

  step(dt, held = null) {
    if (this.panel === 'title') return;
    const d = this.targetTide - this.tide; this.tide = Math.abs(d) > 1e-4 ? this.tide + clamp(d, -TIDE_EASE * dt, TIDE_EASE * dt) : this.targetTide;
    if (this.panel === null) this.timeSec = advanceTime(this.timeSec, dt, !!(held && held.has('KeyT')));
    this._reconcile(true);
    if (this.panel === null) {
      const tr = stepPlayer(this.player, { left: !!(held && (held.has('KeyA') || held.has('ArrowLeft'))), right: !!(held && (held.has('KeyD') || held.has('ArrowRight'))), jump: this.pendingJump }, this.seaY, dt);
      this.pendingJump = false; if (tr) this._onTransition(tr);
      this.player.x = clamp(this.player.x, 0, WORLD_W);
      if (this.player.mode === 'boat') { this.player.y = this.seaY; if (this.tideLevel >= 4 && !this.state.sailedRegions.has(this.regionIndex)) { this.state.sailedRegions.add(this.regionIndex); this.evaluateQuests(); } }
      this.updateCamera(dt);
      if (Math.abs(this.player.vx) > 50) { this.stepTimer -= dt; if (this.stepTimer <= 0) { this.stepTimer = this.player.mode === 'boat' ? .55 : .34; this.sfx(this.player.mode === 'boat' ? 'paddle' : 'step'); } } else this.stepTimer = 0;
    } else { this.pendingJump = false; if (this.panel === 'codex') this.updateCamera(dt); }
    this.evaluateQuests();
    for (const t of this.toasts) t.ttl -= dt; this.toasts = this.toasts.filter((t) => t.ttl > 0);
    this.updatePrompt();
    if (this.audio) this.audio.updateAmbient(this.player.mode, this.tide, isNight(this.hours));
  }

  scanInteractable() {
    if (this.panel !== null) return null;
    const p = this.player, seaY = this.seaY, tl = this.tideLevel, hrs = this.hours; let best = null;
    for (const n of NPCS) { const dx = Math.abs(n.x - p.x); if (dx < 64 && Math.abs(n.y - p.y) < 88 && (!best || dx < best.d)) best = { d: dx, type: 'npc', ref: n, key: 'F', kind: 'npc', text: `TALK TO ${n.name.toUpperCase()}` }; }
    if (best) return best;
    for (const sp of SPECIES) { if (this.state.species.has(sp.id) || !speciesVisible(sp, tl, hrs)) continue; const dx = Math.abs(sp.x - p.x); if (dx < 74 && Math.abs(speciesY(sp, seaY) - p.y) < 98 && (!best || dx < best.d)) best = { d: dx, type: 'species', ref: sp, key: 'F', kind: 'species', text: `OBSERVE ${sp.name.toUpperCase()}` }; }
    if (best) return best;
    for (const s of SHRINES) { if (this.state.shrines.has(s.id)) continue; const dx = Math.abs(s.x - p.x); if (dx < 56 && Math.abs(s.y - p.y) < 74 && (!best || dx < best.d)) best = { d: dx, type: 'shrine', ref: s, key: 'F', kind: 'shrine', text: `LIGHT SHRINE — ${s.name.toUpperCase()}` }; }
    if (best) return best;
    for (const r of REGIONS) { if (this.state.relics.has(r.index)) continue; const lm = r.landmark, dx = Math.abs(lm.x - p.x); if (dx < 84 && Math.abs(groundYAt(lm.x) - p.y) < 92) return tl <= 2 ? { d: dx, type: 'relic', ref: r, key: 'F', kind: 'relic', text: `CLAIM RELIC — ${lm.relic.toUpperCase()}` } : { d: dx, type: 'relic_locked', ref: r, key: '!', kind: 'locked', text: `LOWER TIDE TO 2 FOR ${lm.relic.toUpperCase()}` }; }
    return null;
  }
  updatePrompt() {
    if (this.panel !== null) { this.prompt = null; return; }
    const n = this.scanInteractable(); this.prompt = n ? { key: n.key, text: n.text.length > 52 ? n.text.slice(0, 51) + '…' : n.text, kind: n.kind, type: n.type } : null;
  }

  interact() {
    if (this.panel !== null) return false;
    const n = this.scanInteractable(); if (!n) return false;
    if (n.type === 'npc') { this.state.npcsMet.add(n.ref.id); this.sfx('npc'); this.dialogue = { npcId: n.ref.id, line: 0 }; this.panel = 'dialogue'; this.evaluateQuests(); }
    else if (n.type === 'species') { this.state.species.add(n.ref.id); this.sfx('species'); this.pushToast(`SPECIES RECORDED — ${n.ref.name}`, 'species', 2.7); this.evaluateQuests(); }
    else if (n.type === 'shrine') { this.state.shrines.add(n.ref.id); this.respawnShrine = n.ref; this.sfx('shrine'); this.pushToast(`SHRINE LIT — ${n.ref.name}`, 'shrine', 2.8); this.evaluateQuests(); }
    else if (n.type === 'relic') { this.state.relics.add(n.ref.index); this.sfx('relic'); this.pushToast(`RELIC CLAIMED — ${n.ref.landmark.relic}`, 'relic', 3.2); this.evaluateQuests(); }
    else { this.sfx('deny'); this.pushToast('THE RELIC LIES DEEP — LOWER THE MOON TO TIDE 2 OR LESS', 'info', 2.4); }
    this.updatePrompt(); return true;
  }
  advanceDialogue() {
    if (!this.dialogue) return; const npc = npcById(this.dialogue.npcId);
    if (npc && this.dialogue.line < npc.lines.length - 1) { this.dialogue.line++; this.sfx('npc'); } else { this.dialogue = null; this.panel = null; } this.updatePrompt();
  }
  openPanel(name) {
    if (name === null || name === undefined || name === 'close') { this.closePanel(); return; }
    if (name === 'codex') { if (this.panel === 'title') return; this.panel = 'codex'; this.codexScroll = clamp(this.regionIndex * CODEX_LAYOUT.regionH, 0, this.codexMaxScroll()); this.sfx('codex'); }
    else if (name === 'title') this._setupTitleBackdrop();
    else if (name === 'atlas' || name === 'pause') { this.panel = name; this.sfx('codex'); }
    this.updatePrompt();
  }
  closePanel() { if (this.panel === 'title') return; if (this.panel === 'dialogue') this.dialogue = null; this.panel = null; this.pendingJump = false; this.sfx('codex'); this.updatePrompt(); }
  teleport(x) { const px = clamp(Number(x) || 0, 0, WORLD_W), p = this.player; Object.assign(p, { x: px, y: groundYAt(px), vx: 0, vy: 0, mode: 'walk', grounded: true }); this._reconcile(false); this.snapCamera(); this.updatePrompt(); }
  setTide(v) { const n = clamp(Number(v) || 0, 0, TIDE_COUNT - 1); this.targetTide = n; this.tide = n; this._reconcile(false); if (!this.cameraLocked) this.snapCamera(); this.updatePrompt(); }
  setTimeSec(s) { this.timeSec = Math.max(0, Number(s) || 0); this.updatePrompt(); }
  respawn() { if (!this.respawnShrine) { this.sfx('deny'); this.pushToast('NO ANCHOR YET — LIGHT A SHRINE TO SET YOUR RETURNING POINT', 'info', 2.4); return false; } const s = this.respawnShrine; this.teleport(s.x); this.sfx('shrine'); this.pushToast(`RETURNED TO ${s.name}`, 'shrine', 2.4); return true; }

  processInput(input) {
    for (const e of input.consumeEvents()) {
      if (e.type === 'key') this._key(e);
      else if (e.type === 'down') this._pointerDown(e);
      else if (e.type === 'move') { if (this.dialDrag && (this.panel === null || this.panel === 'codex')) this._drag(e.x, e.y); }
      else if (e.type === 'up') this._pointerUp(e);
      else if (e.type === 'wheel') this._wheel(e);
    }
  }
  _drag(x, y) { const lv = dialLevelFromPoint(x, y); if (lv !== null) this.targetTide = clamp(lv, 0, TIDE_COUNT - 1); }
  _pointerDown(e) { this._down = { x: e.x, y: e.y }; this._downOnDial = false; if ((this.panel === null || this.panel === 'codex') && dialLevelFromPoint(e.x, e.y) !== null) { this._downOnDial = true; this.dialDrag = true; this._drag(e.x, e.y); } }
  _pointerUp(e) {
    this.dialDrag = false; const onDial = this._downOnDial; this._downOnDial = false; this._down = null; if (!e.clicked || onDial) return;
    if (this.panel === 'title') this.start(); else if (this.panel === 'dialogue') this.advanceDialogue(); else if (this.panel === 'pause') this.closePanel();
    else if (this.panel === 'atlas') { if (hitBox(UI_HIT.atlasClose, e.x, e.y)) this.closePanel(); }
    else if (this.panel === 'codex') { if (hitBox(UI_HIT.codexClose, e.x, e.y) || e.x < CODEX_LAYOUT.x) this.closePanel(); }
  }
  _wheel(e) { if (this.panel === 'codex') this.codexScroll = clamp(this.codexScroll + e.dy * .6, 0, this.codexMaxScroll()); else if (this.panel === null) this.targetTide = clamp(this.targetTide + (e.dy < 0 ? .2 : -.2), 0, TIDE_COUNT - 1); }

  _key(e) {
    const k = e.code, r = !!e.repeat;
    if (k === 'KeyV' && !r) { this.muted = !this.muted; if (this.audio) this.audio.setMuted(this.muted); this.pushToast(this.muted ? 'SOUND MUTED' : 'SOUND ON', 'info', 1.4); return; }
    if (this.panel === 'title') { if (!r && (k === 'Enter' || k === 'NumpadEnter')) this.start(); return; }
    if (this.panel === 'dialogue') { if (!r && ['KeyF', 'Enter', 'NumpadEnter', 'Space'].includes(k)) this.advanceDialogue(); else if (!r && k === 'Escape') { this.dialogue = null; this.panel = null; this.updatePrompt(); } return; }
    if (this.panel === 'pause') { if (!r && ['KeyP', 'Escape', 'Enter', 'NumpadEnter'].includes(k)) this.closePanel(); return; }
    if (this.panel === 'atlas') { if (!r && ['KeyM', 'Tab', 'Escape'].includes(k)) this.closePanel(); return; }
    if (this.panel === 'codex') {
      if (!r && (k === 'KeyB' || k === 'Escape')) { this.closePanel(); return; }
      if (!r && (k === 'KeyM' || k === 'Tab')) { this.panel = 'atlas'; this.sfx('codex'); this.updatePrompt(); return; }
      if (!r && (k === 'KeyQ' || k === 'KeyE')) { this.targetTide = clamp(Math.round(this.targetTide) + (k === 'KeyE' ? 1 : -1), 0, TIDE_COUNT - 1); this.sfx('tide'); } return;
    }
    if (r) return;
    if (k === 'KeyM' || k === 'Tab') this.openPanel('atlas');
    else if (k === 'KeyB') this.openPanel('codex');
    else if (k === 'KeyP' || k === 'Escape') this.openPanel('pause');
    else if (k === 'KeyF' || k === 'Enter' || k === 'NumpadEnter') this.interact();
    else if (k === 'KeyR') this.respawn();
    else if (k === 'KeyQ' || k === 'KeyE') { this.targetTide = clamp(Math.round(this.targetTide) + (k === 'KeyE' ? 1 : -1), 0, TIDE_COUNT - 1); this.sfx('tide'); }
    else if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') this.pendingJump = true;
  }

  snapshot() {
    const cp = clockParts(this.timeSec), p = this.player, r = this.region, s = this.state;
    return {
      player: { x: +p.x.toFixed(2), y: +p.y.toFixed(2), vx: +p.vx.toFixed(2), vy: +p.vy.toFixed(2), dir: p.dir, mode: p.mode, grounded: p.grounded }, mode: p.mode,
      tide: +this.tide.toFixed(3), targetTide: +this.targetTide.toFixed(3), tideLevel: this.tideLevel, tideName: TIDES[this.tideLevel].name, seaY: +this.seaY.toFixed(2),
      timeSec: +this.timeSec.toFixed(2), clock: cp.label, hours: +cp.hours.toFixed(2), day: cp.day, region: { index: r.index, name: r.name, short: r.short }, counts: { ...SCALE_COUNTS },
      progress: this.progress(), shrines: s.shrines.size, species: s.species.size, relics: s.relics.size, questsDone: s.questsDone.size, npcsMet: s.npcsMet.size,
      panels: this.panel ? [this.panel] : [], panel: this.panel || null, dialogue: this.dialogue ? { npcId: this.dialogue.npcId, line: this.dialogue.line } : null,
      prompt: this.prompt ? { key: this.prompt.key, text: this.prompt.text, kind: this.prompt.kind } : null, toasts: this.toasts.map((t) => t.text),
      respawn: this.respawnShrine ? this.respawnShrine.id : null, codexScroll: +this.codexScroll.toFixed(1), camera: { x: +this.camera.x.toFixed(1), y: +this.camera.y.toFixed(1) }, regionStatus: regionStatus(r.index, s),
    };
  }
}



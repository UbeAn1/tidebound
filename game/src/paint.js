// Gilded panel, type, icon and key-cap helpers for the tide-chart UI (Canvas 2D).
import { FONT_TITLE, FONT_UI, COLORS } from './config.js';
import { clamp } from './random.js';

export function roundRect(c, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w - k, y); c.quadraticCurveTo(x + w, y, x + w, y + k); c.lineTo(x + w, y + h - k); c.quadraticCurveTo(x + w, y + h, x + w - k, y + h); c.lineTo(x + k, y + h); c.quadraticCurveTo(x, y + h, x, y + h - k); c.lineTo(x, y + k); c.quadraticCurveTo(x, y, x + k, y); c.closePath();
}
export function panel(c, x, y, w, h, o = {}) {
  const r = o.radius ?? 10;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12; c.shadowOffsetY = 4; roundRect(c, x, y, w, h, r); c.fillStyle = o.fill ?? 'rgba(5,23,35,.86)'; c.fill(); c.restore();
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#e7bd6a'); g.addColorStop(.5, '#9b6d30'); g.addColorStop(1, '#e7bd6a');
  roundRect(c, x, y, w, h, r); c.strokeStyle = g; c.lineWidth = o.lineWidth ?? 1.5; c.stroke();
  if (o.inner !== false) { roundRect(c, x + 4, y + 4, w - 8, h - 8, Math.max(2, r - 3)); c.strokeStyle = 'rgba(246,214,138,.33)'; c.lineWidth = 1; c.stroke(); }
  if (o.rivets !== false) { c.fillStyle = 'rgba(246,214,138,.7)'; for (const [a, b] of [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]]) { c.beginPath(); c.arc(x + a, y + b, 1.3, 0, 7); c.fill(); } }
}
export function txt(c, s, x, y, o = {}) {
  c.save(); c.font = `${o.weight ?? 'normal'} ${o.size ?? 12}px ${o.font ?? FONT_UI}`; c.textAlign = o.align ?? 'left'; c.textBaseline = o.baseline ?? 'alphabetic';
  if (o.letterSpacing !== undefined && 'letterSpacing' in c) c.letterSpacing = o.letterSpacing + 'px';
  c.globalAlpha = o.alpha ?? 1;
  if (o.shadow) { c.shadowColor = o.shadowColor ?? 'rgba(0,0,0,.75)'; c.shadowBlur = o.shadowBlur ?? 5; c.shadowOffsetY = o.shadowY ?? 2; }
  if (o.stroke) { c.lineJoin = 'round'; c.strokeStyle = o.stroke; c.lineWidth = o.strokeW ?? 3; c.strokeText(s, x, y); }
  c.fillStyle = o.color ?? COLORS.moon; c.fillText(s, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px'; c.restore();
}
export function textWidth(c, s, size = 12, weight = 'normal', font = FONT_UI) { c.save(); c.font = `${weight} ${size}px ${font}`; const w = c.measureText(s).width; c.restore(); return w; }
export function fitText(c, s, mw, size = 12, weight = 'normal', font = FONT_UI) {
  c.save(); c.font = `${weight} ${size}px ${font}`;
  if (c.measureText(s).width > mw) { while (s.length > 2 && c.measureText(s + '…').width > mw) s = s.slice(0, -1); s = s.trimEnd() + '…'; }
  c.restore(); return s;
}
export function wrapText(c, text, x, y, mw, lh, o = {}) {
  c.save(); c.font = `${o.weight ?? 'normal'} ${o.size ?? 12}px ${o.font ?? FONT_UI}`;
  let line = '';
  for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > mw && line) { c.restore(); txt(c, line, x, y, o); y += lh; c.save(); c.font = `${o.weight ?? 'normal'} ${o.size ?? 12}px ${o.font ?? FONT_UI}`; line = w; } else line = t; }
  c.restore(); if (line) { txt(c, line, x, y, o); y += lh; } return y;
}
export function diamond(c, x, y, r, f, s = null, w = 1.2) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } }
export function star4(c, x, y, r, f, s = null) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i - Math.PI / 2, k = i % 2 ? r * .34 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1; c.stroke(); } }
export function moonIcon(c, x, y, r, ph = .55, col = COLORS.moon, dk = '#0a1e30') {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill();
  if (ph < .95) { c.beginPath(); c.arc(x - (r * 2.05 * (1 - clamp(ph, 0, 1)) - r * .15), y, r * .96, 0, 7); c.fillStyle = dk; c.fill(); }
  c.strokeStyle = 'rgba(8,20,31,.7)'; c.lineWidth = 1; c.stroke(); c.restore();
}
export function sunIcon(c, x, y, r, col = '#ffe08a') {
  c.save(); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) { const a = Math.PI / 4 * i; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + 2.5), y + Math.sin(a) * (r + 2.5)); c.lineTo(x + Math.cos(a) * (r + 5.5), y + Math.sin(a) * (r + 5.5)); c.stroke(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
export function keyCap(c, label, x, y, o = {}) {
  const h = o.h ?? 18, sz = o.size ?? 10, w = Math.max(h, textWidth(c, label, sz, 'bold') + 12);
  roundRect(c, x, y, w, h, 4); c.fillStyle = o.fill ?? 'rgba(11,39,53,.95)'; c.fill(); c.strokeStyle = o.stroke ?? '#e7bd6a'; c.lineWidth = 1.2; c.stroke();
  txt(c, label, x + w / 2, y + h / 2 + .5, { size: sz, weight: 'bold', color: o.color ?? COLORS.brassLight, align: 'center', baseline: 'middle' }); return w;
}
export function headingRule(c, x, y, w, col = 'rgba(231,189,106,.65)') { c.save(); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2 - 8, y); c.moveTo(x + w / 2 + 8, y); c.lineTo(x + w, y); c.stroke(); diamond(c, x + w / 2, y, 3, col); c.restore(); }
export function hexA(h, a) { const v = parseInt(h.slice(1), 16); return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${clamp(a, 0, 1)})`; }

// Compact pictograms for the atlas (landmark kinds) and codex (species kinds).
export function landmarkIcon(c, k, x, y, s, col = COLORS.brassLight) {
  c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.2, s * .16); c.lineJoin = 'round';
  if (k === 'causeway') { c.beginPath(); c.arc(0, s * .8, s, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(0, s * .8, s * .5, Math.PI, 0); c.stroke(); }
  else if (k === 'archive') { for (let i = 0; i < 4; i++) c.fillRect(-s + i * s * .62, -s * .2, s * .32, s); c.beginPath(); c.moveTo(-s, -s * .2); c.lineTo(0, -s); c.lineTo(s, -s * .2); c.fill(); c.fillRect(-s, s * .75, s * 2, s * .25); }
  else if (k === 'moonwell') { c.beginPath(); c.arc(s * .15, -s * .1, s * .8, Math.PI * .35, Math.PI * 1.6); c.arc(s * .45, -s * .1, s * .62, Math.PI * 1.6, Math.PI * .35, true); c.closePath(); c.fill(); }
  else if (k === 'lighthouse') { c.beginPath(); c.moveTo(-s * .55, s); c.lineTo(-s * .3, -s * .3); c.lineTo(s * .3, -s * .3); c.lineTo(s * .55, s); c.closePath(); c.stroke(); c.fillRect(-s * .4, -s * .68, s * .8, s * .35); c.beginPath(); c.moveTo(-s * .5, -s * .68); c.lineTo(0, -s); c.lineTo(s * .5, -s * .68); c.fill(); }
  else if (k === 'choir' || k === 'spire' || k === 'trench') { for (let i = -1; i <= 1; i++) c.fillRect(i * s * .55 - s * .16, -s * .8 + Math.abs(i) * s * .35, s * .32, s * 1.6 - Math.abs(i) * s * .35); }
  else { c.fillRect(-s * .8, -s * .2, s * .65, s * 1.2); c.fillRect(-s * .05, -s * .6, s * .7, s * 1.6); c.beginPath(); c.arc(s * .8, -s * .3, s * .32, 0, 7); c.fill(); c.fillRect(s * .64, -s * .3, s * .32, s * 1.1); }
  c.restore();
}
export function speciesIcon(c, k, x, y, s, col = COLORS.cyanSoft, ac = COLORS.coralLight) {
  c.save(); c.translate(x, y); c.lineWidth = 1.2; c.strokeStyle = 'rgba(6,20,31,.85)';
  if (k === 'fish' || k === 'ray') { c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s * .85, s * .48, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = ac; c.beginPath(); c.moveTo(s * .6, 0); c.lineTo(s, -s * .5); c.lineTo(s, s * .5); c.closePath(); c.fill(); }
  else if (k === 'crab') { c.fillStyle = ac; c.beginPath(); c.ellipse(0, s * .15, s * .62, s * .42, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = ac; c.lineWidth = 1.8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * s * .5, 0); c.lineTo(d * s, -s * .4); c.stroke(); } }
  else if (k === 'jelly' || k === 'eel') { c.fillStyle = col; c.beginPath(); c.arc(0, -s * .1, s * .62, Math.PI, 0); c.quadraticCurveTo(s * .3, s * .3, 0, s * .2); c.quadraticCurveTo(-s * .3, s * .3, -s * .62, -s * .1); c.fill(); c.stroke(); c.strokeStyle = ac; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * s * .3, s * .2); c.lineTo(i * s * .24, s * .92); c.stroke(); } }
  else { c.fillStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * s * 1.1, -s * .9, d * s * .92, s * .1); c.quadraticCurveTo(d * s * .7, s * .5, 0, s * .2); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = ac; c.beginPath(); c.arc(0, 0, s * .26, 0, 7); c.fill(); }
  c.restore();
}

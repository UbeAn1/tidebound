// Frame compositor: sky, cross-section world, water, actors, vignette, HUD and overlays.
import { VIEW_W, VIEW_H } from './config.js';
import { clamp } from './random.js';
import { paletteAt } from './daynight.js';
import { renderSky } from './render-sky.js';
import { renderWorldBack } from './render-world.js';
import { renderWaterBase, renderWaterFront } from './render-water.js';
import { renderActors } from './render-actor.js';
import { renderHud } from './render-hud.js';
import { renderOverlays } from './render-overlays.js';

export function renderFrame(c, sim, opts = {}) {
  const clock = opts.clock ?? 0, pal = paletteAt(sim.timeSec);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VIEW_W, VIEW_H);
  const horizonY = clamp(sim.seaY - sim.camera.y, 150, 660);
  renderSky(c, sim, pal, clock, horizonY);
  renderWorldBack(c, sim, pal, clock);
  renderWaterBase(c, sim, pal, clock);
  renderActors(c, sim, pal, clock);
  renderWaterFront(c, sim, pal, clock);
  // colour wash, vignette and night darkening sit between the world and the crisp HUD
  c.save(); c.globalAlpha = .055; c.fillStyle = pal.wash; c.fillRect(0, 0, VIEW_W, VIEW_H); c.restore();
  if (pal.starAlpha > .3) { c.fillStyle = `rgba(5,14,40,${pal.starAlpha * .16})`; c.fillRect(0, 0, VIEW_W, VIEW_H); }
  if (sim.panel !== 'atlas') {
    const v = c.createRadialGradient(640, 360, 300, 640, 360, 820); v.addColorStop(0, 'rgba(2,8,16,0)'); v.addColorStop(.72, 'rgba(2,8,16,.14)'); v.addColorStop(1, 'rgba(2,8,16,.5)'); c.fillStyle = v; c.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (sim.panel !== 'title') renderHud(c, sim, clock);
  renderOverlays(c, sim, pal, clock);
  return { pal, horizonY };
}

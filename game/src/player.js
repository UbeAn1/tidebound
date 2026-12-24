// The tide-walker's pure movement logic: walking, jumping, wading and automatic boat/beach transitions.
import { PHYSICS, WORLD_W } from './config.js';
import { clamp } from './random.js';
import { groundYAt, isBoatWater, canWalkStep } from './terrain.js';

export function createPlayer(x, seaY) {
  const px = clamp(x, 0, WORLD_W), boat = isBoatWater(px, seaY);
  return { x: px, y: boat ? seaY : groundYAt(px), vx: 0, vy: 0, dir: 1, mode: boat ? 'boat' : 'walk', grounded: !boat, animTime: 0, bob: 0 };
}

// Align walker/boat mode with the water depth at the player's x; returns 'float', 'beached' or null.
export function reconcileMode(p, seaY) {
  const boat = isBoatWater(p.x, seaY);
  if (boat && p.mode !== 'boat') { p.mode = 'boat'; p.y = seaY; p.vy = 0; p.vx *= .45; p.grounded = false; return 'float'; }
  if (!boat && p.mode !== 'walk') { p.mode = 'walk'; p.y = groundYAt(p.x); p.vy = 0; p.vx *= .5; p.grounded = true; return 'beached'; }
  return null;
}

export function stepPlayer(p, ctl, seaY, dt) {
  let tr = reconcileMode(p, seaY);
  const dir = (ctl.right ? 1 : 0) - (ctl.left ? 1 : 0), maxV = p.mode === 'boat' ? PHYSICS.boatSpeed : PHYSICS.walkSpeed, acc = p.mode === 'boat' ? PHYSICS.boatAccel : PHYSICS.walkAccel;
  if (dir) p.dir = dir;
  p.vx += clamp(dir * maxV - p.vx, -(dir ? acc : PHYSICS.friction) * dt, (dir ? acc : PHYSICS.friction) * dt);
  if (p.mode === 'walk') {
    if (ctl.jump && p.grounded) { p.vy = -PHYSICS.jumpSpeed; p.grounded = false; }
    let rem = p.vx * dt;
    while (Math.abs(rem) > 1e-5) {
      const s = clamp(rem, -PHYSICS.stepX, PHYSICS.stepX), nx = clamp(p.x + s, 0, WORLD_W);
      if (nx === p.x) { p.vx = 0; break; }
      if (p.grounded ? !canWalkStep(p.x, nx) : groundYAt(nx) < p.y - 3) { p.vx = 0; break; }
      p.x = nx; rem -= s;
    }
    if (!p.grounded) { p.vy += PHYSICS.gravity * dt; p.y += p.vy * dt; }
    const g = groundYAt(p.x);
    if (p.grounded) { if (g - p.y > 42) p.grounded = false; else p.y = g; }
    else if (p.vy >= 0 && p.y >= g) { p.y = g; p.vy = 0; p.grounded = true; }
    if (Math.abs(p.vx) > 8 && p.grounded) p.animTime += dt * (.4 + Math.abs(p.vx) / maxV);
    p.y = Math.min(p.y, 1200);
  } else {
    let rem = p.vx * dt;
    while (Math.abs(rem) > 1e-5) {
      const s = clamp(rem, -PHYSICS.stepX, PHYSICS.stepX), nx = clamp(p.x + s, 0, WORLD_W);
      if (nx === p.x) { p.vx = 0; break; }
      p.x = nx; rem -= s; if (!isBoatWater(p.x, seaY)) break;
    }
    p.y = seaY; p.vy = 0; p.grounded = false; p.animTime += dt * (.35 + Math.min(1, Math.abs(p.vx) / maxV) * .65);
  }
  const t2 = reconcileMode(p, seaY); if (t2) tr = t2;
  return tr;
}

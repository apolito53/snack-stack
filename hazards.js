import { X, Z, clamp, depot, inside, range } from './hall.js';

// Crumbuster: a mobile floor hazard. The charge preview and the collision test
// use the very same lane. After the beep, it can't steer or follow the player.
const chassis = 0.48;
const safeRadius = 2.38;
const bumpTime = 0.4;
const dx = Math.sin,
  dz = Math.cos;

// Distance along a normalized heading before this hull meets furniture or the
// wall. Tables' legs are obstacles; their tops are high enough to drive under.
function clearance(from, vx, vz, reach, obstacles, hull = chassis) {
  const { x, z } = from;
  if (vx) reach = Math.min(reach, ((X - hull) * Math.sign(vx) - x) / vx);
  if (vz) reach = Math.min(reach, ((Z - hull) * Math.sign(vz) - z) / vz);
  for (const [bx, , bz, w, , d] of obstacles) {
    const ox = bx - x,
      oz = bz - z;
    const hw = w / 2 + hull,
      hd = d / 2 + hull;
    const gapX = Math.abs(ox) - hw,
      gapZ = Math.abs(oz) - hd;
    if (gapX > reach || gapZ > reach || (gapX >= 0 && ox * vx <= 0) || (gapZ >= 0 && oz * vz <= 0))
      continue;
    const tx = vx ? (ox - Math.sign(vx) * hw) / vx : -Infinity;
    const tz = vz ? (oz - Math.sign(vz) * hd) / vz : -Infinity;
    const entry = Math.max(tx, tz, 0);
    if (entry >= reach) continue;
    const endX = vx ? (ox + Math.sign(vx) * hw) / vx : Infinity;
    const endZ = vz ? (oz + Math.sign(vz) * hd) / vz : Infinity;
    if (entry < Math.min(endX, endZ)) reach = entry;
  }
  return Math.max(0, reach - 0.001);
}

export class Scrubber {
  constructor(raid) {
    this.raid = raid;
    const [dock, next] = raid.map.waypoints;
    this.x = dock.x;
    this.z = dock.z;
    this.yaw = Math.atan2(next.x - dock.x, next.z - dock.z);
    this.mode = 'dock';
    this.timer = [0, 60, 10, 5][raid.night];
    this.cooldown = 0;
    this.target = -1;
    this.lane = 0;
    this.scan = 0;
    this.turn = 0;
    this.kicks = new Map();
    this.nextMeal = new Map();
  }

  snapshot() {
    const { x, z, yaw, mode, timer, target, lane } = this;
    return { x, z, yaw, mode, timer, target, lane };
  }

  // The green pad is safe even when the team is taking its time to leave.
  space(yaw, reach) {
    const vx = dx(yaw),
      vz = dz(yaw);
    const ox = depot.x - this.x,
      oz = depot.z - this.z;
    const along = ox * vx + oz * vz;
    const disc = safeRadius ** 2 - (ox * vz - oz * vx) ** 2;
    if (disc > 0 && along > 0) reach = Math.min(reach, along - Math.sqrt(disc));
    return clearance(this, vx, vz, reach, this.raid.map.blocks);
  }

  sweep(dt) {
    const distance = dt * (0.84 + 0.21 * this.raid.night);
    // As with a real floor cleaner, sweep straight until obstructed. Pick a
    // clear new direction deterministically rather than bouncing in a corner.
    if (this.space(this.yaw, distance + 0.06) < distance || this.lane <= 0) {
      let furthest = 0,
        next = this.yaw;
      const phase = this.yaw + 1.17 + (this.turn++ % 7) * 0.672;
      for (let i = 0; i < 10; i++) {
        const heading = phase + (i * Math.PI) / 5;
        const clear = this.space(heading, 7);
        if (clear > furthest) {
          next = heading;
          furthest = clear;
        }
        if (clear >= 6.99) break;
      }
      this.yaw = Math.atan2(dx(next), dz(next));
      this.lane = furthest;
      return;
    }
    this.lane -= distance;
    this.x += dx(this.yaw) * distance;
    this.z += dz(this.yaw) * distance;
  }

  scanFloor() {
    const r = this.raid;
    const radius = 4.7 + 0.75 * r.night;
    let best = Infinity,
      found = null;
    const consider = (pos, id, bias) => {
      const d = range(pos, this);
      if (d > radius || d * bias >= best || range(pos, depot) < safeRadius) return;
      const yaw = Math.atan2(pos.x - this.x, pos.z - this.z);
      const lane = this.space(yaw, Math.min(radius + 1, Math.max(2.1, d + 1.35)));
      if (lane < Math.max(0.64, d - 0.25)) return;
      best = d * bias;
      found = { yaw, lane, id };
    };
    // A noisy tin can draw it away from a carrier. It ignores untouched
    // spawns, already banked food, and raccoons sneaking with empty paws.
    for (const f of r.items) {
      if (f.sold || !f.active || f.grips.length || f.body.position.y > 1.02) continue;
      const can = r.map.cargo[f.id].kind === 'can';
      if (can && f.body.velocity.lengthSquared() > 1.44) consider(f.body.position, -1, 0.29);
      if (f.value && !(this.nextMeal.get(f.id) > r.elapsed)) consider(f.body.position, -1, 0.78);
    }
    for (const p of r.players) {
      if (!p || p.inv || p.stun || (p.hand < 0 && (p.duck || p.speed < 2.8 || r.gear.has('hush'))))
        continue;
      consider(p, p.id, p.hand >= 0 ? 0.75 : 1.24);
    }
    if (!found) return;
    this.yaw = found.yaw;
    this.lane = found.lane;
    this.target = found.id;
    this.mode = 'warn';
    this.timer = 1.64 - 0.18 * r.night;
    r.event('rev', this, 0, this.target);
  }

  touches(pos, radius) {
    const d = range(pos, this);
    if (d >= radius) return false;
    if (d < 0.001) return true;
    return (
      clearance(
        this,
        (pos.x - this.x) / d,
        (pos.z - this.z) / d,
        d + 0.01,
        this.raid.map.blocks,
        0,
      ) >= d
    );
  }

  catchCan() {
    const r = this.raid;
    for (const f of r.items) {
      if (f.sold || !f.active || f.grips.length || r.map.cargo[f.id].kind !== 'can') continue;
      const b = f.body;
      if (b.position.y > 1.13 || !this.touches(b.position, 0.77)) continue;
      // A grounded can is a trap during the dash. At all other times the
      // player has to throw it or kick it into the intake.
      if (this.mode !== 'rush' && b.velocity.lengthSquared() < 1.44) continue;
      this.mode = 'jam';
      this.timer = 8;
      this.lane = 0;
      this.target = -1;
      b.wakeUp();
      b.velocity.set(dx(this.yaw) * 2.4, 3.8, dz(this.yaw) * 2.4);
      b.angularVelocity.set(6, 5, -9);
      r.event('jam', this);
      r.noise(this, 9);
      return true;
    }
    return false;
  }

  pushPlayers(dt) {
    for (const [p, kick] of this.kicks) {
      if (p.stun || this.raid.players[p.id] !== p) {
        p.shove = 0;
        this.kicks.delete(p);
        continue;
      }
      const step = dt * 10.4 * (p.shove / bumpTime);
      // Clamp each component independently so a glancing blow slides along
      // a wall instead of tunneling through a table leg.
      for (const axis of ['x', 'z']) {
        const edge = (axis === 'x' ? X : Z) - 0.38;
        const at = clamp(p[axis] + step * kick[axis], -edge, edge);
        const x = axis === 'x' ? at : p.x,
          z = axis === 'z' ? at : p.z;
        if (!this.raid.map.blocks.some((b) => inside(x, z, b, 0.327))) p[axis] = at;
      }
      p.shove = Math.max(0, p.shove - dt);
      if (!p.shove) this.kicks.delete(p);
    }
  }

  rush(dt) {
    const r = this.raid;
    const vx = dx(this.yaw),
      vz = dz(this.yaw);
    const d = Math.min(this.lane, dt * (5.95 + r.night * 0.63));
    this.lane -= d;
    this.x += vx * d;
    this.z += vz * d;
    // Check the intake before the bumper so even a last-second can wins.
    if (this.catchCan()) return;
    // Charge can be baited into the cook. A hit costs no raccoon health.
    if (!r.chef.stun && this.touches(r.chef, 0.91)) {
      r.chef.stun = 3.3;
      r.chef.aggro = r.chef.look = r.chef.notice = 0;
      r.stats.bonks++;
      r.event('bonk', r.chef);
      this.lane = 0;
    }
    for (const p of r.players) {
      if (!p || p.inv || p.stun || range(p, depot) < safeRadius || !this.touches(p, 0.82)) continue;
      r.drop(p);
      p.shove = bumpTime;
      p.inv = 1.16;
      this.kicks.set(p, { x: vx, z: vz });
      r.event('spinout', p, 0, p.id);
      r.noise(p, 7);
    }
    for (const f of r.items) {
      if (f.sold || !f.active || f.grips.length || !f.value) continue;
      const b = f.body;
      if (
        b.position.y > 1.02 ||
        !this.touches(b.position, 0.92) ||
        this.nextMeal.get(f.id) > r.elapsed
      )
        continue;
      this.nextMeal.set(f.id, r.elapsed + 12);
      const speed = 5.8 / (1 + b.mass * 0.32);
      b.velocity.set(vx * speed, 2.1, vz * speed);
      b.angularVelocity.set(vz * 4, 0, -vx * 4);
      b.wakeUp();
    }
    if (this.lane <= 0) {
      this.target = -1;
      this.mode = 'recover';
      this.timer = 1.7;
    }
  }

  step(dt) {
    this.pushPlayers(dt);
    this.timer = Math.max(0, this.timer - dt);
    if (this.mode === 'dock') {
      if (this.timer && this.raid.score < this.raid.goal) return;
      this.raid.event('whirr', this);
      this.mode = 'sweep';
      this.cooldown = 2.6;
      this.timer = 0;
      this.lane = 8;
    }
    if (this.mode === 'jam' || this.mode === 'recover') {
      if (this.timer) return;
      this.mode = 'sweep';
      this.cooldown = 6.5 - this.raid.night;
      this.lane = 0;
    }
    if (this.mode !== 'rush' && this.catchCan()) return;
    if (this.mode === 'warn') {
      if (this.timer) return;
      this.mode = 'rush';
    }
    if (this.mode === 'rush') {
      this.rush(dt);
      return;
    }
    this.sweep(dt);
    this.cooldown -= dt;
    this.scan -= dt;
    if (this.cooldown <= 0 && this.scan <= 0) {
      this.scan = 0.15;
      this.scanFloor();
    }
  }
}

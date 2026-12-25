import { World, Vec3, Body, Box } from 'cannon-es';
import {
  X,
  Z,
  walls,
  level,
  clamp,
  range,
  dir,
  inside,
  covered,
  sight,
  depot,
  startSpot,
  neutral,
  walk,
  select,
} from './hall.js';

import { Scrubber } from './hazards.js';
import { firstRun, quota, bountyBonus, cashRadius, scentDuration, scentCooldown } from './run.js';
const routes = new WeakMap();
function navigation(map) {
  if (routes.has(map)) return routes.get(map);
  const { cover, blocks } = map;
  const limits = [...cover, ...blocks];
  // Clearance for the cook is much larger than a raccoon's. Use the same obstacles
  // for patrol and pursuit, allowing the target to be in an inaccessible hiding spot.
  const safe = (x, z) =>
    Math.abs(x) < X - 0.5 && Math.abs(z) < Z - 0.5 && !limits.some((b) => inside(x, z, b, 0.5));
  const lanes = limits.map(([x, , z, w, , d]) => [x, 1, z, w + 0.96, 4, d + 0.96]);
  const canWalk = (a, b) => sight({ ...a, y: 1 }, { ...b, y: 1 }, lanes);
  const points = [];
  for (const [x, , z, w, , d] of lanes)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        const p = { x: x + i * (w / 2 + 0.085), z: z + j * (d / 2 + 0.085) };
        if (safe(p.x, p.z)) points.push(p);
      }
  const links = points.map((a) => points.map((b) => (canWalk(a, b) ? range(a, b) : Infinity)));
  for (let k = 0; k < points.length; k++)
    for (let i = 0; i < points.length; i++)
      for (let j = 0; j < points.length; j++)
        links[i][j] = Math.min(links[i][j], links[i][k] + links[k][j]);
  function route(a, b) {
    if (!safe(b.x, b.z)) {
      let closest = Infinity,
        goal = a;
      for (let p of points)
        if (range(p, b) < closest) {
          closest = range(p, b);
          goal = p;
        }
      b = goal;
    }
    if (canWalk(a, b)) return b;
    let best = Infinity,
      out = a;
    const ends = points.map((p) => (canWalk(p, b) ? range(p, b) : Infinity));
    for (const [i, p] of points.entries()) {
      if (range(a, p) < 0.06 || !canWalk(a, p)) continue;
      for (let j = 0; j < points.length; j++) {
        let cost = range(a, p) + links[i][j] + ends[j];
        if (cost < best) {
          best = cost;
          out = p;
        }
      }
    }
    return out;
  }
  routes.set(map, route);
  return route;
}
const fixed = 1 / 60;
export function newPlayer(id, name) {
  const start = startSpot(id);
  return {
    id,
    name,
    ...start,
    hp: 3,
    down: 0,
    revive: 0,
    inv: 0,
    stun: 0,
    speed: 0,
    load: 0,
    light: true,
    hand: -1,
    reach: 1.45,
    duck: false,
    input: { ...neutral(), pitch: start.pitch },
    noise: 0,
  };
}
export class Raid {
  constructor(count = 1, run = firstRun(), random = Math.random) {
    this.run = run;
    this.night = run.night;
    this.map = level(this.night);
    this.route = navigation(this.map);
    const { cargo, boxes } = this.map;
    const requests = cargo.filter(
      (t) => ['cake', 'platter', 'burger', 'leg', 'dog', 'melon'].includes(t.kind) && t.z < 0,
    );
    const order = requests[Math.floor(random() * requests.length)];
    this.bounty = { id: order.id, claimed: false, bonus: bountyBonus };
    this.getaway = null;
    this.stats = { bonks: 0, catches: 0, rescues: 0 };
    this.gear = new Set(run.gear);
    this.world = new World({ gravity: new Vec3(0, -12, 0), allowSleep: true });
    this.world.defaultContactMaterial.friction = 0.48;
    this.world.defaultContactMaterial.restitution = 0.16;
    this.world.solver.iterations = 8;
    this.goal = quota(this.night, count);
    this.remaining = 210 + (this.gear.has('clock') ? 45 : 0);
    this.elapsed = 0;
    this.score = 0;
    this.players = [];
    this.events = [];
    this.result = '';
    this.dings = 0;
    this.delivered = 0;
    this.chef = {
      ...this.map.chefStart,
      speed: 0,
      wp: 0,
      mode: 'patrol',
      look: 0,
      aggro: 0,
      stun: 0,
      notice: 0,
      repath: 0,
    };
    for (const [x, y, z, w, h, d] of [...walls, ...boxes])
      this.world.addBody(
        new Body({ position: new Vec3(x, y, z), shape: new Box(new Vec3(w / 2, h / 2, d / 2)) }),
      );
    this.items = cargo.map((t) => {
      const body = new Body({
        mass: t.mass,
        shape: new Box(new Vec3(t.w / 2, t.h / 2, t.d / 2)),
        position: new Vec3(t.x, t.y, t.z),
        linearDamping: 0.2,
        angularDamping: 0.56,
        sleepSpeedLimit: 0.13,
        sleepTimeLimit: 0.46,
      });
      this.world.addBody(body);
      const f = {
        id: t.id,
        body,
        value: t.value,
        sold: false,
        grips: [],
        cd: 0,
        bumped: false,
        active: false,
      };
      body.addEventListener('collide', (e) => {
        const speed = Math.abs(e.contact.getImpactVelocityAlongNormal());
        if (speed > 2.15) this.impact(f, speed);
      });
      return f;
    });
    this.scrubber = new Scrubber(this);
  }
  join(id, name, hat = 'none') {
    this.players[id] = {
      ...newPlayer(id, name),
      hat,
      boost: this.gear.has('dash') ? 1.2 : 1,
      scan: 0,
      cooldown: 0,
    };
  }
  leave(id) {
    const p = this.players[id];
    if (p) this.drop(p);
    this.players[id] = null;
  }
  event(type, p, n = 0, id = -1) {
    this.events.push({ type, x: p.x, z: p.z, n, id });
  }
  noise(pos, force) {
    const a = this.chef;
    if (this.elapsed < 0.6 || a.stun || a.aggro > 0 || range(a, pos) > force) return;
    a.look = 4.4;
    a.where = { x: pos.x, z: pos.z };
    a.repath = 0;
  }
  impact(f, v) {
    if (f.sold || f.cd > 0 || this.elapsed < 0.37) return;
    const p = f.body.position,
      t = this.map.cargo[f.id];
    f.cd = 0.36;
    this.noise(p, t.kind === 'can' ? 18 : Math.min(15, v * 2.45));
    let loss = 0;
    if (f.active && v > 3.08 && f.value) {
      loss = Math.min(
        f.value - Math.ceil(t.value * 0.36),
        Math.max(1, Math.round((v - 2) * t.value * 0.045 * (this.gear.has('wrap') ? 0.35 : 1))),
      );
      f.value -= loss;
      this.dings += loss;
    }
    this.event(t.kind === 'can' ? 'rattle' : 'bump', p, loss, f.id);
  }
  drop(p, thrown = false) {
    if (p.hand === -1) return;
    let f = this.items[p.hand];
    p.hand = -1;
    p.load = 0;
    f.grips = f.grips.filter((id) => id !== p.id);
    if (!f.grips.length) {
      f.body.angularDamping = 0.56;
      if (thrown) {
        const v = dir(p.yaw, p.pitch),
          s = 9 / (1 + 0.13 * this.map.cargo[f.id].mass);
        f.body.velocity.set(v.x * s, v.y * s + 2, v.z * s);
        f.body.angularVelocity.set(0, 2, 3);
        f.body.wakeUp();
        this.event('throw', p);
      }
    }
  }
  action(id, key) {
    const p = this.players[id];
    if (!p || p.down || p.stun || this.result) return;
    if (key === 'extract') {
      if (this.score >= this.goal && this.getaway === null && range(p, depot) <= cashRadius) {
        if (this.players.filter(Boolean).length === 1) this.escape();
        else {
          this.getaway = Math.min(5, this.remaining);
          this.event('bell', depot, 0, id);
        }
      }
      return;
    }
    if (key === 'scan') {
      if (!p.cooldown) {
        p.scan = scentDuration;
        p.cooldown = scentCooldown;
        this.event('sniff', p, 0, id);
      }
      return;
    }
    if (key === 'throw' || key === 'drop' || (key === 'grab' && p.hand >= 0)) {
      this.drop(p, key === 'throw');
      return;
    }
    if (key !== 'grab') return;
    const idx = select(
      p,
      this.items.map((f) => (f.sold ? null : { id: f.id, ...f.body.position })),
      this.map,
    );
    if (idx < 0) return;
    let f = this.items[idx];
    p.hand = idx;
    p.reach = this.map.cargo[idx].mass > 5 ? 1.95 : 1.5;
    f.grips.push(p.id);
    f.active = true;
    f.body.wakeUp();
    this.event('lift', f.body.position, idx, id);
  }
  escape() {
    this.result = 'win';
    this.event('win', depot);
  }
  deposit(f) {
    const pos = f.body.position;
    const met = this.score >= this.goal;
    this.score += f.value;
    this.delivered++;
    this.event('cash', pos, f.value, f.id);
    for (const id of [...f.grips]) this.drop(this.players[id]);
    f.sold = true;
    this.world.removeBody(f.body);
    if (f.id === this.bounty.id) {
      this.bounty.claimed = true;
      this.score += bountyBonus;
      this.event('bounty', pos, bountyBonus, f.id);
    }
    if (!met && this.score >= this.goal) {
      // The bell wakes the whole kitchen. You can still lose tonight's entire take.
      this.remaining = Math.min(this.remaining, 55);
      this.noise(depot, 35);
      this.event('open', depot);
    }
  }
  props(dt) {
    for (const f of this.items) {
      if (f.sold) continue;
      f.cd = Math.max(0, f.cd - dt);
      const t = this.map.cargo[f.id],
        b = f.body,
        pos = b.position,
        v = b.velocity,
        a = this.chef;
      if (
        !Number.isFinite(pos.x + pos.y + pos.z) ||
        pos.y < -0.3 ||
        Math.abs(pos.x) > X + 0.22 ||
        Math.abs(pos.z) > Z + 0.22
      ) {
        for (const id of [...f.grips]) this.drop(this.players[id]);
        pos.set(t.x, t.y, t.z);
        v.setZero();
        b.quaternion.set(0, 0, 0, 1);
        b.angularVelocity.setZero();
        b.aabbNeedsUpdate = true;
        b.wakeUp();
      }
      if (f.value && range(pos, depot) < 1.29 && pos.y < 2.55) {
        this.deposit(f);
        if (this.result) return;
        continue;
      }
      if (
        f.active &&
        !f.grips.length &&
        !a.stun &&
        pos.y < 3.17 &&
        range(pos, a) < 0.91 &&
        v.length() > 3.65
      ) {
        a.stun = 3;
        this.stats.bonks++;
        a.aggro = a.look = 0;
        this.event('bonk', a);
        v.scale(-0.28, v);
        v.y = 2.7;
      }
      if (f.grips.length) {
        let tx = 0,
          ty = 0,
          tz = 0;
        for (const id of [...f.grips]) {
          const p = this.players[id];
          if (range(p, pos) > 4.2) {
            this.drop(p);
            continue;
          }
          const d = dir(p.yaw, p.pitch);
          p.load = (t.mass / f.grips.length) * (this.gear.has('grip') ? 0.5 : 1);
          tx += p.x + d.x * p.reach;
          ty += p.y + d.y * p.reach - 0.14;
          tz += p.z + d.z * p.reach;
        }
        const n = f.grips.length;
        if (!n) continue;
        // Damped spring toward the average of the hands. A single thief can drag the platter.
        const k = 100 / (1 + (t.mass * 0.41) / n),
          drag = Math.sqrt(k) * 1.7;
        const ax = (tx / n - pos.x) * k - v.x * drag,
          ay = (clamp(ty / n, t.h / 2 + 0.06, 3.7) - pos.y) * k - v.y * drag + 12,
          az = (tz / n - pos.z) * k - v.z * drag;
        const lift = Math.min(
          1,
          ((this.gear.has('grip') ? 138 : 76) * n) / t.mass / Math.max(1, Math.hypot(ax, ay, az)),
        );
        b.force.set(ax * b.mass * lift, ay * b.mass * lift, az * b.mass * lift);
        b.angularDamping = 0.96;
        b.wakeUp();
      } else if (t.kind === 'can' || t.kind === 'pan') {
        for (let p of this.players)
          if (p && !p.down && p.speed > 1 && pos.y < 0.68 && range(p, pos) < 0.5) {
            const d = Math.max(0.2, range(p, pos));
            v.set(((pos.x - p.x) / d) * p.speed, 1.62, ((pos.z - p.z) / d) * p.speed);
            b.angularVelocity.set(2, 0, 6);
            b.wakeUp();
            f.active = true;
            this.impact(f, 3.2);
          }
      }
      if (v.length() > 14) v.scale(14 / v.length(), v);
    }
    this.world.step(dt);
  }

  guard(dt) {
    const { waypoints } = this.map;
    const a = this.chef;
    const old = a.mode;
    for (const k of ['aggro', 'look', 'stun', 'repath']) a[k] = Math.max(0, a[k] - dt);
    if (a.stun) {
      a.mode = 'stunned';
      a.speed = 0;
      return;
    }
    let best = Infinity,
      victim = null;
    for (const p of this.players) {
      if (
        !p ||
        p.down ||
        p.inv ||
        covered(p, this.map) ||
        this.elapsed < 4 ||
        range(p, depot) < 1.85
      )
        continue;
      let d = range(a, p),
        dot = (Math.sin(a.yaw) * (p.x - a.x) + Math.cos(a.yaw) * (p.z - a.z)) / Math.max(0.01, d);
      const radius = (p.light ? 8 : 5.4) * (p.duck ? 0.62 : 1) + (p.hand >= 0 ? 0.95 : 0);
      const sees = d < 1.65 || (d < radius && dot > 0.59) || (a.aggro && d < 8);
      if (d < best && sees && sight({ ...a, y: 2.98 }, p, this.map.boxes)) {
        best = d;
        victim = p;
      }
    }
    if (victim) {
      a.notice = Math.min(1, a.notice + dt * (best < 2.7 ? 3 : 1.43));
      if (a.notice >= 1 || a.aggro) {
        if (!a.aggro) {
          this.event('spotted', a, 0, victim.id);
          a.repath = 0;
        }
        a.aggro = 2.55;
        a.where = { x: victim.x, z: victim.z };
        a.look = 1.4;
      }
    } else a.notice = Math.max(0, a.notice - dt * 1.6);
    if (a.aggro && victim && best < 1.12) {
      this.drop(victim);
      victim.hp--;
      this.stats.catches++;
      victim.stun = 1.05;
      victim.inv = 5;
      this.event(
        !victim.hp && this.players.filter(Boolean).length > 1 ? 'down' : 'caught',
        victim,
        victim.hp,
        victim.id,
      );
      if (!victim.hp) {
        if (this.players.filter(Boolean).length === 1) {
          this.result = 'caught';
          return;
        }
        victim.down = 16;
        victim.stun = 0;
        victim.inv = 17;
        victim.speed = 0;
        victim.revive = 0;
        victim.light = false;
        victim.scan = 0;
      }
      a.stun = 2.75;
      a.aggro = a.notice = a.look = 0;
      a.wp = (a.wp + 2) % waypoints.length;
      return;
    }
    a.mode = a.aggro ? 'chase' : a.look ? 'search' : 'patrol';
    let goal = a.aggro || a.look ? a.where : waypoints[a.wp];
    if (range(a, goal) < 0.45) {
      if (a.mode === 'patrol') {
        a.wp = (a.wp + 1) % waypoints.length;
        goal = waypoints[a.wp];
        a.repath = 0;
      } else {
        a.speed = 0;
        a.yaw += dt * 1.61;
        return;
      }
    }
    if (!a.repath || !a.move || old !== a.mode || range(a, a.move) < 0.08) {
      a.move = this.route(a, goal);
      a.repath = 0.26;
    }
    let dx = a.move.x - a.x,
      dz = a.move.z - a.z,
      d = Math.hypot(dx, dz);
    a.speed =
      (a.aggro ? 3.8 : a.look ? 2.44 : 1.38) *
      (1 + (this.night - 1) * 0.065 + (this.score >= this.goal ? 0.12 : 0));
    if (d > 0.001) {
      const step = Math.min(a.speed * dt, d);
      a.x += (step * dx) / d;
      a.z += (step * dz) / d;
      const diff = Math.atan2(dx, dz) - a.yaw;
      a.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 9.5);
    }
  }
  rescue(p, dt) {
    p.down = Math.max(0, p.down - dt);
    const helper = this.players.find(
      (q) =>
        q &&
        q !== p &&
        !q.down &&
        !q.stun &&
        q.duck &&
        range(q, p) < 1.85 &&
        sight({ ...p, y: 0.43 }, { ...q, y: 0.43 }, this.map.blocks),
    );
    p.revive = helper ? p.revive + dt / 1.25 : Math.max(0, p.revive - dt * 1.5);
    if (p.revive >= 1 || p.down === 0) {
      const saved = p.revive >= 1;
      if (!saved) Object.assign(p, startSpot(p.id));
      else this.stats.rescues++;
      this.event(saved ? 'rescue' : 'return', p, helper?.id ?? -1, p.id);
      Object.assign(p, { down: 0, revive: 0, hp: 3, inv: 4, light: p.input.light });
    }
  }
  step() {
    if (this.result) return;
    const dt = fixed;
    this.elapsed += dt;
    this.remaining -= dt;
    if (this.getaway !== null) {
      this.getaway = Math.max(0, this.getaway - dt);
      if (this.getaway <= 0 || this.remaining <= 0) {
        this.escape();
        return;
      }
    }
    if (this.remaining <= 0) {
      this.result = 'time';
      return;
    }
    for (let p of this.players) {
      if (!p) continue;
      p.scan = Math.max(0, p.scan - dt);
      p.cooldown = Math.max(0, p.cooldown - dt);
      p.inv = Math.max(0, p.inv - dt);
      p.noise = Math.max(0, p.noise - dt);
      if (p.down) {
        this.rescue(p, dt);
        continue;
      }
      if (p.stun) {
        p.stun = Math.max(0, p.stun - dt);
        p.speed = 0;
        if (!p.stun) Object.assign(p, startSpot(p.id));
        continue;
      }
      walk(p, p.input, dt, this.map);
      if (p.speed > 3.95 && !p.noise && !this.gear.has('hush')) {
        this.noise(p, 7.4);
        p.noise = 0.52;
      }
    }
    this.scrubber.step(dt);
    this.props(dt);
    if (!this.result) this.guard(dt);
  }
  snapshot() {
    const { elapsed, remaining, score, goal, result, dings, delivered, chef } = this;
    return {
      run: this.run,
      night: this.night,
      bounty: { ...this.bounty },
      stats: { ...this.stats },
      getaway: this.getaway,
      scrubber: this.scrubber.snapshot(),
      elapsed,
      remaining,
      score,
      goal,
      result,
      dings,
      delivered,
      chef: {
        x: chef.x,
        z: chef.z,
        yaw: chef.yaw,
        speed: chef.speed,
        mode: chef.mode,
        notice: chef.notice,
      },
      players: this.players.map((p) => p && (({ input, noise, ...s }) => s)(p)),
      items: this.items.map((f) => {
        if (f.sold) return null;
        let { position: b, quaternion: q } = f.body;
        return {
          x: b.x,
          y: b.y,
          z: b.z,
          q: [q.x, q.y, q.z, q.w],
          id: f.id,
          value: f.value,
          grips: [...f.grips],
        };
      }),
      events: this.events.splice(0),
    };
  }
}

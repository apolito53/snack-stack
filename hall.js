import { diner, wharf } from './venues.js';

// Common dimensions for the renderer, line-of-sight tests, and rigid bodies.
// All lengths in metres, +Y up. Each solid is [x, y, z, width, height, depth].
export const X = 9,
  Z = 11,
  depot = { x: 0, z: 9.15 },
  palette = [0x51e9c3, 0xff7243, 0xd49aff, 0xffc743];
export const furniture = [
  ['table', -3.8, 3.5, 4.6, 1.42, 1.95],
  ['table', 3.8, 3.5, 4.6, 1.42, 1.95],
  ['table', -3.8, -2.5, 4.6, 1.42, 1.95],
  ['table', 3.8, -2.5, 4.6, 1.42, 1.95],
  ['bar', 0, -6.9, 8.8, 1.43, 1.5],
  ['crate', -7.97, 6.9, 1.65, 1.6, 2],
  ['crate', 7.94, 7.7, 1.65, 1.6, 2],
  ['crate', -7.98, -6.5, 1.68, 1.6, 1.84],
  ['ice', 7.89, -6.36, 1.85, 3.98, 2.25],
  ['ice', -6.49, -9.85, 2.27, 4.02, 1.69],
  ['shelf', 5.9, -10.22, 4.83, 3.59, 1.43],
  ['shelf', -8.45, 0.5, 0.99, 3.55, 3.01],
  ['crate', 8.16, 0.35, 1.39, 1.67, 2.3],
  ['crate', -5.55, 9.96, 2.74, 1.52, 1.48],
  ['crate', 5.55, 9.96, 2.74, 1.52, 1.48],
  ['cooler', -1.25, 5.91, 1.59, 0.77, 0.97],
  ['cooler', 5, -0.03, 1.6, 0.77, 1.04],
  ['cooler', -4.78, -5.34, 1.53, 0.77, 0.95],
];
export const walls = [
  [0, -0.16, 0, 2 * X, 0.32, 2 * Z],
  [0, 6.35, 0, 2 * X, 0.3, 2 * Z],
];
for (let side of [-1, 1])
  walls.push(
    [side * (X + 0.15), 3.1, 0, 0.3, 6.2, 2 * Z],
    [0, 3.1, side * (Z + 0.15), 2 * X, 6.2, 0.3],
  );
function solidsFor(furniture) {
  const boxes = [],
    blocks = [],
    cover = [];
  for (const [type, x, z, w, h, d] of furniture) {
    if (type === 'table') {
      boxes.push([x, h - 0.09, z, w, 0.18, d]);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const leg = [x + a * (w / 2 - 0.24), 0.62, z + b * (d / 2 - 0.23), 0.23, 1.24, 0.23];
          boxes.push(leg);
          blocks.push(leg);
        }
      cover.push([x, h / 2, z, w, h, d]);
    } else {
      const block = [x, h / 2, z, w, h, d];
      boxes.push(block);
      blocks.push(block);
    }
  }
  return { boxes, blocks, cover };
}
export const { boxes, blocks, cover } = solidsFor(furniture);

export const foods = {
  donut: ['Glazed evidence', 25, 0.44, 0.73, 0.29, 0.73],
  dog: ['Footlong', 35, 0.66, 1.1, 0.35, 0.46],
  burger: ['Double stack', 65, 2, 0.98, 0.595, 0.98],
  leg: ['Drumstick', 45, 0.95, 0.99, 0.48, 0.53],
  melon: ['Melon slice', 32, 0.78, 0.94, 0.5, 0.36],
  cake: ['Birthday cake', 95, 3.4, 1.26, 0.92, 1.26],
  platter: ['The whole turkey', 135, 7.6, 2.15, 1.02, 1.28],
  can: ['Tin can', 0, 0.26, 0.32, 0.53, 0.32],
  pan: ['Skillet', 0, 1.54, 1.34, 0.22, 0.82],
};
export const cargo = [
  ['donut', -1.21, 0.77, 5.9],
  ['burger', 2.66, 1.42, 3.65],
  ['dog', -3.1, 1.42, 3.45],
  ['leg', -5.47, 1.42, 3.73],
  ['melon', 5, 0.77, 0],
  ['cake', -3, 1.42, -2.3],
  ['donut', -5.37, 1.42, -2.25],
  ['dog', 2.37, 1.42, -2.68],
  ['burger', 4.86, 1.42, -2.29],
  ['leg', -4.8, 0.77, -5.32],
  ['platter', 0, 1.43, -6.83],
  ['cake', -7.85, 1.6, -6.37],
  ['dog', 7.95, 1.67, 0.15],
  ['burger', 2.51, 1.43, -6.88],
  ['donut', -3.41, 1.43, -6.93],
  ['can', -0.67, 0.77, 5.89],
  ['can', -2.15, 1.42, 3.74],
  ['can', -2.25, 1.42, 3.24],
  ['can', 1.98, 1.42, 3.42],
  ['can', 1.94, 1.42, 3.91],
  ['can', 1.96, 1.953, 3.66],
  ['can', -0.5, 0, 1.07],
  ['can', 0.45, 0, 1.12],
  ['can', 0.25, 0, -4.8],
  ['can', -1.54, 1.43, -6.6],
  ['can', -1.82, 1.43, -7.04],
  ['pan', 4.73, 1.42, 3.35],
  ['pan', -5.34, 0, -0.12],
  ['can', 3.46, 1.42, -2.64],
  ['can', 3.83, 1.42, -2.38],
].map(([kind, x, floor, z], id) => {
  const [name, value, mass, w, h, d] = foods[kind];
  return { kind, id, name, value, mass, x, y: floor + h / 2 + 0.004, z, w, h, d };
});
function prepare(number, data) {
  const { positions, waypoints, ...place } = data;
  return {
    ...place,
    number,
    waypoints: waypoints.map(([x, z]) => ({ x, z })),
    ...(number === 1
      ? { cargo, boxes, blocks, cover }
      : {
          ...solidsFor(place.furniture),
          cargo: cargo.map((food, idx) => {
            const [x, base, z] = positions[idx];
            return { ...food, x, y: base + food.h / 2 + 0.004, z };
          }),
        }),
  };
}
const maps = [
  prepare(1, {
    name: 'Pine Lake',
    furniture,
    chefStart: { x: 1.26, z: -4.87, yaw: 1.53 },
    waypoints: [
      [6.17, -4.82],
      [6.92, 1.65],
      [6.69, 5.68],
      [1.26, 5.76],
      [0.04, 1.4],
      [-6.71, 0.2],
      [-6.55, -4.44],
      [0.09, -5.23],
      [0.22, 1.29],
      [6.86, 0.31],
    ],
  }),
  prepare(2, diner()),
  prepare(3, wharf()),
];
export function level(number = 1) {
  return maps[number - 1] ?? maps[0];
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const dir = (yaw, pitch) => ({
  x: -Math.sin(yaw) * Math.cos(pitch),
  y: Math.sin(pitch),
  z: -Math.cos(yaw) * Math.cos(pitch),
});
export function inside(x, z, [bx, , bz, w, , d], r = 0) {
  return Math.abs(x - bx) < w * 0.5 + r && Math.abs(z - bz) < d * 0.5 + r;
}
export function covered(p, map = level()) {
  return map.cover.some((b) => inside(p.x, p.z, b, -0.01));
}
export function sight(from, to, solids = boxes) {
  for (const b of solids) {
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 3; i++) {
      const axis = 'xyz'[i],
        v = to[axis] - from[axis],
        a = b[i] - b[i + 3] * 0.5 - from[axis],
        c = a + b[i + 3];
      if (Math.abs(v) < 1e-6) {
        if (a > 0 || c < 0) {
          hi = -1;
          break;
        }
        continue;
      }
      lo = Math.max(lo, (v > 0 ? a : c) / v);
      hi = Math.min(hi, (v > 0 ? c : a) / v);
      if (lo > hi) break;
    }
    if (lo <= hi && lo > 0.005 && lo < 0.998) return false;
  }
  return true;
}
export const startSpot = (id) => ({
  x: [-0.93, 1.28, -2.44, 2.75][id],
  z: 7.93,
  y: 1.075,
  yaw: 0,
  pitch: -0.075,
});
export const neutral = () => ({
  x: 0,
  z: 0,
  run: false,
  crouch: false,
  yaw: 0,
  pitch: 0,
  light: true,
});
export function walk(p, i, dt, map = level()) {
  p.yaw = i.yaw;
  p.pitch = i.pitch;
  p.light = i.light;
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  const slow = i.crouch || covered(p, map),
    v = (slow ? 1.95 : i.run ? 5.15 : 3.18) * (p.boost || 1);
  const f = (v / Math.max(1, Math.hypot(i.x, i.z))) * (p.load ? 1 / (1 + 0.107 * p.load) : 1);
  const dx = (c * i.x - s * i.z) * f,
    dz = (-s * i.x - c * i.z) * f;
  p.x = clamp(p.x + dx * dt, -X + 0.38, X - 0.38);
  p.z = clamp(p.z + dz * dt, -Z + 0.38, Z - 0.38);
  const r = 0.327;
  for (const [x, , z, w, , d] of map.blocks) {
    const ox = p.x - x,
      oz = p.z - z,
      a = w * 0.5 + r - Math.abs(ox),
      b = d * 0.5 + r - Math.abs(oz);
    if (a > 0 && b > 0) {
      if (a < b) p.x += Math.sign(ox || 1) * a;
      else p.z += Math.sign(oz || 1) * b;
    }
  }
  p.duck = i.crouch || covered(p, map);
  p.speed = Math.hypot(dx, dz);
  p.y += ((p.duck ? 0.57 : 1.075) - p.y) * (1 - Math.exp(-dt * 19));
}
export function select(p, items, map = level()) {
  const v = dir(p.yaw, p.pitch);
  let best = -1,
    metric = Infinity;
  for (let f of items) {
    if (!f || f.sold) continue;
    const t = map.cargo[f.id],
      x = f.x - p.x,
      y = f.y - p.y,
      z = f.z - p.z,
      d = x * v.x + y * v.y + z * v.z;
    const dist = Math.hypot(x, y, z),
      off = Math.sqrt(Math.max(0, dist * dist - d * d));
    const radius = Math.max(t.h, t.w, t.d) * 0.39 + 0.12 + dist * 0.062;
    if (dist > 3.35 || d < -0.04 || off > radius || !sight(p, f, map.boxes)) continue;
    const m = off / Math.max(0.35, d) + 0.044 * dist;
    if (m < metric) {
      metric = m;
      best = f.id;
    }
  }
  return best;
}

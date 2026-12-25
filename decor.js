import {
  T,
  P,
  TAU,
  box,
  group,
  ring,
  cyl,
  ball,
  glow,
  rod,
  oval,
  tri,
  flat,
  mesh,
  texture,
  shadow,
} from './art.js';

// Everything here is baked with the room, except the mapped panels and additive pools.
const navy = 0x172437,
  chrome = 0xb5d8e5,
  coral = 0xe84544;
const pink = flat(0xff438c),
  mint = flat(0x47f4ff),
  ivory = flat(0xffdfa7);
function pool(g, x, z, color, width, depth) {
  const o = shadow(g, x, z, width, depth, 0.36, 0.022, color);
  o.material.blending = T.AdditiveBlending;
  o.material.depthWrite = false;
}
function star(g, x, y, z, size, color) {
  const tip = (j) => {
    const r = size * (j % 2 ? 0.42 : 1);
    return [x + r * Math.sin((j * P) / 5), y + r * Math.cos((j * P) / 5), z];
  };
  for (let i = 0; i < 10; i++) rod(g, color, tip(i), tip(i + 1), 0.04 * size, 0.04 * size, 5);
}
function record(g, x, y, z, r, label) {
  const disk = (c, zOff, radius) => {
    cyl(g, c, x, y, z + zOff, radius, radius, 0.071, 22).rotation.x = P / 2;
  };
  disk(0x17162b, 0, r);
  for (let i of [0.67, 0.77, 0.87]) ring(g, 0x413d50, x, y, z + 0.035, r * i, 0.008);
  disk(label, 0.009, r * 0.39);
  disk(navy, 0.019, r * 0.07);
}

// Curved crown, parallel light tubes, a little record player and woven grille.
function jukebox(g, x, z, w, h, d) {
  const o = group(g, x, 0, z);
  const center = h - w * 0.5;
  box(o, 0xba264e, 0, center * 0.5, 0, w, center, d, 0.09);
  cyl(o, 0x882a59, 0, center, 0, w * 0.5, w * 0.5, d - 0.04, 24).rotation.x = P / 2;
  box(o, chrome, 0, 0.1, 0, w + 0.012, 0.2, d + 0.015, 0.041);
  for (let side of [0, P]) {
    const f = group(o);
    f.rotation.y = side;
    const face = group(f, 0, 0, d * 0.5);
    box(face, navy, 0, center * 0.5, 0, 1.36, center, 0.058);
    cyl(face, navy, 0, center, 0, 0.72, 0.72, 0.052, 24).rotation.x = P / 2;
    for (const [r, c] of [
      [0.89, pink],
      [0.781, mint],
    ]) {
      let prev = [-r, 0.18, 0.038];
      for (let j = 0; j <= 14; j++) {
        let a = (j * P) / 14;
        const p = [-r * Math.cos(a), center + r * Math.sin(a), 0.038];
        rod(face, c, prev, p, 0.047);
        prev = p;
      }
      rod(face, c, prev, [r, 0.18, 0.038], 0.047);
    }
    record(face, 0, center, 0.035, 0.55, ivory);
    for (let i = -3; i <= 3; i++)
      box(face, i === 0 ? pink : ivory, i * 0.16, 1.872, 0.051, 0.132, 0.12, 0.054, 0.01);
    for (let i = 0; i <= 10; i++) box(face, chrome, 0, 0.43 + i * 0.115, 0.033, 1.18, 0.033, 0.045);
    box(face, navy, 0, 1.024, 0.062, 0.73, 0.73, 0.056, 0.04).rotation.z = P / 4;
    star(face, 0, 1.06, 0.107, 0.327, pink);
    glow(face, 0, 1, 0.21, 0xff3c8a, 2.08, 0.37);
  }
  pool(g, x, z, 0xff287f, 5.6, 5.1);
}

function diner(g, map) {
  for (const [type, x, z, w, h, d] of map.furniture) {
    if (type === 'jukebox') jukebox(g, x, z, w, h, d);
    if (type !== 'bar' && type !== 'table') continue;
    for (let i of [-1, 1]) {
      const edge = z + i * (d * 0.5 + (type === 'bar' ? 0.079 : 0.048));
      box(g, chrome, x, h - 0.098, edge, w, 0.16, 0.046);
      box(g, type === 'bar' ? pink : mint, x, h - 0.098, edge + i * 0.026, w - 0.04, 0.044, 0.02);
      if (type === 'bar') box(g, pink, x, 0.222, edge, w - 0.14, 0.04, 0.034);
    }
    if (type === 'bar') pool(g, x, z + d / 2, 0xff277c, 1.78 * w, 3.18);
  }
  for (let i of [-1, 1]) {
    // Twin record murals framing the sign and floating neon corner moulding.
    record(g, 5.32 * i, 4.41, -10.64, 1.213, pink);
    ring(g, mint, 5.32 * i, 4.41, -10.6, 1.34, 0.042);
    star(g, 7.61 * i, 3.66, -10.6, 0.57, ivory);
    for (const [y, c] of [
      [5.52, mint],
      [5.32, pink],
    ]) {
      box(g, c, 8.66 * i, y, 0, 0.069, 0.068, 21.39);
      if (i === 1) box(g, c, 0, y, -10.72, 17.38, 0.068, 0.065);
    }
    for (let j = 0; j < 3; j++) {
      const sign = group(g, i * 2.02, 4.68 + j * 0.21, 3.06 - j * 4.31);
      const s = 0.52 + j * 0.087;
      rod(sign, navy, [0, s, 0], [0, 1.69, 0], 0.018);
      star(sign, 0, 0, 0, s, (j + (i > 0 ? 1 : 0)) % 2 ? pink : mint);
      glow(sign, 0, 0, 0, j % 2 ? 0x49ebff : 0xff446c, 1.8, 0.4);
    }
  }
}

// Opaque aquarium backdrops cut sight lines consistently with the solid tanks.
// Frozen light shafts, kelp, and pearly bubbles are all one texture per room.
function water() {
  const surface = texture(768, 336, (ctx, w, h) => {
    let grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#4ee3e7');
    grad.addColorStop(0.22, '#1086a0');
    grad.addColorStop(0.71, '#155374');
    grad.addColorStop(1, '#182949');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    const rnd = (i) => 0.5 + 0.5 * Math.sin(i * 14.31 + 7.2);
    for (let i = 0; i < 11; i++) {
      let x = rnd(i) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 256, h);
      ctx.lineTo(x - 186, h);
      ctx.lineTo(x + 17, 0);
      ctx.fillStyle = '#8afeff15';
      ctx.fill();
    }
    for (let j = 0; j < 28; j++) {
      const y = h - 21 - rnd(j) * 80,
        x = (j * 1547) % w;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.bezierCurveTo(x - 26, y + 42, x + 20, y + 19, x, y);
      ctx.quadraticCurveTo(x + 23, y + 30, x + 17, h);
      ctx.fillStyle = j % 2 ? '#15364e' : '#0c6776';
      ctx.fill();
    }
    ctx.fillStyle = '#062443';
    for (let i = 0; i < 73; i++) {
      const x = (i * 197) % w,
        y = h - 3 - rnd(i + 2) * 10;
      ctx.beginPath();
      ctx.arc(x, y, 8 + 12 * rnd(i), 0, TAU);
      ctx.fill();
    }
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#b4fdff70';
    for (let j = 0; j < 51; j++) {
      const y = (j * 85.32) % h;
      const x = (j * 163.3 + 29 * Math.cos(y / 21)) % w;
      ctx.beginPath();
      ctx.arc(x, y, 1 + rnd(j) * 5, 0, TAU);
      ctx.stroke();
    }
  });
  return new T.MeshBasicMaterial({ map: surface });
}

function fish(g, x, y, z, size, color, invert) {
  const o = group(g, x, y, z);
  o.scale.set(size * (invert ? -1 : 1), size, size);
  o.rotation.z = 0.083;
  const fin = (a, b, c) => tri(o, color, [a, b, c]);
  fin([0.3, 0, 0], [0.708, 0.329, 0], [0.69, -0.262, 0]);
  fin([-0.18, 0.132, 0], [0.228, 0.371, 0], [0.32, 0.08, 0]);
  oval(o, color, 0, 0, 0, 0.537, 0.233, 0.137);
  oval(o, 0xf7ddb6, -0.061, -0.063, 0.04, 0.446, 0.154, 0.119);
  for (const i of [-1, 1]) {
    ball(o, 0xfff1d9, -0.304, 0.051, i * 0.114, 0.092, 0.092, 0.065, 8);
    ball(o, navy, -0.329, 0.062, i * 0.165, 0.048, 0.051, 0.028, 7);
  }
  fin([-0.071, 0.02, 0.166], [0.217, -0.17, 0.165], [0.159, 0.052, 0.165]);
}

function tank(g, x, z, w, h, d, surface) {
  box(g, navy, x, h * 0.5, z, w, h, d, 0.057);
  for (const y of [0.14, 0.62, h - 0.19])
    box(g, chrome, x, y, z, w + 0.025, 0.105, d + 0.024, 0.025);
  box(g, 0xd5f1f5, x, h - 0.025, z, w + 0.048, 0.104, d + 0.052, 0.03);
  for (let side of [0, P]) {
    const frame = group(g, x, 0, z);
    frame.rotation.y = side;
    const panel = group(frame, 0, 0, d * 0.5 + 0.007);
    mesh(panel, new T.PlaneGeometry(w - 0.21, h - 0.92), surface, 0, h * 0.5 + 0.203, 0);
    box(panel, mint, 0, h - 0.271, 0, w - 0.28, 0.049, 0.023);
    for (let i of [-1, 1]) {
      fish(
        panel,
        i * 1.2,
        h * 0.52 + i * 0.283,
        0.085,
        0.86,
        i === 1 ? 0x30cbcf : 0xff8843,
        side === 0,
      );
      fish(panel, i * 0.48, h * 0.57 - i * 0.431, 0.086, 0.524, 0xeab757, side !== 0);
    }
    for (let i = 0; i < 8; i++) {
      const height = 0.091 + 0.123 * Math.cos(i * 7.91) ** 2;
      cyl(panel, 0xceefff, (i - 3.5) * 0.543, h - height, 0.059, 0.068, 0.004, height * 2, 5);
    }
    glow(panel, 0, h - 0.31, 0.15, 0x3ce9ff, 3.9, 0.19);
  }
  pool(g, x, z, 0x0ae8ff, 7.2, 5.2);
}

function wharf(g, map) {
  const surface = water();
  for (const [type, x, z, w, h, d] of map.furniture) {
    if (type === 'tank') tank(g, x, z, w, h, d, surface);
    if (type === 'bar' || type === 'table') {
      for (let i of [-1, 1]) {
        const edge = z + i * (d * 0.5 + (type === 'bar' ? 0.08 : 0.05));
        box(g, chrome, x, h - 0.11, edge, w, 0.144, 0.042);
        for (let j of [-1, 1])
          box(g, coral, x + j * (w * 0.5 - 0.28), h - 0.11, edge + 0.022 * i, 0.24, 0.14, 0.025);
      }
    }
  }
  for (let i of [-1, 1]) {
    // Striped life rings and a suspended rope net either side of the fish market sign.
    const o = group(g, i * 5.73, 4.33, -10.61);
    const net = (x, y) => [x, y - 0.29 * (1 - (x / 2.69) ** 2), -0.045];
    for (let n = -4; n <= 4; n++) {
      let x = n * 0.53;
      rod(o, 0xaf996f, net(x - 0.545, -1.42), net(x + 0.545, 1.41), 0.022);
      rod(o, 0xaf996f, net(x + 0.545, -1.42), net(x - 0.545, 1.41), 0.022);
    }
    ring(o, coral, 0, 0, 0.146, 0.931, 0.211);
    for (let j = 0; j < 4; j++) {
      const a = (P * j) / 2;
      cyl(
        o,
        0xffeed9,
        0.932 * Math.sin(a),
        0.932 * Math.cos(a),
        0.146,
        0.22,
        0.22,
        0.455,
        8,
      ).rotation.z = P / 2 - a;
    }
    for (const z of [-4.51, 1.73, 7.92]) {
      const l = group(g, i * 7.72, 4.46, z);
      rod(l, 0xb6926e, [0, 0.45, 0], [0.13, 1.76, 0], 0.04);
      cyl(l, ivory, 0, 0, 0, 0.209, 0.211, 0.59, 8);
      for (let k of [-1, 1]) cyl(l, 0xbd452a, 0, 0.317 * k, 0, 0.253, 0.247, 0.123, 8);
      glow(l, 0, 0, 0, 0xffab56, 1.76, 0.52);
    }
  }
  for (const [x, z, invert] of [
    [2.86, 4.74, true],
    [-3.23, -0.89, false],
    [4.98, -3.36, true],
  ]) {
    fish(g, x, 4.67, z, 1.55, 0x44b3c0, invert);
    for (let i of [-1, 1])
      rod(g, 0xaa8b68, [x + 0.45 * i, 4.68, z], [x + 0.45 * i, 6.19, z], 0.019);
  }
}

export function dressVenue(g, map) {
  if (map.number === 2) diner(g, map);
  if (map.number === 3) wharf(g, map);
}

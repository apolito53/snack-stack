import {
  T,
  scene,
  group,
  V,
  S,
  C,
  P,
  TAU,
  box,
  cyl,
  ball,
  oval,
  rod,
  ring,
  tri,
  flat,
  mesh,
  texture,
  freeze,
  shadow,
  glow,
  light,
  pick,
  rn,
  clamp,
  mix,
} from './art.js';
import { snack, camper, walkChef, raccoon, pose } from './actors.js';
import { level, palette, depot, X, Z } from './hall.js';
import { dressVenue } from './decor.js';
import { wearHat } from './millinery.js';
import { makeScrubber } from './scrubber.js';

const iron = 0x253142,
  tin = 0x8f9ba8,
  cream = 0xffe6ae,
  amber = 0xffa436,
  blue = 0x286495,
  rust = 0xad4136,
  oak = 0x9e5732,
  dark = 0x4e2d2a;
const neon = flat(0x70ffcc),
  hot = flat(0xffedac),
  cool = flat(0x7bbdff);
function placard(g, x, y, z, w, h, title, sub, bg, fg, rot = 0) {
  const o = group(g, x, y, z);
  o.rotation.y = rot;
  const ww = 768,
    hh = Math.ceil((h / w) * ww),
    map = texture(ww, hh, (c, a, b) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, a, b);
      c.lineWidth = 7;
      c.strokeStyle = c.fillStyle = fg;
      c.strokeRect(11, 11, a - 22, b - 22);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold ' + Math.round(b * (sub ? 0.54 : 0.73)) + 'px sans-serif';
      c.fillText(title, a / 2, b * (sub ? 0.39 : 0.54), a * 0.88);
      if (sub) {
        c.font = 'bold ' + Math.round(b * 0.22) + 'px monospace';
        c.fillText(sub, a / 2, b * 0.76, a * 0.87);
      }
    });
  mesh(o, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), 0, 0, 0.012);
  return o;
}
function tinCan(g, x, y, z, col) {
  let c = group(g, x, y, z);
  cyl(c, col, 0, 0, 0, 0.157, 0.157, 0.49, 12);
  for (let i of [-1, 1]) cyl(c, tin, 0, i * 0.242, 0, 0.162, 0.162, 0.04, 12);
  cyl(c, cream, 0, 0.021, 0, 0.161, 0.161, 0.172, 12);
  oval(c, col, 0, 0.02, 0.156, 0.074, 0.061, 0.017, 0);
  box(c, iron, 0, 0.264, 0.053, 0.06, 0.007, 0.09, 0.003);
  return c;
}
function lootModel(f) {
  let g = group(),
    { kind } = f;
  if (kind === 'can') tinCan(g, 0, 0, 0, f.id % 2 ? 0xe34932 : 0x1d9fa5);
  else if (kind === 'pan') {
    cyl(g, 0x384155, -0.25, 0, 0, 0.412, 0.361, 0.15);
    cyl(g, 0x1a2136, -0.25, 0.084, 0, 0.379, 0.349, 0.016);
    box(g, 0x633a34, 0.393, 0.04, 0, 0.626, 0.126, 0.136, 0.04);
    box(g, tin, 0.12, 0.04, 0, 0.19, 0.132, 0.147, 0.028);
  } else if (kind === 'platter') {
    cyl(g, cream, 0, -0.425, 0, 1.06, 0.905, 0.112, 24).scale.z = 0.61;
    for (let i = 0; i < 17; i++)
      oval(
        g,
        i % 4 === 0 ? 0xef5127 : 0x8bbc37,
        C((i * TAU) / 17) * 0.82,
        -0.33,
        S((i * TAU) / 17) * 0.443,
        0.192,
        0.09,
        0.169,
      );
    oval(g, 0xe08534, 0, 0.005, 0, 0.813, 0.496, 0.502, 2);
    for (let i = -2; i <= 2; i++) {
      const y = 0.47 - 0.025 * i * i;
      rod(g, 0xae4822, [i * 0.19, y - 0.033, -0.121], [i * 0.19, y, 0.112], 0.026, 0.026);
    }
    freeze(g);
    for (let i of [-1, 1]) {
      let b = snack(g, 'leg');
      b.position.set(i * 0.5, -0.035, 0.34);
      b.rotation.set(0, i * 0.066, i * 0.47);
      b.scale.set(i * 1.12, 1.3, 1.25);
    }
    return g;
  } else if (kind === 'cake') {
    for (const [y, col, r, h] of [
      [-0.395, cream, 0.615, 0.07],
      [-0.13, 0xe78b49, 0.55, 0.47],
      [-0.12, 0xffb3d3, 0.563, 0.09],
      [0.127, 0xffe7d7, 0.564, 0.126],
    ])
      cyl(g, col, 0, y, 0, r, r, h, 18);
    for (let i = 0; i < 12; i++) {
      const x = C((i * P) / 6) * 0.462,
        z = S((i * P) / 6) * 0.462;
      oval(g, 0xffebcf, x, 0.148, z, 0.116, 0.126, 0.119);
      if (i % 2) oval(g, 0xfc3441, x, 0.26, z, 0.073, 0.079, 0.073);
    }
    cyl(g, 0x60e6f0, 0, 0.274, 0, 0.048, 0.049, 0.231);
    oval(g, hot, 0, 0.45, 0, 0.05, 0.099, 0.05);
  } else {
    let m = snack(g, kind);
    m.scale.setScalar(kind === 'burger' ? 1.337 : kind === 'leg' ? 1.2 : 1.226);
    if (kind === 'burger') m.position.y = -0.041;
    if (kind === 'melon') m.position.y = 0.119;
    if (kind === 'leg') m.position.x = 0.048;
    // snack() already merges its meshes and bakes the vertex colors.
    return g;
  }
  return freeze(g);
}
const looks = {
  1: {
    fog: 0x242445,
    sky: 0x98bdff,
    bounce: 0x926580,
    sun: 0xffddbb,
    warm: 0xff9942,
    cold: 0x71cbff,
    ceiling: 0x3c2829,
    beam: 0x4e2d2a,
    wall: [0x32504e, 0x284244, 0x6f493a, 0x613e35],
    legs: oak,
    top: [0xab5632, 0xcc753f],
    sign: ['PINE  LAKE', '★   MESS HALL   •   17   ★', '#933b27', '#ffd98b'],
    bar: 'NO  WILDLIFE',
  },
  2: {
    fog: 0x311336,
    sky: 0xbbbaff,
    bounce: 0xd66ea1,
    sun: 0xffdfd3,
    warm: 0xff238a,
    cold: 0x36f9ff,
    ceiling: 0x28183b,
    beam: 0x35263e,
    wall: [0x941744, 0x7c1a44, 0x315175, 0x334d69],
    legs: tin,
    top: [0xffdfa6, 0xffebb9],
    sign: ['STARBOW', '✦   ALL NIGHT DINER   ✦', '#650f46', '#ffddaf'],
    bar: 'NO  TAKEOUT',
  },
  3: {
    fog: 0x17405c,
    sky: 0xb9f8ff,
    bounce: 0x548ab4,
    sun: 0xb3eeff,
    warm: 0xff9125,
    cold: 0x38ddfa,
    ceiling: 0x153145,
    beam: 0x1f3952,
    wall: [0x147281, 0x19516d, 0x557690, 0x638298],
    legs: iron,
    top: [0x66a5b8, 0x5e9bb2],
    sign: ['FROSTBITE', '⚓   WHARF   •   PIER 53   ⚓', '#132f4c', '#ffbf6b'],
    bar: 'CATCH  OF  THE  DAY',
  },
};

function drawOutside(c, w, h, night, moon) {
  const grad = c.createLinearGradient(0, 0, 0, h);
  const skies = [
    ['#0c1339', '#3877af', '#83d0ff'],
    ['#120e2a', '#7d1f71', '#ffa344'],
    ['#16284b', '#42a9bf', '#e5ffef'],
  ][night - 1];
  grad.addColorStop(0, skies[0]);
  grad.addColorStop(0.68, skies[1]);
  grad.addColorStop(1, skies[2]);
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#fffadc';
  for (let i = 0; i < 90; i++) c.fillRect(rn(0, w), rn(0, h * 0.62), 1.32, 1.32);
  if (moon) {
    c.fillStyle = '#d4fafa';
    c.shadowBlur = 24;
    c.shadowColor = '#86faff';
    c.beginPath();
    c.arc(192, 58, 20, 0, TAU);
    c.fill();
    c.shadowBlur = 0;
  }
  if (night === 1) {
    for (let i = 0; i < 15; i++) {
      let a = rn(0, w),
        b = rn(69, 165);
      c.fillStyle = i > 8 ? '#091835' : '#1d3861';
      for (let j = 0; j < 5; j++) {
        let q = b + j * 21;
        c.beginPath();
        c.moveTo(a, q);
        c.lineTo(a - 16 - j * 6, q + 64);
        c.lineTo(a + 16 + j * 6, q + 64);
        c.fill();
      }
    }
    c.fillStyle = '#08142c';
    c.fillRect(0, 218, w, h);
  } else if (night === 2) {
    for (let j = 0; j < 2; j++)
      for (let x = -11; x < 260;) {
        const width = rn(20, 49),
          y = rn(36 + j * 85, 156 + j * 33);
        c.fillStyle = j ? '#151238' : '#332961';
        c.fillRect(x, y, width, 260);
        c.fillRect(x + width * 0.2, y - 7, width * 0.4, 9);
        if (rn(0, 1) > 0.63) {
          c.fillRect(x + width * 0.35, y - 21, 2, 19);
          c.fillStyle = '#ff3962';
          c.fillRect(x + width * 0.35, y - 22, 2, 2);
        }
        let paint = pick(['#55dcff', '#ffcc82', '#fe61b0']);
        c.fillStyle = paint;
        for (let py = y + 7; py < 256; py += 7)
          for (let px = x + 3; px < x + width - 3; px += 6)
            if (rn(0, 1) > 0.6) c.fillRect(px, py, 3, 3);
        x += width + 0.5;
      }
    c.fillStyle = '#0e1330';
    c.fillRect(0, 212, w, h);
    c.strokeStyle = '#f3f5ff2e';
    c.lineWidth = 0.8;
    for (let i = 0; i < 165; i++) {
      let a = rn(0, w),
        b = rn(0, h);
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(a - 1.8, b + rn(4, 16));
      c.stroke();
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const x = rn(-20, w + 20),
        y = rn(58, 139);
      c.fillStyle = '#276489';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 84, 193);
      c.lineTo(x - 84, 193);
      c.fill();
      c.fillStyle = '#acf0ff';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 30, y + (193 - y) * 0.36);
      c.lineTo(x, y + 17);
      c.lineTo(x - 27, y + (193 - y) * 0.32);
      c.fill();
    }
    c.fillStyle = '#124b76';
    c.fillRect(0, 179, w, h);
    for (let i = 0; i < 62; i++) {
      c.fillStyle = pick(['#528db4', '#2c648d', '#8bcbec']);
      c.fillRect(rn(0, w), rn(180, h), rn(3, 17), 1);
    }
    c.fillStyle = '#def7ff';
    for (let i = 0; i < 88; i++) {
      let r = rn(0.7, 2.4);
      c.fillRect(rn(0, w), rn(0, h), r, r);
    }
  }
  // Streaks of reflected light in the glass.
  c.fillStyle = '#bbffff11';
  for (const x of [94, 112, 183]) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + (x === 112 ? 41 : 9), 0);
    c.lineTo(x - 78, h);
    c.lineTo(x - 89, h);
    c.fill();
  }
}
function wallWindow(g, x, z, angle, night, moon = false) {
  const a = group(g, x, 2.98, z);
  a.rotation.y = angle;
  const frame = looks[night].beam;
  box(a, frame, 0, 0, 0, 3.56, 3.33, 0.164);
  const sky = texture(256, 256, (c, w, h) => drawOutside(c, w, h, night, moon));
  mesh(a, new T.PlaneGeometry(3.27, 3.02), new T.MeshBasicMaterial({ map: sky }), 0, 0, 0.092);
  for (let j = -1; j <= 1; j++) {
    box(a, frame, j * 1.62, 0, 0.145, 0.099, 3.17, 0.127);
    box(a, frame, 0, j * 1.51, 0.145, 3.28, 0.091, 0.112);
  }
  box(a, night === 1 ? oak : tin, 0, -1.66, 0.1, 3.79, 0.127, 0.41);
  if (night === 2) box(a, flat(0xff4eac), 0, -1.64, 0.31, 3.74, 0.043, 0.045);
  if (night === 3) box(a, 0xd5faff, 0, -1.57, 0.19, 3.69, 0.08, 0.21, 0.03);
}
function tileFloor(g, night) {
  const icy = night === 3;
  const map = texture(512, 512, (c, w, h) => {
    const sq = icy ? 64 : 128;
    c.fillStyle = icy ? '#173650' : '#331e44';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += sq)
      for (let j = 0; j < h; j += sq) {
        c.fillStyle = icy
          ? pick(['#3d6e80', '#49748b', '#427687'])
          : ((i + j) / sq) % 2
            ? '#372448'
            : '#ead6c1';
        c.fillRect(i + 1, j + 1, sq - 2, sq - 2);
        c.fillStyle = '#ffffff2e';
        c.fillRect(i + 1, j + 1, sq - 2, 2);
        c.fillRect(i + 1, j + 1, 2, sq - 2);
      }
    for (let i = 0; i < 2200; i++) {
      c.fillStyle = pick(['#0c0d141a', '#f7ffff1c']);
      c.fillRect(rn(0, w), rn(0, h), rn(1, 5), rn(0.5, 1.5));
    }
    if (icy)
      for (let i = 0; i < 68; i++) {
        c.strokeStyle = '#b3ffff26';
        c.beginPath();
        let a = rn(0, w),
          b = rn(0, h);
        c.moveTo(a, b);
        c.lineTo(a + rn(24, 70), b - 10);
        c.stroke();
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4.5, 5.5);
  mesh(g, new T.PlaneGeometry(18, 22), new T.MeshLambertMaterial({ map }), 0, 0, 0).rotation.x =
    -P / 2;
}
function lightPool(g, x, z, c, power) {
  const m = shadow(g, x, z, 5.6, 7.8, power, 0.007, c);
  m.material.blending = T.AdditiveBlending;
  return m;
}
function lamp(g, x, z, y, color) {
  rod(g, iron, [x, 6.2, z], [x, y, z], 0.023);
  cyl(g, iron, x, y, z, 0.16, 0.44, 0.31);
  cyl(g, flat(color), x, y - 0.163, z, 0.421, 0.419, 0.045);
  glow(g, x, y - 0.27, z, color, 2.46, 0.46);
}
// Each table-leg shadow has the same material as the next. Bake their
// local transforms into a pair of instanced draws, one for each opacity.
function batchShadows(g, planes) {
  if (planes.length < 2) return;
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert();
  const batch = new T.InstancedMesh(planes[0].geometry, planes[0].material, planes.length);
  const tmp = new T.Matrix4();
  planes.forEach((o, i) => {
    batch.setMatrixAt(i, tmp.multiplyMatrices(inv, o.matrixWorld));
    o.removeFromParent();
  });
  g.add(batch);
}
function furnishings(g, map, style) {
  const bases = [],
    legs = [];
  const { furniture, number } = map;
  const cloth = texture(256, 256, (c, w, h) => {
    c.fillStyle = number === 3 ? '#cceefe' : '#fff1ce';
    c.fillRect(0, 0, w, h);
    c.fillStyle = ['#e02922a8', '#e01e82bd', '#138aa7b8'][number - 1];
    for (let i = 0; i < 8; i++) {
      if (number === 1) c.fillRect(i * 32, 0, 16, h);
      c.fillRect(0, i * 32, w, 16);
    }
  });
  const mat = new T.MeshLambertMaterial({ map: cloth });
  for (const [k, x, z, w, h, d] of furniture) {
    const o = group(g, x, 0, z);
    bases.push(shadow(g, x, z, w * 1.66, d * 2.34, 0.98, 0.012));
    if (k === 'jukebox' || k === 'tank') continue;
    if (k === 'table') {
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          const X = a * (w / 2 - 0.24),
            Z = b * (d / 2 - 0.23);
          box(o, style.legs, X, 0.63, Z, 0.23, 1.26, 0.23);
          box(o, iron, X, 0.091, Z, 0.24, 0.18, 0.24);
          legs.push(shadow(o, X, Z, 1.35, 1.2, 0.85, 0.017));
        }
      for (let j = -2; j <= 2; j++)
        box(o, style.top[Math.abs(j % 2)], 0, h - 0.09, (j * d) / 5, w, 0.18, d / 5 - 0.011, 0.021);
      box(o, mat, -0.23, h + 0.001, 0, 1.89, 0.019, d + 0.045);
      for (let a of [-1, 1]) {
        box(o, mat, -0.23, h - 0.158, a * (d / 2 + 0.016), 1.89, 0.333, 0.016);
        box(o, dark, 0, h - 0.246, a * (d / 2 - 0.25), w - 0.41, 0.23, 0.16);
        for (let i of [-1, 1])
          cyl(
            o,
            tin,
            i * (w / 2 - 0.34),
            h - 0.11,
            a * (d / 2 + 0.005),
            0.039,
            0.04,
            0.025,
          ).rotation.x = P / 2;
      }
    } else if (k === 'crate') {
      box(o, dark, 0, h / 2, 0, w, h, d);
      for (const i of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          box(
            o,
            j % 2 ? oak : 0xac6842,
            ((j - 2) * w) / 5,
            h / 2,
            i * d * 0.5,
            w / 5 - 0.023,
            h,
            0.036,
          );
          box(
            o,
            j % 2 ? oak : 0x884732,
            i * w * 0.5,
            h / 2,
            ((j - 2) * d) / 5,
            0.036,
            h,
            d / 5 - 0.022,
          );
        }
        for (const j of [-1, 1]) {
          box(
            o,
            0xcc8856,
            0,
            h / 2 + j * (h / 2 - 0.09),
            i * (d / 2 + 0.04),
            w + 0.16,
            0.173,
            0.11,
          );
          box(
            o,
            0xb06837,
            i * (w / 2 + 0.025),
            h / 2 + j * (h / 2 - 0.09),
            0,
            0.105,
            0.173,
            d + 0.08,
          );
        }
        box(
          o,
          0xbc7846,
          0,
          h / 2,
          i * (d / 2 + 0.043),
          Math.hypot(w, h) * 0.902,
          0.18,
          0.064,
        ).rotation.z = Math.atan2(h, w);
      }
    } else if (k === 'cooler') {
      box(o, x > 0 ? 0xd9312a : 0x2499a2, 0, h * 0.44, 0, w, h * 0.88, d, 0.057);
      box(o, cream, 0, h - 0.076, 0, w + 0.048, 0.159, d + 0.037, 0.054);
      for (let i of [-1, 1])
        box(o, tin, 0, h - 0.12, i * (d / 2 + 0.031), 0.28, 0.23, 0.087, 0.035);
    } else if (k === 'shelf') {
      if (d > w) o.rotation.y = P / 2;
      const l = Math.max(w, d),
        b = Math.min(w, d);
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          box(o, iron, i * (l / 2 - 0.06), h / 2, j * (b / 2 - 0.06), 0.113, h, 0.111);
      for (let j = 0; j < 4; j++) {
        let y = 0.22 + j * 1.054;
        box(o, tin, 0, y, 0, l, 0.098, b);
        for (let i = -2; i <= 2; i++) {
          if (rn(0, 1) < 0.2) continue;
          const col = pick([0xad4933, 0xc69a68, 0x598881, 0xe4b255]);
          if (i % 2) tinCan(o, i * l * 0.174, y + 0.323, 0.18, col);
          else box(o, col, i * l * 0.172, y + 0.396, 0, 0.424, 0.68, 0.493, 0.016);
        }
      }
    } else if (k === 'bar') {
      box(o, style.beam, 0, h * 0.5, 0, w, h, d);
      for (let j = -10; j <= 10; j++)
        box(
          o,
          number === 1 ? (j % 2 ? oak : 0xab6441) : style.wall[Math.abs(j % 2)],
          (j * w) / 21,
          h * 0.5,
          d / 2,
          w / 21 - 0.03,
          h,
          0.056,
        );
      box(o, 0xf6c477, 0, h - 0.1, 0, w + 0.041, 0.2, d + 0.12, 0.027);
      box(o, dark, 0, 0.128, 0, w + 0.03, 0.2, d + 0.09);
      placard(
        o,
        0,
        0.73,
        d / 2 + 0.05,
        Math.min(w * 0.82, 3.82),
        0.82,
        style.bar,
        '',
        style.sign[2],
        style.sign[3],
      );
    } else {
      box(o, 0x487885, 0, h * 0.5, 0, w, h, d, 0.097);
      if (x > 0) o.rotation.y = -P / 2;
      for (let i of [-1, 1]) {
        box(o, 0x7bb7b6, 0, h * 0.5 + i * 0.93, d / 2 - 0.053, w * 0.956, h * 0.449, 0.179, 0.03);
        box(o, tin, -w * 0.29, h * 0.5 + i * 0.384, d / 2 + 0.064, 0.61, 0.108, 0.122, 0.031);
      }
    }
  }
  return { bases, legs };
}

function build(map) {
  const root = group(),
    night = map.number,
    style = looks[night];
  const haze = new T.FogExp2(style.fog, night === 3 ? 0.064 : 0.047);
  root.add(new T.HemisphereLight(style.sky, style.bounce, night === 2 ? 0.7 : 0.58));
  const sun = new T.DirectionalLight(style.sun, 0.51);
  sun.position.set(4, 5, 2);
  root.add(sun);
  const g = group(root),
    rear = group(root);
  if (night !== 1) tileFloor(g, night);
  else {
    box(g, 0x281e25, 0, -0.096, 0, 18, 0.16, 22);
    for (let i = 0; i < 31; i++) {
      const x = ((i - 15) * 18) / 31;
      for (let j = 0; j < 5; j++) {
        let z = -12.6 + j * 5.26 + (i % 3) * 1.51;
        box(
          g,
          pick([0x75504a, 0x664340, 0x70504b, 0x825247]),
          x,
          -0.053,
          z,
          18 / 31 - 0.014,
          0.106,
          5.24,
        );
        for (let k of [-1, 1]) cyl(g, iron, x + k * 0.17, 0.002, z + 2.49, 0.026, 0.026, 0.006, 6);
      }
    }
    for (let i = 0; i < 270; i++)
      box(
        g,
        pick([0x503331, 0x513d3c, 0x9c6852]),
        rn(-8.98, 8.98),
        0.003,
        rn(-10.98, 10.99),
        rn(0.009, 0.047),
        0.001,
        rn(0.041, 0.442),
      );
  }
  const dark = style.beam;
  for (const i of [-1, 1]) {
    const back = i > 0 ? rear : g;
    for (let j = 0; j < 16; j++) {
      const col = style.wall[(j < 4 ? 0 : 2) + (j % 2)];
      box(back, col, 0, j * 0.393 + 0.196, i * (Z + 0.11), X * 2 + 0.41, 0.384, 0.26);
      box(g, col, i * (X + 0.11), j * 0.393 + 0.196, 0, 0.26, 0.384, Z * 2 + 0.41);
    }
    for (let k of [0, 1.55, 5.91]) {
      box(g, dark, i * 8.97, k, 0, 0.245, 0.201, 22);
      box(back, dark, 0, k, i * 10.94, 18, 0.201, 0.245);
    }
    for (let z of [-10.86, -4.77, 1.42, 7.83]) {
      box(g, dark, i * 8.85, 3.1, z, 0.38, 6.26, 0.448);
      if (night === 1) rod(g, dark, [i * 8.74, 4.12, z], [i * 6.78, 5.98, z], 0.204, 0.204, 5);
      if (i === 1) box(g, dark, 0, 5.991, z, 18, 0.405, 0.41);
    }
    for (let z of [-7.85, -1.72, 4.58])
      wallWindow(g, i * 8.91, z, (-i * P) / 2, night, z === -1.72 && i === 1);
    wallWindow(rear, i * 4.34, 10.89, P, night);
  }
  box(g, style.ceiling, 0, 6.337, 0, 19, 0.26, 23);
  for (let k = -6; k <= 6; k++) box(g, 0x281d23, k * 1.466, 6.146, 0, 0.138, 0.174, 22);
  if (night === 1)
    for (let z of [-2.4, 3.8]) {
      let last;
      for (let j = 0; j <= 22; j++) {
        let x = (j - 11) * 0.8,
          y = 5.89 - 0.985 * Math.cos(x / 5.7),
          p = [x, y, z];
        if (last) rod(g, iron, last, p, 0.031);
        last = p;
        if (j % 2)
          tri(g, pick([0xffcc67, 0x309883, 0xd65029, 0xc7733e]), [
            p,
            [x + 0.62, y + 0.04, z],
            [x + 0.29, y - 0.82, z],
          ]);
        else {
          cyl(g, iron, x, y - 0.083, z, 0.085, 0.066, 0.167);
          ball(g, hot, x, y - 0.232, z, 0.086, 0.132, 0.086, 7);
          glow(g, x, y - 0.23, z, 0xff9431, 1.12, 0.77);
        }
      }
    }
  const { bases, legs } = furnishings(g, map, style);
  dressVenue(g, map);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const x = i * 3.81,
        z = j > 0 ? 3.43 : -2.6;
      const color = night === 3 || i === j ? style.cold : style.warm;
      lamp(g, x, z, 3.92, color);
      light(root, color, x, 3.39, z, night === 2 ? 17 : 12, 6.7);
      if (night !== 1) lightPool(g, x + 0.27 * i, z + 0.7 * j, color, 0.28);
    }
  lamp(g, 0, -6.83, 4.42, style.warm);
  light(root, style.warm, 0, 3.72, -6.79, 18, 6.75);
  placard(g, 0, 4.15, -10.7, 6.169, 1.86, ...style.sign);
  if (night === 1)
    for (let j = -2; j <= 2; j++) {
      box(g, 0x718389, j * 1.25, 0.806, -10.24, 1.23, 1.62, 1.29);
      box(g, 0xbcb8a7, j * 1.25, 1.665, -10.24, 1.25, 0.106, 1.38);
      for (let i of [-1, 1]) box(g, iron, j * 1.25, 0.82 + i * 0.412, -9.587, 1.11, 0.653, 0.068);
      cyl(g, tin, j * 1.25, 1.967, -10.16, 0.427, 0.416, 0.557);
    }
  const h = group(rear, 0, 0, depot.z);
  cyl(h, iron, 0, 0.035, 0, 1.448, 1.497, 0.07, 32);
  for (let j = 0; j < 18; j++) {
    let a = (j * TAU) / 18;
    box(h, neon, 1.247 * S(a), 0.076, 1.247 * C(a), 0.319, 0.022, 0.139).rotation.y = a;
    box(h, 0x435661, 0, 0.078, 0, 0.106, 0.022, 1.88).rotation.y = a;
  }
  for (let i of [-1, 1]) {
    box(h, iron, 1.745 * i, 1.87, 1.52, 0.24, 3.76, 0.23);
    box(h, neon, 1.736 * i, 1.71, 1.38, 0.096, 2.61, 0.122);
    glow(h, i * 1.76, 2.43, 1.31, 0x42ffd5, 2.31, 0.67);
  }
  box(h, 0x174236, 0, 3.31, 1.52, 3.722, 0.94, 0.32);
  placard(h, 0, 3.31, 1.344, 3.49, 0.826, 'STASH   ↓', '', '#13322c', '#63ffcb', P);

  freeze(g);
  freeze(rear);
  batchShadows(g, bases);
  batchShadows(g, legs);
  for (const parent of [g, rear])
    parent.traverse((o) => {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });
  return {
    root,
    rear,
    haze,
    map,
    style,
    table: map.furniture.filter((t) => ['table', 'bar', 'cooler', 'crate'].includes(t[0])),
  };
}

function makeExit() {
  const rack = group(scene, 0, 0, depot.z);
  const base = group(rack);
  box(base, 0x112637, 0, 1.42, 1.68, 3.44, 2.87, 0.21);
  for (const y of [0.25, 0.74, 1.23, 1.72]) {
    box(base, 0x245858, 0, y, 1.44, 3.34, 0.08, 0.5);
    box(base, 0x7deccc, 0, y, 1.19, 3.36, 0.024, 0.02);
  }
  const bell = group(rack, 0, 2.73, 1.28);
  cyl(bell, amber, 0, -0.08, 0, 0.05, 0.041, 0.16);
  cyl(bell, 0xffd33d, 0, -0.22, 0, 0.17, 0.245, 0.17, 14);
  cyl(bell, 0xcc630a, 0, -0.34, 0, 0.247, 0.29, 0.115, 14);
  cyl(bell, 0xffce32, 0, -0.46, 0, 0.286, 0.406, 0.157, 14);
  cyl(bell, hot, 0, -0.548, 0, 0.425, 0.425, 0.052, 14);
  ball(bell, 0xf2950c, 0, -0.598, 0, 0.119, 0.115, 0.119, 8);
  freeze(bell);
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const y = 2.3 + (j - 1) * 0.21;
      rod(base, hot, [i * 0.68, y, 1.2], [i * 0.92, y + (j - 1) * 0.12, 1.2], 0.023);
    }
  freeze(base);
  const banner = placard(
    rack,
    0,
    3.31,
    1.3,
    3.49,
    0.826,
    'RING  TO  FLEE',
    '',
    '#7c2635',
    '#ffe572',
    P,
  );
  const pulse = ring(rack, neon, 0, 0.105, 0, 1.4, 0.032);
  pulse.rotation.x = -P / 2;
  const halo = glow(rack, 0, 2.32, 1.22, 0xffb100, 2.6, 0.6);
  const lamp = light(scene, 0x47ffbb, 0, 2.78, 9.41, 10.72, 5.84);
  const trails = group(rack);
  for (let i of [-1, 1])
    for (let j = 0; j < 4; j++) {
      box(trails, neon, i * 1.15, 0.028, -1.38 - j * 0.46, 0.34, 0.032, 0.12).rotation.y =
        -i * 0.55;
    }
  freeze(trails);
  rack.visible = false;
  return function (state, t, flash) {
    rack.visible = !!state;
    const open = state && state.score >= state.goal;
    const wave = 0.5 + 0.5 * S(t * 6);
    lamp.intensity = 10.72 + (open ? 8 * wave : 0) + flash * 14;
    if (!state) return;
    banner.visible = halo.visible = pulse.visible = trails.visible = open;
    trails.position.z = 0.15 * S(4 * t);
    pulse.scale.setScalar(1 + 0.25 * wave);
    halo.material.opacity = 0.41 + 0.35 * wave;
    bell.rotation.z = !open
      ? flash * S(t * 23) * 0.23
      : state.getaway != null
        ? 0.68 * S(t * 19)
        : 0.27 * S(t * 4);
  };
}

// A single instanced batch for every airborne crumb, tin spark and payout.
function makeBurst() {
  const count = 128;
  const bits = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), count);
  bits.frustumCulled = false;
  bits.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(bits);
  const tmp = new T.Object3D(),
    col = new T.Color(),
    pool = Array.from({ length: count }, () => ({ life: 0 }));
  let idx = 0;
  function spawn(x, y, z, colors, n, speed) {
    for (let j = 0; j < n; j++) {
      const a = rn(0, TAU),
        v = rn(0.3, 1) * speed;
      Object.assign(pool[idx], {
        x,
        y,
        z,
        dx: C(a) * v,
        dz: S(a) * v,
        dy: rn(0.4, 1.8) * speed,
        color: pick(colors),
        life: rn(0.32, 0.85),
        size: rn(0.022, 0.064),
        a,
      });
      idx = (idx + 1) % count;
    }
  }
  function update(dt, reset) {
    let n = 0;
    for (const p of pool) {
      if (reset) p.life = 0;
      if (p.life <= 0) continue;
      p.life -= dt;
      p.dy -= dt * 9;
      p.x += p.dx * dt;
      p.z += p.dz * dt;
      p.y += p.dy * dt;
      if (p.y < 0.03) {
        p.y = 0.03;
        p.dy = Math.abs(p.dy) * 0.36;
      }
      const s = p.size * clamp(p.life * 5);
      tmp.position.set(p.x, p.y, p.z);
      tmp.rotation.set(p.a + p.life * 9, p.a, p.life * 11);
      tmp.scale.set(s * 1.6, s * 0.56, s * 0.75);
      tmp.updateMatrix();
      bits.setMatrixAt(n, tmp.matrix);
      bits.setColorAt(n++, col.set(p.color));
    }
    bits.visible = n > 0;
    bits.count = n;
    if (n) {
      bits.instanceMatrix.needsUpdate = true;
      bits.instanceColor.needsUpdate = true;
    }
  }
  update(0, true);
  return { spawn, update, bits };
}

function makeChefEffects(chef, beam, cone) {
  const red = flat(0xff4312);
  const flare = chef.eyes.map((e) => {
    const g = group(e);
    ball(g, red, 0, -0.007, 0.057, 0.048, 0.059, 0.019, 8);
    glow(g, 0, 0, 0.08, 0xff2600, 0.44, 0.87);
    g.visible = false;
    return g;
  });
  const stars = group(chef.root, 0, 3.22, 0);
  for (let j = 0; j < 4; j++) {
    const ang = (j * P) / 2;
    let o = group(stars, C(ang) * 0.56, j % 2 ? 0.06 : -0.08, S(ang) * 0.56);
    o.rotation.y = -ang;
    for (let q = 0; q < 5; q++) {
      const a = (q * TAU) / 5;
      tri(o, hot, [
        [0.15 * S(a), 0.15 * C(a), 0],
        [0.061 * S(a + P * 0.58), 0.061 * C(a + P * 0.58), 0],
        [0.061 * S(a - P * 0.58), 0.061 * C(a - P * 0.58), 0],
      ]);
    }
  }
  freeze(stars);
  stars.visible = false;
  return function (a, t) {
    const stunned = a?.mode === 'stunned',
      chase = a?.mode === 'chase';
    for (const g of flare) g.visible = chase;
    stars.visible = stunned;
    stars.rotation.y = t * 4.6;
    stars.position.y = 3.18 + 0.084 * S(t * 6);
    cone.visible = !stunned;
    beam.visible = !stunned;
    const color = chase ? 0xff3013 : a?.mode === 'search' ? 0xff8204 : 0xffb955;
    beam.material.color.set(color);
    cone.material.color.set(color);
    cone.material.opacity = chase ? 0.136 : a?.mode === 'search' ? 0.104 : 0.076;
  };
}

// A knocked-out bandit sits on their haunches waving for a hand. Build the
// marker only on first use, then reuse it for later knockdowns.
function makeMarker(r) {
  const marker = group(r.root);
  const blue = flat(0x43b5ff);
  const halo = ring(marker, blue, 0, 0.045, 0, 0.59, 0.016);
  halo.rotation.x = -P / 2;
  const cross = group(marker, 0, 1.43, 0);
  const disk = cyl(cross, blue, 0, 0, 0, 0.193, 0.193, 0.043, 12);
  disk.rotation.x = P / 2;
  const white = flat(0xeeffff);
  box(cross, white, 0, 0, 0.029, 0.23, 0.072, 0.017);
  box(cross, white, 0, 0, 0.031, 0.072, 0.23, 0.017);
  freeze(cross);
  const beacon = glow(cross, 0, 0, -0.03, 0x1e97ff, 1.38, 0.7);
  const stars = group(marker, 0, 1.03, 0);
  for (let j = 0; j < 4; j++) {
    const angle = (j * P) / 2;
    const star = group(stars, 0.38 * C(angle), j % 2 ? 0.056 : -0.036, 0.38 * S(angle));
    for (let k = 0; k < 3; k++)
      box(star, hot, 0, 0, 0, 0.036, 0.162, 0.036).rotation.z = (k * P) / 3;
    star.rotation.y = -angle + 0.64;
  }
  freeze(stars);
  return { marker, stars, cross, halo, beacon };
}
function helpPose(r, t, cam) {
  const { marker, stars, cross, halo, beacon } = (r.help ??= makeMarker(r));
  marker.visible = true;
  stars.rotation.y = t * 3.85;
  stars.rotation.x = 0.14 * S(t * 4.3);
  cross.position.y = 1.39 + 0.069 * S(t * 3.1);
  cross.lookAt(cam.position);
  const pulse = 0.5 + 0.5 * S(t * 5);
  beacon.material.opacity = 0.38 + 0.4 * pulse;
  halo.scale.setScalar(1 + 0.13 * pulse);
  r.body.scale.set(1.08, 0.69, 1.08);
  r.body.rotation.set(-0.22, 0, 0.073 * S(t * 3));
  r.body.position.y = 0.024;
  r.head.rotation.set(0.39 + 0.08 * C(t * 4), 0.14 * S(t * 3), -0.19 + 0.14 * S(t * 3.4));
  r.glow.visible = r.lens.visible = false;
  r.mouth.visible = r.tongue.visible = true;
  for (let j = 0; j < 2; j++) {
    const sign = 2 * j - 1;
    r.eyes[j].scale.y = 0.17;
    r.eyes[j].rotation.z = -sign * 0.46;
    r.legs[j].rotation.set(-0.95 + 0.12 * S(t * 7 + j * P), sign * 0.27, 0);
    r.legs[j].position.z = 0.13;
    r.legs[j].position.y = 0.177;
    r.arms[j].rotation.set(-0.75, 0, sign * (j ? 0.27 : 1.65 + 0.39 * S(t * 7)));
  }
}
function recoverPose(r) {
  if (!r.help?.marker.visible) return;
  r.help.marker.visible = false;
  for (const e of r.eyes) e.rotation.z = 0;
  for (const leg of r.legs) leg.rotation.y = 0;
}

function mascot(id) {
  const r = raccoon(palette[id], [0x9597a4, 0xb2a7a0, 0x897881, 0xa3957c][id]);
  const lamp = group(r.head, 0, 0.27, 0.284);
  box(lamp, iron, 0, 0.03, 0, 0.381, 0.176, 0.161, 0.045);
  cyl(lamp, tin, 0, 0.026, 0.108, 0.098, 0.098, 0.085, 12).rotation.x = P / 2;
  let lens = cyl(lamp, hot, 0, 0.026, 0.157, 0.072, 0.073, 0.013, 10);
  lens.rotation.x = P / 2;
  r.lens = lens;
  r.glow = glow(lamp, 0, 0.02, 0.2, 0xffe48b, 0.86, 0.72);
  r.shadow = shadow(scene, 0, 0, 2.16, 1.89, 0.95);
  r.root.visible = r.shadow.visible = false;
  return r;
}
function paw(side) {
  const g = group();
  g.name = 'paw';
  const i = side;
  rod(g, 0x53516a, [0.025 * i, -0.14, 0.047], [0, 0.035, -0.04], 0.099, 0.069);
  rod(g, 0x252238, [0.015 * i, -0.06, 0.008], [0, 0.026, -0.04], 0.091, 0.087);
  rod(g, 0x82e8bf, [0.02 * i, -0.095, 0.027], [0.016 * i, -0.062, 0.014], 0.102, 0.102);
  oval(g, 0x37314a, 0, 0.051, -0.063, 0.091, 0.056, 0.108, 1);
  for (let k of [-1, 0, 1]) {
    const finger = group(g, k * 0.047, 0.062, -0.127);
    finger.rotation.y = -k * 0.17;
    oval(finger, 0x242239, 0, 0.008, 0, 0.028, 0.036, 0.054);
    oval(finger, 0xc8b3ad, 0, 0.015, -0.044, 0.014, 0.02, 0.021);
  }
  oval(g, 0x28243a, -i * 0.078, 0.065, -0.075, 0.041, 0.034, 0.052);
  return freeze(g);
}
const angle = (a, b, w) => a + w * Math.atan2(S(b - a), C(b - a));
export function makeHall(canvas) {
  const gfx = new T.WebGLRenderer({
    canvas,
    antialias: devicePixelRatio < 1.9,
    alpha: false,
    powerPreference: 'high-performance',
  });
  gfx.toneMapping = T.NeutralToneMapping;
  const cam = new T.PerspectiveCamera(72, 1, 0.028, 59);
  scene.add(cam);
  cam.rotation.order = 'YXZ';
  function size() {
    const w = innerWidth,
      h = innerHeight;
    gfx.setPixelRatio(Math.min(devicePixelRatio, 1.62, Math.sqrt(2090000 / (w * h))));
    gfx.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = cam.aspect < 1 ? 85 : 72;
    cam.updateProjectionMatrix();
  }
  size();
  addEventListener('resize', size);
  // The same three immutable venues are reused on retries. Hide inactive lights
  // along with their scenery instead of rebuilding shared materials each time.
  const venues = new Map();
  let current;
  function switchHall(number = 1) {
    if (current?.map.number === number) return current;
    if (current) current.root.visible = false;
    if (!venues.has(number)) venues.set(number, build(level(number)));
    current = venues.get(number);
    current.root.visible = true;
    scene.background = new T.Color(current.style.fog);
    scene.fog = current.haze;
    return current;
  }
  switchHall();
  const exit = makeExit(),
    scrubber = makeScrubber(scene),
    burst = makeBurst();
  const lamp = new T.SpotLight(0xffebbc, 15, 11, 0.575, 0.82, 1.44);
  cam.add(lamp, lamp.target);
  lamp.target.position.set(0, 0, -5);
  lamp.position.set(0.13, 0.1, 0);
  const bounce = light(cam, 0xffdb9f, 1.01, 0, 0.25, -0.16, 3.65);
  const chef = camper(),
    shade = shadow(scene, 0, 0, 3.9, 2.99, 0.9),
    alarm = light(scene, 0xff4819, 0, 0, 0, 0, 4.65);
  chef.root.scale.setScalar(1.35);
  const torch = group(chef.head, 0, 0.516, 0.403);
  cyl(torch, iron, 0, 0, 0, 0.177, 0.177, 0.289).rotation.x = P / 2;
  cyl(torch, hot, 0, 0, 0.15, 0.139, 0.139, 0.019).rotation.x = P / 2;
  const beam = glow(torch, 0, 0, 0.183, 0xffac41, 1.72, 0.89);
  const cone = mesh(
    torch,
    new T.CylinderGeometry(1.06, 0.09, 4.7, 20, 1, true),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      color: 0xffba59,
      opacity: 0.076,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    0,
    -0.961,
    2.31,
  );
  cone.rotation.x = 1.98;
  const chefEffects = makeChefEffects(chef, beam, cone);
  const racs = palette.map((_, i) => mascot(i)),
    paws = [paw(-1), paw(1)];
  paws.forEach((m) => cam.add(m));
  const cargo = level(1).cargo;
  const loots = cargo.map((t) => {
    const m = lootModel(t);
    m.position.set(t.x, t.y, t.z);
    const shade = shadow(scene, t.x, t.z, t.w * 1.93, t.d * 2.09, 0.85);
    return { m, shade, bounce: 0, slot: -1 };
  });
  // A physical brass star floats over the bonus order. Unlike scan HUD markers,
  // it ducks behind intervening shelves and the chef like any other prop.
  const special = group(),
    star = group(special);
  const starPoint = (i, r, z) => [S((i * P) / 5) * r, C((i * P) / 5) * r, z];
  for (let i = 0; i < 10; i++) {
    const v = starPoint(i, i % 2 ? 0.079 : 0.174, 0);
    const w = starPoint(i + 1, i % 2 ? 0.174 : 0.079, 0);
    tri(star, flat(i % 2 ? 0xffec71 : 0xffac18), [v, w, [0, 0, 0.056]]);
    tri(star, flat(i % 2 ? 0xffac18 : 0xffec71), [v, w, [0, 0, -0.056]]);
  }
  freeze(star);
  const glint = glow(star, 0, 0, 0, 0xffaf19, 0.89, 0.58);
  const wafts = [0, 1, 2].map(() => {
    const ringlet = ring(
      special,
      new T.MeshBasicMaterial({ color: 0xffde87, transparent: true, depthWrite: false }),
      0,
      0,
      0,
      0.14,
      0.008,
    );
    ringlet.rotation.x = P / 2;
    return ringlet;
  });
  const boxTarget = new T.Box3Helper(new T.Box3(), 0xffd364);
  scene.add(boxTarget);
  boxTarget.visible = false;
  const rope = new T.CylinderGeometry(0.012, 0.007, 1, 6);
  const cords = palette.map((col) => mesh(scene, rope, flat(col), 0, 0, 0));
  const v1 = V(),
    v2 = V(),
    v3 = V(),
    up = V(0, 1, 0),
    q = new T.Quaternion();
  const dust = new T.BufferGeometry(),
    pos = [];
  for (let i = 0; i < 400; i++) pos.push(rn(-9, 9), rn(0, 5.6), rn(-11, 11));
  dust.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const mites = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffd492,
      size: 0.018,
      transparent: true,
      opacity: 0.61,
      depthWrite: false,
    }),
  );
  scene.add(mites);
  const trio = group();
  const meal = snack(trio, 'burger');
  meal.scale.setScalar(1.48);
  cyl(trio, cream, 0, 0, 0, 0.79, 0.71, 0.069, 20);
  meal.position.y = 0.301;
  let bob = 0,
    flash = 0,
    slot = 0,
    previous;
  function events(packet) {
    if (!packet || packet === previous) return;
    previous = packet;
    for (const e of packet) {
      const o = loots[e.id];
      if (e.type === 'rescue') {
        burst.spawn(e.x, 0.93, e.z, [0x46c9ff, 0xfff588, 0xa7f8ff, 0xfd8bd8, 0x82ffc4], 52, 2.31);
        if (racs[e.id]) racs[e.id].spring = 0.48;
      } else if (e.type === 'cash' || e.type === 'bounty') {
        flash = 1;
        burst.spawn(e.x, 1.06, e.z, [0xffdd80, 0xfffbbc, 0x88ffb1], 36, 2.39);
      } else if (e.type === 'bump' || e.type === 'rattle') {
        const colors = e.n ? [0xffd76a, 0xff692e, 0xff8474] : [0xffeba3, 0xbccef5];
        burst.spawn(e.x, o?.m.position.y ?? 0.21, e.z, colors, e.n ? 15 : 6, 1.29);
        if (o) o.bounce = 1;
      } else if (e.type === 'bonk' || e.type === 'spinout' || e.type === 'jam') {
        burst.spawn(
          e.x,
          e.type === 'bonk' ? 2.92 : 0.6,
          e.z,
          [0xffdf46, 0xffffff, 0xff6531],
          24,
          2.7,
        );
      }
    }
  }
  function title(t, dt, hat = 'none', venue = 1) {
    const { rear } = switchHall(venue);
    exit(null, t, 0);
    scrubber(null);
    chefEffects(null, t);
    burst.bits.visible = false;
    const port = cam.aspect <= 1;
    const x = 1.25;
    trio.visible = true;
    rear.visible = false;
    chef.root.rotation.z = 0;
    beam.material.color.set(0xffaf60);
    loots.forEach(({ m, shade }) => {
      m.visible = shade.visible = false;
    });
    racs.forEach((r, i) => {
      recoverPose(r);
      r.spring = 0;
      r.root.visible = i < 2;
      r.shadow.visible = i < 2;
      if (i > 1) return;
      wearHat(r, i ? 'none' : hat, t);
      const flipped = i ? 1 : -1;
      r.root.rotation.z = 0;
      r.root.scale.setScalar(1.46);
      r.root.position.set(x + flipped * 0.758, 0.02, 5.296 + i * 0.217);
      r.root.rotation.y = -0.26 - flipped * 0.46 + S(t * 0.99) * 0.062;
      r.shadow.position.set(r.root.position.x, 0.024, r.root.position.z);
      pose(r, t + i * 2.1, 0, 'carry', flipped * -0.12, 1, 0.7, dt);
      r.head.rotation.y = flipped * 0.47 + 0.12 * S(t * 1.6 + i);
      r.head.rotation.x = -0.04 + 0.094 * C(1.86 * t + i);
      r.glow.visible = r.lens.visible = true;
    });
    trio.position.set(x - 0.226, 0.851 + 0.044 * S(t * 3), 6.06);
    trio.rotation.set(0.091 + 0.05 * C(t * 2), t * 0.048, S(t * 3) * 0.117);
    chef.root.position.set(1.27, 0, 1.38);
    chef.root.rotation.y = -0.19 - S(t * 0.83) * 0.116;
    walkChef(chef, t, 0, true, dt);
    chef.head.rotation.x = 0.076;
    chef.head.rotation.y = -0.164 + 0.085 * S(t * 1.45);
    shade.position.set(1.27, 0.021, 1.38);
    cam.fov = port ? 53 : 43;
    let dist = port ? Math.max(6.8, 3.77 / cam.aspect) : Math.max(5.27, 8.38 / cam.aspect);
    let cx = port ? 1.18 : 1.21 - cam.aspect * dist * 0.167;
    cam.position.set(cx - 0.167 + 0.084 * S(t * 0.57), 1.14 + 0.054 * C(t * 0.4), dist + 5.31);
    cam.lookAt(cx, port ? 1.63 : 1.55, 5.31);
    cam.updateProjectionMatrix();
    lamp.visible = true;
    lamp.position.set(1.4, 0.42, -1.45);
    lamp.target.position.set(1.52, -0.11, -5.1);
    lamp.intensity = port ? 40 : 20;
    paws.forEach((o) => (o.visible = false));
    for (const cord of cords) cord.visible = false;
    special.visible = false;
    boxTarget.visible = false;
    alarm.intensity = 0;
    mites.position.y = 0.16 * S(t);
    gfx.render(scene, cam);
  }
  function draw(state, me, p, t, dt, hover, reset, voice) {
    const { rear, table, map } = switchHall(state.night);
    const { cargo } = map;
    rear.visible = true;
    if (trio.visible) {
      size();
      trio.visible = false;
      lamp.position.set(0.13, 0.1, 0);
      lamp.target.position.set(0, 0, -5);
      lamp.intensity = 5.7;
      reset = true;
    }
    if (reset) {
      previous = null;
      slot = 0;
      flash = 0;
      for (const o of loots) {
        o.slot = -1;
        o.bounce = 0;
      }
      mites.material.color.set(
        map.number === 3 ? 0xc8f9ff : map.number === 2 ? 0xff82c9 : 0xffd492,
      );
    }
    flash = Math.max(0, flash - dt * 2);
    burst.update(dt, reset);
    exit(state, t, flash);
    scrubber(state.scrubber, t, dt, reset);
    const k = reset ? 1 : 1 - Math.exp(-dt * 18);
    const a = state.chef;
    bob += dt * p.speed * 3.08;
    let w = clamp(p.speed / 3.5),
      carrying = p.hand >= 0,
      shake = p.down ? 0.008 * S(t * 3) : p.stun ? 0.094 * S(t * 33) : 0;
    cam.position.set(
      p.x,
      (p.down ? Math.min(p.y, 0.56) : p.y) + 0.024 * S(bob * 2) * w + shake,
      p.z,
    );
    cam.rotation.set(p.pitch + shake, p.yaw, 0.012 * w * S(bob) + shake * 1.31, 'YXZ');
    cam.updateMatrixWorld();
    lamp.visible = p.light && !p.down;
    bounce.intensity = p.light ? 1 : 0.18;
    for (const [i, m] of paws.entries()) {
      const s = i ? 1 : -1,
        x = Math.min(0.34, 0.273 * cam.aspect),
        lift = carrying ? 0.05 : hover >= 0 ? 0.017 : 0;
      m.visible = true;
      m.position.set(
        s * (x - lift * 0.52),
        -(cam.aspect < 1 ? 0.45 : 0.332) +
          0.014 * w * C(bob * 2) -
          s * w * 0.032 * S(bob) +
          lift -
          0.003 * C(t * 3.68),
        -0.437 - lift - 0.023 * w * C(bob) * s,
      );
      m.rotation.set(0.18 + lift * 8 + 0.044 * S(t * 4.86), 0.43 * s, 0.51 * s + 0.074 * C(bob));
    }
    for (const [id, r] of racs.entries()) {
      const player = state.players[id],
        view = !!player && id !== me;
      let reveal = view && !r.root.visible;
      r.root.visible = r.shadow.visible = view;
      if (!view) continue;
      wearHat(r, player.hat, t);
      if (!player.down) recoverPose(r);
      if (reset) r.spring = 0;
      r.root.scale.setScalar(0.93);
      r.root.position.lerp(v1.set(player.x, 0, player.z), reveal ? 1 : k);
      r.root.rotation.y = angle(r.root.rotation.y, player.yaw + P, reveal ? 1 : k);
      pose(
        r,
        t + id * 1.41,
        player.speed,
        player.hand >= 0 ? 'carry' : 'free',
        0,
        player.duck ? 0.56 : 1,
        player.stun ? 1 : 0,
        dt,
      );
      const talking = voice?.speaking(id);
      if (talking && !player.down) {
        r.tongue.visible = r.mouth.visible = true;
        r.head.rotation.z += 0.061 * S(t * 15);
      }
      r.mouth.scale.y = talking ? 1.3 + 0.56 * S(38 * t) : 1;
      r.root.rotation.z = !player.down && player.stun ? 1.26 : 0;
      r.head.rotation.x = -player.pitch * 0.65;
      r.shadow.position.set(player.x, 0.042, player.z);
      r.glow.visible = r.lens.visible = player.light;
      if (player.down > 0) helpPose(r, t, cam);
      else if (r.spring > 0) {
        r.spring = Math.max(0, r.spring - dt);
        const leap = S((P * r.spring) / 0.48);
        r.body.position.y += 0.39 * leap;
        r.arms.forEach((a, i) => {
          a.rotation.z += (i ? 1 : -1) * leap * 1.58;
        });
      }
    }
    chef.root.position.lerp(v1.set(a.x, 0, a.z), k);
    chef.root.rotation.y = angle(chef.root.rotation.y, a.yaw, k);
    chef.root.rotation.z = a.mode === 'stunned' ? 0.312 * S(t * 14) : 0;
    walkChef(chef, t, a.speed, a.mode === 'chase', dt);
    shade.position.set(a.x, 0.034, a.z);
    chefEffects(a, t);
    alarm.position.set(a.x, 2.64, a.z);
    alarm.intensity = a.mode === 'chase' ? 12 : 0;
    for (const [i, o] of loots.entries()) {
      const f = state.items[i],
        m = o.m,
        b = cargo[i];
      o.shade.visible = !!f;
      m.visible = !!f || b.value > 0;
      if (!f) {
        // Reuse a deposited snack mesh as a trophy on the pantry shelves.
        if (o.slot === -1) {
          o.slot = slot++;
          o.bounce = 1;
        }
        o.bounce = Math.max(0, o.bounce - dt * 2.1);
        const amount = Math.min(0.59, 0.55 / b.w, 0.39 / b.h, 0.39 / b.d);
        m.scale.setScalar(amount * (1 + 0.19 * o.bounce));
        m.position.set(
          (2 - (o.slot % 5)) * 0.64,
          0.29 + Math.floor(o.slot / 5) * 0.49 + b.h * amount * 0.5 + 0.087 * S(o.bounce * P),
          depot.z + 1.41,
        );
        m.rotation.set(0, P + 0.23 * S(i * 4), 0.17 * o.bounce);
        continue;
      }
      o.bounce = Math.max(0, o.bounce - dt * 4.2);
      const squash = 0.17 * S(o.bounce * P);
      m.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
      m.position.lerp(v1.set(f.x, f.y, f.z), k);
      m.quaternion.slerp(q.fromArray(f.q), k);
      let y = 0;
      for (const [, x, z, w, h, d] of table)
        if (f.y > h && Math.abs(f.x - x) < w / 2 && Math.abs(f.z - z) < d / 2) y = h;
      o.shade.position.set(m.position.x, y + 0.022, m.position.z);
      o.shade.material.opacity = 0.78 / (1 + Math.max(0, f.y - y - b.h / 2) * 1.91);
    }
    const bonus = state.bounty?.id;
    special.visible = !!state.items[bonus] && !state.items[bonus].grips.length;
    if (special.visible) {
      const model = loots[bonus].m;
      special.position.copy(model.position);
      special.position.y += cargo[bonus].h * 0.5 + 0.09;
      star.position.y = 0.385 + 0.074 * S(t * 3.1);
      star.rotation.set(0, t * 1.6, 0.18 * S(t * 2));
      glint.material.opacity = 0.42 + 0.13 * C(t * 4);
      wafts.forEach((o, i) => {
        const u = (t * 0.76 + i / 3) % 1;
        o.position.y = u * 0.31;
        o.position.x = 0.075 * S(u * 5 + t * 4);
        o.scale.setScalar(0.57 + u * 0.78);
        o.material.opacity = 0.68 * S(u * P);
      });
    }
    boxTarget.visible = hover >= 0 && !carrying;
    if (boxTarget.visible) {
      const f = cargo[hover];
      boxTarget.box.setFromCenterAndSize(
        loots[hover].m.position,
        v1.set(f.w + 0.108, f.h + 0.093, f.d + 0.082),
      );
      boxTarget.updateMatrixWorld(true);
    }
    for (const [id, cord] of cords.entries()) {
      const hand = (id === me ? p : state.players[id])?.hand;
      cord.visible = hand >= 0 && !!state.items[hand];
      if (!cord.visible) continue;
      const start =
        id === me
          ? paws[1].getWorldPosition(v1)
          : racs[id].arms[1].localToWorld(v1.set(0.05, -0.26, 0.19));
      const end = loots[hand].m.position;
      const offset = v2.subVectors(end, start);
      cord.position.copy(start).lerp(end, 0.5);
      cord.scale.y = offset.length();
      cord.quaternion.setFromUnitVectors(up, offset.normalize());
    }
    mites.position.y = 0.121 * S(t * 0.83);
    gfx.render(scene, cam);
  }
  function screen(x, y, z) {
    let loc = v3.set(x, y, z).project(cam);
    if (loc.z > 1 || loc.z < 0) return null;
    return [(loc.x * 0.5 + 0.5) * innerWidth, (0.5 - loc.y * 0.5) * innerHeight];
  }
  return { draw, title, screen, events };
}

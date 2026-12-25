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
import { furniture, cargo, palette, depot, X, Z } from './hall.js';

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
  freeze(rear);
  return rear;
}
function wallWindow(g, x, z, angle) {
  const a = group(g, x, 2.98, z);
  a.rotation.y = angle;
  box(a, 0x38272a, 0, 0, 0, 3.56, 3.33, 0.164);
  const sky = texture(256, 256, (c, w, h) => {
    let grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#112145');
    grad.addColorStop(0.77, '#4584af');
    grad.addColorStop(1, '#8dc4cd');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c3eeff';
    for (let i = 0; i < 42; i++) c.fillRect(rn(0, w), rn(0, h * 0.6), 1.56, 1.56);
    c.beginPath();
    c.arc(184, 62, 20, 0, TAU);
    c.fill();
    for (let i = 0; i < 13; i++) {
      let a = rn(0, w),
        b = rn(60, 193);
      c.fillStyle = i > 6 ? '#0c1b33' : '#1f3652';
      for (let j = 0; j < 5; j++) {
        let q = b + j * 21;
        c.beginPath();
        c.moveTo(a, q);
        c.lineTo(a - 16 - j * 6, q + 64);
        c.lineTo(a + 16 + j * 6, q + 64);
        c.fill();
      }
    }
  });
  mesh(a, new T.PlaneGeometry(3.27, 3.02), new T.MeshBasicMaterial({ map: sky }), 0, 0, 0.092);
  for (let j = -1; j <= 1; j++) {
    box(a, 0x533833, j * 1.62, 0, 0.145, 0.099, 3.17, 0.127);
    box(a, 0x533833, 0, j * 1.51, 0.145, 3.28, 0.091, 0.112);
  }
  box(a, oak, 0, -1.66, 0.1, 3.79, 0.127, 0.41);
}
function lamp(g, x, z, y, cold = false) {
  rod(g, iron, [x, 6.2, z], [x, y, z], 0.023);
  cyl(g, iron, x, y, z, 0.16, 0.44, 0.31);
  cyl(g, cold ? cool : hot, x, y - 0.163, z, 0.421, 0.419, 0.045);
  glow(g, x, y - 0.27, z, cold ? 0x9ddaff : 0xffad4d, 2.46, 0.46);
}
function furnishings(g) {
  const cloth = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#fff1ce';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e02922a8';
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 32, 0, 16, h);
      c.fillRect(0, i * 32, w, 16);
    }
  });
  const mat = new T.MeshLambertMaterial({ map: cloth });
  for (const [k, x, z, w, h, d] of furniture) {
    const o = group(g, x, 0, z);
    shadow(g, x, z, w * 1.66, d * 2.34, 0.98, 0.012);
    if (k === 'table') {
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          const X = a * (w / 2 - 0.24),
            Z = b * (d / 2 - 0.23);
          box(o, oak, X, 0.63, Z, 0.23, 1.26, 0.23);
          box(o, iron, X, 0.091, Z, 0.24, 0.18, 0.24);
          shadow(o, X, Z, 1.35, 1.2, 0.85, 0.017);
        }
      for (let j = -2; j <= 2; j++)
        box(
          o,
          j % 2 ? 0xcc753f : 0xab5632,
          0,
          h - 0.09,
          (j * d) / 5,
          w,
          0.18,
          d / 5 - 0.011,
          0.021,
        );
      box(o, mat, -0.23, h + 0.001, 0, 1.89, 0.019, d + 0.045);
      for (let a of [-1, 1]) {
        box(o, mat, -0.23, h - 0.158, a * (d / 2 + 0.016), 1.89, 0.333, 0.016);
        box(o, dark, 0, h - 0.246, a * 0.726, w - 0.41, 0.23, 0.16);
        for (let i of [-1, 1])
          cyl(o, tin, i * 1.96, h - 0.11, a * 0.98, 0.039, 0.04, 0.025).rotation.x = P / 2;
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
      box(o, 0x723f2b, 0, h * 0.5, 0, w, h, d);
      for (let j = -10; j <= 10; j++)
        box(o, j % 2 ? oak : 0xab6441, (j * w) / 21, h * 0.5, d / 2, w / 21 - 0.03, h, 0.056);
      box(o, 0xf6c477, 0, h - 0.1, 0, w + 0.041, 0.2, d + 0.12, 0.027);
      box(o, dark, 0, 0.128, 0, w + 0.03, 0.2, d + 0.09);
      placard(o, 0, 0.73, d / 2 + 0.05, 3.82, 0.82, 'NO  WILDLIFE', '', '#71342a', '#f5cd8c');
    } else {
      box(o, 0x487885, 0, h * 0.5, 0, w, h, d, 0.097);
      if (x > 0) o.rotation.y = -P / 2;
      for (let i of [-1, 1]) {
        box(o, 0x7bb7b6, 0, h * 0.5 + i * 0.93, d / 2 - 0.053, w * 0.956, h * 0.449, 0.179, 0.03);
        box(o, tin, -w * 0.29, h * 0.5 + i * 0.384, d / 2 + 0.064, 0.61, 0.108, 0.122, 0.031);
      }
    }
  }
}

function build() {
  scene.background = new T.Color(0x101931);
  scene.fog = new T.FogExp2(0x242445, 0.048);
  scene.add(new T.HemisphereLight(0x98bdff, 0x926580, 0.57));
  const sun = new T.DirectionalLight(0xffddbb, 0.51);
  sun.position.set(4, 5, 2);
  scene.add(sun);
  const g = group(),
    rear = group();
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
  for (const i of [-1, 1]) {
    const back = i > 0 ? rear : g;
    for (let j = 0; j < 16; j++) {
      const col = j < 4 ? (j % 2 ? 0x284244 : 0x32504e) : j % 2 ? 0x613e35 : 0x6f493a;
      box(back, col, 0, j * 0.393 + 0.196, i * (Z + 0.11), X * 2 + 0.41, 0.384, 0.26);
      box(g, col, i * (X + 0.11), j * 0.393 + 0.196, 0, 0.26, 0.384, Z * 2 + 0.41);
    }
    for (let k of [0, 1.55, 5.91]) {
      box(g, dark, i * 8.97, k, 0, 0.245, 0.201, 22);
      box(back, dark, 0, k, i * 10.94, 18, 0.201, 0.245);
    }
    for (let z of [-10.86, -4.77, 1.42, 7.83]) {
      box(g, dark, i * 8.85, 3.1, z, 0.38, 6.26, 0.448);
      rod(g, dark, [i * 8.74, 4.12, z], [i * 6.78, 5.98, z], 0.204, 0.204, 5);
      if (i === 1) box(g, dark, 0, 5.991, z, 18, 0.405, 0.41);
    }
    for (let z of [-7.85, -1.72, 4.58]) wallWindow(g, i * 8.91, z, (-i * P) / 2);
    wallWindow(rear, i * 4.34, 10.89, P);
  }
  box(g, 0x3c2829, 0, 6.337, 0, 19, 0.26, 23);
  for (let k = -6; k <= 6; k++) box(g, 0x281d23, k * 1.466, 6.146, 0, 0.138, 0.174, 22);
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
  furnishings(g);
  for (let i of [-1, 1]) {
    lamp(g, i * 3.81, 3.43, 3.87, i === 1);
    lamp(g, i * 3.81, -2.6, 3.8, i === -1);
    light(scene, i === 1 ? 0x71cbff : 0xff9942, i * 3.81, 3.39, 3.46, 12.3, 6.3);
    light(scene, i === -1 ? 0x63baff : 0xff9c4e, i * 3.8, 3.41, -2.59, 11.8, 6.74);
  }
  lamp(g, 0, -6.83, 4.42);
  light(scene, 0xff903a, 0, 3.72, -6.79, 18, 6.75);
  placard(
    g,
    0,
    4.15,
    -10.7,
    6.169,
    1.86,
    'PINE  LAKE',
    '★   MESS HALL   •   17   ★',
    '#933b27',
    '#ffd98b',
  );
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
  light(scene, 0x47ffbb, 0, 2.78, 9.41, 10.72, 5.84);
  freeze(g);
  freeze(rear);
  return rear;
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
  freeze(rear);
  return rear;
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
  const rear = build();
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
  const racs = palette.map((_, i) => mascot(i)),
    paws = [paw(-1), paw(1)];
  paws.forEach((m) => cam.add(m));
  const table = furniture.filter((t) => ['table', 'bar', 'cooler', 'crate'].includes(t[0]));
  const loots = cargo.map((t) => {
    const m = lootModel(t);
    m.position.set(t.x, t.y, t.z);
    const shade = shadow(scene, t.x, t.z, t.w * 1.93, t.d * 2.09, 0.85);
    return { m, shade };
  });
  const boxTarget = new T.Box3Helper(new T.Box3(), 0xffd364);
  scene.add(boxTarget);
  boxTarget.visible = false;
  const cord = mesh(scene, new T.CylinderGeometry(0.009, 0.005, 1, 6), flat(0x8bffdd), 0, 0, 0);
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
  const plate = cyl(trio, cream, 0, 0, 0, 0.79, 0.71, 0.069, 20);
  meal.position.y = 0.301;
  let bob = 0;
  function title(t, dt) {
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
      r.root.visible = i < 2;
      r.shadow.visible = i < 2;
      if (i > 1) return;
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
    cord.visible = boxTarget.visible = false;
    alarm.intensity = 0;
    mites.position.y = 0.16 * S(t);
    gfx.render(scene, cam);
  }
  function draw(state, me, p, t, dt, hover, reset) {
    if (trio.visible) {
      size();
      trio.visible = false;
      rear.visible = true;
      lamp.position.set(0.13, 0.1, 0);
      lamp.target.position.set(0, 0, -5);
      lamp.intensity = 5.7;
      reset = true;
    }
    const k = reset ? 1 : 1 - Math.exp(-dt * 18);
    const a = state.chef;
    bob += dt * p.speed * 3.08;
    let w = clamp(p.speed / 3.5),
      carrying = p.hand >= 0,
      shake = p.stun ? 0.094 * S(t * 33) : 0;
    cam.position.set(p.x, p.y + 0.024 * S(bob * 2) * w + shake, p.z);
    cam.rotation.set(p.pitch + shake, p.yaw, 0.012 * w * S(bob) + shake * 1.31, 'YXZ');
    cam.updateMatrixWorld();
    lamp.visible = p.light;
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
      r.root.rotation.z = player.stun ? 1.26 : 0;
      r.head.rotation.x = -player.pitch * 0.65;
      r.shadow.position.set(player.x, 0.042, player.z);
      r.glow.visible = r.lens.visible = player.light;
    }
    chef.root.position.lerp(v1.set(a.x, 0, a.z), k);
    chef.root.rotation.y = angle(chef.root.rotation.y, a.yaw, k);
    chef.root.rotation.z = a.mode === 'stunned' ? 0.312 * S(t * 14) : 0;
    walkChef(chef, t, a.speed, a.mode === 'chase', dt);
    shade.position.set(a.x, 0.034, a.z);
    beam.material.color.set(a.mode === 'chase' ? 0xff2600 : 0xffaf60);
    alarm.position.set(a.x, 2.64, a.z);
    alarm.intensity = a.mode === 'chase' ? 12 : 0;
    for (const [i, o] of loots.entries()) {
      const f = state.items[i],
        m = o.m,
        b = cargo[i];
      m.visible = o.shade.visible = !!f;
      if (!f) continue;
      m.position.lerp(v1.set(f.x, f.y, f.z), k);
      m.quaternion.slerp(q.fromArray(f.q), k);
      let y = 0;
      for (const [, x, z, w, h, d] of table)
        if (f.y > h && Math.abs(f.x - x) < w / 2 && Math.abs(f.z - z) < d / 2) y = h;
      o.shade.position.set(m.position.x, y + 0.022, m.position.z);
      o.shade.material.opacity = 0.78 / (1 + Math.max(0, f.y - y - b.h / 2) * 1.91);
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
    cord.visible = carrying && !!state.items[p.hand];
    if (cord.visible) {
      const start = paws[1].getWorldPosition(v1);
      const end = loots[p.hand].m.position;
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
  return { draw, title, screen };
}

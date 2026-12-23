import {
  T,
  S,
  C,
  P,
  A,
  max,
  min,
  sqrt,
  TAU,
  V,
  clamp,
  mix,
  rnd,
  rn,
  pick,
  ink,
  paw,
  cream,
  scene,
  group,
  mat,
  flat,
  geo,
  mesh,
  box,
  oval,
  ball,
  cyl,
  ring,
  rod,
  tri,
  freeze,
  texture,
  glow,
  shadow,
  light,
} from './art.js';
export function raccoon(accent, shade) {
  const root = group(),
    body = group(root),
    belly = group(body),
    tail = group(body, 0, 0.32, -0.19),
    head = group(body, 0, 0.87, 0.08),
    skull = group(head),
    eyes = [],
    legs = [],
    arms = [],
    tailBones = [];
  oval(belly, shade, 0, 0.47, 0, 0.361, 0.394, 0.295, 2);
  oval(belly, 0xe7e0d4, 0, 0.48, 0.134, 0.284, 0.326, 0.225, 2);
  for (let i of [-1, 1]) {
    let l = group(body, i * 0.187, 0.245, 0.015);
    legs.push(l);
    oval(l, 0x55536b, 0, -0.019, 0, 0.138, 0.163, 0.154);
    ball(l, paw, 0, -0.14, 0.062, 0.139, 0.106, 0.189, 10);
    for (let j = -1; j <= 1; j++) oval(l, 0x393447, 0.059 * j, -0.157, 0.195, 0.042, 0.039, 0.049);
    let a = group(body, i * 0.287, 0.586, 0.056);
    arms.push(a);
    rod(a, 0x686479, [0, 0, 0], [i * 0.063, -0.165, 0.103], 0.115, 0.115);
    oval(a, paw, i * 0.064, -0.196, 0.132, 0.113, 0.134, 0.119);
    ball(a, paw, i * 0.048, -0.265, 0.196, 0.119, 0.096, 0.111, 10);
    for (let j = -1; j <= 1; j++)
      oval(a, 0x363045, i * 0.043 + 0.053 * j, -0.298, 0.253, 0.039, 0.061, 0.05);
    oval(a, paw, -i * 0.036, -0.219, 0.249, 0.05, 0.065, 0.049);
    freeze(a);
    freeze(l);
  }
  let p = tail;
  [0.112, 0.149, 0.174, 0.18, 0.177, 0.154, 0.129, 0.079].forEach((r, i) => {
    let b = group(p, 0, 0, i ? -0.126 : 0);
    tailBones.push(b);
    let c = i % 2 ? 0x3b3a51 : 0xbab8bd;
    let next = [0.149, 0.174, 0.18, 0.177, 0.154, 0.129, 0.079, 0.012][i];
    rod(b, c, [0, 0, 0.023], [0, 0, -0.136], r, next, 10);
    p = b;
  });
  cyl(belly, accent, 0, 0.655, 0.005, 0.375, 0.347, 0.137, 12).rotation.z = 0.067;
  tri(belly, accent, [
    [-0.235, 0.664, 0.266],
    [0.23, 0.665, 0.266],
    [0.085, 0.417, 0.38],
  ]);
  tri(belly, accent, [
    [0.085, 0.417, 0.38],
    [0.23, 0.665, 0.266],
    [0.284, 0.633, 0.18],
  ]);
  oval(belly, accent, -0.318, 0.632, 0.118, 0.098, 0.087, 0.084);
  for (let j of [0, 1]) {
    let knot = oval(belly, accent, -0.41, 0.637 - j * 0.103, 0.041, 0.158, 0.061, 0.061);
    knot.rotation.z = 0.18 + j * 0.54;
  }
  freeze(belly);
  ball(skull, shade, 0, 0.046, 0, 0.484, 0.345, 0.397, 16);
  for (let i of [-1, 1]) {
    let e = group(skull, i * 0.309, 0.284, -0.025);
    e.rotation.z = -i * 0.42;
    ball(e, 0x39364b, 0, 0, 0, 0.149, 0.188, 0.117);
    ball(e, 0xf3dfc1, 0, 0.014, 0.049, 0.118, 0.157, 0.085);
    ball(e, 0x994f54, 0, 0.017, 0.088, 0.084, 0.112, 0.054);
    oval(skull, 0xf7ebd8, i * 0.235, -0.038, 0.114, 0.279, 0.178, 0.238, 1).rotation.z = i * 0.1;
    tri(skull, 0xf4e9d6, [
      [i * 0.391, 0.043, 0.199],
      [i * 0.562, -0.003, 0.071],
      [i * 0.375, -0.124, 0.197],
    ]);
    tri(skull, 0xf4e9d6, [
      [i * 0.362, -0.016, 0.186],
      [i * 0.514, -0.116, 0.061],
      [i * 0.297, -0.183, 0.128],
    ]);
    let brow = ball(skull, 0xf9efdc, i * 0.211, 0.129, 0.257, 0.237, 0.108, 0.071);
    brow.rotation.z = i * 0.235;
    brow.rotation.y = i * 0.45;
    let mask = ball(skull, 0x282438, i * 0.213, 0.033, 0.281, 0.252, 0.148, 0.11, 14);
    mask.rotation.y = i * 0.43;
    mask.rotation.z = i * 0.105;
    let eye = group(head, i * 0.197, 0.065, 0.371);
    eyes.push(eye);
    eye.rotation.y = i * 0.26;
    ball(eye, 0x141221, 0, 0.002, 0.01, 0.083, 0.102, 0.052, 14);
    ball(eye, flat(0xfff9e9), -0.026, 0.044, 0.052, 0.026, 0.028, 0.017, 10);
    ball(eye, flat(0xfff4df), 0.027, -0.032, 0.056, 0.011, 0.011, 0.01, 8);
    oval(skull, 0xeb8b74, i * 0.314, -0.073, 0.314, 0.055, 0.023, 0.02).rotation.y = i * 0.4;
    for (let j = 0; j < 2; j++)
      rod(
        skull,
        0x47334a,
        [i * 0.235, -0.091 + j * 0.03, 0.327],
        [i * (0.5 + j * 0.024), -0.14 + j * 0.085, 0.371],
        0.006,
        0.003,
        4,
      );
  }
  ball(skull, cream, 0, -0.065, 0.327, 0.19, 0.13, 0.137);
  for (let i of [-1, 1]) ball(skull, 0xffeed9, i * 0.064, -0.084, 0.392, 0.108, 0.079, 0.089);
  ball(skull, 0x1e192b, 0, -0.011, 0.467, 0.094, 0.061, 0.06);
  oval(skull, flat(0xaaa3a0), -0.032, 0.013, 0.516, 0.025, 0.012, 0.009);
  rod(skull, ink, [0, -0.043, 0.469], [0, -0.09, 0.471], 0.009);
  for (let i of [-1, 1])
    rod(skull, ink, [0, -0.09, 0.471], [i * 0.044, -0.108, 0.476], 0.009, 0.005);
  freeze(skull);
  const mouth = ball(head, 0x351d32, 0, -0.139, 0.437, 0.055, 0.055, 0.02),
    tongue = ball(head, 0xff7671, 0, -0.152, 0.451, 0.041, 0.026, 0.012);
  const anchor = group(body, 0, 0.61, 0.56);
  return {
    root,
    body,
    tail,
    tailBones,
    head,
    eyes,
    legs,
    arms,
    anchor,
    mouth,
    tongue,
    accent,
    step: 0,
  };
}
export function pose(r, t, speed, mode = 'free', lean = 0, stretch = 1, panic = 0, dt = 0.016) {
  const { body, head, arms, legs, tail, tailBones, anchor } = r;
  let w = clamp(speed / 2),
    st = (r.step += speed * dt * 7.5),
    bob = S(t * 3.8 + 0.2) * 0.012 * (1 - w) + w * (0.04 - 0.045 * C(st * 2));
  body.position.y = bob;
  body.scale.set(1 + (1 - stretch) * 0.28, stretch, 1 + (1 - stretch) * 0.28);
  body.rotation.z = lean + 0.048 * S(st) * w;
  body.rotation.x = w * 0.22 + panic * 0.095;
  head.rotation.z = -lean * 0.53 + 0.07 * S(t * 2.2);
  head.rotation.x = -0.065 - 0.12 * w + 0.034 * S(t * 3);
  head.rotation.y = 0.087 * S(t * 1.64);
  let close = Math.pow(max(0, C(t * 2.1 + (r.accent % 14))), 99);
  r.eyes.forEach((e) => (e.scale.y = 1 - 0.958 * close));
  r.mouth.visible = r.tongue.visible = panic > 0.3 || mode === 'over';
  for (let k = 0; k < 2; k++) {
    let i = 2 * k - 1,
      v = S(st + (i * P) / 2);
    let l = legs[k];
    l.position.y = 0.245 - bob + 0.11 * w * max(0, C(st + (i * P) / 2));
    l.position.z = 0.04 - 0.148 * v * w;
    l.rotation.x = w * 0.35 * v;
    let a = arms[k];
    a.rotation.set(-0.18 + 0.69 * v * w, 0, i * (0.08 + 0.16 * C(st) * w));
    if (mode === 'over' || mode === 'support') {
      a.rotation.x = -2.53;
      a.rotation.z = i * (mode === 'over' ? 0.07 : 0.27);
      a.rotation.y = -i * 0.06;
      a.scale.setScalar(mode === 'over' ? 1.76 : 1.57);
    } else {
      a.scale.setScalar(1);
      if (mode === 'carry') {
        a.rotation.x = -1.07;
        a.rotation.z = -i * 0.44;
        a.rotation.y = -i * 0.13;
      } else if (mode === 'jump' || panic) {
        a.rotation.x = -1.55 + 0.24 * v;
        a.rotation.z = i * 1.23;
      }
    }
  }
  anchor.position.set(0, mode === 'over' ? 1.452 : 0.53, mode === 'over' ? 0.146 : 0.568);
  tail.rotation.y = 0.8 + 0.28 * S(t * 3.6) + 0.2 * S(st) * w;
  tail.rotation.x = 0.055 + 0.085 * S(t * 2.6);
  for (let j = 0; j < tailBones.length; j++) {
    let b = tailBones[j];
    b.rotation.x = 0.151 + 0.062 * S(t * 3.8 - j * 0.43) - 0.089 * w;
    b.rotation.y = 0.1 * S(t * 3.4 - j * 0.31);
  }
}
export function snack(par, type) {
  let o = group(par);
  if (type === 'burger') {
    cyl(o, 0xdb7228, 0, -0.142, 0, 0.325, 0.285, 0.084, 18);
    cyl(o, 0xffb144, 0, -0.105, 0, 0.333, 0.325, 0.038, 18);
    for (let i = 0; i < 11; i++)
      oval(
        o,
        0x78c539,
        0.265 * C((i * TAU) / 11),
        -0.072,
        0.265 * S((i * TAU) / 11),
        0.115,
        0.04,
        0.108,
      );
    cyl(o, 0x6a2c25, 0, -0.008, 0, 0.34, 0.34, 0.096, 16);
    box(o, 0xffbd21, 0, 0.041, 0, 0.573, 0.035, 0.573, 0.016).rotation.y = 0.55;
    cyl(o, 0xf64125, 0, 0.071, 0, 0.307, 0.307, 0.052, 16);
    ball(o, 0xf79a30, 0, 0.105, 0, 0.327, 0.15, 0.327, 16);
    cyl(o, 0xffaa39, 0, 0.117, 0, 0.328, 0.323, 0.056, 16);
    for (let i = 0; i < 24; i++) {
      let a = i * 2.4,
        r = 0.276 * sqrt(i / 24);
      let s = oval(
        o,
        0xffefaa,
        C(a) * r,
        0.108 + 0.15 * sqrt(1 - (r / 0.327) ** 2),
        S(a) * r,
        0.012,
        0.01,
        0.023,
        0,
      );
      s.rotation.y = a + 0.8;
    }
  } else if (type === 'melon') {
    let g = group(o);
    g.rotation.z = -0.15;
    for (let [rad, dep, col] of [
      [0.35, 0.155, 0x36a965],
      [0.315, 0.173, 0xe4f4a1],
      [0.287, 0.182, 0xff493f],
    ]) {
      let m = mesh(g, new T.CylinderGeometry(rad, rad, dep, 16, 1, false, 0, P), col, 0, 0.13, 0);
      m.rotation.x = -P / 2;
    }
    for (let i = -2; i <= 2; i++)
      for (let j of [-1, 1])
        oval(g, ink, i * 0.092, 0.011 + 0.016 * (i % 2), j * 0.094, 0.015, 0.029, 0.009);
  } else if (type === 'dog') {
    for (let i of [-1, 1])
      ball(o, 0xf6a446, 0, -0.011, 0.085 * i, 0.368, 0.115, 0.104).rotation.x = 0.3 * i;
    ball(o, 0xba3821, 0, 0.049, 0, 0.439, 0.082, 0.083);
    for (let j = 0; j < 12; j++)
      rod(
        o,
        0xffdf36,
        [-0.29 + j * 0.049, 0.127, 0.045 * S(j * 1.4)],
        [-0.29 + (j + 1) * 0.049, 0.127, 0.045 * S((j + 1) * 1.4)],
        0.014,
      );
  } else if (type === 'donut') {
    ring(o, 0xe57f39, 0, 0, 0, 0.197, 0.095).rotation.x = P / 2;
    ring(o, 0xff7eaa, 0, 0.042, 0, 0.193, 0.092).rotation.x = P / 2;
    for (let j = 0; j < 17; j++) {
      let a = (TAU * j) / 17;
      oval(
        o,
        pick([0xfff797, 0x96e5bc, 0xfff9e1]),
        C(a) * 0.194,
        0.132,
        S(a) * 0.194,
        0.02,
        0.011,
        0.031,
      );
    }
  } else {
    ball(o, 0xca5a24, -0.048, 0, 0, 0.289, 0.209, 0.198);
    rod(o, cream, [0.12, 0, 0], [0.43, 0, 0], 0.048);
    for (let i of [-1, 1]) ball(o, cream, 0.415, i * 0.038, 0, 0.063, 0.068, 0.065);
  }
  return freeze(o);
}

export function camper() {
  let root = group(),
    torso = group(root),
    head = group(torso, 0, 2.255, 0),
    arms = [],
    legs = [],
    eyes = [];
  const skin = 0xf59861,
    pant = 0x405370,
    flannel = 0xcc3432,
    hair = 0x592c2b;
  for (let i of [-1, 1]) {
    let l = group(root, i * 0.238, 1, 0);
    legs.push(l);
    cyl(l, pant, 0, -0.398, 0, 0.217, 0.165, 0.81, 9);
    cyl(l, 0x7894a1, 0, -0.746, 0, 0.196, 0.207, 0.122, 9);
    box(l, 0x613438, 0, -0.84, 0.085, 0.391, 0.298, 0.546, 0.094);
    box(l, 0x37293e, 0, -0.951, 0.086, 0.4, 0.106, 0.56, 0.04);
    freeze(l);
    let a = group(torso, 0.49 * i, 1.9, 0);
    arms.push(a);
    ball(a, flannel, 0, 0.015, 0, 0.201, 0.221, 0.252);
    rod(a, flannel, [0, 0.035, 0], [i * 0.129, -0.413, 0.052], 0.195, 0.174);
    for (let k of [0, 1, 2])
      rod(
        a,
        0x932742,
        [i * (0.05 + 0.035 * k), -0.126 - k * 0.108, 0.022],
        [i * (0.054 + 0.035 * k), -0.167 - k * 0.108, 0.03],
        0.196 - k * 0.006,
        0.194 - k * 0.006,
      );
    rod(a, 0xf8a760, [i * 0.118, -0.396, 0.06], [i * 0.13, -0.68, 0.223], 0.15, 0.119);
    oval(a, skin, i * 0.132, -0.728, 0.252, 0.171, 0.181, 0.18);
    if (i > 0) {
      rod(a, 0x393446, [0.13, -0.78, 0.155], [0.13, -0.605, 0.78], 0.044);
      box(a, 0x9cb3bb, 0.13, -0.55, 0.941, 0.262, 0.052, 0.398, 0.022).rotation.x = -0.285;
      for (let k = -1; k <= 1; k++)
        box(a, 0x34334b, 0.13 + k * 0.06, -0.524, 0.95, 0.03, 0.012, 0.21).rotation.x = -0.285;
    }
    freeze(a);
  }
  let shirt = group(torso);
  cyl(shirt, pant, 0, 1, 0, 0.505, 0.388, 0.317, 12).scale.z = 0.84;
  cyl(shirt, flannel, 0, 1.535, 0, 0.488, 0.585, 0.96, 12).scale.z = 0.84;
  for (let j = 0; j < 4; j++)
    cyl(
      shirt,
      0x983142,
      0,
      1.16 + 0.216 * j,
      0,
      0.577 - 0.022 * j,
      0.583 - 0.022 * j,
      0.076,
      12,
    ).scale.z = 0.85;
  for (let j = 0; j < 12; j++) {
    let a = (j * TAU) / 12;
    rod(
      shirt,
      0x99213c,
      [0.582 * S(a), 1.112, 0.493 * C(a)],
      [0.49 * S(a), 1.997, 0.421 * C(a)],
      0.03,
      0.033,
      4,
    );
  }
  box(shirt, 0xf9d282, 0, 1.469, 0.438, 0.756, 0.747, 0.103, 0.08);
  for (let i of [-1, 1]) {
    rod(shirt, cream, [i * 0.291, 1.816, 0.44], [i * 0.199, 2.032, 0.23], 0.041);
    box(shirt, 0xe87532, 0.126 * i, 1.534, 0.496, 0.311, 0.055, 0.035).rotation.z = -i * 0.36;
  }
  freeze(shirt);
  cyl(head, skin, 0, -0.126, 0, 0.236, 0.23, 0.41);
  box(head, skin, 0, 0.127, 0, 0.83, 0.731, 0.716, 0.178);
  box(head, hair, 0, 0.187, -0.192, 0.894, 0.712, 0.491, 0.169);
  for (let i of [-1, 1]) {
    ball(head, skin, 0.4 * i, 0.102, -0.011, 0.125, 0.128, 0.099);
    let e = group(head, 0.185 * i, 0.211, 0.354);
    eyes.push(e);
    ball(e, 0xfff7db, 0, 0, 0, 0.095, 0.108, 0.039);
    ball(e, ink, 0, -0.009, 0.025, 0.038, 0.067, 0.028);
    box(e, hair, 0, 0.117, 0.035, 0.21, 0.054, 0.054, 0.022).rotation.z = i * 0.21;
    oval(head, hair, i * 0.123, 0.01, 0.399, 0.198, 0.077, 0.097).rotation.z = -i * 0.21;
  }
  ball(head, 0xf08252, 0, 0.116, 0.4, 0.135, 0.107, 0.105);
  ball(head, 0x452033, 0, -0.078, 0.36, 0.111, 0.06, 0.039);
  ball(head, 0xf6a126, 0, 0.44, -0.037, 0.482, 0.259, 0.455);
  box(head, 0xdd522b, 0, 0.386, 0.316, 0.886, 0.071, 0.508, 0.053);
  cyl(head, 0xffc060, 0, 0.695, -0.062, 0.051, 0.065, 0.04);
  cyl(head, cream, 0, 0.513, 0.379, 0.092, 0.092, 0.02).rotation.x = P / 2;
  return { root, torso, head, eyes, arms, legs, step: 0 };
}
export function walkChef(p, t, speed, chase, dt) {
  let st = (p.step += speed * dt * 4.16),
    amp = clamp(speed * 0.61),
    pop = chase ? 1 : 0;
  p.torso.position.y = 0.023 * S(t * 3) + amp * 0.049 * (1 - C(2 * st));
  p.torso.rotation.set(amp * 0.14, 0.1 * S(st) * amp, -0.045 * S(st) * amp);
  p.head.rotation.set(0.105 + 0.22 * pop, 0.27 * S(t * 1.8), 0.035 * C(t * 3));
  p.arms.forEach((a, k) => {
    let dir = k ? 1 : -1;
    a.rotation.set(
      -0.62 + dir * 0.65 * C(st) * amp - (k ? 1.18 * pop : 0.45 * pop) + 0.1 * S(t * 4),
      0,
      dir * (0.19 + pop * 0.39),
    );
    p.legs[k].rotation.x = -dir * 0.506 * C(st) * amp;
    p.eyes[k].scale.y = 1 - 0.872 * Math.pow(max(0, C(t * 2.43)), 98);
  });
}

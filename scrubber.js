import {
  T,
  group,
  cyl,
  box,
  oval,
  rod,
  mesh,
  flat,
  glow,
  shadow,
  texture,
  freeze,
  TAU,
  S,
  C,
} from './art.js';

const rubber = 0x141929,
  steel = 0x748989,
  yellow = 0xffae18,
  orange = 0xcf4c1b,
  teal = 0x00988e,
  ivory = 0xffeac9;

function brush(parent, side) {
  const g = group(parent, side * 0.305, 0.097, 0.269);
  cyl(g, rubber, 0, 0.048, 0, 0.19, 0.205, 0.055);
  cyl(g, teal, 0, 0.01, 0, 0.178, 0.197, 0.046);
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18;
    rod(
      g,
      i % 3 ? 0x34d3bd : ivory,
      [0.14 * S(a), 0, 0.14 * C(a)],
      [0.227 * S(a - 0.27), -0.079, 0.227 * C(a - 0.27)],
      0.039,
      0.024,
      5,
    );
  }
  return freeze(g);
}

function housing(parent) {
  const body = group(parent);
  // Scuffed bumper, soap tank, vents and a set of thoroughly unnecessary teeth.
  cyl(body, rubber, 0, 0.208, 0, 0.48, 0.48, 0.121, 18);
  cyl(body, orange, 0, 0.304, 0, 0.452, 0.476, 0.109, 18);
  cyl(body, yellow, 0, 0.389, 0, 0.421, 0.46, 0.157, 18);
  cyl(body, ivory, 0, 0.449, 0, 0.421, 0.429, 0.035, 18);
  cyl(body, yellow, 0, 0.499, 0, 0.34, 0.424, 0.07, 18);
  box(body, teal, 0, 0.581, -0.103, 0.596, 0.208, 0.428, 0.076);
  box(body, 0x72e6c0, 0, 0.62, -0.124, 0.608, 0.043, 0.43, 0.02);
  cyl(body, rubber, -0.166, 0.704, -0.179, 0.076, 0.081, 0.058, 10);
  for (const side of [-1, 1]) {
    box(body, rubber, side * 0.412, 0.27, -0.126, 0.091, 0.151, 0.21, 0.036);
    for (let j = -1; j < 2; j++)
      box(body, steel, side * 0.461, 0.27 + j * 0.034, -0.126, 0.013, 0.018, 0.145);
    box(body, orange, side * 0.35, 0.387, -0.132, 0.09, 0.115, 0.171).rotation.y = 0.34 * side;
    box(body, steel, side * 0.345, 0.521, 0.109, 0.09, 0.163, 0.12, 0.024);
    cyl(body, ivory, side * 0.347, 0.553, 0.13, 0.061, 0.061, 0.061, 8).rotation.z = Math.PI / 2;
    rod(body, steel, [side * 0.217, 0.44, -0.22], [side * 0.217, 0.72, -0.39], 0.027);
    oval(body, rubber, side * 0.217, 0.72, -0.39, 0.055, 0.045, 0.05);
    for (let i = 0; i < 3; i++) {
      const a = side * (1.19 + i * 0.231);
      box(body, rubber, 0.461 * S(a), 0.347, 0.461 * C(a), 0.051, 0.134, 0.025).rotation.set(
        0,
        a,
        0.32,
        'YXZ',
      );
    }
  }
  rod(body, rubber, [-0.217, 0.72, -0.39], [0.217, 0.72, -0.39], 0.044);
  box(body, rubber, 0, 0.269, 0.424, 0.583, 0.113, 0.104, 0.033);
  for (let i = -3; i <= 3; i++) box(body, ivory, 0.063 * i, 0.291, 0.48, 0.04, 0.045, 0.013);
  box(body, yellow, 0, 0.509, 0.221, 0.718, 0.347, 0.33, 0.096);
  box(body, orange, 0, 0.496, 0.367, 0.654, 0.272, 0.085, 0.049);
  box(body, rubber, 0, 0.499, 0.374, 0.611, 0.23, 0.111, 0.045);
  box(body, 0x384053, 0, 0.584, 0.43, 0.498, 0.009, 0.003);
  cyl(body, rubber, 0, 0.695, 0.077, 0.121, 0.141, 0.066);
  cyl(body, steel, 0, 0.728, 0.077, 0.105, 0.111, 0.026);
  freeze(body);
  return body;
}

function preview(parent) {
  // A single repeating texture keeps the arrows the same size on every lane.
  const map = texture(256, 128, (c) => {
    c.fillStyle = '#ff241c39';
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#ff5943';
    c.fillRect(0, 0, 5, 128);
    c.fillRect(251, 0, 5, 128);
    c.fillStyle = '#ff713f';
    c.beginPath();
    for (const [x, y] of [
      [49, 20],
      [128, 73],
      [207, 20],
      [207, 44],
      [128, 97],
      [49, 44],
    ])
      c.lineTo(x, y);
    c.fill();
  });
  map.wrapT = T.RepeatWrapping;
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const lane = mesh(parent, new T.PlaneGeometry(1.64, 1), mat, 0, 0.028, 0);
  lane.rotation.x = -Math.PI / 2;
  return lane;
}

export function makeScrubber(parent) {
  const root = group(parent),
    body = housing(root);
  root.visible = false;
  shadow(root, 0, 0, 1.72, 1.72, 0.91);
  const brushes = [brush(root, -1), brush(root, 1)];
  const screen = new T.MeshBasicMaterial();
  const eyes = [-1, 1].map((side) => {
    const eye = group(body, side * 0.14, 0.497, 0.438);
    const lid = box(eye, screen, 0, 0, 0, 0.082, 0.133, 0.009, 0.004);
    const cross = box(eye, screen, 0, 0, 0.001, 0.128, 0.036, 0.009);
    return { side, eye, lid, cross };
  });
  const beacon = cyl(body, screen, 0, 0.793, 0.077, 0.064, 0.091, 0.114, 10);
  const halo = glow(body, 0, 0.799, 0.115, 0xff6441, 1.4);
  const spill = shadow(root, 0, 0.142, 1.84, 1.76, 0.78, 0.019);
  spill.material.blending = T.AdditiveBlending;
  const warning = preview(root);
  const sparks = group(body, 0, 0.721, 0.074);
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    rod(
      sparks,
      flat(0xffb428),
      [S(a) * 0.14, 0.078, C(a) * 0.14],
      [S(a) * 0.292, 0.16 + (i % 3) * 0.055, C(a) * 0.292],
      0.011,
      0.003,
      4,
    );
  }
  freeze(sparks);
  return (s, t, dt, reset = false) => {
    if (!s) {
      root.visible = false;
      return;
    }
    const danger = s.mode === 'warn' || s.mode === 'rush';
    const jam = s.mode === 'jam',
      idle = s.mode === 'dock',
      charge = s.mode === 'rush';
    // Snap to the authoritative track as soon as the warning appears so a
    // spinning cleaner never paints a false safe zone on the ground.
    const k = reset || !root.visible || danger ? 1 : 1 - Math.exp(-dt * 19);
    root.visible = true;
    root.position.x += (s.x - root.position.x) * k;
    root.position.z += (s.z - root.position.z) * k;
    const diff = s.yaw - root.rotation.y;
    root.rotation.y += Math.atan2(S(diff), C(diff)) * k;
    body.rotation.z = jam ? 0.13 * S(t * 23) : danger ? 0.023 * S(t * 55) : 0;
    body.rotation.x = jam ? 0.116 : charge ? 0.103 : danger ? -0.082 : 0;
    body.position.y = jam ? 0.05 * Math.abs(S(t * 24)) : idle ? 0 : 0.011 * S(t * 12);
    const color = danger ? 0xff2912 : jam ? 0xffb71b : idle ? 0x557e82 : 0x51ffda;
    const pulse = danger
      ? 0.73 + 0.25 * S(t * 28)
      : jam
        ? 0.42 + 0.31 * S(t * 13)
        : 0.52 + 0.16 * S(t * 5);
    screen.color.set(color);
    halo.material.color.set(color);
    halo.material.opacity = idle ? 0 : pulse;
    spill.material.color.set(color);
    spill.material.opacity = idle ? 0 : pulse * 0.79;
    beacon.scale.y = danger ? 1.44 : 1;
    for (const { side, eye, lid, cross } of eyes) {
      eye.rotation.z = jam ? Math.PI / 4 : danger ? side * 0.53 : 0;
      lid.scale.set(
        idle || danger ? 1.73 : jam ? 0.46 : 1,
        idle ? 0.16 : danger ? 0.315 : jam ? 0.94 : 0.95,
        1,
      );
      cross.visible = jam;
    }
    sparks.visible = jam && S(t * 31) > -0.44;
    sparks.rotation.y = t * 11;
    sparks.scale.setScalar(0.87 + 0.38 * C(t * 33));
    brushes[0].rotation.y += dt * (idle || jam ? 0 : danger ? 31 : 8);
    brushes[1].rotation.y = -brushes[0].rotation.y;
    warning.visible = danger && s.lane > 0;
    if (warning.visible) {
      warning.position.z = s.lane * 0.5;
      warning.scale.y = s.lane;
      warning.material.map.repeat.y = s.lane / 1.06;
      warning.material.map.offset.y = t * 2.7;
      warning.material.opacity = pulse;
    }
  };
}

import { T, TAU, group, cyl, ball, oval, box, rod, tri, flat, freeze } from './art.js';
import { hatId } from './hats.js';

const gold = 0xffbf33,
  honey = 0xd58118,
  glint = flat(0xffe075);
const ink = 0x292237,
  red = 0xe5394b,
  white = 0xfff5de,
  blue = 0x2d9fe6;

function chef(g) {
  cyl(g, white, 0, 0.109, 0, 0.235, 0.209, 0.237, 14);
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    rod(
      g,
      0xe3dedb,
      [Math.sin(a) * 0.202, 0.043, Math.cos(a) * 0.202],
      [Math.sin(a) * 0.232, 0.208, Math.cos(a) * 0.232],
      0.009,
    );
    oval(
      g,
      i % 2 ? white : 0xffedce,
      Math.sin(a) * 0.194,
      0.241 + Math.sin(4 * a) * 0.022,
      Math.cos(a) * 0.194,
      0.119,
      0.129,
      0.127,
    );
  }
  ball(g, white, 0, 0.29, 0, 0.241, 0.147, 0.244);
  cyl(g, red, 0, 0.032, 0, 0.231, 0.223, 0.06, 14);
  ball(g, gold, 0, 0.037, 0.228, 0.039, 0.039, 0.016, 8);
  g.rotation.z = -0.094;
}

function sheriff(g) {
  const tan = 0xc26e31;
  const edge = (i, height) => {
    const a = (TAU * i) / 24;
    return [0.556 * Math.sin(a), height + 0.147 * Math.sin(a) ** 4, 0.396 * Math.cos(a)];
  };
  for (let i = 0; i < 24; i++) {
    const a = edge(i, 0.07),
      b = edge(i + 1, 0.07),
      c = edge(i, 0.025),
      d = edge(i + 1, 0.025);
    tri(g, 0xe99344, [[0, 0.053, 0], a, b]);
    tri(g, tan, [[0, 0.021, 0], d, c]);
    tri(g, honey, [a, c, b]);
    tri(g, honey, [b, c, d]);
    rod(g, 0x734121, a, b, 0.011, 0.011, 6);
  }
  cyl(g, tan, 0, 0.155, 0, 0.257, 0.34, 0.311, 14).scale.z = 0.88;
  for (const side of [-1, 1]) oval(g, 0xd4833d, side * 0.115, 0.298, 0, 0.161, 0.08, 0.234);
  cyl(g, 0x502b28, 0, 0.139, 0, 0.316, 0.338, 0.096, 14).scale.z = 0.885;
  for (let i = 0; i < 5; i++) {
    const point = (j, r) => [
      r * Math.sin((TAU * j) / 5),
      0.179 + r * Math.cos((TAU * j) / 5),
      0.302,
    ];
    tri(g, glint, [point(i, 0.113), point(i - 1.5, 0.061), point(i + 1.5, 0.061)]);
    ball(g, gold, ...point(i, 0.11), 0.015, 0.015, 0.015, 6);
  }
  ball(g, 0xefa730, 0, 0.177, 0.303, 0.05, 0.05, 0.015, 8);
}

function propeller(g) {
  const colors = [red, 0xffca24, blue, 0x49c490];
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * TAU) / 8;
    const panel = oval(
      g,
      colors[i % 4],
      0.11 * Math.sin(a),
      0.047,
      0.11 * Math.cos(a),
      0.09,
      0.134,
      0.154,
    );
    panel.rotation.y = a;
  }
  cyl(g, blue, 0, 0.018, 0, 0.271, 0.265, 0.062, 16);
  cyl(g, 0xfed855, 0, 0.181, 0, 0.029, 0.029, 0.163, 8);
  ball(g, red, 0, 0.169, 0, 0.069, 0.044, 0.069, 9);
}

function blades() {
  const rotor = new T.Group();
  for (let i of [-1, 1]) {
    const blade = oval(rotor, i > 0 ? 0xffcb27 : red, i * 0.181, 0.283, 0, 0.201, 0.026, 0.082);
    blade.rotation.x = i * 0.31;
  }
  ball(rotor, blue, 0, 0.287, 0, 0.057, 0.063, 0.057, 10);
  rotor.name = 'rotor';
  return freeze(rotor);
}

function pirate(g) {
  // Broad upswept bicorne with an embroidered skull on either side.
  cyl(g, red, 0, 0.024, 0, 0.29, 0.28, 0.073, 14);
  oval(g, ink, 0, 0.136, 0, 0.343, 0.191, 0.239);
  const rim = [
    [-0.483, 0.115],
    [-0.292, 0.186],
    [-0.15, 0.335],
    [0, 0.363],
    [0.15, 0.335],
    [0.292, 0.186],
    [0.483, 0.115],
    [0.215, 0.054],
    [-0.215, 0.054],
  ];
  for (const side of [0, Math.PI]) {
    const half = group(g);
    half.rotation.y = side;
    const point = (i) => {
      const [x, y] = rim[i % rim.length];
      return [x, y, 0.245 - 0.18 * (x / 0.49) ** 2];
    };
    for (let j = 0; j < rim.length; j++) {
      const a = point(j),
        b = point(j + 1);
      tri(half, ink, [[0, 0.182, 0.239], a, b]);
      tri(half, ink, [[0, 0.211, 0], a, b]);
      rod(half, gold, a, b, 0.013, 0.013, 6);
    }
    for (const i of [-1, 1]) {
      rod(half, white, [0.122 * i, 0.097, 0.25], [-0.122 * i, 0.194, 0.25], 0.013);
      ball(half, white, 0.12 * i, 0.098, 0.25, 0.022, 0.022, 0.022, 6);
      ball(half, white, 0.12 * i, 0.195, 0.25, 0.022, 0.022, 0.022, 6);
    }
    ball(half, white, 0, 0.233, 0.25, 0.09, 0.075, 0.034, 10);
    box(half, white, 0, 0.174, 0.256, 0.106, 0.052, 0.041);
    for (let i of [-1, 1]) ball(half, ink, 0.037 * i, 0.231, 0.28, 0.021, 0.024, 0.012, 8);
  }
  oval(g, red, -0.33, 0.303, 0, 0.073, 0.19, 0.037).rotation.z = 0.622;
  rod(g, gold, [-0.218, 0.116, 0.031], [-0.386, 0.387, 0.032], 0.01, 0.004);
  g.rotation.z = 0.036;
}

function crown(g) {
  cyl(g, honey, 0, 0.084, 0, 0.286, 0.232, 0.171, 12);
  cyl(g, gold, 0, 0.056, 0, 0.267, 0.26, 0.049, 12);
  for (let j = 0; j < 6; j++) {
    const a = (j * TAU) / 6,
      pos = (angle, length, y) => [Math.sin(angle) * length, y, Math.cos(angle) * length];
    const tip = pos(a, 0.347, 0.349);
    tri(g, gold, [pos(a - TAU / 12, 0.267, 0.092), tip, pos(a + TAU / 12, 0.267, 0.092)]);
    ball(g, glint, ...tip, 0.034, 0.034, 0.034, 8);
    const jewel = oval(g, j % 2 ? blue : red, ...pos(a, 0.295, 0.155), 0.062, 0.083, 0.044, 0);
    jewel.rotation.y = a;
  }
  g.rotation.z = -0.117;
}

const designs = { chef, sheriff, propeller, pirate, crown };
const patterns = new Map(),
  wardrobes = new WeakMap();

function makeHat(id) {
  if (!patterns.has(id)) {
    const g = new T.Group();
    designs[id](g);
    freeze(g);
    if (id === 'propeller') g.add(blades());
    // Seat the band between the ears just behind the lamp.
    g.position.set(0, 0.339, -0.038);
    patterns.set(id, g);
  }
  return patterns.get(id).clone();
}

// The fittings share baked vertex buffers across all players, even after rematches.
export function wearHat(r, hatID, t = 0) {
  let outfit = wardrobes.get(r);
  if (!outfit) {
    outfit = { id: 'none', caps: new Map() };
    wardrobes.set(r, outfit);
  }
  if (outfit.id !== hatID) {
    if (outfit.current) outfit.current.visible = false;
    const id = hatId(hatID);
    if (id !== 'none' && !outfit.caps.has(id)) {
      const cap = makeHat(id);
      outfit.caps.set(id, cap);
      r.head.add(cap);
    }
    outfit.current = outfit.caps.get(id);
    if (outfit.current) outfit.current.visible = true;
    outfit.rotor = outfit.current?.getObjectByName('rotor');
    outfit.id = hatID;
  }
  if (outfit.rotor) outfit.rotor.rotation.y = t * 8.4;
}

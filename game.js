import { setupFullscreen } from './fullscreen.js';
import {
  T,
  scene,
  group,
  S,
  C,
  A,
  P,
  TAU,
  V,
  mix,
  max,
  min,
  clamp,
  rn,
  pick,
  flat,
  box,
  oval,
  ball,
  cyl,
  rod,
  shadow,
  glow,
  light,
  freeze,
  buildWorld,
  ambience,
  raccoon,
  pose,
  camper,
  walkChef,
  snack,
  nest,
  ink,
  cream,
} from './world.js';
const id = (n) => document.getElementById(n),
  canvas = id('screen'),
  cam = new T.PerspectiveCamera(39, 1, 0.035, 135),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: new URLSearchParams(location.search).has('capture'),
  });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.setClearColor(0x4b3e60);
const canFullscreen = setupFullscreen();
let manual = new URLSearchParams(location.search).has('capture'),
  phase = 'title',
  playTime = 0,
  menuTime = 0,
  solo = true,
  touch = matchMedia('(pointer:coarse)').matches,
  won = false;
const game = group(),
  hero = group(),
  food = [],
  players = [],
  vfx = [],
  marks = [],
  held = new Set(),
  D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  forward = (o) => ({ x: S(o.rot), z: C(o.rot) }),
  approach = (a, b, k) => a + Math.atan2(S(b - a), C(b - a)) * k;
function show(el, state) {
  id(el).hidden = !state;
}
function size() {
  let w = innerWidth,
    h = innerHeight;
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(
    manual ? 1 : Math.min(devicePixelRatio, 1.7, Math.sqrt(2650000 / (w * h))),
  );
  renderer.setSize(w, h, false);
}
size();
addEventListener('resize', size);
buildWorld();
let duo = [raccoon(0x40ecbb, 0x9298aa), raccoon(0xff5c3f, 0xaaa2a2)],
  h = camper(),
  heroMeal = snack(hero, 'burger'),
  heroExtra = snack(hero, 'dog');
duo.forEach((r) => hero.add(r.root));
hero.add(h.root);
let hshadow = shadow(hero, 1.21, 1.289, 2.535, 1.454, 0.88),
  humanShadow = shadow(hero, -1.8, 0.1, 2.883, 2.072, 0.86),
  extraShade = shadow(hero, 0, 0, 1.1, 0.72, 0.6);
let kw = light(hero, 0xffe5bf, 1.6, 3.937, 3.23, 3.91, 6),
  rim = light(hero, 0xff913d, 1.76, 2.2, 0.634, 2.54, 3);
let marksHero = group(hero);
function comic(par) {
  let g = group(par);
  for (let i = -1; i <= 1; i++) {
    let b = group(g, 0, 0, 0);
    b.rotation.z = i * 0.457;
    let r = 0.45 - A(i) * 0.051;
    let m = cyl(
      b,
      flat(i ? 0xffcd46 : 0xfff1a3),
      0,
      r + 0.163,
      0,
      0.079,
      0.028,
      0.328 - A(i) * 0.067,
      5,
    );
    m.rotation.y = 0.212;
    oval(b, flat(0xffda65), 0, r - 0.048, 0, 0.043, 0.043, 0.043);
  }
  return g;
}
let oh = comic(marksHero);
let heroGlow = glow(hero, 1.2, 3, 0.3, 0xffbf3b, 2, 0.293);
const heroHero = (t, dt) => {
  let portrait = cam.aspect < 1,
    angle = -0.023 + 0.052 * S(t * 0.383);
  let shape = clamp((1.72 - cam.aspect) / 0.68);
  let x = 1.293,
    z = 1.517,
    lean = 0.104 * S(t * 2.1) + 0.024 * C(t * 5),
    x2 = x - 1.16 * S(lean);
  let q = duo[0],
    u = duo[1];
  q.root.position.set(x, 0, z);
  q.root.rotation.y = -0.42 + 0.065 * S(t * 1.36);
  q.root.scale.setScalar(1.176);
  pose(q, t, 0, 'support', lean, 1 + 0.022 * S(t * 2.6), 0.6, dt);
  q.head.rotation.y = -0.16 + 0.13 * C(t * 1.244);
  q.head.rotation.x = -0.145 + 0.024 * S(t * 1.8);
  u.root.position.set(x2, 1.29 + 0.036 * S(t * 2.6), z + 0.024);
  u.root.rotation.y = 0.088 + 0.134 * S(0.93 * t);
  u.root.scale.setScalar(1.131);
  pose(
    u,
    t + 0.4,
    0,
    'over',
    lean * 0.92 + 0.092 * S(t * 2.1 - 1),
    1 + 0.019 * S(t * 3.6),
    0.8,
    dt,
  );
  u.head.rotation.x = -0.071;
  u.head.rotation.y = 0.127 * S(t * 1.4);
  let hold = u.anchor.getWorldPosition(V());
  heroMeal.position.copy(hold);
  heroMeal.position.y += 0.125;
  heroMeal.rotation.set(0.06 + 0.054 * S(t * 2.3), t * 0.35, 2.07 * lean - 0.072);
  heroMeal.scale.setScalar(1.6);
  heroGlow.position.copy(hold).add(V(0, 0.12, -0.5));
  h.root.position.set(-0.413, 0, 0.621);
  h.root.scale.setScalar(0.89);
  h.root.rotation.y = 0.791 + 0.051 * C(t);
  walkChef(h, t, 0, true, dt);
  h.head.rotation.y = -0.462 + 0.1 * C(t * 3.23);
  h.head.rotation.x = -0.04 + 0.089 * S(t * 2.34);
  h.arms[1].rotation.x = -0.65 + 0.122 * S(t * 2.46);
  h.arms[0].rotation.x = -1.825;
  h.arms[1].rotation.z = 0.485;
  oh.position.set(-0.38, 3.069 + 0.059 * C(t * 4), 0.621);
  oh.scale.setScalar(0.81 + 0.032 * S(t * 5));
  hshadow.position.set(x, 0.023, z);
  humanShadow.position.set(-0.413, 0.02, 0.621);
  heroExtra.position.set(2.4, 0.154, 2.083);
  heroExtra.rotation.set(0, -0.729, 0.096);
  heroExtra.scale.setScalar(1.194);
  extraShade.position.set(2.4, 0.022, 2.084);
  let look = V(portrait ? 1.037 : -0.409 + shape * 0.17, portrait ? 1.725 : 1.633, 1.41);
  let distance = portrait ? max(6.72, 3.56 / cam.aspect) : 6.76 + 0.327 * shape;
  cam.fov = portrait ? 52 : 36.6 + shape * 4;
  cam.updateProjectionMatrix();
  cam.position.set(
    look.x + distance * S(angle - 0.1),
    look.y + 0.786 + 0.065 * S(t * 0.51),
    look.z + distance * C(angle - 0.1),
  );
  cam.lookAt(look);
};
let last = performance.now();
function loop(now) {
  let dt = clamp((now - last) / 1000, 0, 0.063);
  last = now;
  if (!manual) {
    update(dt);
    requestAnimationFrame(loop);
  }
}
function update(dt) {
  if (phase === 'title') {
    menuTime += dt;
    heroHero(menuTime, dt);
    ambience(menuTime);
  } else if (phase === 'play') {
    playTime += dt;
    run(dt);
    ambience(playTime);
  }
  renderer.render(scene, cam);
}
game.visible = false;
window.readySnack = true;
window.drawSnack = (t) => {
  menuTime = t;
  update(0);
};
update(0.016);
requestAnimationFrame(loop);

import { wake, toggle, sfx, cues } from './audio.js';
let ai = null,
  stack = null,
  score = 0,
  falls = 0,
  scares = 0,
  throws = 0,
  toastTime = 0,
  callTime = 0,
  finished = 0,
  winTime = 0,
  holdKey = 0,
  stamp = 0,
  deltaHint = 0,
  ready = false;
const btnA = ['E', 'Enter'],
  btnB = ['Space', 'Shift'],
  joy = { x: 0, z: 0 },
  UP = V(0, 1, 0),
  startCam = V(),
  tmp = V(),
  moveAxes = [
    ['KeyA', 'KeyD', 'KeyW', 'KeyS'],
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'],
  ];
const solids = [
  // Center, half extents, height
  [0.35, -0.96, 1.97, 0.912, 1.55],
  [-4.48, 0.29, 0.703, 0.483, 0.77],
  [4.78, 2.89, 0.71, 0.47, 0.77],
  [3.98, -0.866, 0.614, 0.62, 1.15],
  [-2.43, -2.764, 0.453, 0.435, 0.88],
  [2.464, 3.796, 0.444, 0.453, 0.55],
  [-5.51, 2.6, 0.605, 0.624, 0.6],
  [-5.972, -4.52, 1.927, 1.735, 2.4],
  [5.56, -5.47, 3.51, 1.195, 3.4],
  [-3.47, -4.63, 0.24, 0.22, 1.6],
];
function confine(p, r = 0.285) {
  p.x = clamp(p.x, -7.19 + r, 7.19 - r);
  p.z = clamp(p.z, -5.69 + r, 5.46 - r);
  for (let [x, z, w, d] of solids) {
    let dx = p.x - x,
      dz = p.z - z,
      px = w + r - A(dx),
      pz = d + r - A(dz);
    if (px <= 0 || pz <= 0) continue;
    if (px < pz) p.x += Math.sign(dx || 1) * px;
    else p.z += Math.sign(dz || 1) * pz;
  }
  p.x = clamp(p.x, -7.19 + r, 7.19 - r);
  p.z = clamp(p.z, -5.69 + r, 5.46 - r);
}
function body(model, x, z, index) {
  game.add(model.root);
  return {
    model,
    x,
    z,
    idx: index,
    rot: 0,
    y: 0,
    vx: 0,
    vz: 0,
    stun: 0,
    inv: 0,
    stumble: 0,
    hand: null,
    shade: shadow(game, x, z, 1.71, 1.12, 0.87),
    tag: addMarker(),
    speed: 0,
  };
}
function addMarker() {
  let el = document.createElement('div');
  el.className = 'label';
  id('markers').appendChild(el);
  marks.push(el);
  return el;
}
function marker(el, x, y, z, txt, cls = '', hide = false) {
  if (hide) {
    el.hidden = true;
    return;
  }
  tmp.set(x, y, z).project(cam);
  el.hidden = tmp.z > 1 || A(tmp.x) > 1.11 || A(tmp.y) > 1.13;
  if (el.hidden) return;
  let px = innerWidth * (0.5 + 0.5 * tmp.x),
    py = innerHeight * (0.5 - 0.5 * tmp.y);
  el.style.left = clamp(px, txt ? 41 : 4, innerWidth - (txt ? 41 : 4)) + 'px';
  el.style.top = clamp(py, 30, innerHeight - 12) + 'px';
  if (el.textContent !== txt) el.textContent = txt;
  el.className = txt ? 'label ' + cls : 'drop';
}
function flash(txt, d = 1.52) {
  id('toast').textContent = txt;
  toastTime = d;
  show('toast', true);
}
const spawn = [
  ['burger', 1.37, 2.819, -0.918, 3],
  ['dog', -0.26, 1.794, -0.719, 1],
  ['donut', -4.49, 0.909, 0.29, 1],
  ['melon', 4.78, 1.026, 2.863, 1],
  ['drumstick', 3.91, 1.288, -0.847, 1],
  ['donut', -2.414, 1.037, -2.747, 1],
  ['dog', -1.39, 0.214, 2.14, 1],
];
const kit = [0x47ddb8, 0xff6b4a],
  shades = [0x8e95a6, 0xaaa1a4];
let binMark = addMarker();
function initPlay() {
  if (ready) return;
  ready = true;
  players.push(
    body(raccoon(kit[0], shades[0]), -0.27, 2.509, 0),
    body(raccoon(kit[1], shades[1]), 0.861, 2.58, 1),
  );
  ai = body(camper(), 4, -1, 2);
  ai.shade.scale.set(2.517, 1.57, 1);
  for (let [kind, x, y, z, v] of spawn) {
    let f = {
      kind,
      x,
      y,
      z,
      v,
      x0: x,
      y0: y,
      z0: z,
      mesh: snack(game, kind),
      shade: shadow(game, x, z, 1.18, 0.76, 0.71),
      tag: addMarker(),
      halo: glow(game, x, y, z, 0xffb736, kind === 'burger' ? 2.1 : 1.079, 0.42),
    };
    food.push(f);
  }
}
function start(isSolo) {
  initPlay();
  game.visible = true;
  hero.visible = false;
  solo = isSolo;
  phase = 'play';
  playTime =
    score =
    falls =
    scares =
    throws =
    toastTime =
    callTime =
    finished =
    winTime =
    stamp =
      0;
  stack = null;
  held.clear();
  joy.x = joy.z = 0;
  won = false;
  players.forEach((p, i) => {
    Object.assign(p, {
      x: -0.284 + i * 1.102,
      z: 2.532,
      y: 0,
      rot: -0.37 + i * 0.52,
      vx: 0,
      vz: 0,
      stun: 0,
      inv: 0,
      stumble: 0,
      hand: null,
      air: 0,
      vy: 0,
      speed: 0,
    });
    p.model.root.rotation.set(0, 0, 0);
    p.model.root.scale.setScalar(1);
    p.model.step = 0;
  });
  Object.assign(ai, {
    x: 3.047,
    z: -2.858,
    rot: -0.4,
    cool: 1.73,
    chase: 0,
    target: null,
    alert: 0,
    wp: 0,
    stun: 0,
    stuck: 0,
    turn: 1,
  });
  food.forEach((f, i) => {
    Object.assign(f, {
      x: f.x0,
      y: f.y0,
      z: f.z0,
      carried: null,
      out: false,
      vx: 0,
      vz: 0,
      vy: 0,
      flying: false,
      rest: f.y0,
      spin: 0.16 * i,
      age: 0,
      banking: 0,
      drop: 0,
    });
    f.mesh.visible = true;
    f.mesh.scale.setScalar(f.v > 1 ? 1.44 : 1.22);
    f.mesh.rotation.set(0, 0.31 * i, 0);
  });
  for (let e of vfx) e.o.removeFromParent();
  vfx.length = 0;
  show('menu', false);
  show('hud', true);
  show('pauseBtn', true);
  show('modal', false);
  show('toast', false);
  show('balance', false);
  show('controls', touch && solo);
  show('legend', !touch || !solo);
  legend();
  run(0);
  renderer.render(scene, cam);
  sfx('select');
  if (touch && solo) flash('Bring 5 points to the bin!', 2.35);
  else flash('Bring 5 points to the bin!', 2.35);
}
function back() {
  phase = 'title';
  game.visible = false;
  hero.visible = true;
  held.clear();
  show('menu', true);
  show('modal', false);
  show('hud', false);
  show('pauseBtn', false);
  menuTime = 0.25;
  update(0);
}
function legend() {
  id('legend').innerHTML = solo
    ? '<span class="keys"><kbd>WASD</kbd> Move</span><span class="keys"><kbd>E</kbd> Grab / throw</span><span class="keys"><kbd>Space</kbd> Stack / hop off</span>'
    : '<span class="keys" style="color:#79f3c6">P1 <kbd>WASD</kbd><kbd>E</kbd> Grab <kbd>Space</kbd> Stack</span><span class="keys" style="color:#ff9875">P2 <kbd>Arrows</kbd><kbd>Enter</kbd> Grab <kbd>Shift</kbd> Stack</span>';
}
function modal(mode) {
  let main, other;
  if (mode === 'help') {
    id('heading').textContent = 'Dinner is served';
    id('info').innerHTML =
      '<p>Bring 5 points of food to the glowing green bin.</p>' +
      (touch
        ? '<p>Solo: drag the stick to run. Tap Grab to take a snack or throw it. Tap Stack for a boost. Co-op needs a keyboard.</p>'
        : '') +
      '<div class="row"><span></span><strong>Mint · P1</strong><strong>Red · P2</strong></div>' +
      [
        ['Move', 'WASD', 'Arrows'],
        ['Grab / throw', 'E', 'Enter'],
        ['Stack / hop off', 'Space', 'Shift'],
      ]
        .map(
          (row) =>
            '<div class="row"><span>' +
            row[0] +
            '</span><kbd>' +
            row[1] +
            '</kbd><kbd>' +
            row[2] +
            '</kbd></div>',
        )
        .join('') +
      '<p>Stack beside a friend. The bottom steers. The top grabs the 3-point burger! In solo, Red gives you a boost.</p><p>Throw food at the cook to stun him. If the tower wobbles, stand still to steady it.</p>';
    main = 'Got it';
    other = '';
    id('accept').onclick = () => {
      show('modal', false);
      id('solo').focus();
    };
  } else if (mode === 'pause') {
    phase = 'pause';
    held.clear();
    joy.x = joy.z = 0;
    id('heading').textContent = 'Paws for a sec';
    id('info').innerHTML =
      '<p>Grab dinner and get it to the green bin. Stack up for the big burger. Throw a snack at the cook if he gets too close.</p>';
    main = 'Resume';
    other = 'Main menu';
    id('accept').onclick = resume;
  } else {
    phase = 'result';
    let best;
    try {
      let k = 'snack-stack-' + (solo ? 'solo' : 'couch'),
        last = Number(localStorage.getItem(k));
      best = last ? min(last, winTime) : winTime;
      localStorage.setItem(k, best);
    } catch {}
    id('heading').textContent = 'Dinner secured!';
    id('info').innerHTML =
      '<p>' +
      score +
      ' points in ' +
      formatTime(winTime) +
      (best ? ' &nbsp; · &nbsp; Best ' + formatTime(best) : '') +
      '</p><p>' +
      throws +
      ' throws &nbsp;·&nbsp; ' +
      falls +
      ' wipeouts &nbsp;·&nbsp; ' +
      scares +
      ' chases</p><p>“' +
      (falls >= 3
        ? 'I saw the same raccoon fall over six times.'
        : throws >= 2
          ? 'Who taught them to throw?'
          : food[0].out
            ? 'They were standing on each other. I swear.'
            : 'They even took the donut.') +
      '”<br>— Camp 17</p>';
    main = 'Raid again';
    other = 'Main menu';
    id('accept').onclick = () => start(solo);
  }
  id('accept').textContent = main;
  id('second').textContent = other;
  id('second').onclick = back;
  show('second', !!other);
  show('fullOption', canFullscreen && mode === 'pause');
  show('modal', true);
  id('accept').focus({ preventScroll: true });
}
function resume() {
  show('modal', false);
  phase = 'play';
  last = performance.now();
}
function formatTime(t) {
  return (
    Math.floor(t / 60) +
    ':' +
    Math.floor(t % 60)
      .toString()
      .padStart(2, '0')
  );
}
function use(p) {
  if (phase !== 'play' || p.stun || won || stack?.age < 0.674) return;
  if (stack) {
    if (solo) p = stack.top;
    if (p === stack.base) {
      flash('Top paws grab!');
      return;
    }
  }
  if (p.hand) {
    toss(p);
    return;
  }
  let items = food
    .filter(
      (f) =>
        !f.out &&
        !f.carried &&
        !f.banking &&
        f.y <= (stack ? 3.3 : 2.04) &&
        D(p, f) < (f.v === 3 ? 1.991 : 1.627) + (f.flying ? 0.16 : 0),
    )
    .sort((a, b) => (stack ? b.v - a.v : 0) || D(p, a) - D(p, b));
  if (!items.length) {
    if (!food[0].out && !food[0].carried && D(p, food[0]) < 2.65 && food[0].y > 2.1)
      flash('Stack up for the burger!');
    else flash('Get closer to a snack', 0.89);
    return;
  }
  let f = items[0];
  p.rot = Math.atan2(f.x - p.x, f.z - p.z);
  f.carried = p;
  p.hand = f;
  f.flying = false;
  f.mesh.rotation.set(0, 0, 0);
  sfx('snatch');
  if (f.v === 3) flash('Big burger!  +3 at the bin', 1.42);
  else if (!score) flash('Run to the green bin!', 1.23);
  if (D(p, ai) < 5.32 || f.v === 3) spot(p);
}
function toss(p, spill = false) {
  let f = p.hand;
  if (!f) return;
  p.hand = null;
  f.carried = null;
  let dir = forward(p),
    mag = spill ? 2.84 : 7.7;
  if (spill) {
    dir.x = rn(-1, 1);
    dir.z = rn(-1, 1);
  }
  Object.assign(f, {
    x: p.x + dir.x * 0.342,
    z: p.z + dir.z * 0.342,
    y: p.y + 0.837,
    vx: dir.x * mag,
    vz: dir.z * mag,
    vy: spill ? 4.75 : 3.623,
    age: 0,
    flying: true,
    rest: 0.151,
    drop: spill ? 0.283 : 0.166,
  });
  if (!spill) {
    throws++;
    sfx('throw');
  }
}
function bank(f) {
  if (f.out) return;
  if (f.carried) f.carried.hand = null;
  f.carried = null;
  f.flying = false;
  f.out = true;
  f.banking = 0.362;
  f.from = f.mesh.position.clone();
  score += f.v;
  burst(nest.x, 0.91, nest.z, 16, 0.817);
  sfx('fan');
  flash(
    f.v === 3
      ? 'Three points. Zero remorse.'
      : pick(['+1   Safely trashed!', '+1   Finders keepers!', '+1   Into the bin!']),
    1.364,
  );
  if (score >= 5 && !won) {
    won = true;
    winTime = playTime;
    finished = 1.296;
    sfx('win');
    show('balance', false);
    flash('Dinner secured!', 1.3);
    burst(nest.x, 1.392, nest.z, 42, 1.5);
  }
}
function burst(x, y, z, n = 12, life = 0.58) {
  for (let j = 0; j < n; j++) {
    let o = box(
      game,
      flat(pick([0xffcf50, 0xfff3c2, 0xff6842, 0x4cfabe])),
      x,
      y,
      z,
      0.083,
      0.159,
      0.04,
    );
    let a = rn(0, TAU),
      sp = rn(0.64, 3.2);
    vfx.push({
      o,
      x,
      y,
      z,
      vx: sp * C(a),
      vy: rn(2.186, 5.56),
      vz: sp * S(a),
      t: 0,
      d: rn(0.65, 1.23) * life,
    });
  }
}
function boost(i) {
  if (phase !== 'play' || won) return;
  if (stack) {
    if (stack.age > 0.68) split(false);
    return;
  }
  let p = players[i],
    q = players[1 - i];
  if (p.stun || q.stun) return;
  if (p.air || q.air) return;
  if (q.hand) {
    flash('The bottom needs free paws!');
    return;
  }
  if (D(p, q) > 1.88) {
    if (solo) {
      callTime = 2.66;
      flash('Buddy incoming!', 0.726);
    } else flash('Stand beside your partner!');
    return;
  }
  stack = {
    base: q,
    top: p,
    age: 0,
    bx: q.x,
    bz: q.z,
    x: p.x,
    z: p.z,
    sway: 0,
    tilt: 0,
    balance: 0,
    dir: p.rot,
  };
  if (solo) {
    stack.base.rot = p.rot;
    stack.destX = p.x;
    stack.destZ = p.z;
    stack.x = p.x;
    stack.z = p.z;
  }
  callTime = 0;
  if (toastTime > 0) {
    toastTime = 0;
    show('toast', false);
  }
  sfx('hop');
}
function split(fail = false) {
  if (!stack) return;
  let { top: p, base: q } = stack;
  stack = null;
  show('balance', false);
  let u = forward(q);
  p.air = 0.438;
  p.y = 1.069;
  p.vy = 2.1;
  p.vx = u.z * 2.6;
  p.vz = -u.x * 2.6;
  confine(p);
  if (fail) {
    falls++;
    toss(p, true);
    q.stun = 0.627;
    p.stun = 0.724;
    q.stumble = p.stumble = 0.722;
    q.vx = -p.vx * 0.85;
    q.vz = -p.vz * 0.85;
    burst(q.x, 0.67, q.z);
    sfx('flop');
    flash('Timber!', 1);
  } else sfx('hop', 0.78);
}
function spot(p) {
  if (ai.stun > 0 || ai.cool > 0 || won) return;
  if (ai.chase <= 0) {
    scares++;
    ai.alert = 0.518;
    sfx('yell', 0.95);
  }
  ai.target = p;
  ai.chase = 3.32;
}
function steer(p, dx, dz, speed, dt) {
  let len = Math.hypot(dx, dz),
    k = 1 - Math.exp(-dt * 16.31);
  p.vx = mix(p.vx, (len > 0.044 ? dx / max(len, 1) : 0) * speed, k);
  p.vz = mix(p.vz, (len > 0.044 ? dz / max(1, len) : 0) * speed, k);
  p.speed = Math.hypot(p.vx, p.vz);
  if (len > 0.065) p.rot = approach(p.rot, Math.atan2(dx, dz), 1 - Math.exp(-dt * 16.04));
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  confine(p);
}
function axis(i) {
  let a = moveAxes[i];
  return [
    +held.has(a[1]) - held.has(a[0]) + (i === 0 ? joy.x : 0),
    +held.has(a[3]) - held.has(a[2]) + (i === 0 ? joy.z : 0),
  ];
}

function movePlayers(dt) {
  for (let p of players) {
    p.inv = max(0, p.inv - dt);
    p.stun = max(0, p.stun - dt);
    p.stumble = max(0, p.stumble - dt);
    if (p.air) {
      p.vy -= 20 * dt;
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      confine(p);
      if (p.y <= 0) {
        p.y = 0;
        p.air = 0;
        sfx('land');
      }
      continue;
    }
    if (p.stun) {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= Math.exp(-4 * dt);
      p.vz *= Math.exp(-4 * dt);
      confine(p);
      p.speed = 0;
      continue;
    }
    if (stack && stack.top === p) continue;
    let [dx, dz] = axis(stack && solo ? 0 : p.idx);
    let speed = p.hand ? 3.83 : 4.334;
    if (solo && p.idx === 1 && !stack) {
      let lead = players[0],
        dist = D(lead, p),
        sign = p.x < lead.x ? -1 : 1,
        tx = callTime ? lead.x : lead.x + sign * 0.89,
        tz = callTime ? lead.z : lead.z + 0.411;
      dx = (tx - p.x) * 2.31;
      dz = (tz - p.z) * 2.31;
      if (Math.hypot(dx, dz) < 0.185) {
        dx = dz = 0;
        p.rot = approach(p.rot, lead.rot, 0.063);
      }
      speed = callTime ? 6 : 4.55;
      if (dist > 3.02 || (callTime && dist > 1.88)) {
        p.x = mix(p.x, tx, clamp(dt * 4));
        p.z = mix(p.z, tz, clamp(dt * 4));
      }
    }
    if (stack) {
      speed = stack.age < 0.672 ? 0 : 2.995;
    }
    steer(p, dx, dz, speed, dt);
  }
  if (!stack) {
    let [p, q] = players,
      dist = D(p, q);
    if (dist < 0.637 && !p.air && !q.air) {
      let dx = (p.x - q.x) / (dist || 1),
        dz = (p.z - q.z) / (dist || 1);
      if (!dist) dx = 1;
      for (let b of players) {
        let dir = b.idx === 0 ? 1 : -1;
        b.x += dx * (0.637 - dist) * 0.5 * dir;
        b.z += dz * (0.637 - dist) * 0.5 * dir;
        confine(b);
      }
    }
    if (callTime > 0) {
      callTime -= dt;
      if (D(p, q) < 1.526) boost(0);
    }
  }
  if (stack) {
    let a = stack;
    const { top: p, base: q } = a;
    let prev = a.age;
    a.age += dt;
    let f = clamp((a.age * 30 - 7) / 13),
      ready = a.age >= 0.666;
    if (solo && a.age < 0.664) {
      let follow = clamp(a.age / 0.62);
      q.x = mix(a.bx, a.destX, follow);
      q.z = mix(a.bz, a.destZ, follow);
    }
    let [x, z] = axis(p.idx);
    if (x || z) p.rot = approach(p.rot, Math.atan2(x, z), clamp(dt * 12));
    if (ready) {
      let force = (q.speed / 3) * (p.hand ? 0.248 : 0.162);
      let turn = A(Math.sin(a.dir - q.rot));
      a.dir = q.rot;
      a.balance = clamp(
        a.balance +
          dt * (q.speed < 0.43 ? -0.62 : force + turn * 1.1) +
          (solo ? 0 : dt * 0.154 * Math.hypot(x, z)),
      );
      a.sway = (0.062 + a.balance * 0.211) * S(5.85 * a.age) + 0.013 * C(8 * a.age);
      if (a.balance >= 1) {
        split(true);
        return;
      }
    }
    a.squash =
      1 -
      (ready
        ? 0.102 * max(0, S(((a.age - 0.666) * P) / 0.226)) * (a.age < 0.892 ? 1 : 0)
        : 0.042 * S(f * P));
    p.x = mix(a.x, q.x - a.sway, f);
    p.z = mix(a.z, q.z - 0.015, f);
    p.y = f * 1.103 * a.squash + 3.32 * f * (1 - f);
    p.speed = 0;
    if (prev < 0.666 && ready) {
      sfx('land');
      burst(q.x, 0.117, q.z, 6, 0.23);
    }
    show('balance', ready);
    id('fill').style.width = a.balance * 100 + '%';
    id('fill').style.background = a.balance > 0.7 ? '#ff6842' : '#82ebc9';
    id('balance').firstChild.nodeValue = a.balance > 0.68 ? 'Hold still!' : 'Wobble';
  }
}
const path = [
  [2.83, 1.024],
  [1.697, 2.032],
  [-2.811, 1.227],
  [-3.41, -1.492],
  [-1.32, -3.056],
  [2.873, -2.794],
];
function guard(dt) {
  let a = ai;
  a.cool = max(0, a.cool - dt);
  a.stun = max(0, a.stun - dt);
  a.alert = max(0, a.alert - dt);
  let candidates = players.filter((p) => !p.inv && (!solo || !p.idx) && !p.stun),
    vic = candidates.sort((p, q) => D(a, p) - 0.9 * !!p.hand - (D(a, q) - 0.9 * !!q.hand))[0];
  if (vic && a.chase <= 0 && !a.cool && !a.stun) {
    let d = D(a, vic),
      dot = (S(a.rot) * (vic.x - a.x) + C(a.rot) * (vic.z - a.z)) / max(d, 0.001);
    if ((d < 1.803 || (d < (vic.hand ? 4.905 : 3.83) && dot > 0.31)) && D(vic, nest) > 1.48)
      spot(vic);
  }
  let x = path[a.wp][0],
    z = path[a.wp][1],
    speed = 1.232;
  if (a.chase > 0) {
    a.chase = max(0, a.chase - dt);
    let p = a.target;
    x = p.x;
    z = p.z;
    speed = 3.086;
    if (!a.chase) {
      a.cool = 1.82;
      a.wp = (a.wp + 1) % path.length;
    } else if (!a.stun && !a.alert && !p.inv && D(a, p) < 0.829 && D(p, nest) > 1.21 && !won) {
      let was = !!stack;
      if (stack) split(true);
      else {
        falls++;
        toss(p, true);
        sfx('flop');
        burst(p.x, 0.697, p.z);
        flash('Busted! Scramble!', 1.13);
      }
      let d = max(0.18, D(a, p));
      p.vx = (6 * (p.x - a.x)) / d;
      p.vz = (6 * (p.z - a.z)) / d;
      p.inv = 2.38;
      p.stun = 0.738;
      p.stumble = 0.744;
      if (!p.air) {
        p.air = 0.41;
        p.vy = 3.82;
      }
      a.cool = 2.67;
      a.chase = 0;
      a.wp = (a.wp + 2) % path.length;
    }
  }
  let dx = x - a.x,
    dz = z - a.z,
    len = Math.hypot(dx, dz);
  if (len < 0.4 && a.chase <= 0) a.wp = (a.wp + 1) % path.length;
  if (a.stun || a.alert || won) speed = 0;
  if (len > 0.05 && speed) {
    let ox = a.x,
      oz = a.z;
    a.rot = approach(a.rot, Math.atan2(dx, dz), clamp(dt * 7));
    a.x += (dx / len) * speed * dt;
    a.z += (dz / len) * speed * dt;
    confine(a, 0.416);
    if (Math.hypot(a.x - ox, a.z - oz) < speed * dt * 0.32) a.stuck += dt;
    else a.stuck = max(0, a.stuck - dt);
    if (a.stuck > 0.095) {
      a.x += ((a.turn * dz) / len) * speed * dt;
      a.z -= ((a.turn * dx) / len) * speed * dt;
      confine(a, 0.42);
    }
    if (a.stuck > 1.05) {
      a.wp = (a.wp + 1) % path.length;
      a.turn *= -1;
      a.stuck = 0;
    }
  }
  a.model.root.position.set(a.x, 0, a.z);
  a.model.root.rotation.set(0, a.rot, a.stun ? 0.254 * S(playTime * 13) : 0);
  walkChef(a.model, playTime, speed, a.chase > 0, dt);
  a.shade.position.set(a.x, 0.017, a.z);
  marker(
    a.tag,
    a.x,
    3.226,
    a.z,
    a.stun ? '?!' : a.alert ? 'HEY!' : '!',
    a.stun ? 'gold' : 'red',
    !a.stun && !a.chase,
  );
}
function drawPlayers(dt) {
  for (let p of players) {
    let r = p.model,
      top = stack?.top === p,
      bot = stack?.base === p,
      tilt = stack ? stack.sway * (top ? 1.465 : 1) : 0,
      mode = top
        ? p.hand
          ? 'over'
          : 'jump'
        : bot
          ? 'support'
          : p.hand
            ? 'carry'
            : p.air || p.stun
              ? 'jump'
              : 'free';
    let fall = p.stumble > 0 ? S(clamp(p.stumble / 0.744) * P) ** 0.59 : 0,
      stretch = bot
        ? stack.squash
        : top && stack.age < 0.24
          ? 1 - 0.142 * S((stack.age / 0.24) * P)
          : 1;
    r.root.position.set(p.x, p.y + fall * 0.319, p.z);
    r.root.rotation.set(-fall * 1.36, p.rot, fall * 0.79);
    pose(
      r,
      playTime + p.idx * 0.388,
      p.speed,
      mode,
      tilt,
      stretch,
      p.stun || (ai.chase && ai.target === p) ? 1 : 0,
      dt,
    );
    p.shade.position.set(p.x, 0.026, p.z);
    p.shade.material.opacity = top ? 0.143 : 0.835;
    let visible = !solo && !top && !bot && !p.stun;
    marker(
      p.tag,
      p.x,
      p.y + 1.387,
      p.z,
      'P' + (1 + p.idx),
      'tag ' + (p.idx ? 'red' : 'green'),
      !visible,
    );
  }
}
function groundAt(f) {
  let floor = 0;
  for (let [x, z, w, d, h] of solids)
    if (A(f.x - x) < w + 0.07 && A(f.z - z) < d + 0.07) floor = max(floor, h);
  return floor;
}
function snacks(dt) {
  let lead = stack ? stack.top : players[0],
    closeF = null,
    dd = Infinity;
  for (let f of food) {
    if (f.out || f.carried) continue;
    let d = D(lead, f);
    if (!solo && !stack) d = min(d, D(players[1], f));
    if (stack && closeF?.v === 3) continue;
    if ((d < dd || (stack && f.v > 1)) && d < (f.v === 3 ? 1.991 : 1.627)) {
      dd = d;
      closeF = f;
    }
  }
  for (let f of food) {
    if (f.out) {
      f.tag.hidden = true;
      f.shade.visible = f.halo.visible = false;
      if (f.banking > 0) {
        f.banking -= dt;
        let k = clamp(1 - f.banking / 0.362);
        f.mesh.position.lerpVectors(f.from, V(nest.x, 0.66, nest.z), k);
        f.mesh.position.y += 0.796 * S(k * P);
        f.mesh.scale.setScalar((1 - k) * 1.37);
        f.mesh.rotation.z += dt * 10;
      } else f.mesh.visible = false;
      continue;
    }
    if (f.carried) {
      let p = f.carried;
      f.mesh.position.copy(p.model.anchor.getWorldPosition(V()));
      if (stack && p === stack.top) f.mesh.position.y += 0.115;
      f.mesh.rotation.set(0.03, p.rot, 0.11 * S(playTime * 5));
      f.shade.visible = f.halo.visible = false;
      f.tag.hidden = true;
      if (D(p, nest) < 1.289) bank(f);
      continue;
    }
    if (f.flying) {
      f.age += dt;
      f.vy -= 13.921 * dt;
      f.y += f.vy * dt;
      f.x += f.vx * dt;
      f.z += f.vz * dt;
      f.mesh.rotation.z += dt * 7.146;
      f.mesh.rotation.y += dt * 3.25;
      if (A(f.x) > 6.59) {
        f.x = clamp(f.x, -6.59, 6.59);
        f.vx *= -0.534;
      }
      if (f.z < -4.155 || f.z > 4.997) {
        f.z = clamp(f.z, -4.155, 4.997);
        f.vz *= -0.534;
      }
      if (
        D(f, ai) < 0.848 &&
        f.y < 3.043 &&
        f.age > f.drop &&
        Math.hypot(f.vx, f.vz) > 3.4 &&
        !ai.stun
      ) {
        ai.chase = 0;
        ai.alert = 0;
        ai.stun = 2.617;
        ai.cool = 3.351;
        f.vx *= -0.292;
        f.vz *= -0.292;
        f.vy = 3.236;
        burst(ai.x, 2.47, ai.z);
        sfx('bonk');
        flash('Direct hit!', 1.115);
      }
      if (D(f, nest) < 0.855 && f.y < 1.275) {
        bank(f);
        continue;
      }
      let floor = groundAt(f);
      if (floor > 1.76) {
        f.x = clamp(f.x, -6.24, 6.24);
        f.z = -2.108;
        floor = 0;
      }
      if (f.y < floor + 0.17 && f.vy < 0) {
        f.y = floor + 0.17;
        f.vy *= -0.343;
        f.vx *= 0.57;
        f.vz *= 0.57;
        if (f.vy < 1.035) {
          f.flying = false;
          f.rest = f.y;
          f.mesh.rotation.z = 0;
          f.spin = f.mesh.rotation.y;
        } else sfx('land', 1.23);
      }
    } else {
      f.y = f.rest + 0.022 * S(playTime * 3 + f.spin * 1.2);
      f.mesh.rotation.y = f.spin + 0.12 * S(playTime * 1.8 + f.spin);
      f.mesh.rotation.z = 0;
    }
    f.mesh.position.set(f.x, f.y, f.z);
    f.shade.visible = f.halo.visible = true;
    f.halo.position.set(f.x, f.y + 0.056, f.z);
    f.shade.position.set(f.x, max(0.019, f.flying ? 0.023 : f.rest - 0.142), f.z);
    f.shade.material.opacity = f.flying ? 0.41 : 0.6;
    let label = '',
      className = 'gold';
    let controlled = stack
      ? stack.top
      : solo
        ? players[0]
        : D(players[0], f) <= D(players[1], f)
          ? players[0]
          : players[1];
    let showIt = f === closeF && !controlled.hand && !f.flying;
    if (f.v === 3 && f.y > 2.08 && !stack) {
      label = showIt ? 'Stack!  +3' : '+3';
    } else if (showIt) {
      label =
        (touch ? 'Grab' : ((stack ? stack.top : controlled).idx ? 'Enter' : 'E') + ' · Grab') +
        (f.v === 3 ? ' +3' : '');
    }
    marker(
      f.tag,
      f.x,
      f.y + (f.v === 3 ? 0.573 : 0.379) + S(playTime * 3.26 + f.x) * 0.038,
      f.z,
      label,
      className,
      f.flying || (!label && players.some((p) => D(p, f) < 0.66)),
    );
  }
  id('hand').textContent = players[0].hand ? 'Throw' : 'Grab';
  id('upbtn').textContent = stack ? 'Hop off' : 'Stack';
  marker(
    binMark,
    nest.x,
    1.428 + 0.081 * S(playTime * 2.64),
    nest.z,
    players.some((p) => p.hand) ? 'Stash here!' : 'Stash',
    'green',
  );
}
let focus = V(0, 0.7, 0.4),
  dist = 13;
function camera(dt, initial = false) {
  const p = players[0],
    q = players[1],
    aspect = cam.aspect;
  let mid = solo ? p : { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 },
    spread = solo ? 0 : D(p, q);
  let far = clamp((1.51 - aspect) * 0.6, 0, 0.65),
    zoom = 11.21 + 2.01 * far + max(0, spread - 3.32) * 0.76;
  zoom = max(zoom, ((solo || stack ? 6.88 : 3.71 + A(p.x - q.x)) * 1.344) / aspect);
  let k = initial ? 1 : 1 - Math.exp(-dt * 4.76);
  let bias = clamp((zoom - 11) / 10);
  focus.lerp(
    V(
      mid.x * (0.52 - 0.23 * bias),
      0.581 + (stack ? 0.35 : 0),
      -0.032 + mid.z * (0.46 - 0.21 * bias),
    ),
    k,
  );
  dist = mix(dist, zoom, k);
  cam.fov = 42.5 + far * 10;
  cam.position.set(focus.x, focus.y + dist * 0.68, focus.z + dist * 0.736);
  cam.lookAt(focus);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
function run(dt) {
  if (!won) {
    movePlayers(dt);
    camera(dt, !dt);
    guard(dt);
    drawPlayers(dt);
    snacks(dt);
  } else {
    snacks(dt);
    finished -= dt;
    if (finished <= 0) {
      modal('result');
      return;
    }
  }
  for (let j = vfx.length - 1; j >= 0; j--) {
    let b = vfx[j],
      t = (b.t += dt);
    b.o.position.set(b.x + b.vx * t, b.y + b.vy * t - 5.853 * t * t, b.z + b.vz * t);
    b.o.rotation.set(8 * t, b.vx * t * 7, b.vz * t);
    b.o.scale.set(0.083, 0.159, 0.04).multiplyScalar(max(0, 1 - (t / b.d) ** 3));
    if (t > b.d || b.o.position.y < 0) {
      b.o.removeFromParent();
      vfx.splice(j, 1);
    }
  }
  if (toastTime > 0) {
    toastTime -= dt;
    if (toastTime <= 0) show('toast', false);
  }
  id('score').textContent = score + ' / 5';
  id('clock').textContent = formatTime(won ? winTime : playTime);
}
id('solo').onclick = () => {
  wake();
  start(true);
};
if (touch) id('duo').lastChild.textContent = 'Co-op · Keyboard';
id('duo').onclick = () => {
  wake();
  start(false);
};
id('help').onclick = () => {
  wake();
  sfx('select');
  modal('help');
};
id('pauseBtn').onclick = () => {
  if (phase === 'play') modal('pause');
};
id('audio').onclick = () => {
  let sound = toggle();
  id('audio')
    .querySelector('use')
    .setAttribute('href', sound ? '#sound' : '#mute');
  id('audio').setAttribute('aria-label', sound ? 'Mute sound' : 'Enable sound');
  if (sound) sfx('select');
};
function key(k) {
  if (k === 'Escape') {
    if (phase === 'play') modal('pause');
    else if (phase === 'pause') resume();
    else if (phase === 'title') show('modal', false);
    return;
  }
  if (phase !== 'play') return;
  held.add(k);
  if (k === 'KeyE') use(players[0]);
  if (k === 'Space') boost(0);
  if (!solo) {
    if (k === 'Enter' || k === 'NumpadEnter') use(players[1]);
    if (k === 'ShiftRight' || k === 'ShiftLeft') boost(1);
  }
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (
    phase === 'play' &&
    [
      'Space',
      'Enter',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ShiftRight',
      'ShiftLeft',
    ].includes(e.code)
  )
    e.preventDefault();
  if (!e.repeat) key(e.code);
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', () => {
  held.clear();
  if (phase === 'play' && !manual && !won) modal('pause');
});
let pid = null;
function stick(e) {
  if (e.pointerId !== pid) return;
  let b = id('stick').getBoundingClientRect(),
    x = (e.clientX - b.x - b.width / 2) / (0.393 * b.width),
    z = (e.clientY - b.y - b.height / 2) / (0.393 * b.height),
    d = max(1, Math.hypot(x, z));
  joy.x = x / d;
  joy.z = z / d;
  id('knob').style.transform = 'translate(' + joy.x * 64 + '%,' + joy.z * 64 + '%)';
}
id('stick').onpointerdown = (e) => {
  pid = e.pointerId;
  id('stick').setPointerCapture(pid);
  stick(e);
};
id('stick').onpointermove = stick;
id('stick').onlostpointercapture = () => {
  pid = null;
  joy.x = joy.z = 0;
  id('knob').style.transform = '';
};
id('hand').onpointerdown = (e) => {
  e.preventDefault();
  use(players[0]);
};
id('upbtn').onpointerdown = (e) => {
  e.preventDefault();
  boost(0);
};
if (manual)
  window.sb = {
    start,
    back,
    key,
    held,
    update,
    players,
    food,
    nest,
    run,
    cam,
    hero,
    heroHero,
    duo,
    h,
    renderer,
    scene,
    ambience,
    cues,
    get stack() {
      return stack;
    },
    get score() {
      return score;
    },
    get phase() {
      return phase;
    },
    get ai() {
      return ai;
    },
    get time() {
      return playTime;
    },
    frame(n = 1) {
      for (let j = 0; j < n; j++) {
        playTime += 1 / 60;
        run(1 / 60);
      }
      ambience(playTime);
      renderer.render(scene, cam);
    },
  };

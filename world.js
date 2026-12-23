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
export * from './art.js';
export * from './actors.js';
const wood = 0x965239,
  plank = 0xc27540;
export const camp = group(),
  fx = group(),
  groundFx = group();
function setupLights() {
  let sky = new T.Mesh(
    new T.SphereGeometry(96, 42, 36),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;void main(){
 vec3 d=normalize(dir);float y=d.y+.02; vec3 c=mix(vec3(.98,.36,.155),vec3(.49,.17,.30),smoothstep(-.035,.095,y));c=mix(c,vec3(.138,.095,.26),smoothstep(.04,.245,y));c=mix(c,vec3(.024,.043,.146),smoothstep(.21,.62,y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  scene.add(sky);
  scene.fog = new T.FogExp2(0x8079a7, 0.0325);
  let hemi = new T.HemisphereLight(0xc1cbff, 0x8b709a, 1.32);
  scene.add(hemi);
  let sun = new T.DirectionalLight(0xffdcbb, 1.52);
  sun.position.set(-5, 9, 6);
  scene.add(sun);
  let rim = new T.DirectionalLight(0xff995d, 1.34);
  rim.position.set(4, 4, -8);
  scene.add(rim);
}
function pine(x, z, h, par = camp, cold = false) {
  let p = group(par, x, -0.28, z),
    seed = rn(0.87, 1.19);
  p.rotation.y = rn(0, 6);
  p.rotation.z = rn(-0.054, 0.054);
  cyl(p, 0x503540, 0, h * 0.255, 0, 0.043 * h, 0.062 * h, 0.57 * h, 7);
  let co = cold
    ? [0x223651, 0x294058, 0x2a4e5c]
    : pick([
        [0x143c48, 0x195052, 0x226762],
        [0x1d3d50, 0x245565, 0x2d6570],
        [0x163945, 0x1d4847, 0x2e614c],
      ]);
  for (let j = 0; j < 3; j++) {
    let cone = cyl(
      p,
      co[j],
      0,
      h * (0.45 + 0.19 * j),
      0,
      0.003,
      h * (0.248 - 0.042 * j) * seed,
      h * (0.51 - 0.02 * j),
      7,
    );
    cone.rotation.y = j * 0.33;
  }
}
function grass(x, z, s = 1) {
  let c = pick([0x8eaa5d, 0x5b9250, 0x498053, 0xb4b64e, 0x829850]);
  let angle = rn(0, 6);
  for (let i = 0; i < 3; i++) {
    let a = angle + i * 2,
      w = rn(0.018, 0.052) * s,
      h = rn(0.075, 0.24) * s;
    tri(camp, c, [
      [x + w * C(a), 0, z + w * S(a)],
      [x - w * C(a), 0.004, z - w * S(a)],
      [x - S(a) * h * 0.73, h, z + C(a) * h * 0.74],
    ]);
  }
}
function sign(x, z, txt, sub) {
  let g = group(camp, x, 0, z);
  box(g, wood, 0, 0.85, 0, 0.23, 1.7, 0.21, 0.025);
  box(g, 0x683937, 0, 1.33, 0.03, 1.83, 0.736, 0.142, 0.066);
  const map = texture(600, 240, (c, w, h) => {
    c.fillStyle = '#803d2e';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e3924b';
    c.lineWidth = 11;
    c.strokeRect(13, 13, w - 26, h - 26);
    c.textAlign = 'center';
    c.fillStyle = '#fff0bc';
    c.font = '900 87px sans-serif';
    c.fillText(txt, 300, 116);
    c.font = '900 56px sans-serif';
    c.fillStyle = '#ffca73';
    c.fillText(sub, 300, 190);
  });
  mesh(g, new T.PlaneGeometry(1.777, 0.69), new T.MeshLambertMaterial({ map }), 0, 1.33, 0.106);
  g.rotation.y = 0.27;
}
function tent(x, z, sc, rot, col = 0xf28a22) {
  let g = group(camp, x, 0, z);
  g.rotation.y = rot;
  g.scale.setScalar(sc);
  let a = 1.96,
    h = 2.43,
    d = 1.62;
  for (let i of [-1, 1]) {
    let f = box(g, col, i * a * 0.5, h * 0.5, 0, sqrt(a * a + h * h), 0.076, d * 2, 0.019);
    f.rotation.z = -i * Math.atan2(h, a);
    rod(g, cream, [0, h, d], [i * a, 0.03, d], 0.051);
    rod(g, 0x673d3e, [i * a, 0.095, d], [i * a, 0.095, -d], 0.106);
    rod(g, 0xe1d5af, [0, h - 0.12, d - 0.18], [i * 2.47, 0.03, 2.27], 0.014);
    rod(g, ink, [i * 2.47, 0, 2.27], [i * 2.47, 0.251, 2.27], 0.029);
  }
  tri(g, 0xf89b38, [
    [-a, 0, d],
    [a, 0, d],
    [0, h, d],
  ]);
  tri(g, 0xf38a2c, [
    [-a, 0, -d],
    [a, 0, -d],
    [0, h, -d],
  ]);
  tri(g, 0x592b3d, [
    [-1.4, 0.017, d + 0.016],
    [0.96, 0.017, d + 0.016],
    [0, h - 0.31, d + 0.016],
  ]);
  tri(g, 0xffc951, [
    [0.96, 0.017, d + 0.04],
    [1.77, 0.189, d + 0.22],
    [0, h - 0.31, d + 0.04],
  ]);
  rod(g, 0x523742, [0, h, 0.25 + d], [0, h, -d - 0.18], 0.057);
  box(g, 0x57b599, -0.251, 0.097, d + 0.062, 1.44, 0.156, 0.634, 0.076);
  lantern(g, 1.73, 0.05, d + 0.34, 0.92);
  shadow(groundFx, x, z, 6 * sc, 5 * sc, 0.65);
}
function lantern(g, x, y, z, s = 1) {
  let l = group(g, x, y, z);
  l.scale.setScalar(s);
  cyl(l, 0x333248, 0, 0.053, 0, 0.144, 0.17, 0.105, 10);
  cyl(l, flat(0xffef8f), 0, 0.252, 0, 0.112, 0.125, 0.306, 9);
  cyl(l, 0x314355, 0, 0.452, 0, 0.068, 0.18, 0.127, 10);
  ring(l, ink, 0, 0.538, 0, 0.105, 0.012);
  for (let i of [-1, 1]) rod(l, ink, [i * 0.125, 0.074, 0], [i * 0.125, 0.448, 0], 0.012);
  glow(l, 0, 0.25, 0.06, 0xff902b, 1.8, 0.73);
}

function caravan() {
  let g = group(camp, 5.57, 0, -5.6);
  g.rotation.y = -0.26;
  for (let a of [-1, 1]) {
    cyl(g, 0x272438, a * 1.65, 0.515, 0.97, 0.487, 0.487, 0.342, 16).rotation.x = P / 2;
    cyl(g, 0xb7b5b1, a * 1.65, 0.52, 1.176, 0.26, 0.26, 0.12, 12).rotation.x = P / 2;
  }
  box(g, 0xf2d3ac, 0, 1.992, 0, 6.59, 2.91, 2.23, 0.532);
  box(g, 0x39a79e, 0, 1.048, 0, 6.595, 1.135, 2.26, 0.266);
  box(g, 0xf7b943, 0, 1.664, 0.013, 6.62, 0.128, 2.259, 0.052);
  box(g, 0xf25e39, 0, 1.561, 0.014, 6.62, 0.092, 2.268, 0.035);
  for (let [x, w] of [
    [-1.92, 1.61],
    [1.827, 1.78],
  ]) {
    box(g, 0x393349, x, 2.298, 1.117, w + 0.16, 1.08, 0.15, 0.114);
    box(g, flat(0xffcd67), x, 2.298, 1.2, w, 0.916, 0.04, 0.085);
    for (let i of [-1, 1])
      box(
        g,
        0xdb6230,
        x + i * (w * 0.45 - 0.05),
        2.302,
        1.24,
        0.23,
        0.909,
        0.054,
        0.023,
      ).rotation.z = i * 0.06;
    box(g, 0x74493f, x, 2.298, 1.237, 0.055, 0.929, 0.05);
    box(g, cream, x, 2.865, 1.298, w + 0.32, 0.11, 0.48, 0.025).rotation.x = 0.175;
    glow(g, x, 2.21, 1.36, 0xff8f24, 3.46, 0.46);
  }
  box(g, 0x563741, -0.073, 1.78, 1.12, 1.416, 2.574, 0.135, 0.137);
  box(g, 0xf8b75b, -0.073, 1.776, 1.21, 1.247, 2.403, 0.122, 0.139);
  box(g, 0x3b3647, -0.073, 2.269, 1.28, 0.941, 1.053, 0.04, 0.101);
  box(g, flat(0xffc351), -0.073, 2.269, 1.308, 0.799, 0.908, 0.042, 0.069);
  ball(g, ink, 0.369, 1.469, 1.319, 0.075, 0.07, 0.083);
  for (let j = 0; j < 2; j++)
    box(g, wood, 0, 0.137 + j * 0.216, 1.929 - 0.272 * j, 1.736, 0.246, 0.561, 0.047);
  box(g, 0xe3e2cb, -0.784, 3.465, 0, 1.653, 0.303, 1.18, 0.16);
  for (let j = 0; j < 11; j++) {
    box(
      g,
      j % 2 ? 0xff6544 : 0xffe9ae,
      -2.785 + 0.55 * j,
      3.143,
      1.82,
      0.554,
      0.085,
      1.686,
    ).rotation.x = 0.214;
    box(g, j % 2 ? 0xf04a28 : 0xffde97, -2.785 + 0.55 * j, 2.893, 2.64, 0.556, 0.271, 0.086, 0.04);
  }
  for (let i of [-1, 1]) {
    cyl(g, 0xd9ae70, i * 2.96, 1.504, 2.54, 0.041, 0.049, 3, 7);
    lantern(g, i * 2.95, 2.313, 2.54, 0.94);
  }
  shadow(groundFx, 5.52, -5, 10, 5, 0.84);
}
function wire(a, b, sag, n) {
  let last = a;
  for (let j = 1; j <= n; j++) {
    let q = j / n,
      pos = [mix(a[0], b[0], q), mix(a[1], b[1], q) - sag * 4 * q * (1 - q), mix(a[2], b[2], q)];
    rod(camp, 0x302637, last, pos, 0.019, 0.019, 5);
    last = pos;
    if (j === n) continue;
    let [x, y, z] = pos;
    let tint = pick([0xffbf62, 0xffce69, 0xffad55, 0xffdc86]);
    cyl(camp, 0x3d3747, x, y - 0.065, z, 0.042, 0.053, 0.133, 7);
    ball(camp, flat(0xffefae), x, y - 0.191, z, 0.078, 0.117, 0.078, 8);
    glow(camp, x, y - 0.167, z, tint, 1.09, 0.95);
  }
}
function picnic(x, z, sc, rot) {
  let g = group(camp, x, 0, z);
  g.rotation.y = rot;
  g.scale.setScalar(sc);
  for (let i of [-1, 1]) {
    for (let j of [-1, 1])
      box(g, 0x915039, i * 1.12, 0.649, j * 0.453, 0.195, 1.518, 0.162, 0.031).rotation.x =
        -j * 0.394;
    box(g, wood, i * 1.12, 0.57, 0, 0.193, 0.188, 2.448, 0.044);
    box(g, plank, 0, 0.707, i * 1.008, 3.592, 0.145, 0.527, 0.046);
  }
  for (let j = 0; j < 5; j++)
    box(g, j % 2 ? 0xd7874e : 0xc77643, 0, 1.327, (j - 2) * 0.291, 3.628, 0.157, 0.281, 0.026);
  let map = texture(512, 512, (c, w, h) => {
    c.fillStyle = '#ffeac4';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff3621ac';
    for (let j = 0; j < 8; j++) {
      c.fillRect(j * 64, 0, 31, 512);
      c.fillRect(0, j * 64, 512, 31);
    }
  });
  let ging = new T.MeshLambertMaterial({ map, side: T.DoubleSide });
  box(g, ging, -0.58, 1.42, 0, 1.925, 0.024, 1.511);
  for (let i of [-1, 1]) box(g, ging, -0.58, 1.175, i * 0.757, 1.925, 0.516, 0.02);
  lantern(g, -1.446, 1.423, -0.412, 1.217);
  cyl(g, 0xefe3c9, -0.451, 1.456, 0.002, 0.51, 0.43, 0.071, 24);
  for (let i of [0, 1]) {
    let x = 1.318 - i * 0.372;
    let z = -0.269 + i * 0.459;
    cyl(g, i ? 0xe35028 : 0xffdb33, x, 1.584, z, 0.078, 0.117, 0.372);
    cyl(g, i ? 0xce2b25 : 0xfadd39, x, 1.784, z, 0.053, 0.074, 0.096);
    cyl(g, cream, x, 1.642, z, 0.104, 0.113, 0.101);
  }
  shadow(groundFx, x, z, 5.62 * sc, 3.66 * sc, 0.77);
}
function cooler(x, z, col, rot = 0) {
  let g = group(camp, x, 0, z);
  g.rotation.y = rot;
  box(g, col, 0, 0.327, 0, 1.32, 0.632, 0.844, 0.083);
  box(g, 0xffefd0, 0, 0.688, 0, 1.397, 0.172, 0.906, 0.068);
  box(g, 0xb0c7be, 0, 0.536, 0.443, 0.221, 0.226, 0.065, 0.027);
  for (let i of [-1, 1]) box(g, 0xffe6c3, i * 0.663, 0.375, 0, 0.081, 0.181, 0.4, 0.041);
  shadow(groundFx, x, z, 2.35, 1.49, 0.73);
}
function chopping(x, z, r, h) {
  cyl(camp, 0x754339, x, h / 2, z, r * 0.89, r, h, 10);
  cyl(camp, 0xe6a15a, x, h + 0.01, z, r * 0.848, r * 0.87, 0.072, 10);
  cyl(camp, 0xd7854c, x, h + 0.051, z, r * 0.566, r * 0.566, 0.012, 10);
  cyl(camp, 0xf0b367, x, h + 0.061, z, r * 0.438, r * 0.438, 0.013, 10);
  shadow(groundFx, x, z, r * 3, r * 3, 0.61);
}
export const nest = { x: -3.5, z: 3.74 };
function stash() {
  let g = group(camp, nest.x, 0, nest.z);
  g.rotation.y = 0.275;
  cyl(g, 0x246b65, 0, 0.35, 0, 0.558, 0.438, 0.7, 12);
  cyl(g, 0x10464b, 0, 0.705, 0, 0.5, 0.5, 0.024, 12);
  for (let j = 0; j < 12; j++) {
    let a = (j * TAU) / 12;
    rod(
      g,
      0x41968a,
      [0.449 * C(a), 0.068, 0.449 * S(a)],
      [0.553 * C(a), 0.663, 0.553 * S(a)],
      0.029,
      0.034,
    );
  }
  for (let j = 0; j < 2; j++)
    ring(g, 0x6adab0, 0, 0.688 - j * 0.522, 0, 0.55 - 0.076 * j, 0.044).rotation.x = P / 2;
  cyl(g, 0x3d9483, 0, 1.106, -0.54, 0.55, 0.603, 0.082).rotation.x = -1.26;
  let tag = group(g, 0, 0.393, 0.529);
  tag.rotation.x = 0.14;
  oval(tag, cream, 0, 0, 0, 0.113, 0.081, 0.029);
  for (let j = -1; j <= 1; j++)
    oval(tag, cream, j * 0.103, 0.12 - A(j) * 0.028, 0, 0.038, 0.051, 0.027);
  shadow(groundFx, nest.x, nest.z, 2.53, 1.74);
  mesh(
    g,
    new T.RingGeometry(1.066, 1.132, 36),
    new T.MeshBasicMaterial({ color: 0x87ffcb, transparent: true, opacity: 0.95 }),
    0,
    0.028,
    0,
  ).rotation.x = -P / 2;
  shadow(groundFx, nest.x, nest.z, 3.7, 3.7, 0.52, 0.022, 0x41ffc6);
}
const flame = [],
  flickers = [],
  motes = [],
  fireflies = [],
  smokes = [];
function fire(x, z) {
  let g = group(camp, x, 0, z);
  for (let i = 0; i < 12; i++) {
    let a = (i * TAU) / 12;
    oval(
      g,
      pick([0x676078, 0x736473, 0x584f65]),
      0.782 * C(a),
      0.127,
      0.782 * S(a),
      0.241,
      0.203,
      0.224,
      0,
    );
  }
  for (let j = 0; j < 5; j++) {
    let a = j * 7;
    rod(
      g,
      wood,
      [-0.57 * C(a), 0.18, -0.57 * S(a)],
      [0.57 * C(a), 0.28, 0.57 * S(a)],
      0.108,
      0.131,
    );
  }
  for (let k = 0; k < 9; k++) {
    let a = k * 2.4,
      r = k ? 0.355 : 0;
    flame.push(
      oval(
        fx,
        flat(k % 3 === 0 ? 0xffdd54 : 0xff7829),
        x + r * S(a),
        0.482,
        z + r * C(a),
        0.219,
        0.52,
        0.219,
        0,
      ),
    );
  }
  glow(fx, x, 0.64, z, 0xff7020, 3.81, 0.6);
  for (let i = 0; i < 22; i++)
    motes.push(oval(fx, flat(0xffca4b), x, 0.6, z, 0.019, 0.042, 0.021, 0));
  flickers.push(light(fx, 0xff812e, x, 1.09, z, 6.8, 5.6));
  shadow(groundFx, x, z, 4.9, 4.9, 0.78, 0.024, 0xffa446);
}
function grill(x, z) {
  let g = group(camp, x, 0, z);
  for (let j = 0; j < 3; j++) {
    let a = (j * TAU) / 3;
    rod(g, ink, [0.55 * C(a), 0, 0.55 * S(a)], [0.292 * C(a), 0.862, 0.292 * S(a)], 0.046);
  }
  ball(g, 0xb43728, 0, 0.826, 0, 0.662, 0.382, 0.662);
  cyl(g, ink, 0, 0.989, 0, 0.642, 0.652, 0.113, 16);
  cyl(g, 0xe24823, 0, 1.046, 0, 0.551, 0.551, 0.011, 16);
  for (let j = -4; j <= 4; j++) {
    let w = sqrt(0.347 - j * j * 0.0139);
    rod(g, 0x343040, [w, 1.065, j * 0.118], [-w, 1.065, j * 0.118], 0.024);
  }
  ball(g, 0xae2d27, 0, 1.464, -0.583, 0.646, 0.586, 0.237).rotation.x = 0.27;
  for (let j = 0; j < 9; j++)
    smokes.push(
      oval(
        fx,
        new T.MeshBasicMaterial({
          color: 0xf8d1c3,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        }),
        x,
        1.06,
        z,
        0.12,
        0.135,
        0.12,
        1,
      ),
    );
  shadow(groundFx, x, z, 2.78, 2, 0.62);
}

export function buildWorld() {
  setupLights();
  const floor = group();
  let col = new T.Color(),
    g = new T.PlaneGeometry(62, 62, 82, 82);
  g.rotateX(-P / 2);
  let ps = g.getAttribute('position'),
    cs = [];
  for (let i = 0; i < ps.count; i++) {
    let x = ps.getX(i) + rn(-0.25, 0.25),
      z = ps.getZ(i) + rn(-0.22, 0.22);
    ps.setXYZ(i, x, -0.011, z);
    let a = (x * x) / 50 + (z * z) / 29 + 0.1 * S(x * 1.98 + z) + 0.06 * C(z * 3.92);
    let q = clamp((a - 0.78) * 3);
    let lit = clamp(0.85 - 0.055 * ((x + 1) ** 2 + (z - 1) ** 2));
    col
      .set(0x98745c)
      .lerp(new T.Color(0xc98d57), lit * 0.39)
      .lerp(new T.Color(0x447052), q)
      .multiplyScalar(rn(0.925, 1.079));
    cs.push(col.r, col.g, col.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
  mesh(floor, g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0);
  // Reflective water and sawtooth ridges beyond the little clearing.
  let water = box(floor, flat(0x536b93), 0, -0.06, -17, 63, 0.15, 16.5);
  for (let j = 0; j < 90; j++) {
    let x = rn(-17, 20),
      z = rn(-18, -9);
    box(
      camp,
      flat(pick([0xa3a2a7, 0xb998a9, 0x8480a3, 0xe7ab92])),
      x,
      0.031,
      z,
      rn(0.2, 2),
      0.011,
      rn(0.019, 0.086),
    );
  }
  for (let i = 0; i < 56; i++) {
    let a = (TAU * i) / 56,
      h = rn(4, 13);
    let rock = oval(
      camp,
      pick([0x353657, 0x4a4966, 0x545675]),
      C(a) * 31,
      0,
      S(a) * 31,
      rn(5, 11),
      h,
      rn(5, 10),
      0,
    );
    rock.rotation.z = rn(-0.6, 0.6);
  }
  for (let j = 0; j < 89; j++) {
    let a = rn(0, TAU),
      r = rn(15, 28);
    let x = r * C(a),
      z = r * S(a);
    if (z < -9 && A(x) < 16) z -= 11;
    pine(x, z, rn(3.1, 11.6), camp, true);
  }
  for (let [x, z, h] of [
    [-12, -7, 10],
    [-10, -5, 6],
    [-9, -9, 8.4],
    [-5.5, -8.45, 8.8],
    [-4, -7.7, 6],
    [-2.2, -8.67, 5.9],
    [1, -8.3, 6.2],
    [3.8, -8.45, 7],
    [8.4, -7, 10.6],
    [10, -7, 9],
    [10, -2, 6],
    [9, 2, 6.5],
    [10, 6, 8],
    [-9, 3, 6.1],
    [-10, 0, 9],
    [-7.8, 6.5, 4.6],
    [8.3, 6.35, 4.4],
    [-11, 8.4, 8.1],
    [6.4, 8, 3.6],
  ])
    pine(x, z, h);
  for (let j = 0; j < 345; j++) {
    let x = rn(-11, 11),
      z = rn(-8.5, 8.4),
      d = (x * x) / 51 + (z * z) / 30;
    if (d > 1) {
      grass(x, z, rn(0.7, 1.68));
      if (j % 4 === 0)
        oval(
          camp,
          pick([0x28574c, 0x31654a, 0x47804c, 0x657c45]),
          x,
          0.19,
          z,
          rn(0.39, 1.1),
          rn(0.29, 0.77),
          rn(0.39, 0.88),
          0,
        );
      if (j % 3 === 0) {
        for (let i = 0; i < 3; i++) {
          let xx = x + rn(-0.25, 0.25),
            zz = z + rn(-0.25, 0.25);
          oval(
            camp,
            pick([0xffb94b, 0xffdb6b, 0xff9a60, 0xffe4bb]),
            xx,
            rn(0.146, 0.26),
            zz,
            0.078,
            0.058,
            0.071,
            0,
          );
        }
      }
    } else if (j % 2 === 0) {
      let s = rn(0.025, 0.116);
      oval(camp, pick([0x997361, 0x775e59, 0xc09666]), x, 0.013, z, s * 1.55, s * 0.477, s, 0);
      if (j % 9 === 0) grass(x, z, 0.62);
    }
  }
  for (let j = 0; j < 128; j++) {
    let x = rn(-8.8, 8.8),
      z = rn(-6, 6);
    if ((x * x) / 46 + (z * z) / 22 > 0.89) grass(x, z, rn(0.66, 1.17));
  }
  for (let side of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      let x = side * 7.49,
        z = j * 1.91;
      cyl(camp, wood, x, 0.52, z, 0.106, 0.133, 1.06, 7);
      if (j !== 3) for (let h of [0.36, 0.826]) rod(camp, wood, [x, h, z], [x, h, z + 1.91], 0.081);
    }
  }
  for (let i = 0; i < 96; i++) {
    let x = rn(-28, 28),
      y = rn(3, 25),
      s = rn(0.014, 0.047);
    oval(camp, flat(0xfff3be), x, y, -32, s, s, s, 0);
  }
  let moon = ball(
    scene,
    new T.MeshBasicMaterial({ color: 0xffdf9a, fog: false }),
    -7,
    9,
    -37,
    1.82,
    1.82,
    1.82,
    38,
  );
  glow(scene, -7, 9, -36, 0xffb363, 15, 0.34);
  for (let [ax, az, bx, bz] of [
    [-7.6, -2.19, -1.66, -5.9],
    [-1.66, -5.9, 7.5, -3.44],
    [7.5, -3.44, 7.46, 4.4],
    [-7.6, -2.19, -7.53, 5.24],
  ]) {
    let ah = 4.66 + (ax > 6 ? 0.38 : 0),
      bh = 4.66 + (bx > 6 ? 0.38 : 0);
    cyl(camp, wood, ax, ah / 2, az, 0.066, 0.1, ah + 0.13, 7);
    cyl(camp, wood, bx, bh / 2, bz, 0.066, 0.1, bh + 0.13, 7);
    wire([ax, ah, az], [bx, bh, bz], 0.76, 12);
  }
  tent(-5.97, -4.5, 1.11, 0.34);
  caravan();
  picnic(0.35, -0.96, 1.09, -0.07);
  cooler(-4.48, 0.29, 0x2fa9ba, 0.29);
  cooler(4.78, 2.89, 0xf64535, -0.29);
  grill(3.98, -0.866);
  chopping(-2.43, -2.764, 0.468, 0.84);
  chopping(2.464, 3.796, 0.452, 0.49);
  fire(-5.51, 2.597);
  stash();
  sign(-3.48, -4.65, 'PINE LAKE', 'CAMP  17');
  lantern(camp, 2.48, 0.57, 3.8, 1.028);
  // The crossbar is the high-value two-raccoon reach.
  let rack = group(camp, 1.37, 0, -0.918);
  for (let k of [-1, 1]) {
    box(rack, wood, 0.62 * k, 1.984, -0.03, 0.089, 1.057, 0.083, 0.014);
    box(rack, plank, 0.62 * k, 2.408, 0.042, 0.126, 0.124, 0.705, 0.018);
  }
  box(rack, 0xd88947, 0, 2.487, 0, 1.542, 0.094, 0.86, 0.022);
  box(rack, cream, 0, 2.544, 0, 0.855, 0.037, 0.649, 0.022);
  light(scene, 0xffac46, -1.111, 2.023, -0.766, 3.9, 3.9);
  light(scene, 0xff8e30, 4.76, 2.14, -3.256, 6.64, 5.6);
  light(scene, 0xff8744, -4.25, 1, -2.81, 7, 5.57);
  light(scene, 0xffbf72, 2.56, 1.19, 3.8, 2.55, 3.55);
  for (let j = 0; j < 48; j++) {
    let x = rn(-9, 8),
      z = rn(-7, 6);
    let dot = group(fx, x, rn(0.28, 3.4), z);
    oval(dot, flat(0xffed8c), 0, 0, 0, 0.024, 0.024, 0.024, 0);
    glow(dot, 0, 0, 0, 0xffb733, 0.31, 0.83);
    fireflies.push([dot, x, z, dot.position.y]);
  }
  freeze(camp);
  return scene;
}
export function ambience(t) {
  flame.forEach((o, i) => {
    let k = t * 7 + i * 4;
    o.scale.y = (0.32 + 0.145 * S(k) + 0.05 * C(k * 1.845)) * (i ? 1 : 1.71);
    o.rotation.z = S(k) * 0.29;
    o.position.y = 0.32 + o.scale.y * 0.44;
  });
  motes.forEach((o, i) => {
    let k = (t * (0.475 + 0.156 * S(i)) + i * 0.655) % 1;
    o.position.set(
      -5.51 + 0.334 * C(i) + 0.159 * S(t * 3 + i) + k * k * 0.7,
      0.561 + 1.327 * k,
      2.597 + 0.31 * S(i),
    );
    o.scale.setScalar(0.025 * (1 - k));
  });
  flickers[0].intensity = 7 + 0.76 * S(t * 11.7) + 0.49 * C(t * 7.124);
  fireflies.forEach(([o, x, z, y], i) => {
    o.position.set(
      x + 0.65 * S(0.58 * t + i),
      y + 0.21 * S(0.739 * t + i),
      z + 0.474 * C(0.49 * t + i),
    );
    o.scale.setScalar(0.22 + 0.78 * (0.5 + 0.5 * S(i * 22.12 + t * 2.284)));
  });
  smokes.forEach((o, i) => {
    let k = (t * 0.394 + i / 9) % 1;
    o.position.set(
      3.978 + 0.164 * S(k * 7 + i) + k * k * 0.84,
      1.19 + k * 1.864,
      -0.865 + 0.121 * S(t + i),
    );
    o.scale.setScalar(0.049 + 0.193 * k);
    o.material.opacity = 0.219 * (1 - k);
  });
}

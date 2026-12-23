import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const { sin: S, cos: C, PI: P, abs: A, max, min, sqrt } = Math,
  TAU = 2 * P,
  V = (...args) => new T.Vector3(...args),
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, t) => a + (b - a) * t;
let seed = 153;
export function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
export const rn = (a, b) => mix(a, b, rnd()),
  pick = (a) => a[Math.floor(rnd() * a.length)],
  ink = 0x252238,
  paw = 0x28233b,
  cream = 0xffedcf;
const gc = new Map(),
  mc = new Map();
export const scene = new T.Scene(),
  group = (par = scene, x = 0, y = 0, z = 0) => {
    let o = new T.Group();
    par.add(o);
    o.position.set(x, y, z);
    return o;
  };
export function mat(c) {
  if (c?.isMaterial) return c;
  if (!mc.has(c)) mc.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true }));
  return mc.get(c);
}
export function flat(c) {
  let id = 'b' + c;
  if (!mc.has(id)) mc.set(id, new T.MeshBasicMaterial({ color: c }));
  return mc.get(id);
}
export function geo(id, f) {
  if (!gc.has(id)) gc.set(id, f());
  return gc.get(id);
}
export function mesh(par, geom, c, x, y, z, w = 1, h = 1, d = 1) {
  let o = new T.Mesh(geom, mat(c));
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  par.add(o);
  return o;
}
export function box(par, c, x, y, z, w, h, d, r = 0) {
  if (!r)
    return mesh(
      par,
      geo('box', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  return mesh(
    par,
    geo('b' + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 1, r)),
    c,
    x,
    y,
    z,
  );
}
export function oval(par, c, x, y, z, w, h, d, n = 1) {
  return mesh(
    par,
    geo('o' + n, () => new T.IcosahedronGeometry(1, n)),
    c,
    x,
    y,
    z,
    w,
    h,
    d,
  );
}
export function ball(par, c, x, y, z, w, h, d, n = 12) {
  return mesh(
    par,
    geo('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.65))),
    c,
    x,
    y,
    z,
    w,
    h,
    d,
  );
}
export function cyl(par, c, x, y, z, r1, r2, h, n = 12) {
  return mesh(
    par,
    geo('c' + [r1, r2, h, n], () => new T.CylinderGeometry(r1, r2, h, n)),
    c,
    x,
    y,
    z,
  );
}
export function ring(par, c, x, y, z, r, t) {
  return mesh(
    par,
    geo('t' + [r, t], () => new T.TorusGeometry(r, t, 7, 20)),
    c,
    x,
    y,
    z,
  );
}
export function rod(par, c, a, b, r1, r2 = r1, n = 8) {
  const aa = V(...a),
    bb = V(...b),
    v = bb.clone().sub(aa),
    p = aa.lerp(bb, 0.5);
  let o = cyl(par, c, ...p.toArray(), r2, r1, v.length(), n);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
  return o;
}
export function tri(par, c, ps) {
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(ps.flat(), 3));
  g.computeVertexNormals();
  let m = mat(c);
  m.side = T.DoubleSide;
  return mesh(par, g, m, 0, 0, 0);
}
export function freeze(g) {
  let by = {},
    removed = [],
    tmp = new T.Matrix4();
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.map ||
      o.material.transparent ||
      o.material.isShaderMaterial ||
      Array.isArray(o.material)
    )
      return;
    let key = o.material.isMeshBasicMaterial ? 'flat' : 'lit';
    let ar = (by[key] ??= []);
    let b = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    b.deleteAttribute('uv');
    b.deleteAttribute('uv1');
    b.clearGroups();
    b.applyMatrix4(tmp.multiplyMatrices(inv, o.matrixWorld));
    let col = o.material.color,
      cs = new Float32Array(b.attributes.position.count * 3);
    for (let i = 0; i < cs.length; i += 3) col.toArray(cs, i);
    b.setAttribute('color', new T.BufferAttribute(cs, 3));
    ar.push(b);
    removed.push(o);
  });
  removed.forEach((o) => o.removeFromParent());
  for (let [key, ar] of Object.entries(by)) {
    if (!ar.length) continue;
    let geo = mergeGeometries(ar);
    ar.forEach((b) => b.dispose());
    let material =
      key === 'lit'
        ? new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true })
        : new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    mesh(g, geo, material, 0, 0, 0);
  }
  return g;
}
export function texture(w, h, cb) {
  let e = document.createElement('canvas');
  e.width = w;
  e.height = h;
  cb(e.getContext('2d'), w, h);
  let t = new T.CanvasTexture(e);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const radial = texture(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.22, '#ffffffaa');
  g.addColorStop(0.6, '#ffffff32');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function glow(par, x, y, z, c, s, alpha = 0.6) {
  let m = new T.SpriteMaterial({
    map: radial,
    color: c,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: alpha,
    fog: false,
  });
  let o = new T.Sprite(m);
  o.position.set(x, y, z);
  o.scale.set(s, s, 1);
  par.add(o);
  return o;
}
export function shadow(par, x, z, w, d, a = 0.64, y = 0.014, col = 0x170e2b) {
  let m = new T.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity: a,
    depthWrite: false,
    map: radial,
  });
  let o = mesh(
    par,
    geo('plane', () => new T.PlaneGeometry()),
    m,
    x,
    y,
    z,
    w,
    d,
    1,
  );
  o.rotation.x = -P / 2;
  return o;
}
export function light(par, c, x, y, z, intensity, dist, decay = 1.6) {
  let l = new T.PointLight(c, intensity, dist, decay);
  par.add(l);
  l.position.set(x, y, z);
  return l;
}
export { T };

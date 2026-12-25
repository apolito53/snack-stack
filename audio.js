// Procedural event bank: start offset, frequency endpoints, length, gain, waveform.
export const cues = {
  tin: [
    [0, 1800, 870, 0.146, 0.052, 1],
    [0.016, 736, 336, 0.255, 0.098],
    [0.105, 1263, 445, 0.231, 0.057, 1],
    [0.22, 1700, 1390, 0.118, 0.028],
  ],
  bump: [
    [0, 163, 53, 0.119, 0.106],
    [0.017, 476, 184, 0.108, 0.039, 1],
  ],
  foot: [
    [0, 158, 94, 0.054, 0.025, 1],
    [0.012, 198, 82, 0.064, 0.017],
  ],
  step: [
    [0, 110, 44, 0.197, 0.137],
    [0.008, 231, 95, 0.091, 0.069, 1],
    [0.063, 75, 50, 0.17, 0.063],
  ],
  select: [
    [0, 424, 669, 0.105, 0.1],
    [0.07, 697, 914, 0.095, 0.07],
  ],
  hop: [
    [0, 141, 510, 0.213, 0.14],
    [0.058, 248, 707, 0.148, 0.055, 1],
  ],
  land: [
    [0, 155, 47, 0.144, 0.174],
    [0.03, 265, 129, 0.084, 0.04, 1],
  ],
  snatch: [
    [0, 282, 578, 0.086, 0.11],
    [0.081, 526, 962, 0.126, 0.082],
  ],
  throw: [
    [0, 726, 111, 0.22, 0.1, 1],
    [0.044, 416, 90, 0.202, 0.09],
  ],
  fan: [
    [0, 196, 208, 0.088, 0.12],
    [0.074, 313, 327, 0.15, 0.12],
    [0.161, 453, 471, 0.22, 0.093],
    [0.258, 627, 637, 0.235, 0.085],
  ],
  yell: [
    [0, 292, 435, 0.18, 0.126, 1],
    [0.164, 423, 268, 0.214, 0.105, 1],
    [0.026, 301, 457, 0.142, 0.052, 2],
    [0.18, 485, 350, 0.15, 0.034, 2],
  ],
  flop: [
    [0, 336, 151, 0.205, 0.106, 1],
    [0.113, 210, 97, 0.188, 0.14, 1],
    [0.266, 124, 56, 0.234, 0.185],
    [0.54, 312, 87, 0.17, 0.081],
  ],
  bonk: [
    [0, 696, 506, 0.312, 0.087],
    [0, 1096, 882, 0.31, 0.045],
    [0.02, 181, 69, 0.126, 0.169],
  ],
  win: [
    [0, 330, 332, 0.2, 0.09],
    [0.13, 415, 418, 0.2, 0.08],
    [0.24, 494, 496, 0.22, 0.1],
    [0.37, 662, 669, 0.48, 0.099],
    [0.4, 830, 837, 0.43, 0.065],
    [0.411, 988, 991, 0.44, 0.044],
  ],
};
let ctx, master;
export const roomSound = {
  unlock: wake,
  get ac() {
    return ctx;
  },
  get output() {
    return master;
  },
  get muted() {
    return !on;
  },
};
export let on = true;
export function wake() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (!master) {
      master = ctx.createGain();
      master.gain.value = on ? 0.67 : 0;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch {}
}
export function toggle() {
  wake();
  on = !on;
  if (master) master.gain.setTargetAtTime(on ? 0.67 : 0, ctx.currentTime, 0.01);
  return on;
}
export function sfx(key, pitch = 1) {
  if (window.sb?.record) window.sb.record(key, pitch);
  if (!ctx || !on) return;
  for (let [offset, a, b, d, v, w] of cues[key]) {
    let osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      k = ctx.currentTime + offset;
    osc.type = ['sine', 'triangle', 'sawtooth'][w || 0];
    osc.frequency.setValueAtTime(a * pitch, k);
    osc.frequency.exponentialRampToValueAtTime(b * pitch, k + d);
    gain.gain.setValueAtTime(0, k);
    gain.gain.linearRampToValueAtTime(v, k + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, k + d);
    osc.connect(gain);
    gain.connect(master);
    osc.start(k);
    osc.stop(k + d + 0.01);
  }
}

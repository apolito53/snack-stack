// Standard Gamepad API layout. Use the same actions as mouse/touch so the room
// never trusts a client-supplied target, position, or power-up.
const axis = (v) =>
  Math.abs(v) < 0.17 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.17) / 0.83, 1.46);
const off = { x: 0, z: 0, sprint: false };
export function controller({ press, look, zoom, talk, menu, activate }) {
  let last = [],
    wasLive = false;
  return function poll(playing, dt, near) {
    let pad;
    try {
      pad = Array.from(navigator.getGamepads?.() || []).find((g) => g?.mapping === 'standard');
    } catch {}
    if (!pad) {
      if (wasLive) {
        talk(false);
        wasLive = false;
        last = [];
      }
      return off;
    }
    wasLive = true;
    const now = pad.buttons.map((b) => b.pressed || b.value > 0.55);
    const down = (i) => now[i] && !last[i];
    const [x, z, rx, ry] = Array.from(pad.axes, axis);
    if (x || z || rx || ry || now.some(Boolean)) activate();
    if (playing) {
      const k = dt * (near ? 1.94 : 3.08);
      if (rx || ry) look(rx * k, ry * k * 0.79, 1);
      if (down(7)) press('grab');
      if (down(6)) press('throw');
      if (down(1)) press('duck');
      if (down(2)) press('lamp');
      if (down(3)) press('scan');
      if (down(0)) press('extract');
      if (now[12] || now[13]) zoom((+now[12] - +now[13]) * dt * 1.85);
      if (down(5)) talk(true);
      if (!now[5] && last[5]) talk(false);
      if (down(9)) menu('pause');
    } else {
      if (down(0)) menu('ok');
      else if (down(1) || down(9)) menu('back');
      else if (down(12) || down(14)) menu('prev');
      else if (down(13) || down(15)) menu('next');
    }
    last = now;
    return playing ? { x, z: -z, sprint: now[4] || now[10] } : off;
  };
}

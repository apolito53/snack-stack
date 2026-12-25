import { range, clamp } from './hall.js';

// Draw a brief set of scent markers over food. Off-screen, track only the
// special order; ordinary items compete for space, nearest first.
export function nose(root) {
  const tags = Array.from({ length: 9 }, () => {
    const b = document.createElement('span');
    root.append(b);
    b.hidden = true;
    return b;
  });
  return (s, p, view) => {
    let used = 0;
    if (p.scan > 0) {
      const marks = s.items
        .filter((f) => f?.value && f.id !== p.hand)
        .map((f) => ({
          f,
          d: range(p, f),
          bonus: f.id === s.bounty.id,
        }))
        .sort((a, b) => b.bonus - a.bonus || a.d - b.d);
      const points = [];
      for (const { f, d, bonus } of marks) {
        if (used === tags.length) break;
        const pos = view.screen(f.x, f.y + 0.37, f.z);
        let prefix = '';
        if (
          !pos ||
          pos[0] < 30 ||
          pos[0] > innerWidth - 30 ||
          pos[1] < 80 ||
          pos[1] > innerHeight * 0.8
        ) {
          if (!bonus) continue;
          const angle = Math.atan2(p.x - f.x, p.z - f.z) - p.yaw;
          const left = Math.sin(angle) > 0;
          if (Math.cos(angle) < 0) prefix = left ? '‹ ' : '› ';
          else prefix = pos?.[1] < 80 ? '↑ ' : '↓ ';
        }
        const x = prefix
          ? prefix === '‹ '
            ? 64
            : prefix === '› '
              ? innerWidth - 64
              : innerWidth * 0.5
          : clamp(pos[0], 52, innerWidth - 52);
        const y = prefix ? innerHeight * 0.36 : pos[1];
        if (points.some((t) => Math.abs(t.x - x) < (t.bonus ? 98 : 63) && Math.abs(t.y - y) < 31))
          continue;
        points.push({ x, y, bonus });
        const mark = tags[used++];
        if (!mark.parentNode) root.append(mark);
        mark.hidden = false;
        mark.className = bonus ? 'gold' : '';
        const message =
          prefix +
          (bonus
            ? '★ $' + (s.bounty.bonus + f.value) + ' · ' + Math.round(d) + 'm'
            : '$' + f.value);
        if (mark.textContent !== message) mark.textContent = message;
        mark.style.transform =
          'translate(-50%,-50%) translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        mark.style.opacity = Math.min(1, p.scan * 2.6);
      }
    }
    for (let i = used; i < tags.length; i++) tags[i].hidden = true;
  };
}

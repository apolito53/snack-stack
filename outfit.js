import { level } from './hall.js';
import { kit, lastNight, checkout, canBuy, earnings, winningVote, quota } from './run.js';

const $ = (id) => document.getElementById(id);
const icons = {
  hush: 'M4 5l7-1 2 8 7 1q4 2 1 6H5zM5 16h16M2 1h4M1 8h1M1 12h2',
  wrap: 'M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 16a5 5 0 1 1-10 0 5 5 0 0 1 10 0M22 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  dash: 'M14 2L3 14h7l-1 8 12-13h-8z',
  grip: 'M8 13q4-6 8 0l3 4q2 6-7 3-9 3-7-3z M3 8l1 2 M8 4l1 2 M16 4l-1 2 M21 8l-1 2',
  clock: 'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0 M12 2v4M9 2h6M18 8l2-2M12 9v5l3 2',
  save: 'M3 7h18v13H3z M7 12h10M6 3h12',
};
function tag(type, str = '', className = '') {
  const el = document.createElement(type);
  el.textContent = str;
  el.className = className;
  return el;
}
export function locationLabel(id, n, editable = true) {
  const el = $(id);
  el.querySelector('span').textContent = '0' + n + '  ·  ' + level(n).name;
  el.dataset.night = n;
  for (const b of el.querySelectorAll('button')) b.disabled = !editable;
}
export function gearNames(run) {
  return kit
    .filter((k) => run.gear.includes(k.id))
    .map((k) => k.name)
    .join(' · ');
}
export function best(state) {
  const all = checkout(state),
    total = all.haul;
  const key = 'ss-run-' + all.start + '-' + state.players.filter(Boolean).length;
  let high = 0;
  try {
    high = Number(localStorage.getItem(key)) || 0;
    if (total > high) localStorage.setItem(key, String(total));
  } catch {}
  return total > high ? 'NEW BEST' : 'BEST $' + high;
}
export function route(state) {
  const root = $('route');
  root.replaceChildren();
  for (let n = 1; n <= lastNight; n++) {
    const el = tag(
      'span',
      level(n).name,
      n < state.run.start
        ? 'skipped'
        : n < state.night || (n === state.night && state.result === 'win')
          ? 'done'
          : n === state.night
            ? 'now'
            : '',
    );
    root.append(el);
  }
}
export function receipt(s) {
  const box = $('receipt'),
    win = s.result === 'win',
    final = win && s.night === lastNight;
  const row = (key, value) => {
    const line = tag('div');
    line.append(tag('span', key), tag('b', value));
    box.append(line);
  };
  box.replaceChildren();
  row(level(s.night).name + '  /  ' + s.delivered + ' snacks', '$' + s.score + ' of $' + s.goal);
  if (final) {
    for (const r of s.run.raids) row(level(r.night).name, '$' + r.total);
    row('Run total · ' + best(s), '$' + checkout(s).haul);
  } else if (win) {
    row('Payout $40 + extra $' + (s.score - s.goal), '+$' + earnings(s));
    row('Crew wallet', '$' + checkout(s).wallet);
  } else {
    row(
      s.score >= s.goal ? 'Missed the bell' : 'Short of quota',
      s.score >= s.goal ? 'Time’s up' : '$' + (s.goal - s.score),
    );
    row('Safe from past nights', '$' + s.run.haul);
  }
}
export function storeMenu(s, options) {
  const { votes, host, me, choose, players } = options;
  const bank = checkout(s),
    winner = winningVote(votes, host),
    pick = votes[me];
  const root = $('outfitter');
  root.replaceChildren();
  const first = tag(
    'div',
    players.length > 1
      ? 'Vote for crew gear · host breaks ties'
      : 'Take one upgrade or save your cash',
    'shopCaption',
  );
  root.append(first);
  const list = tag('div', '', 'shopList');
  root.append(list);
  for (const item of [
    ...kit,
    { id: '', name: 'Save cash', icon: 'save', cost: 0, effect: 'Keep the wallet for later.' },
  ]) {
    if (bank.gear.includes(item.id)) continue;
    const affordable = canBuy(bank, item),
      chooseMe = pick === item.id;
    const button = tag('button', '', 'kit');
    button.disabled = !affordable;
    button.dataset.key = item.id;
    button.setAttribute('aria-pressed', String(chooseMe));
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[item.icon] + '"/></svg>';
    const caption = tag('span');
    caption.append(tag('b', item.name), tag('small', item.effect));
    button.append(caption, tag('strong', item.cost ? '$' + item.cost : '—'));
    if (players.length > 1) {
      const n = Object.values(votes).filter((id) => id === item.id).length;
      if (n) button.append(tag('em', String(n)));
    }
    button.onclick = () => choose(item.id);
    list.append(button);
  }
  const selected = kit.find((k) => k.id === winner);
  const next = level(bank.night);
  return {
    selection: selected?.name || 'Save cash',
    name: next.name,
    goal: quota(next.number, players.length),
  };
}

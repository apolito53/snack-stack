// Shared rules for the crew's run. Only the room server (or a solo Raid) can advance it.
export const lastNight = 3;
export const version = 2;
export const kit = [
  {
    id: 'hush',
    name: 'Felt slippers',
    cost: 40,
    icon: 'hush',
    effect: 'Sprint silently. Cans still make a racket.',
  },
  {
    id: 'wrap',
    name: 'Bubble wrap',
    cost: 40,
    icon: 'wrap',
    effect: 'Take 65% less damage on every snack.',
  },
  {
    id: 'dash',
    name: 'Sugar rush',
    cost: 40,
    icon: 'dash',
    effect: 'Move 20% faster, even under a table.',
  },
  {
    id: 'grip',
    name: 'Power paws',
    cost: 90,
    icon: 'grip',
    effect: 'Solo-lift the turkey. Halve carrying slowdown.',
  },
  {
    id: 'clock',
    name: 'Stolen watch',
    cost: 90,
    icon: 'clock',
    effect: 'Add 45 seconds to each remaining night.',
  },
];
export function firstRun(start = 1) {
  const night = [1, 2, 3].includes(start) ? start : 1;
  return { night, start: night, gear: [], wallet: 0, haul: 0, raids: [] };
}
export function canBuy(run, item) {
  return !!item && !run.gear.includes(item.id) && run.wallet >= item.cost;
}
export function earnings(state) {
  return 40 + Math.max(0, state.score - state.goal);
}
export function checkout(state) {
  const { run, night } = state;
  if (state.result !== 'win') return run;
  return {
    ...run,
    night: night + 1,
    haul: run.haul + state.score,
    wallet: run.wallet + earnings(state),
    raids: [
      ...run.raids,
      {
        night,
        total: state.score,
        goal: state.goal,
        seconds: Math.ceil(state.elapsed),
        bounty: state.bounty.claimed,
      },
    ],
  };
}
// A failed getaway can be retried with exactly the same gear and wallet.
// A crew that finished the route starts a completely fresh run.
export function nextRun(state, purchase = '') {
  if (!state || state.result !== 'win') return state?.run;
  if (state.night >= lastNight) return firstRun();
  const next = checkout(state);
  const item = kit.find((k) => k.id === purchase);
  if (!canBuy(next, item)) return next;
  return { ...next, wallet: next.wallet - item.cost, gear: [...next.gear, item.id] };
}
export function quota(night, players) {
  return [0, 120, 175, 235][night] + 40 * (players - 1);
}
export const cashRadius = 1.95;
export const scentDuration = 4,
  scentCooldown = 12;
export const bountyBonus = 40;

// A tie favors the host's pick, then the first crew member in room order.
export function winningVote(votes, host) {
  const counts = new Map();
  for (const key of Object.values(votes)) counts.set(key, 1 + (counts.get(key) || 0));
  let result = votes[host] ?? '';
  for (const [key, n] of counts) if (n > (counts.get(result) || 0)) result = key;
  return result;
}

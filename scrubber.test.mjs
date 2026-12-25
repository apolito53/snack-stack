import test from 'node:test';
import assert from 'node:assert/strict';
import { Raid } from './raid.js';
import { firstRun } from './run.js';

function advance(game, ticks) {
  for (let i = 0; i < ticks; i++) game.step();
}

// An empty stretch of the wharf's west aisle. Keep the cook away from the
// lane until explicitly testing a collision, and skip the startup grace time.
function aisle() {
  const game = new Raid(1, firstRun(3));
  game.join(0, 'Mint');
  const bot = game.scrubber;
  const player = game.players[0];
  player.x = bot.x;
  player.z = bot.z + 2.3;
  game.chef.stun = 60;
  bot.timer = 0;
  game.step();
  bot.cooldown = 0;
  return { game, bot, player };
}

test('Crumbuster warns before shoving a loaded raccoon, dropping the snack but costing no HP', () => {
  const { game, bot, player } = aisle();
  const snack = game.items[0];
  snack.body.position.set(player.x, player.y, player.z - 1.4);
  game.action(0, 'grab');
  assert.equal(player.hand, snack.id);
  game.step();
  assert.equal(bot.mode, 'warn');
  const start = player.z;
  advance(game, 60);
  assert.equal(player.hand, snack.id);
  assert.equal(player.z, start);
  advance(game, 60);
  assert.equal(player.hand, -1);
  assert.deepEqual(snack.grips, []);
  assert.ok(player.z > start + 1.5);
  assert.equal(player.hp, 3);
  assert.equal(game.events.filter((e) => e.type === 'spinout').length, 1);
});

test('sidestepping after the beep lets a raccoon redirect a charge into the cook', () => {
  const { game, bot, player } = aisle();
  player.input.run = true;
  player.input.z = -1;
  game.step();
  assert.equal(bot.target, player.id);
  const heading = bot.yaw;
  player.input.z = 0;
  player.input.x = -1;
  advance(game, 18);
  player.input.x = 0;
  assert.equal(bot.yaw, heading);
  // Release the cook from the stun just as the cleaner launches.
  game.chef.stun = bot.timer;
  game.chef.x = bot.x;
  game.chef.z = bot.z + 1.6;
  advance(game, 75);
  assert.ok(game.chef.stun > 2);
  assert.equal(game.stats.bonks, 1);
  assert.equal(game.events.some((e) => e.type === 'spinout'), false);
});

test('a thrown tin jams the cleaner, cancels a charge, and eventually lets it resume sweeping', () => {
  const { game, bot, player } = aisle();
  const can = game.items.find((f) => game.map.cargo[f.id].kind === 'can');
  can.body.position.set(player.x, player.y, player.z - 1.3);
  game.action(0, 'grab');
  game.step();
  assert.equal(bot.mode, 'warn');
  game.action(0, 'throw');
  advance(game, 8);
  assert.equal(bot.mode, 'jam');
  const z = bot.z;
  advance(game, 410);
  assert.equal(bot.z, z);
  assert.equal(game.events.filter((e) => e.type === 'jam').length, 1);
  assert.equal(game.events.some((e) => e.type === 'spinout'), false);
  advance(game, 95);
  assert.equal(bot.mode, 'sweep');
});

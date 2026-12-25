import test from 'node:test';
import assert from 'node:assert/strict';
import { once, on } from 'node:events';
import WebSocket from 'ws';
import server from './api/raid.js';
import { Raid } from './raid.js';
import { firstRun, nextRun, checkout, version, winningVote } from './run.js';
import { cargo } from './hall.js';

function play(count = 1) {
  const game = new Raid(count);
  for (let id = 0; id < count; id++) game.join(id, 'Bandit ' + id);
  return game;
}
function advance(game, ticks) {
  for (let i = 0; i < ticks; i++) game.step();
}

test('the first grab can be walked backwards into the stash and only scores once', () => {
  const raid = play(),
    p = raid.players[0];
  advance(raid, 90);
  raid.action(0, 'grab');
  const snack = cargo[p.hand];
  assert.equal(snack.kind, 'donut');
  p.input.z = -1;
  advance(raid, 120);
  assert.equal(raid.score, snack.value);
  assert.equal(raid.delivered, 1);
  assert.equal(raid.snapshot().items[snack.id], null);
  assert.equal(p.hand, -1);
});

test('both thieves can lift the turkey; a disconnect lets the survivor drag it', () => {
  const raid = play(2);
  const turkey = cargo.find((c) => c.kind === 'platter');
  for (const p of raid.players) {
    p.x = p.id ? 0.46 : -0.46;
    p.z = -4.94;
    p.input.pitch = p.pitch = 0.46;
    raid.action(p.id, 'grab');
    p.input.z = -1;
  }
  const f = raid.items[turkey.id];
  assert.deepEqual(f.grips, [0, 1]);
  advance(raid, 100);
  assert.ok(f.body.position.z > -4 && f.body.position.y > 1.5);
  const shared = raid.players[1].load;
  raid.leave(0);
  advance(raid, 80);
  assert.deepEqual(f.grips, [1]);
  assert.ok(raid.players[1].load > shared);
  assert.ok(f.body.position.y < 1);
  assert.ok(f.body.position.z > -3);
});

test('a hard landing devalues loot; the cook investigates noise but cannot see under a table', () => {
  const raid = play(),
    p = raid.players[0];
  advance(raid, 65);
  raid.action(0, 'grab');
  const item = raid.items[p.hand];
  raid.action(0, 'throw');
  advance(raid, 115);
  assert.ok(item.value < cargo[item.id].value);
  assert.ok(raid.dings > 0);
  raid.elapsed = 7;
  Object.assign(p, { x: 3.8, z: 3.6 });
  Object.assign(raid.chef, { x: 3.8, z: 5.4, yaw: Math.PI, aggro: 0, notice: 0 });
  raid.noise({ x: 3.8, z: 3.5 }, 18);
  advance(raid, 35);
  assert.ok(p.duck);
  assert.equal(raid.chef.mode, 'search');
  assert.equal(raid.chef.notice, 0);
});

test('winning and timing out both stop the simulation', () => {
  const raid = play();
  for (const item of raid.items.slice(0, 3)) item.body.position.set(0, 1, 9.15);
  advance(raid, 1);
  assert.equal(raid.result, '');
  assert.ok(raid.remaining <= 55);
  raid.players[0].z = 2;
  raid.action(0, 'extract');
  assert.equal(raid.result, '');
  raid.players[0].z = 9;
  raid.action(0, 'extract');
  assert.equal(raid.result, 'win');
  const score = raid.score;
  advance(raid, 30);
  assert.equal(raid.score, score);
  const late = play();
  late.remaining = 0.001;
  advance(late, 1);
  assert.equal(late.result, 'time');
});

test(
  'a room shares grabs, proximity audio, and host handoff between clients',
  { timeout: 8000 },
  async (t) => {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const host = '127.0.0.1:' + server.address().port;
    const sockets = [];
    t.after(() => {
      for (const ws of sockets) ws.terminate();
      server.close();
    });
    const peer = async () => {
      const ws = new WebSocket('ws://' + host + '/api/raid', { origin: 'http://' + host });
      sockets.push(ws);
      await once(ws, 'open');
      ws.messages = on(ws, 'message');
      return ws;
    };
    const send = (ws, type, msg = {}) => ws.send(JSON.stringify({ type, ...msg }));
    const until = async (ws, type, ok = () => true) => {
      for (;;) {
        const [data, binary] = (await ws.messages.next()).value;
        if (binary) continue;
        const message = JSON.parse(data);
        assert.notEqual(message.type, 'error', message.message);
        if (message.type === type && ok(message)) return message;
      }
    };
    const one = await peer();
    send(one, 'create', { version, hat: 'pirate' });
    const { code } = await until(one, 'lobby');
    const two = await peer();
    send(two, 'join', { code, version });
    assert.equal((await until(two, 'lobby')).players.length, 2);
    send(two, 'venue', { night: 3 });
    send(two, 'hat', { hat: 'crown' });
    const roster = await until(one, 'lobby', (m) => m.players[1]?.hat === 'crown');
    assert.equal(roster.night, 1);
    send(one, 'voice', { enabled: true });
    send(two, 'voice', { enabled: true });
    await until(two, 'lobby', (m) => m.players.every((p) => p.voice));
    send(one, 'start');
    const { state } = await until(two, 'start');
    assert.equal(state.goal, 160);
    assert.deepEqual(
      state.players.map((p) => p.hat),
      ['pirate', 'crown'],
    );
    send(one, 'action', { key: 'grab', night: 1 });
    const { state: frame } = await until(two, 'frame', (m) => m.state.players[0].hand >= 0);
    assert.deepEqual(frame.items[frame.players[0].hand].grips, [0]);
    one.send(Buffer.alloc(640, 32));
    let packet;
    do {
      packet = (await two.messages.next()).value;
    } while (!packet[1]);
    assert.equal(packet[0].length, 641);
    assert.equal(packet[0][0], 0);
    one.close();
    const after = await until(two, 'lobby');
    assert.equal(after.host, 1);
    const next = await until(two, 'frame');
    assert.equal(next.state.players[0], null);
    assert.deepEqual(next.state.items[frame.players[0].hand].grips, []);
  },
);
test('a special order, getaway and shopping trip carry the correct loot into the next night', () => {
  let run = firstRun();
  for (let night = 1; night <= 3; night++) {
    const raid = new Raid(2, run, () => 0.1);
    raid.join(0, 'Mint');
    raid.join(1, 'Red');
    raid.action(0, 'scan');
    advance(raid, 4);
    assert.ok(raid.players[0].scan > 0);
    assert.equal(raid.players[1].cooldown, 0);
    raid.action(0, 'grab');
    assert.equal(raid.map.cargo[raid.players[0].hand].kind, 'donut');
    raid.players[0].input.z = -1;
    advance(raid, 100);
    assert.equal(raid.score, 25);
    raid.players[0].input.z = 0;
    const order = raid.items[raid.bounty.id];
    order.body.position.set(0, 1, 9.15);
    advance(raid, 1);
    assert.equal(raid.score, 25 + order.value + 40);
    assert.equal(raid.bounty.claimed, true);
    for (const f of raid.items.filter((f) => f.value && !f.sold)) {
      if (raid.score >= raid.goal + 52) break;
      f.body.position.set(0, 1, 9.15);
      advance(raid, 1);
    }
    raid.action(0, 'extract');
    assert.equal(raid.getaway, 5);
    advance(raid, 150);
    assert.equal(raid.result, '');
    advance(raid, 155);
    assert.equal(raid.result, 'win');
    const s = raid.snapshot();
    assert.equal(checkout(s).haul, run.haul + raid.score);
    if (night === 1) {
      run = nextRun(s, 'grip');
      assert.deepEqual(run.gear, ['grip']);
      assert.equal(run.wallet, 40 + raid.score - raid.goal - 90);
    } else if (night === 2) {
      run = nextRun(s, 'dash');
      assert.deepEqual(run.gear, ['grip', 'dash']);
    } else {
      assert.equal(raid.players[0].boost, 1.2);
      assert.deepEqual(nextRun(s), firstRun());
    }
  }
});
test('crew consensus, tie breaks, overspending and replaying an unsuccessful night', () => {
  assert.equal(winningVote({ 0: 'grip', 1: 'dash', 2: 'dash' }, 0), 'dash');
  assert.equal(winningVote({ 0: '', 1: 'dash' }, 0), '');
  assert.equal(winningVote({ 0: 'dash', 1: 'hush' }, 1), 'hush');
  const run = firstRun();
  const s = {
    run,
    night: 1,
    score: 120,
    goal: 120,
    bounty: { claimed: false },
    elapsed: 9,
    result: 'win',
  };
  const next = nextRun(s, 'grip');
  assert.equal(next.wallet, 40);
  assert.deepEqual(next.gear, []);
  assert.deepEqual(nextRun({ ...s, run: next, result: 'caught' }, 'dash'), next);
  const timeout = play();
  timeout.score = timeout.goal;
  timeout.remaining = 0.1;
  advance(timeout, 9);
  assert.equal(timeout.result, 'time');
});

test('a teammate can crouch to revive a downed thief, or wait for the safe return', () => {
  const raid = play(2);
  const [a, b] = raid.players;
  function down() {
    Object.assign(a, { x: 0, z: 2, inv: 0, hp: 1 });
    Object.assign(raid.chef, { x: 0, z: 1.25, yaw: 0, stun: 0, aggro: 2, notice: 1 });
    raid.elapsed = 10;
    raid.step();
    assert.ok(a.down > 0);
    raid.action(0, 'scan');
    assert.equal(a.scan, 0);
  }
  down();
  Object.assign(b, { x: 0.65, z: 2 });
  advance(raid, 20);
  assert.equal(a.revive, 0);
  b.input.crouch = true;
  advance(raid, 80);
  assert.equal(a.down, 0);
  assert.equal(raid.stats.rescues, 1);
  assert.equal(a.hp, 3);
  assert.ok(a.z < 3);
  down();
  a.down = 0.02;
  b.input.crouch = false;
  advance(raid, 5);
  assert.equal(a.down, 0);
  assert.equal(a.hp, 3);
  assert.ok(a.z > 7);
});

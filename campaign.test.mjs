import test from 'node:test';
import assert from 'node:assert/strict';
import { once, on } from 'node:events';
import WebSocket from 'ws';
import server from './api/raid.js';
import { version } from './run.js';

async function connect(t, host) {
  const ws = new WebSocket('ws://' + host + '/api/raid', { origin: 'http://' + host });
  t.after(() => ws.terminate());
  await once(ws, 'open');
  const messages = on(ws, 'message');
  return {
    send(type, fields = {}) {
      ws.send(JSON.stringify({ type, ...fields }));
    },
    async until(type, predicate = () => true) {
      while (true) {
        const [data] = (await messages.next()).value;
        const msg = JSON.parse(data);
        assert.notEqual(msg.type, 'error', msg.message);
        if (msg.type === type && predicate(msg)) return msg;
      }
    },
  };
}

// Two clients each make two trips on Pine Lake. Steer from received positions
// instead of sleeping for a fixed time or reaching into the server simulation.
async function loot(client, id, plan) {
  const side = id ? 1 : -1;
  let seq = 0;
  const input = (fields) => client.send('input', { night: 1, seq: ++seq, ...fields });
  const next = async () =>
    (await client.until('frame', (m) => !seq || m.state.players[id].ack === seq)).state;
  let frame = await next();
  const distance = (x, z) => Math.hypot(x - frame.players[id].x, z - frame.players[id].z);
  async function walk(x, z, carry = {}) {
    while (distance(x, z) > 0.115) {
      const p = frame.players[id];
      const d = Math.max(0.69, distance(x, z));
      input({ x: (x - p.x) / d, z: (p.z - z) / d, run: true, ...carry });
      frame = await next();
      assert.ok(frame.elapsed < 18, 'Crew got stuck on the way to ' + x + ', ' + z);
    }
  }
  for (const [food, pickup] of plan) {
    const f = frame.items[food];
    await walk(f.x, 7.71);
    await walk(f.x, pickup);
    const p = frame.players[id];
    input({
      pitch: Math.atan2(f.y - p.y, distance(f.x, f.z)),
      yaw: Math.atan2(p.x - f.x, p.z - f.z),
    });
    client.send('action', { key: 'grab', night: 1 });
    // Tilt up to clear the table edge, then strafe between the coolers and crates.
    const carry = food === 0 ? { pitch: 0.22, reach: 1.5 } : { pitch: 0.74, reach: 2.1 };
    input(carry);
    frame = await next();
    assert.equal(frame.players[id].hand, food);
    await walk(f.x, 8.35, carry);
    await walk(0.49 * side, 8.35, carry);
    await walk(0.49 * side, 10.27, carry);
    input(carry);
    while (frame.items[food]) {
      assert.equal(frame.players[id].hand, food);
      frame = await next();
    }
  }
}

test(
  'a pair can loot, extract, buy shared gear and start the next venue over WebSockets',
  { timeout: 60000 },
  async (t) => {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => server.close());
    const host = '127.0.0.1:' + server.address().port;
    const a = await connect(t, host);
    a.send('create', { version, night: 1 });
    const { code } = await a.until('lobby');
    const b = await connect(t, host);
    b.send('join', { version, code });
    await a.until('lobby', (m) => m.players.length === 2);
    a.send('start');
    for (const c of [a, b]) {
      const { state } = await c.until('start');
      assert.equal(state.night, 1);
      assert.equal(state.goal, 160);
    }

    // Left table: hot dog and drumstick. Right table: burger, then the cooler doughnut.
    await Promise.all([
      loot(a, 0, [
        [2, 6.62],
        [3, 6.25],
      ]),
      loot(b, 1, [
        [1, 6.2],
        [0, 7.72],
      ]),
    ]);
    const crew = [a, b];
    for (const c of crew) await c.until('frame', (m) => m.state.score >= m.state.goal);
    b.send('action', { key: 'extract', night: 1 });
    const results = await Promise.all(
      crew.map(async (c) => {
        const bell = await c.until('frame', (m) => m.state.getaway > 0);
        assert.equal(bell.state.delivered, 4);
        return (await c.until('frame', (m) => m.state.result === 'win')).state;
      }),
    );
    const total = results[0].score;
    assert.equal(total, results[1].score);
    assert.ok(total >= 160);

    // Distinct votes produce a tie. The host wins it and the purchase is
    // charged once for the whole crew, preserving any surplus from the run.
    b.send('vote', { key: 'wrap' });
    a.send('vote', { key: 'dash' });
    for (const c of crew)
      await c.until('lobby', (m) => m.votes[0] === 'dash' && m.votes[1] === 'wrap');
    a.send('start');
    for (const c of crew) {
      const { state } = await c.until('start');
      assert.equal(state.night, 2);
      assert.equal(state.score, 0);
      assert.equal(state.run.haul, total);
      assert.equal(state.run.wallet, total - 160);
      assert.deepEqual(state.run.gear, ['dash']);
      assert.deepEqual(
        state.players.map((p) => p.boost),
        [1.2, 1.2],
      );
    }
  },
);

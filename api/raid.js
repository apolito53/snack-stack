import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { Raid } from '../raid.js';
import { neutral, clamp, range } from '../hall.js';

const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ game: 'Snack Stack', raid: 1 }));
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  const host = req.headers.host;
  const allowed =
    host &&
    req.url.split('?')[0] === '/api/raid' &&
    (req.headers.origin === 'https://' + host ||
      (!process.env.VERCEL && req.headers.origin === 'http://' + host));
  if (!allowed) {
    socket.destroy();
    return;
  }
  sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws));
});
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  rooms = new Map();
const roll = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
const send = (ws, data) => {
  if (ws.readyState === 1 && ws.bufferedAmount < 196608) ws.send(data);
};
function cast(room, obj) {
  const data = JSON.stringify(obj, (k, v) =>
    typeof v === 'number' ? Math.round(v * 1000) / 1000 : v,
  );
  for (const peer of room.all.values()) send(peer, data);
}
function roster(room) {
  cast(room, {
    type: 'lobby',
    code: room.code,
    host: room.host,
    players: [...room.all.values()].map((p) => ({ name: p.name, id: p.id, voice: p.voice })),
  });
}
function start(room) {
  if (room.sim && !room.sim.result) return;
  const sim = (room.sim = new Raid(room.all.size));
  for (let [id, p] of room.all) sim.join(id, p.name);
  cast(room, { type: 'start', state: sim.snapshot() });
  let last = performance.now();
  room.timer = setInterval(() => {
    const now = performance.now(),
      steps = Math.min(9, Math.floor((now - last) * 0.06));
    if (steps < 1) return;
    last = Math.max(last + (steps * 1000) / 60, now - 90);
    for (let j = 0; j < steps; j++) sim.step();
    cast(room, { type: 'frame', state: sim.snapshot() });
    if (sim.result) clearInterval(room.timer);
  }, 50);
}
function leave(ws) {
  const r = ws.room;
  if (!r) return;
  ws.room = null;
  r.all.delete(ws.id);
  r.sim?.leave(ws.id);
  if (!r.all.size) {
    rooms.delete(r.code);
    clearInterval(r.timer);
    return;
  }
  if (r.host === ws.id) r.host = r.all.keys().next().value;
  roster(r);
}
const num = (v, l = 1) => (Number.isFinite(v) ? clamp(v, -l, l) : 0);
sockets.on('connection', (ws) => {
  ws.voice = false;
  let n = 0,
    reset = Date.now();
  const timeout = setTimeout(() => {
    if (!ws.room) ws.close();
  }, 14000);
  ws.on('close', () => {
    clearTimeout(timeout);
    leave(ws);
  });
  ws.on('error', () => ws.terminate());
  const fail = (message) => send(ws, JSON.stringify({ type: 'error', message }));
  ws.on('message', (data, binary) => {
    if (Date.now() - reset >= 1000) {
      reset = Date.now();
      n = 0;
    }
    if (++n > 145) {
      ws.close(1008);
      return;
    }
    const r = ws.room;
    if (binary) {
      if (!r?.sim || !ws.voice || data.length !== 640 || r.sim.result) return;
      const me = r.sim.players[ws.id];
      if (!me) return;
      const packet = Buffer.concat([Buffer.from([ws.id]), data]);
      for (let p of r.all.values())
        if (p !== ws && p.voice && range(r.sim.players[p.id], me) < 15 && p.bufferedAmount < 32000)
          send(p, packet);
      return;
    }
    let msg;
    try {
      msg = JSON.parse(data);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (!r) {
      if (!['create', 'join'].includes(msg.type)) return;
      if (msg.version !== 1) return fail('Reload to get the latest version.');
      let room;
      if (msg.type === 'create') {
        if (rooms.size >= 48) return fail('Camp is full. Try again shortly.');
        let code = roll();
        while (rooms.has(code)) code = roll();
        room = { code, all: new Map(), host: 0 };
        rooms.set(code, room);
      } else {
        room = rooms.get(msg.code);
        if (!room) return fail('Room not found');
        if (room.all.size >= 4) return fail('Room full');
        if (room.sim && !room.sim.result) return fail('Raid in progress. Join after the getaway.');
      }
      const id = [0, 1, 2, 3].find((i) => !room.all.has(i));
      ws.id = id;
      ws.room = room;
      ws.name =
        typeof msg.name === 'string'
          ? msg.name
              .trim()
              .replace(/[\u0000-\u001f\u007f]/g, '')
              .slice(0, 16)
          : '';
      ws.name ||= 'Bandit ' + (id + 1);
      room.all.set(id, ws);
      send(ws, JSON.stringify({ type: 'hello', id }));
      roster(room);
      return;
    }
    if (msg.type === 'voice') {
      ws.voice = msg.enabled === true;
      roster(r);
      return;
    }
    if (msg.type === 'start' && r.host === ws.id) {
      start(r);
      return;
    }
    if (!r.sim || r.sim.result) return;
    const p = r.sim.players[ws.id];
    if (!p) return;
    if (msg.type === 'input') {
      p.input = {
        ...neutral(),
        x: num(msg.x),
        z: num(msg.z),
        pitch: num(msg.pitch, 1.42),
        yaw: num(msg.yaw, 1000),
        run: !!msg.run,
        crouch: !!msg.crouch,
        light: !!msg.light,
      };
      p.yaw = p.input.yaw;
      p.pitch = p.input.pitch;
      p.reach = clamp(num(msg.reach, 3), 0.86, 2.95);
    } else if (msg.type === 'action') r.sim.action(ws.id, msg.key);
  });
});
export default server;

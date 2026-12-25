import { makeHall } from './lodge.js';
import { Raid } from './raid.js';
import { cargo, depot, clamp, range, covered, select, neutral, walk, palette } from './hall.js';
import { sfx, cues, roomSound, wake, toggle } from './audio.js';
import { Voice } from './voice.js';
const $ = (id) => document.getElementById(id),
  show = (id, on = true) => ($(id).hidden = !on),
  txt = (id, s) => {
    if ($(id).textContent !== s) $(id).textContent = s;
  };
const touch = matchMedia('(pointer:coarse)').matches,
  keys = new Set(),
  voice = new Voice(roomSound);
const canvas = $('hall'),
  view = makeHall(canvas);
let screen = 'title',
  world,
  state,
  me = 0,
  local,
  input = neutral(),
  clock = 0,
  lag = 0,
  netTimer = 0,
  talkUntil = 0,
  greet = 0,
  light = true,
  duck = false,
  reach = 1.5;
let ws = null,
  lobby = null,
  attempt = 0,
  playerId = null,
  session = 0,
  joinTimer,
  feet = 0,
  boot = 0;
const playing = () => screen === 'play',
  inRoom = () => ws?.readyState === 1 && !!lobby;
const send = (o) => {
  if (ws?.readyState === 1 && ws.bufferedAmount < 65536) ws.send(JSON.stringify(o));
};
const color = (id) => '#' + palette[id].toString(16).padStart(6, '0');
const tell = (s, d = 1.52) => {
  txt('message', s);
  talkUntil = clock + d;
};
const confirm = (title, action) => {
  txt('primary', title);
  show('primary', !!title);
  $('primary').onclick = action;
};
let joystick = { x: 0, z: 0 },
  stickId = null,
  swipe = null;
function clearInput() {
  keys.clear();
  joystick.x = joystick.z = 0;
  voice.release();
  swipe = null;
  stickId = null;
  $('joystick').firstElementChild.style.transform = '';
  $('chat').classList.remove('on');
}
function change(next) {
  screen = next;
  clearInput();
  show('back');
  $('primary').disabled = false;
  show('home', next === 'title');
  show('raid', playing());
  show('buttons', playing() || next === 'title');
  show('pause', playing());
  show('overlay', !playing() && next !== 'title');
  for (const id of ['brief', 'join', 'room']) show(id, id === next);
  txt('warning', '');
  txt('details', '');
  txt('back', 'Main menu');
  $('panel').scrollTop = 0;
  if (!playing() && document.pointerLockElement === canvas) document.exitPointerLock();
  if (next === 'title') txt('message', '');
}
function disconnect() {
  ++session;
  clearTimeout(joinTimer);
  voice.disable();
  ws?.close();
  ws = lobby = null;
  playerId = null;
  if (location.hash.startsWith('#room='))
    history.replaceState(null, '', location.pathname + location.search);
}
function title() {
  disconnect();
  world = state = local = null;
  change('title');
  me = 0;
}
function lock() {
  if (!touch && document.pointerLockElement !== canvas)
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {}
}
function enter() {
  change('play');
  wake();
  lock();
  netTimer = 0;
}
function begin(s, id) {
  state = s;
  me = id;
  local = { ...state.players[id] };
  input = { ...neutral(), pitch: local.pitch };
  duck = false;
  light = true;
  reach = 1.5;
  lag = 0;
  feet = boot = 0;
  $('low').classList.remove('on');
  show('chat', voice.enabled);
  txt('message', '');
  txt('talking', '');
  txt('target', '');
  greet = clock + 5;
  tell('Bring $' + s.goal + ' of food to the green stash!', 3.5);
  view.draw(s, id, local, clock, 0.016, -1, true);
}
function solo() {
  disconnect();
  world = new Raid();
  world.join(0, 'Mint');
  wake();
  enter();
  begin(world.snapshot(), 0);
  sfx('select');
}
function finish() {
  change('result');
  let win = state.result === 'win';
  txt(
    'heading',
    win ? 'Dinner secured!' : state.result === 'caught' ? 'Caught red-pawed!' : 'Kitchen closed!',
  );
  txt(
    'details',
    '$' +
      state.score +
      ' of $' +
      state.goal +
      ' stashed · ' +
      state.delivered +
      ' snacks · $' +
      state.dings +
      ' bruised off.' +
      (win ? ' Time: ' + format(state.elapsed) : ''),
  );
  if (!win) sfx('flop');
  if (inRoom()) roomActions();
  else confirm('Raid again', solo);
}
function pause() {
  if (!playing()) return;
  change('pause');
  txt('heading', world ? 'Paws for a sec' : 'Still on the clock');
  txt(
    'details',
    world
      ? 'Carry food to the green ring. Hide under tables when the cook gets close.'
      : 'Your crew is still raiding. Hold V or Talk for voice.',
  );
  confirm('Resume', enter);
  txt('back', world ? 'End raid' : 'Leave room');
  if (!world) {
    show('room');
    paintRoom();
    sendInput();
  }
}
$('solo').onclick = solo;
$('online').onclick = () => joinScreen('');
$('back').onclick = title;
$('pause').onclick = pause;
$('help').onclick = () => {
  change('brief');
  txt('heading', 'The night shift');
  confirm('Got it', title);
  show('back', false);
};
$('sound').onclick = () => {
  const on = toggle();
  $('sound').classList.toggle('off', !on);
  $('sound').setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound');
  if (on) sfx('select');
  else voice.release();
};
function joinScreen(code) {
  change('join');
  txt('heading', 'Raid crew');
  $('code').value = code;
  txt('details', '2–4 raccoons · private room code');
  confirm('');
  if (location.protocol === 'file:')
    txt('warning', 'Online rooms need the hosted game. Open snack-stack-virid.vercel.app.');
  $('create').disabled = $('enter').disabled = location.protocol === 'file:';
}
function roomActions() {
  if (!lobby) return;
  const host = lobby.host === playerId;
  if (screen === 'room') {
    txt('heading', 'Crew assembled');
    txt(
      'details',
      host
        ? lobby.players.length < 2
          ? 'Send the invite to a friend.'
          : 'Start when everyone is ready.'
        : 'Waiting for the host to start.',
    );
  }
  if (screen === 'room' || screen === 'result') {
    confirm(host ? (screen === 'result' ? 'Raid again' : 'Start raid') : '', () => {
      send({ type: 'start' });
    });
    if (host) {
      $('primary').disabled = lobby.players.length < 2 && screen === 'room';
      txt('warning', '');
    } else if (screen === 'result') txt('warning', 'Waiting for the host to restart.');
    txt('back', 'Leave room');
  }
}
function paintRoom() {
  if (!lobby) return;
  txt('invite', lobby.code);
  $('roster').replaceChildren();
  for (const p of lobby.players) {
    const line = document.createElement('div'),
      dot = document.createElement('i');
    dot.style.background = color(p.id);
    line.append(
      dot,
      p.name +
        (p.id === playerId ? ' (you)' : '') +
        (p.id === lobby.host ? ' · host' : '') +
        (p.voice ? ' · mic' : ''),
    );
    $('roster').append(line);
  }
  txt(
    'mic',
    voice.enabled
      ? 'Disable proximity chat'
      : voice.pending
        ? 'Connecting mic…'
        : 'Enable proximity chat',
  );
  $('mic').classList.toggle('muted', !voice.enabled);
}
$('mic').onclick = async () => {
  if (voice.pending) return;
  if (voice.enabled) voice.disable();
  else {
    let action = voice.enable(ws);
    paintRoom();
    await action;
  }
  if (!lobby) return;
  txt('warning', voice.error || '');
  show('chat', voice.enabled);
  paintRoom();
};
$('copy').onclick = async () => {
  if (!lobby) return;
  const url = location.origin + location.pathname + '#room=' + lobby.code;
  try {
    await navigator.clipboard.writeText(url);
    txt('copy', 'Copied!');
    setTimeout(() => txt('copy', 'Copy invite'), 1350);
  } catch {
    txt('warning', 'Share room code ' + lobby.code);
  }
};
function connect(code) {
  const old = ++session;
  wake();
  const name = $('name').value.trim().slice(0, 16);
  try {
    localStorage.setItem('night-name', name);
  } catch {}
  $('create').disabled = $('enter').disabled = true;
  txt('warning', code ? 'Finding room…' : 'Opening room…');
  function failure(message) {
    if (old !== session) return;
    disconnect();
    world = state = local = null;
    joinScreen(code);
    txt('warning', message);
  }
  function open() {
    if (old !== session) return;
    const conn = (ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/api/raid'));
    conn.binaryType = 'arraybuffer';
    joinTimer = setTimeout(() => failure('No reply from camp. Try again.'), 10500);
    const stale = () => session !== old || conn !== ws;
    conn.onopen = () => {
      if (!stale()) send({ type: code ? 'join' : 'create', name, code, version: 1 });
    };
    conn.onclose = () => {
      if (!stale()) failure('Room closed. Create a new room to play again.');
    };
    conn.onmessage = (e) => {
      if (stale()) return;
      if (typeof e.data !== 'string') {
        voice.receive(e.data);
        return;
      }
      const m = JSON.parse(e.data);
      if (m.type === 'error') {
        if (m.message === 'Room not found' && attempt++ < 4) {
          clearTimeout(joinTimer);
          ws = null;
          conn.close();
          joinTimer = setTimeout(open, 340);
          return;
        }
        failure(m.message);
        return;
      }
      if (m.type === 'hello') {
        playerId = m.id;
        return;
      }
      if (m.type === 'lobby') {
        clearTimeout(joinTimer);
        lobby = m;
        if (screen === 'join') change('room');
        paintRoom();
        roomActions();
        return;
      }
      if (m.type === 'start') {
        world = null;
        begin(m.state, playerId);
        if (!touch) {
          change('ready');
          txt('heading', 'Go time');
          txt('details', 'Your crew is in the mess hall. Click below for mouse look.');
          confirm('Take control', enter);
          txt('back', 'Leave room');
        } else enter();
        sfx('select');
        return;
      }
      if (m.type === 'frame' && local) {
        state = m.state;
        const p = state.players[me];
        if (p) {
          if (range(p, local) > 1.24 || p.stun || local.stun) {
            local.x = p.x;
            local.z = p.z;
          } else {
            local.x += (p.x - local.x) * 0.27;
            local.z += (p.z - local.z) * 0.27;
          }
          for (const k of ['hand', 'hp', 'load', 'inv', 'stun']) local[k] = p[k];
        }
        soundEvents();
        if (state.result && screen !== 'result') finish();
      }
    };
  }
  attempt = 0;
  open();
}
$('create').onclick = () => connect('');
$('join').onsubmit = (e) => {
  e.preventDefault();
  const code = $('code').value.trim().toUpperCase();
  if (code.length === 6) connect(code);
  else txt('warning', 'Enter all six characters of the invite code.');
};
try {
  $('name').value = localStorage.getItem('night-name') || '';
} catch {}
if (/^#room=[A-Z0-9]{6}$/i.test(location.hash)) joinScreen(location.hash.slice(6).toUpperCase());
function read() {
  input.x =
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
    Number(keys.has('KeyA') || keys.has('ArrowLeft')) +
    joystick.x;
  input.z =
    Number(keys.has('KeyW') || keys.has('ArrowUp')) -
    Number(keys.has('KeyS') || keys.has('ArrowDown')) +
    joystick.z;
  input.run =
    keys.has('ShiftLeft') ||
    keys.has('ShiftRight') ||
    (touch && Math.hypot(input.x, input.z) > 0.91);
  input.crouch = duck || keys.has('ControlLeft') || keys.has('ControlRight');
  input.light = light;
  if (!playing()) {
    input.x = input.z = 0;
    input.run = false;
  }
}
function sendInput() {
  read();
  send({ type: 'input', ...input, reach });
}
function act(action) {
  if (!playing() || local.stun) return;
  if (action === 'duck') {
    $('low').classList.toggle('on', (duck = !duck));
    return;
  }
  if (action === 'lamp') {
    light = !light;
    sfx('select', light ? 1.2 : 0.72);
    return;
  }
  if (action === 'grab' && local.hand < 0) {
    const target = select({ ...local, yaw: input.yaw, pitch: input.pitch }, state.items);
    if (target === -1) {
      tell('Aim at nearby food', 0.84);
      return;
    }
    reach = cargo[target].mass > 5 ? 1.95 : 1.5;
  }
  if (world) {
    const p = world.players[me];
    p.yaw = input.yaw;
    p.pitch = input.pitch;
    world.action(me, action);
  } else {
    sendInput();
    send({ type: 'action', key: action });
  }
}
function look(x, y, scale = 0.00245) {
  input.yaw -= x * scale;
  input.pitch = clamp(input.pitch - y * scale, -1.42, 1.42);
  if (Math.abs(input.yaw) > Math.PI * 2) input.yaw %= Math.PI * 2;
}
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (playing()) pause();
    else if (screen === 'pause') enter();
    else if (['brief', 'join'].includes(screen)) title();
    return;
  }
  if (!playing() || e.metaKey || e.altKey) return;
  if (e.code === 'KeyV' && !e.repeat) voice.setTalking(true);
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === 'KeyE' || e.code === 'Space') {
    e.preventDefault();
    act('grab');
  }
  if (e.code === 'KeyQ') act('throw');
  if (e.code === 'KeyC') act('duck');
  if (e.code === 'KeyF') act('lamp');
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'KeyV') voice.release();
});
addEventListener('blur', () => {
  if (playing()) pause();
  else clearInput();
});
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && playing() && !touch) pause();
});
document.addEventListener('mousemove', (e) => {
  if (playing() && document.pointerLockElement === canvas) look(e.movementX, e.movementY);
});
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onwheel = (e) => {
  if (playing()) {
    e.preventDefault();
    reach = clamp(reach - Math.sign(e.deltaY) * 0.16, 0.89, 2.95);
  }
};
canvas.onpointerdown = (e) => {
  if (!playing()) return;
  if (e.pointerType === 'mouse' && document.pointerLockElement === canvas) {
    act(e.button === 2 ? 'throw' : 'grab');
    return;
  }
  if (!swipe) {
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, total: 0, b: e.button };
    canvas.setPointerCapture(e.pointerId);
  }
};
canvas.onpointermove = (e) => {
  if (e.pointerId !== swipe?.id || !playing() || document.pointerLockElement === canvas) return;
  let dx = e.clientX - swipe.x,
    dy = e.clientY - swipe.y;
  swipe.x = e.clientX;
  swipe.y = e.clientY;
  swipe.total += Math.abs(dx) + Math.abs(dy);
  look(dx, dy, touch ? 0.0063 : 0.0048);
};
canvas.onpointerup = (e) => {
  if (swipe?.id !== e.pointerId) return;
  if (playing() && swipe.total < 8) {
    act(swipe.b === 2 ? 'throw' : 'grab');
    if (!touch) lock();
  }
  swipe = null;
};
canvas.onlostpointercapture = () => {
  swipe = null;
};
for (const [id, k] of Object.entries({ use: 'grab', fling: 'throw', low: 'duck', lamp: 'lamp' }))
  $(id).onclick = () => act(k);
$('chat').onpointerdown = (e) => {
  $('chat').setPointerCapture(e.pointerId);
  voice.setTalking(true);
  $('chat').classList.add('on');
};
$('chat').onlostpointercapture = () => {
  voice.release();
  $('chat').classList.remove('on');
};
const pad = $('joystick');
pad.onpointerdown = (e) => {
  stickId = e.pointerId;
  pad.setPointerCapture(stickId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (e.pointerId !== stickId) return;
  const rect = pad.getBoundingClientRect(),
    x = (e.clientX - rect.x - rect.width * 0.5) / (0.382 * rect.width),
    z = (rect.y + rect.height * 0.5 - e.clientY) / (0.382 * rect.width),
    m = Math.max(1, Math.hypot(x, z));
  joystick.x = x / m;
  joystick.z = z / m;
  pad.firstElementChild.style.transform =
    'translate(' + joystick.x * 75 + '%,' + -joystick.z * 75 + '%)';
};
pad.onlostpointercapture = () => {
  joystick.x = joystick.z = 0;
  stickId = null;
  pad.firstElementChild.style.transform = '';
};
function format(t) {
  const d = Math.max(0, Math.floor(t));
  return Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0');
}
function soundEvents() {
  for (const e of state.events) {
    const personal = e.id === me,
      near = range(e, local) < 9;
    switch (e.type) {
      case 'cash':
        tell('Stashed +$' + e.n, 1.38);
        sfx('fan');
        break;
      case 'lift':
        if (personal) {
          sfx('snatch', 0.83);
          tell(
            cargo[e.n].mass > 5
              ? world
                ? 'Heavy! Walk backwards to drag it.'
                : 'Heavy! Grab the other end together.'
              : 'Bring it to the green stash',
            1.57,
          );
        }
        break;
      case 'bonk':
        sfx('bonk', 0.77);
        tell('Chef stunned!', 1.45);
        break;
      case 'spotted':
        sfx('yell', 0.5);
        tell(personal ? 'He saw you! Hide under a table.' : 'Someone’s been spotted!', 1.57);
        break;
      case 'caught':
        sfx('flop', 0.76);
        tell(
          personal
            ? 'Busted! Back to the stash.'
            : (state.players[e.id]?.name || 'A bandit') + ' got caught.',
          1.66,
        );
        break;
      case 'bump':
      case 'rattle':
        if (near) sfx(e.type === 'rattle' ? 'tin' : 'bump', 0.91 + Math.random() * 0.22);
        if (e.n) tell('Squashed! −$' + e.n, 1.22);
        break;
      default:
        if (cues[e.type]) sfx(e.type);
    }
  }
}
function hud(s, p, target) {
  const a = s.chef,
    f = s.items[p.hand],
    item = target >= 0 ? s.items[target] : f,
    kind = item && cargo[item.id];
  const chase = a.mode === 'chase',
    under = covered(p);
  txt('sum', '$' + s.score);
  txt('quota', ' / $' + s.goal);
  txt('clock', format(Math.ceil(s.remaining)));
  $('track').firstElementChild.style.width = Math.min(100, (s.score / s.goal) * 100) + '%';
  txt('hearts', '♥ '.repeat(p.hp) + '♡ '.repeat(3 - p.hp));
  const warning = p.stun
    ? 'BUSTED'
    : under
      ? 'HIDDEN'
      : chase
        ? 'RUN!'
        : a.notice > 0.09
          ? 'HE SEES YOU'
          : a.mode === 'search'
            ? 'HEARD SOMETHING'
            : a.mode === 'stunned'
              ? 'STUNNED'
              : p.duck
                ? 'SNEAKING'
                : '';
  txt('threat', warning);
  $('threat').style.color = under || (p.duck && !chase) ? '#74fdd1' : '#ff9676';
  $('red').style.opacity = p.stun
    ? 0.93
    : chase && !under
      ? 0.48 + 0.14 * Math.sin(clock * 7)
      : a.notice * 0.45;
  const label = kind
    ? kind.name +
      (item.value ? ' · $' + item.value : '') +
      (item.grips.length > 1
        ? ' · ' + item.grips.length + ' paws'
        : !f && item.grips.length
          ? ' · Help lift'
          : '')
    : '';
  txt('label', label);
  $('target').classList.toggle('hit', target >= 0);
  txt('use', f ? 'Drop' : 'Grab');
  show('fling', !!f);
  if (clock > talkUntil) txt('message', '');
  txt(
    'hint',
    f
      ? 'E  Drop   ·   Q  Throw   ·   Scroll  Reach'
      : target >= 0
        ? 'Click or E  ·  Grab'
        : (document.pointerLockElement !== canvas
            ? 'Drag to look   ·   Click to focus   ·   '
            : '') +
          'WASD  Move   ·   Shift  Run   ·   C  Duck   ·   F  Light' +
          (voice.enabled ? '   ·   V  Talk' : ''),
  );
  if (!touch && clock > greet && !f && target < 0 && document.pointerLockElement === canvas)
    txt('hint', '');
  if (voice.enabled)
    txt(
      'talking',
      s.players
        .filter((t) => t && voice.speaking(t.id))
        .map((t) => t.name)
        .join(' + '),
    );
  const stash = $('pointer'),
    dist = range(p, depot);
  if (dist < 1.36) stash.textContent = '';
  else {
    const angle = Math.atan2(-(depot.x - p.x), -(depot.z - p.z)) - p.yaw;
    const screenPos = view.screen(depot.x, 1.04, depot.z);
    const edge = !screenPos || screenPos[0] < 52 || screenPos[0] > innerWidth - 52;
    const side = Math.sin(angle) > 0;
    stash.style.left = (edge ? (side ? 55 : innerWidth - 55) : screenPos[0]) + 'px';
    stash.style.top =
      (edge ? innerHeight * 0.48 : clamp(screenPos[1], innerHeight * 0.22, innerHeight * 0.75)) +
      'px';
    const hint = 'Stash ' + Math.round(dist) + 'm';
    txt('pointer', edge ? (side ? '‹ ' + hint : hint + ' ›') : '↓ ' + hint);
  }
  for (const [id, el] of [...$('labels').children].entries()) {
    const r = s.players[id],
      pos = r && id !== me && view.screen(r.x, r.y + 0.38, r.z);
    if (!pos || pos[0] < 0 || pos[0] > innerWidth) {
      el.textContent = '';
      continue;
    }
    el.textContent = (voice.speaking(id) ? '• ' : '') + r.name;
    el.style.left = pos[0] + 'px';
    el.style.top = pos[1] + 'px';
    el.style.color = color(id);
  }
}
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.105, Math.max(0, (now - last) * 0.001));
  last = now;
  clock += dt;
  if (playing()) {
    read();
    if (world) {
      const p = world.players[me];
      p.input = input;
      p.reach = reach;
      lag += dt;
      while (lag >= 1 / 60) {
        world.step();
        lag -= 1 / 60;
      }
      state = world.snapshot();
      local = state.players[me];
      soundEvents();
    } else {
      if (!local.stun) walk(local, input, dt);
      netTimer -= dt;
      if (netTimer <= 0) {
        sendInput();
        netTimer = 1 / 30;
      }
      voice.update(state, me);
    }
    if (local.stun) {
      input.yaw = 0;
      input.pitch = -0.075;
    }
    if (state.result) {
      finish();
      $('red').style.opacity = 0;
    } else {
      const target = local.hand < 0 ? select(local, state.items) : -1;
      view.draw(state, me, local, clock, dt, target, false);
      hud(state, local, target);
      if (local.speed > 1 && !local.stun && clock > feet) {
        feet = clock + 0.49 / (0.6 + local.speed * 0.17);
        sfx('foot', local.duck ? 1.29 : 1);
      }
      if (state.chef.speed && range(state.chef, local) < 6 && clock > boot) {
        boot = clock + (state.chef.mode === 'chase' ? 0.273 : 0.653);
        sfx('step', 0.95 + Math.random() * 0.13);
      }
    }
  } else if (['title', 'brief', 'room', 'join'].includes(screen)) {
    $('red').style.opacity = 0;
    view.title(clock, dt);
  }
  requestAnimationFrame(tick);
}
tick(performance.now());

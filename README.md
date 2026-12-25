# Snack Stack

[Play Night Raid](https://snack-stack-virid.vercel.app/) · [Play Classic](https://snack-stack-virid.vercel.app/classic.html)

## Night Raid

The mess hall is closed. You're a raccoon in a headlamp. Get $120 of food to the green stash in 3:30. Each extra raccoon raises the target by $40. The opening move: grab the pink doughnut, then walk backwards until you hear the register.

- Carry gently. A hard collision knocks dollars off a snack. Aim higher to lift an item and back away to pull it off a table.
- Sneak under tables to break sight. Turn off your light or crouch to reduce how far the cook can see you. Sprinting and clattering tins give you away.
- Throw a can as a distraction, or land a hit to stun him. The $135 turkey is heavy enough that one player can only drag it. Grab it together to lift it.
- A catch sends you back to the stash. Lose three hearts solo and the raid ends. In co-op you sit out for six seconds and rejoin.

| Action | Desktop |
| --- | --- |
| Walk / sprint | WASD / hold Shift |
| Look | Mouse, or drag when unlocked |
| Grab / release | Click or E |
| Throw / change reach | Right click or Q / scroll wheel |
| Crouch / headlamp | C / F |
| Push to talk | Hold V after enabling proximity chat |
| Pause / room options | Esc (the clock keeps ticking online) |

On touchscreens, steer with the left stick and drag to look. Push the stick all the way to sprint. Use the buttons to grab, drop, throw, crouch, switch the lamp and talk.

**Online for 2–4 players:** choose Play online → Create room. Copy the invite or share the six-character code. The host starts the round once everyone has joined. Proximity chat is optional: both speakers and listeners must enable it in the room or pause menu. Audio is only sent while holding V or Talk; it fades with distance. The game does not save audio. Microphone access needs HTTPS or localhost.

## Classic

Raid Camp 17 solo with a raccoon buddy or play local co-op on one keyboard. Bring **5 points** of food to the glowing green bin. The burger is worth 3; everything else is worth 1. Your best time is saved in this browser for each mode.

| Action | Mint · P1 | Red · P2 |
| --- | --- | --- |
| Move | W A S D | Arrow keys |
| Grab / throw | E | Enter |
| Stack / hop off | Space | Shift |
| Pause / resume | Esc | Esc |

Stand next to your partner and press Stack to climb onto their shoulders. The bottom raccoon steers; the top one grabs the burger. If the tower starts to wobble, stop moving for a moment. Walk into the bin's glowing ring to stash your food automatically.

In solo, Red follows you and gives you a boost. You steer the whole stack. On a phone, use the stick and the Grab and Stack buttons. Co-op requires a shared keyboard.

**If the cook catches up:** face him and throw a snack to stun him. You can pick it up again after it bounces.

## Develop

Use Node.js 20+ with npm:

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:8080 in a WebGL 2 browser. Open a second window to try online co-op locally. You can also open `dist/index.html` (Night Raid solo) or `dist/classic.html` directly with the rest of `dist/` beside it. Rebuild and commit `dist/` with source changes.

- `hall.js` defines shared room geometry, pickups, sight lines and movement.
- `raid.js` runs the same fixed-step physics and cook AI in solo and on the room server. `raid.test.mjs` exercises movement, scoring, carrying and the room protocol.
- `lodge.js` renders the mess hall and first-person view. `night.js`, `night.html` and `night.css` handle input, rooms and UI.
- `api/raid.js` runs WebSocket rooms at /api/raid; `serve.mjs` serves the build and forwards upgrades locally. Rooms are temporary and use a single process's memory; a deployment, instance change or timeout can end a room. This prototype uses one Vercel region and retries joins; it has no shared room store or mid-round reconnect.
- `voice.js` handles opt-in mono proximity audio. `audio.js` synthesizes game sounds.
- `art.js` and `actors.js` supply the shared models and animation. `game.js`, `world.js`, `main.html` and `motion-study.json` belong to Classic.

Three.js, cannon-es, Lilita One and Nunito license notices ship in `dist/`.


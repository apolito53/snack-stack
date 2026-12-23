# Snack Stack

Two raccoons, one very large burger, and a cook who would like his dinner back.

Raid Camp 17 solo with a raccoon buddy or play local co-op on one keyboard. Bring **5 points** of food to the glowing green bin. The burger is worth 3; everything else is worth 1. Your best time is saved in this browser for each mode.

## Play

Download or clone the repo, then open **`dist/index.html`** in a browser with WebGL 2. Keep the other files in `dist/` beside it. No install or server is needed to play. You can also serve `dist/` as a static site.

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

Use Node.js 20 or newer with npm. From the repository root:

```sh
npm ci
npm run build
```

Reopen or refresh `dist/index.html`. The build bundles Three.js and the game with esbuild, then copies the HTML, fonts, and license notices. Run the build after editing and commit the updated `dist/` alongside the source.

- `game.js` — movement, stacking, snacks, cook behavior, scoring, input, and camera
- `actors.js` — raccoons, cook, animations, and food models
- `world.js` and `art.js` — campsite, geometry, lights, and effects
- `main.html` — title screen, menus, HUD, and touch controls
- `audio.js` — synthesized Web Audio cues
- `motion-study.json` — reference poses and timing for the shoulder jump

Three.js, Lilita One, and Nunito license notices are included in `dist/`.

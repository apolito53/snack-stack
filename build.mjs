import fs from 'node:fs';
import { build } from 'esbuild';
await build({
  entryPoints: ['game.js', 'night.js'],
  bundle: true,
  minify: true,
  legalComments: 'inline',
  outdir: 'dist',
  target: ['es2020'],
});
for (let [ff, f, w] of [
  ['lilita-one', 'show', 400],
  ['nunito', 'body', 900],
]) {
  fs.copyFileSync(
    'node_modules/@fontsource/' + ff + '/files/' + ff + '-latin-' + w + '-normal.woff2',
    'dist/' + f + '.woff2',
  );
  fs.copyFileSync('node_modules/@fontsource/' + ff + '/LICENSE', 'dist/' + f + '-license.txt');
}
fs.copyFileSync('node_modules/three/LICENSE', 'dist/three-license.txt');
fs.copyFileSync('main.html', 'dist/classic.html');
fs.copyFileSync('night.html', 'dist/index.html');
fs.copyFileSync('night.css', 'dist/night.css');
fs.copyFileSync('node_modules/cannon-es/LICENSE', 'dist/cannon-license.txt');

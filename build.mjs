import fs from 'node:fs';
import { build } from 'esbuild';
await build({
  entryPoints: ['game.js'],
  bundle: true,
  minify: true,
  legalComments: 'inline',
  outfile: 'dist/game.js',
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
fs.copyFileSync('main.html', 'dist/index.html');

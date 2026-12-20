// Builds ONE self-contained HTML file: src/index.html + src/main.js (bundled with its pixelcore engine) → OUT.
// Opens by double-click (file://), no server, no extra files.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const OUT = 'pixelcore.html';
const TAG = '<script type="module" src="main.js"></script>';

const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  write: false,
  legalComments: 'none',
});
const js = result.outputFiles[0].text;
let html = await readFile('src/index.html', 'utf8');
if (!html.includes(TAG)) throw new Error('template is missing the module script tag');
// a literal "</script" inside the bundle would end the inline script early
const safe = js.replace(/<\/script/gi, '<\\/script');
html = html.replace(TAG, () => `<script type="module">\n${safe}\n</script>`);
await writeFile(OUT, html);
console.log(`wrote ${OUT}: ${html.length} bytes`);

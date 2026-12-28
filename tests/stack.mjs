// npm i -D @napi-rs/canvas && node tests/stack.mjs [preview.png]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas');
const source = readFileSync(new URL('../plugins/jalaaapeno/skills/jalaaapeno/assets/sprite-stack.js', import.meta.url), 'base64');
const { sliceSheet, fromViews, makeRacer, drawStacks } = await import('data:text/javascript;base64,' + source);
globalThis.document = { createElement: () => createCanvas(1,1) };
const ctx = createCanvas(192, 96).getContext('2d');
function assert(ok, message) { if (!ok) throw Error(message); }
function mask(w, h, color) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, w, h);
  return c;
}
const sheet = mask(4, 4, 'red'), g = sheet.getContext('2d');
g.clearRect(2, 0, 2, 2); g.fillStyle = 'blue'; g.fillRect(0, 2, 2, 2);
const stack = sliceSheet(sheet, { width: 2, height: 2, layers: 3, pivot: [0,0] });
assert(stack.layers[1][0] === 0, 'empty middle slice');
let rejected = false;
try { sliceSheet(sheet, { width: 2, height: 2, layers: 3, first: 2 }); }
catch (e) { rejected = e instanceof RangeError; }
assert(rejected, 'reject out-of-range cells');
const flat = sliceSheet(sheet, { width: 2, height: 2, layers: 1, pivot: [0,0] });
drawStacks(ctx, [{ stack, x: 10, y: 10 }, { stack: flat, x: 10, y: 8 }], { tilt: 1 });
function rgba(x,y) { return [...ctx.getImageData(x,y,1,1).data].join(','); }
assert(rgba(10,8) === '0,0,255,255' && rgba(10,10) === '255,0,0,255' && rgba(9,10) === '0,0,0,0',
  'occlusion across objects, pivot, bottom-up order');
const front = mask(4, 2, 'red'), side = mask(3, 2, 'blue'), top = mask(4, 3, 'yellow');
top.getContext('2d').clearRect(1, 1, 1, 1);
const hull = fromViews({front, right: side, left: side, back: front, top});
assert(hull.layers.length === 2 && hull.layers.every(a => a.filter(Boolean).length === 11), 'visual hull');
const car = makeRacer();
const frames = new Set();
for (let n = 0; n <= 32; n++) {
  ctx.clearRect(0,0,192,96);
  drawStacks(ctx, [{stack: car, x: 24, y: 24, angle: n * Math.PI / 16}]);
  const data = ctx.getImageData(0,0,48,48).data;
  assert(data.every((c,i) => i % 4 !== 3 || c === 0 || c === 255), 'no partial coverage');
  const frame = data.join(',');
  if (n < 32) frames.add(frame);
  else assert(frame === [...frames][0], '360-degree return to origin');
}
assert(frames.size === 32, '32 distinct headings');
ctx.clearRect(0,0,192,96);
drawStacks(ctx, Array.from({length: 8}, (_,i) => ({
  stack: car, x: 24 + i%4*48, y: 29 + Math.floor(i/4)*48, angle: i*Math.PI/4
})));

console.log('PASS stack atlas, pivot, occlusion, visual hull, crisp alpha, 32 headings and full turn');
if (process.argv[2]) {
  const preview = createCanvas(768,384), g = preview.getContext('2d');
  g.fillStyle = '#122439'; g.fillRect(0,0,768,384);
  g.imageSmoothingEnabled = false;
  g.drawImage(ctx.canvas, 0,0,768,384);
  writeFileSync(process.argv[2], preview.toBuffer('image/png'));
}

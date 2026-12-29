// A bot plays a page along L.way(). node tools/bot.mjs <page> [max game seconds] [out folder]. Prints goals as it passes them. Exit 1 if stuck.
import { spawnSync } from 'node:child_process'; const [, , page = '1', max = '420', out = 'shots/bot' + page] = process.argv;
// THUMBS=1 plays with only what a phone has: the stick and three shapes
const js = `globalThis.thumbs=${process.env.THUMBS ? 1 : 0}; const m=await import('/src/bot.js'); return await m.play(g, ${+max});`; const r = spawnSync(process.execPath, ['tools/shot.mjs', page, out, JSON.stringify([['end', 0.05, js]]), '640x360', 'low'], { encoding: 'utf8', maxBuffer: 1e8 }); console.log((r.stdout + r.stderr).replace(/\\n/g, '\n')); process.exit(/FINISHED/.test(r.stdout) && !/THROWN/.test(r.stdout) ? 0 : 1);

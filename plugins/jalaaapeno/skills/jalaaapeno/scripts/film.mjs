// Shoots a 9:16 film inside the game and scores it. node film.mjs <index.html> <making|hype> [out.mp4] [720x1280] [fps] [--stills] [--gpu] [--tier=phone] [--only=2,5] [--guides]
// Same clock, same seed: a frame takes as long as it takes. --stills: one picture from the middle of every shot, to look before shooting. --gpu on a machine that has one.
import { installShorts } from './shorts.mjs';
import { spawn, spawnSync } from 'node:child_process'; import { createServer } from 'node:http'; import { readFile, mkdir, writeFile, rm, mkdtemp } from 'node:fs/promises'; import { existsSync } from 'node:fs'; import { extname, join, dirname, basename, resolve } from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const A = process.argv.slice(2), F = A.filter((a) => a.startsWith('--')), [file = 'index.html', name = 'hype', out = `${name}.mp4`, size = '720x1280', rate = '30'] = A.filter((a) => !a.startsWith('--')), fps = +rate, [W, H] = size.split('x').map(Number), root = resolve(dirname(file)), stills = F.includes('--stills'), only = F.find((f) => f.startsWith('--only='))?.slice(7).split(',').map(Number);
const tier = F.find(f=>f.startsWith('--tier='))?.slice(7) ?? (F.includes('--gpu')?'high':'medium')
if (!['phone','medium','high'].includes(tier) || !Number.isInteger(W) || !Number.isInteger(H) || W<2 || H<2 || W%2 || H%2 || !Number.isFinite(fps) || fps<=0) throw new Error('Invalid tier, dimensions or fps')
if (F.includes('--guides') && !stills) throw new Error('--guides is for --stills only')
let pw; for (const d of [process.cwd(), root]) try { pw = await import(pathToFileURL(createRequire(join(d, 'x.js')).resolve('playwright-core')).href); break; } catch { /* next */ } if (!pw) { console.error('MISSING playwright-core. Run: npm i playwright-core'); process.exit(2); } if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('MISSING ffmpeg'); process.exit(2); }
const exe = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p)), mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' }, three = [process.cwd(), root].map((d) => join(d, 'node_modules/three')).find(existsSync);
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), f = resolve(join(root, p)); if (!f.startsWith(root)) throw 0; r.setHeader('content-type', mime[extname(p)] ?? 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r));
const b = await (pw.default ?? pw).chromium.launch({ executablePath: exe, args: [...(F.includes('--gpu') ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), '--mute-audio'] }), k = 540 / W, page = await b.newPage({ viewport: { width: 540, height: Math.round(H * k) }, deviceScaleFactor: 1 / k }); page.on('pageerror', (e) => console.log('THROWN', e.message)); if (three) await page.route(/(cdn\.jsdelivr\.net\/npm|unpkg\.com)\/three@[^/]+\//, async (r) => { try { await r.fulfill({ body: await readFile(join(three, r.request().url().replace(/.*three@[^/]+\//, ''))), contentType: 'text/javascript' }); } catch { await r.abort(); } });
await page.goto(`http://127.0.0.1:${srv.address().port}/${basename(file)}?still&tier=${tier}`); await page.waitForFunction('window.__ready===true', null, { timeout: 180000 });
await page.evaluate(installShorts, { guides: F.includes('--guides') })
const plan = await page.evaluate(async n => {
  const custom = window.__shorts
  const G = custom ?? window.__game.game
  const f = custom ? custom.plans[n] : (await import('./films.js')).default[n]
  if (!f?.shots?.length || !f.bpm) throw new Error('Missing film plan '+n)
  for (const s of f.shots) {
    const duration = s.time * 60 / f.bpm
    if (!(Number.isFinite(duration) && duration > 0) || (s.captions ?? []).some(c=>c.end>duration+1e-6))
      throw new Error('Check shot duration and captions')
  }
  await document.fonts.ready
  if (!custom) {
    G.playing = true
    G.now2 = null
    Object.defineProperty(G, 'now', { get: () => null })
    G.lock(true)
  }
  window.__film = {
    f, i: -1, G,
    go(i, u, t, dt) {
      const s = f.shots[i]
      if (this.i !== i) {
        if (this.i >= 0) f.shots[this.i].end?.(G)
        this.i = i
        G.labels = []
        if (!custom) G.stage.style(G.stage.styleName ?? 'ps5')
        s.start?.(G)
        if (!custom) G.stage.cut()
        shortOverlay.shot(s, G.world)
        this.fresh = true
      }
      s.frame?.(G, t, u)
      if (custom) {
        custom.render(dt * (s.slow ?? 1))
        shortOverlay.frame(s.title && t > .4, custom.labels, t)
        return
      }
      __game.film(dt * (s.slow ?? 1))
      if (this.fresh) {
        this.fresh = false
        G.stage.cut()
        G.stage.render(dt)
      }
      const labels = (G.labels ?? []).map(([name, p]) => {
        const {x,y,z} = p.clone().project(G.stage.camera)
        return {name,x,y,z}
      })
      shortOverlay.frame(s.title && t > .4, labels, t)
    }
  }
  return { bpm: f.bpm, shots: f.shots.map(s => ({time:s.time,title:!!s.title})) }
}, name)
const beat = 60 / plan.bpm
await mkdir(dirname(out), { recursive: true })
const dir = stills ? `${out}.frames` : await mkdtemp(`${out}.frames-`)
if (stills) await mkdir(dir, { recursive: true })
 const cuts = []; let T = 0; for (const s of plan.shots) { cuts.push(T); T += s.time * beat; }
if (stills) {
  let count = 0
  for (let i=0; i<plan.shots.length; i++) {
    const steps = Math.max(1, Math.round((cuts[i] + plan.shots[i].time * beat) * fps) - Math.round(cuts[i] * fps))
    const wanted = !only || only.includes(i)
    const mid = Math.floor(steps * .55)
    // Preserve inputs, transitions and timeline even on skipped shots.
    const advance = (from, to, paint) => page.evaluate(([i,steps,from,to,paint,fps]) => {
      const stage = window.__shorts ? null : window.__game.stage, draw = stage?.render
      try {
        for (let j=from; j<to; j++) {
          if (stage) stage.render = paint && j>=to-2 ? draw : () => {}
          __film.go(i, j/steps, j/fps, 1/fps)
        }
      } finally { if (stage) stage.render = draw }
    }, [i,steps,from,to,paint,fps])
    await advance(0,mid+1,wanted)
    if (wanted) {
      await page.screenshot({path:join(dir,String(i).padStart(2,'0')+'.jpg'),type:'jpeg',quality:88,timeout:120000})
      count++
    }
    await advance(mid+1,steps,false)
  }
  console.log(count+' stills in '+dir+', film would be '+T.toFixed(1)+' s, '+Math.round(T*fps)+' frames')
  await b.close()
  srv.close()
  process.exit(0)
}
// the score: kick, low hits on the cuts, a riser into the name. Made here, so nothing to license
const SR = 44100, L = new Float32Array(Math.ceil((T + 1.2) * SR)); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1, add = (t, d, fn) => { const o = Math.floor(t * SR), n = Math.floor(d * SR); for (let i = Math.max(0,-o); i < n && o + i < L.length; i++) L[o + i] += fn(i / SR, i / n); }, rise = cuts.at(-1), hot = name === 'hype'; for (let t = hot ? beat * 4 : 0; t < rise - beat; t += beat) { add(t, 0.28, (x) => Math.sin(6.283 * (48 * x + 9 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 13) * 0.75); if (hot) for (const h of [0.5, 0.75]) add(t + beat * h, 0.05, (x) => rnd() * Math.exp(-x * 90) * 0.13); const f = [55, 55, 65.4, 49][Math.floor(t / beat / 4) % 4]; for (let q = 0; q < 2; q++) add(t + (q * beat) / 2, beat / 2, (x, u) => Math.tanh(2.6 * Math.sin(6.283 * f * x) + 0.8 * Math.sin(6.283 * f * 2.005 * x)) * (1 - u) * 0.2); } cuts.forEach((t, i) => { add(t, 1.3, (x) => (Math.sin(6.283 * (36 * x + 6 * (1 - Math.exp(-x * 8)))) * 0.75 + rnd() * Math.exp(-x * 26) * 0.4) * Math.exp(-x * 3.2) * (i === cuts.length - 1 ? 1.15 : 0.5)); }); let lp = 0; add(rise - beat * 4, beat * 4, (x, u) => { lp += (rnd() - lp) * (0.02 + u * u * 0.5); return lp * u * u * 0.6 + Math.sin(6.283 * (110 * x + 120 * x * x)) * u * u * 0.1; }); for (const [f, g] of [[110, 0.17], [164.8, 0.13], [220, 0.1], [261.6, 0.07]]) add(rise, T - rise + 1, (x, u) => (Math.sin(6.283 * f * x) + 0.4 * Math.sin(6.283 * f * 1.004 * x)) * Math.min(1, x * 5) * (1 - u) * g); if (hot) add(0, beat * 4, (x, u) => Math.sin(6.283 * 55 * x) * Math.sin(3.1416 * u) * 0.24);
const wav = Buffer.alloc(44 + L.length * 2); wav.write('RIFF', 0); wav.writeUInt32LE(36 + L.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(L.length * 2, 40); for (let i = 0; i < L.length; i++) wav.writeInt16LE(Math.round(Math.tanh(L[i] * 1.05) * 30000), 44 + i * 2); await writeFile(`${dir}/score.wav`, wav);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-i', `${dir}/score.wav`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', `scale=${W}:${H}:out_color_matrix=bt709,format=yuv420p`, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] }); const t0 = Date.now(); let n = 0; const all = Math.round(T * fps);
for (let i = 0; i < plan.shots.length; i++) { const a = Math.round(cuts[i] * fps), z = Math.round((cuts[i] + plan.shots[i].time * beat) * fps); for (let j = a; j < z; j++) { await page.evaluate(([i, u, t, dt]) => __film.go(i, u, t, dt), [i, (j - a) / (z - a), (j - a) / fps, 1 / fps]); const s = await page.screenshot({ type: 'jpeg', quality: 92, timeout: 120000 }); if (!ff.stdin.write(s)) await new Promise((r) => ff.stdin.once('drain', r)); if (++n % 60 === 0) console.log(`${n}/${all} frames, ${((Date.now() - t0) / 1000 / n).toFixed(2)} s each`); } } ff.stdin.end(); const code = await new Promise((r) => ff.on('close', r)); if (code !== 0) throw new Error('ffmpeg failed: '+code); await rm(dir, { recursive:true, force:true }); await b.close(); srv.close(); console.log(`${out}: ${T.toFixed(1)} s, ${W}x${H}, ${fps} fps`);

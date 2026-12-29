// Capture inside the game. See references/shorts.md. node film.mjs <index.html> <making|hype> [out.mp4] [720x1280] [fps] [--stills] [--gpu] [--tier=phone] [--only=2,5] [--guides] [--clean] [--mix=path.wav] [--release] [--insert]
// Same clock, same seed: a frame takes as long as it takes. --stills: one picture from the middle of every shot, to look before shooting. --gpu on a machine that has one.
import { once } from 'node:events'
import { installShorts } from './shorts.mjs';
import { cuts as launchCuts } from './launch.mjs'
import { inspectMovie } from './movie.mjs'
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { appendFile, readFile, mkdir, rename, writeFile, rm, mkdtemp } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join, dirname, basename, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url';
const A = process.argv.slice(2), F = A.filter((a) => a.startsWith('--'))
const [file = 'index.html', name = 'hype', out = `${name}.mp4`, size = '720x1280', rate = '30'] = A.filter((a) => !a.startsWith('--'))
const fps = +rate, [W, H] = size.split('x').map(Number), root = resolve(dirname(file))
const stills = F.includes('--stills'), only = F.find((f) => f.startsWith('--only='))?.slice(7).split(',').map(Number);
const clean = F.includes('--clean'), release = F.includes('--release'), temp = F.includes('--temp-score')
const insert = F.includes('--insert')
if (insert && name!=='making') throw Error('Use --insert only for a standalone making demonstration')
const commercial = release && name === 'hype'
const limit = launchCuts.commercial.max
const mix = F.find(x => x.startsWith('--mix='))?.slice(6)
if (release && (clean || temp || stills || !mix)) throw new Error('Release needs --mix=final.wav and a full encode without --clean or --temp-score')
if (temp && (mix || clean)) throw new Error('Choose one preview audio source')
if (mix && (!existsSync(mix) || resolve(mix) === resolve(out))) throw new Error('Use a separate existing mix file')
const tier = F.find(f=>f.startsWith('--tier='))?.slice(7) ?? (F.includes('--gpu')?'high':'medium')
if (!['phone','medium','high'].includes(tier) || !Number.isInteger(W) || !Number.isInteger(H) || W<2 || H<2 || W%2 || H%2 || !Number.isFinite(fps) || fps<=0) throw new Error('Invalid tier, dimensions or fps')
if (F.includes('--guides') && (!stills || clean)) throw new Error('Use --guides with --stills and without --clean')
let pw
for (const d of [process.cwd(),root]) {
  try {
    pw = await import(pathToFileURL(createRequire(join(d,'x.js')).resolve('playwright-core')).href)
    break
  } catch { /* try the next directory */ }
}
if (!pw) throw new Error('Missing playwright-core. Run npm i playwright-core')
if (spawnSync('ffmpeg',['-version']).status !== 0) throw new Error('Missing ffmpeg')
const exe = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p && existsSync(p))
const mime = {
  '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.json':'application/json',
  '.glb':'model/gltf-binary', '.png':'image/png', '.jpg':'image/jpeg', '.mp3':'audio/mpeg'
}
const three = [process.cwd(),root].map(d=>join(d,'node_modules/three')).find(existsSync)
const srv = createServer(async (q,r) => {
  try {
    const p = decodeURIComponent(q.url.split('?')[0]), f = resolve(join(root,p))
    if (!f.startsWith(join(root,'/'))) throw new Error('Outside game directory')
    r.setHeader('content-type',mime[extname(p)] ?? 'application/octet-stream')
    r.end(await readFile(f))
  } catch {
    r.statusCode=404
    r.end()
  }
}).listen(0,'127.0.0.1')
await once(srv,'listening')
const args = F.includes('--gpu') ? ['--ignore-gpu-blocklist','--enable-gpu']
  : ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
let b, tempDir, encoder
try {
  b = await (pw.default ?? pw).chromium.launch({executablePath:exe, args:[...args,'--mute-audio']})
  const k = 540 / W
  const page = await b.newPage({viewport:{width:540,height:Math.round(H*k)},deviceScaleFactor:1/k})
  if (three) await page.route(/(cdn\.jsdelivr\.net\/npm|unpkg\.com)\/three@[^/]+\//, async r=>{
    const path = r.request().url().replace(/.*three@[^/]+\//,'')
    try {
      await r.fulfill({body:await readFile(join(three,path)),contentType:'text/javascript'})
    } catch { await r.abort() }
  })
  const errors = []
  page.on('pageerror', e => {
    console.error('THROWN',e.message)
    errors.push(e.message)
  })
  await page.goto(`http://127.0.0.1:${srv.address().port}/${basename(file)}?still&tier=${tier}`, {waitUntil:'commit',timeout:180000})
  await page.waitForFunction('window.__ready===true', null, { timeout: 180000 });
  await page.evaluate(installShorts, { guides: F.includes('--guides') })
  if (clean) await page.addStyleTag({content:'#shorts { visibility:hidden !important }'})
  const plan = await page.evaluate(async ({n, release, insert, capture, fps}) => {
    const custom = window.__shorts
    const G = custom ?? window.__game.game
    const f = custom ? custom.plans[n] : (await import('./films.js')).default[n]
    if (!f?.shots?.length || !Number.isFinite(f.bpm) || f.bpm<=0) throw new Error('Missing film plan '+n)
    const takes = f.shots.filter(s => s.gameplay === true)
    if (release && (!insert || takes.length) && !takes.some(s => typeof s.verify === 'function'))
      throw new Error('Show a normal player take with gameplay: true and verify(G) for the payoff')
    for (const s of f.shots) {
      if (s.gameplay && (s.title || (s.slow ?? 1) !== 1))
        throw new Error('Keep titles and speed changes out of gameplay takes')
      if (s.slow != null && (!Number.isFinite(s.slow) || s.slow <= 0))
        throw new Error('Shot speed must be positive')
      if (release) for (const line of [s,...(s.captions ?? [])]) {
        if ([line.text,line.note].filter(Boolean).join(' ').trim().split(/\s+/).length > 6)
          throw new Error('Shorten trailer copy to six words per caption')
      }
      const duration = s.time * 60 / f.bpm
      if (!(Number.isFinite(duration) && duration * fps >= 1 - 1e-6) || (s.captions ?? []).some(c=>c.end>duration+1e-6))
        throw new Error('Check shot duration and captions')
    }
    await document.fonts.ready
    const cues = []
    let clock = 0
    if (capture && !custom && G.ears?.play) {
      // Record events in presentation time. Rendering can run far below real time.
      const play = G.ears.play
      G.ears.play = function(options) {
        if (window.__film?.active) cues.push([clock, {...options}])
        return play.call(this, options)
      }
    }
    function checkCamera(s,i) {
      if (s.gameplay && !custom && (G.shot || G.free || G.locked || !G.playing || G.paused))
        throw new Error('Shot '+i+' left normal play. Check camera and input locks')
    }
    window.__film = {
      f, i: -1, G, cues, frameIndex: 0,
      finish() {
        const shot = f.shots[this.i]
        if (shot.verify && shot.verify(G) !== true) throw new Error('Gameplay payoff missing in shot '+this.i)
        shot.end?.(G)
      },
      go(i, u, t, dt) {
        this.active = true
        clock = this.frameIndex++ / fps
        try { this.draw(i, u, t, dt) } finally { this.active = false }
      },
      draw(i, u, t, dt) {
        const s = f.shots[i]
        if (this.i !== i) {
          if (this.i >= 0) this.finish()
          // Lock only staged breakdowns. Return control before the next take's start check.
          if (!custom && n === 'making') {
            const staged = this.i >= 0 && !f.shots[this.i].gameplay
            if (!staged && !s.gameplay) G.lock(true)
            if (staged && s.gameplay) {
              G.shot = null
              G.lock(false)
            }
          }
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
        checkCamera(s,i)
        __game.film(dt * (s.slow ?? 1))
        checkCamera(s,i)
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
    return { bpm: f.bpm, shots: f.shots.map(s => ({time:s.time,title:!!s.title,gameplay:s.gameplay === true,verified:typeof s.verify === 'function'})) }
  }, { n:name, release, insert, fps, capture:!stills && !mix && !temp && name==='hype' })
  const beat = 60 / plan.bpm
  await mkdir(dirname(out), { recursive: true })
  if (!stills) tempDir = await mkdtemp(`${out}.frames-`)
  const dir = tempDir ?? `${out}.frames`
  if (stills) await mkdir(dir, { recursive: true })
  const cuts = []
  let T = 0, gameplayFrames = 0
  for (const [i,s] of plan.shots.entries()) {
    cuts.push(T)
    const a = Math.round(T*fps)
    T += s.time * beat
    const z = Math.round(T*fps)
    if (s.gameplay) gameplayFrames += z-a
    console.log(`Shot ${i} ${(a/fps).toFixed(2)}–${(z/fps).toFixed(2)}s ${s.gameplay?'player':s.title?'title':'other'}${s.verified?' + state check':''}`)
  }
  const all = Math.round(T * fps), seconds = all / fps
  console.log('Declared gameplay:', gameplayFrames, 'of', all, 'frames')
  // Check the actual frame count. Rounding a 30s plan at fractional fps can add time.
  if (commercial && seconds > limit)
    throw new Error('Commercial exceeds '+limit+'s at '+fps+' fps. Shorten the cut before encoding.')
  if (commercial && gameplayFrames * 2 < all)
    throw new Error('Keep at least half the commercial in the normal player view')
  if (mix) {
    const probe = spawnSync('ffprobe', ['-v','error','-select_streams','a:0','-show_entries','stream=duration','-of','csv=p=0',resolve(mix)], {encoding:'utf8'})
    if (probe.status !== 0 || !(Number(probe.stdout) >= seconds-0.001 && Number(probe.stdout)>0))
      throw new Error('Use ffprobe and a mix with an audio stream covering '+seconds.toFixed(3)+' seconds')
  }
  async function finishShots() {
    await page.evaluate(() => window.__film.finish())
    if (errors.length) throw new Error(errors.join('\n'))
  }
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
    await finishShots()
    console.log(count+' stills in '+dir+', film would be '+T.toFixed(1)+' s, '+Math.round(T*fps)+' frames')
  } else {
    let sound = mix ? ['-i',resolve(mix)] : []
    if (temp || (name==='making' && !mix && !clean)) {
      console.warn('Temporary timing score only. Use --mix=final.wav for delivery.')
      // the score: kick, low hits on the cuts, a riser into the name. Made here, so nothing to license
      const SR = 44100, L = new Float32Array(Math.ceil((T + 1.2) * SR)); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1, add = (t, d, fn) => { const o = Math.floor(t * SR), n = Math.floor(d * SR); for (let i = Math.max(0,-o); i < n && o + i < L.length; i++) L[o + i] += fn(i / SR, i / n); }, rise = cuts.at(-1), hot = name === 'hype'; for (let t = hot ? beat * 4 : 0; t < rise - beat; t += beat) { add(t, 0.28, (x) => Math.sin(6.283 * (48 * x + 9 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 13) * 0.75); if (hot) for (const h of [0.5, 0.75]) add(t + beat * h, 0.05, (x) => rnd() * Math.exp(-x * 90) * 0.13); const f = [55, 55, 65.4, 49][Math.floor(t / beat / 4) % 4]; for (let q = 0; q < 2; q++) add(t + (q * beat) / 2, beat / 2, (x, u) => Math.tanh(2.6 * Math.sin(6.283 * f * x) + 0.8 * Math.sin(6.283 * f * 2.005 * x)) * (1 - u) * 0.2); } cuts.forEach((t, i) => { add(t, 1.3, (x) => (Math.sin(6.283 * (36 * x + 6 * (1 - Math.exp(-x * 8)))) * 0.75 + rnd() * Math.exp(-x * 26) * 0.4) * Math.exp(-x * 3.2) * (i === cuts.length - 1 ? 1.15 : 0.5)); }); let lp = 0; add(rise - beat * 4, beat * 4, (x, u) => { lp += (rnd() - lp) * (0.02 + u * u * 0.5); return lp * u * u * 0.6 + Math.sin(6.283 * (110 * x + 120 * x * x)) * u * u * 0.1; }); for (const [f, g] of [[110, 0.17], [164.8, 0.13], [220, 0.1], [261.6, 0.07]]) add(rise, T - rise + 1, (x, u) => (Math.sin(6.283 * f * x) + 0.4 * Math.sin(6.283 * f * 1.004 * x)) * Math.min(1, x * 5) * (1 - u) * g); if (hot) add(0, beat * 4, (x, u) => Math.sin(6.283 * 55 * x) * Math.sin(3.1416 * u) * 0.24);
      const wav = Buffer.alloc(44 + L.length * 2); wav.write('RIFF', 0); wav.writeUInt32LE(36 + L.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(L.length * 2, 40); for (let i = 0; i < L.length; i++) wav.writeInt16LE(Math.round(Math.tanh(L[i] * 1.05) * 30000), 44 + i * 2); await writeFile(`${dir}/score.wav`, wav);
      sound = ['-i', join(dir,'score.wav')]
    }
    const video = join(dir,'video.mp4')
    encoder = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',String(fps),'-i','-',
      '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-vf',
      `scale=${W}:${H}:out_color_matrix=bt709,format=yuv420p`, video], { stdio:['pipe','inherit','inherit'] })
    const done = once(encoder,'close')
    let failed
    encoder.stdin.on('error', err => { failed = err })
    const t0 = Date.now()
    for (let i=0; i<plan.shots.length; i++) {
      const a = Math.round(cuts[i]*fps), z = Math.round((cuts[i+1] ?? T)*fps)
      for (let j=a; j<z; j++) {
        await page.evaluate(([i,u,t,dt]) => __film.go(i,u,t,dt), [i,(j-a)/(z-a),(j-a)/fps,1/fps])
        const frame = await page.screenshot({type:'jpeg',quality:92,timeout:120000})
        if (failed || encoder.exitCode !== null) throw failed ?? new Error('ffmpeg ended early')
        if (!encoder.stdin.write(frame)) await once(encoder.stdin,'drain')
        if ((j+1)%60===0) console.log(`${j+1}/${all} frames, ${((Date.now()-t0)/1000/(j+1)).toFixed(2)} s each`)
      }
    }
    encoder.stdin.end()
    await finishShots()
    if ((await done)[0] !== 0 || failed) throw failed ?? new Error('ffmpeg failed')
    if (!sound.length && name === 'hype') {
      const pcm = join(dir,'events.pcm')
      await page.exposeFunction('__saveStereo', data => appendFile(pcm,Buffer.from(data,'base64')))
      const count = await page.evaluate(async seconds => {
        const {G,cues} = window.__film
        if (!cues.length) return 0
        const c = new OfflineAudioContext(2, Math.ceil(seconds*48000), 48000)
        const out = c.createGain(), limiter = c.createDynamicsCompressor()
        out.gain.value = G.ears.vol ?? .7
        out.connect(limiter).connect(c.destination)
        const noiseBuf = c.createBuffer(1,96000,48000), noise = noiseBuf.getChannelData(0)
        for (let i=0; i<noise.length; i++) noise[i] = Math.random()*2-1
        const ears = {c, out, noiseBuf}
        for (const [time,options] of cues) __game.K.Ears.prototype.play.call(ears,options,time)
        const rendered = await c.startRendering(), l=rendered.getChannelData(0), r=rendered.getChannelData(1)
        for (let i=0; i<l.length; i+=8192) {
          const chunk = new Int16Array(2*Math.min(8192,l.length-i))
          for (let j=0; j<chunk.length; j++) {
            const sample = (j%2 ? r : l)[i+(j>>1)]
            chunk[j] = Math.round(Math.max(-1,Math.min(1,sample))*32767)
          }
          await window.__saveStereo(btoa(String.fromCharCode(...new Uint8Array(chunk.buffer))))
        }
        return cues.length
      },seconds)
      if (count) {
        sound = ['-f','s16le','-ar','48000','-ac','2','-i',pcm]
        console.log(count,'game sound events. Preview omits streaming audio, dialogue tracks and ambience.')
      }
    }
    if (!sound.length) console.warn('Silent preview. Supply --mix=final.wav to include game audio.')
    const audioArgs = sound.length ? [...sound,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k','-af','apad','-t',String(seconds)] : ['-an']
    // Stage release ads until the mux passes, including the actual mix and container end.
    const destination = commercial ? join(dir,'commercial'+extname(out)) : out
    const mux = spawnSync('ffmpeg',['-y','-loglevel','error','-i',video,...audioArgs,'-c:v','copy','-movflags','+faststart',destination],{stdio:'inherit'})
    if (mux.status !== 0) throw new Error('Could not mux movie')
    if (commercial) {
      const { runtime } = inspectMovie(destination)
      if (runtime > limit) throw new Error('Encoded commercial exceeds '+limit+'s. Check the last frame and mix tail.')
      await rename(destination, out)
    }
    console.log(`${out}: ${seconds.toFixed(2)} s, ${W}x${H}, ${fps} fps. Inspect the actual encode.`)
  }
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill()
  await b?.close()
  srv.close()
  if (tempDir) await rm(tempDir, {recursive:true,force:true})
}

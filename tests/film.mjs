// Exercise the real browser capture and encoder without constructing a WebGL scene.
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'

const skill = resolve('plugins/jalaaapeno/skills/jalaaapeno')
const importMap = readFileSync(join(skill, 'assets/index.html'), 'utf8')
  .match(/<script type="importmap">.*?<\/script>/s)[0]
const dir = mkdtempSync(join(tmpdir(), 'film-test-'))
const index = join(dir, 'index.html'), mix = join(dir, 'test.wav')
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', ...args])

function capture(name, change, flags, failure, plan = 'hype', fps = '8') {
  const path = join(dir, name + '.mp4')
  writeFileSync(join(dir, 'films.js'), `
    const intro = {time: .25, text: 'Look up'}
    const action = {time: .75, gameplay: true, verify: G => G.hit && G.frames === 8}
    ${change}
    export default {${plan}: {bpm: 60, shots: [intro, action]}}
  `)
  const r = spawnSync(process.execPath, [join(skill, 'scripts/film.mjs'), index, plan,
    path, '180x320', fps, ...flags], {encoding: 'utf8', timeout: 60000})
  if (r.error) throw r.error
  if (failure) {
    assert.notEqual(r.status, 0, name)
    assert.match(r.stderr, failure)
    assert(!existsSync(path), 'Rejected movie published: ' + name)
  } else {
    assert.equal(r.status, 0, r.stdout + r.stderr)
    assert.equal(r.stdout.includes('THROWN'), false, r.stdout)
    assert.match(r.stdout, /Declared gameplay: 6 of 8 frames/)
  }
  return path
}

function inspect(path, clean) {
  const {streams} = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path]))
  assert.deepEqual(streams.map(s => s.codec_type), ['video', 'audio'])
  assert.equal(+streams[0].nb_frames, 8)
  for (const s of streams) assert(Math.abs(+s.duration - 1) < .025, s.duration)
  const pixels = ffmpeg('-i', path, '-pix_fmt', 'gray', '-f', 'rawvideo', '-')
  const bright = (frame, top, bottom) => pixels.subarray((frame*320 + top)*180,
    (frame*320 + bottom)*180).some(x => x > 128)
  for (let i = 0; i < 8; i++) {
    assert.equal(bright(i, 0, 208), !clean, 'caption or projected label at frame ' + i)
    assert.equal(bright(i, 260, 320), i === 4, 'visual hit at frame ' + i)
  }
  // Preview uses the halfway in-game event. The supplied mix has an earlier burst.
  const pcm = ffmpeg('-i', path, '-ac', '1', '-ar', '48000', '-f', 's16le', '-')
  const at = clean ? .5 : .125
  let peak = 0, other = 0
  for (let i = 0; i < pcm.length; i += 2) {
    const sample = Math.abs(pcm.readInt16LE(i)), t = i / 96000
    if (t >= at - .015 && t < at + .075) peak = Math.max(peak, sample)
    else other = Math.max(other, sample)
  }
  assert(peak > 500 && other < peak * .1, `Expected burst at ${at}s: peak ${peak}, elsewhere ${other}`)
}

try {
  copyFileSync(join(skill, 'assets/kit.js'), join(dir, 'kit.js'))
  writeFileSync(index, `<!doctype html>${importMap}
    <body style="background:black"><div style="position:fixed;inset:80% 0 0"></div>
    <script type="module">
    import * as K from './kit.js'
    const stage = {style(){}, cut(){}, render(){}, camera:new K.THREE.PerspectiveCamera()}
    const game = {stage, world:{name:'Test'}, playing:true, frames:0, ears:new K.Ears(),
      lock(on) {this.locked = on}}
    window.__game = {K, game, stage, film() {
      game.labels = [['Target',new K.THREE.Vector3(0,0,-2)]]
      const hit = game.frames++ === 4
      document.querySelector('div').style.background = hit ? 'white' : 'black'
      if (hit) {
        game.hit = true
        game.ears.play({tone:0, noise:1, cut:3000, gain:1, time:.065})
      }
    }}
    window.__ready = true
    </script>`)
  ffmpeg('-f', 'lavfi', '-i', 'anoisesrc=d=0.04:r=48000:a=0.3:s=23',
    '-af', 'adelay=125,apad', '-t', '1.25', mix)
  const short = join(dir, 'short.wav')
  ffmpeg('-i', mix, '-t', '0.95', short)
  const release = ['--release', '--mix=' + mix]
  inspect(capture('clean', '', ['--clean']), true)
  inspect(capture('release', '', release), false)
  inspect(capture('making', `
    intro.start = G => { G.shot = {} }
    intro.verify = G => G.locked
    action.start = G => { if (G.locked || G.shot) throw Error('Staged camera still active') }
  `, release, null, 'making'), false)
  capture('making-copy', "intro.note = 'three four five six seven'", release, /six words/, 'making')
  capture('making-verify', 'delete action.verify', release, /normal player take/, 'making')
  capture('making-all-staged', 'delete action.gameplay', release, /normal player take/, 'making')
  capture('insert-hype', '', [...release,'--insert'], /standalone making/)
  capture('making-camera', 'action.frame = G => G.lock(true)', release, /left normal play/, 'making')

  // A standalone technical insert can still be encoded without a gameplay take.
  const stackMix = join(dir, 'stack.wav')
  ffmpeg('-i', mix, '-af', 'apad', '-t', '4', stackMix)
  const stack = execFileSync(process.execPath, [join(skill, 'scripts/film.mjs'),
    join(skill, 'assets/stack.html'), 'making', join(dir, 'stack.mp4'), '180x320', '2',
    '--release', '--insert', '--mix=' + stackMix], {encoding:'utf8', timeout:60000})
  assert.match(stack, /Declared gameplay: 0 of 8 frames/)
  capture('short', '', ['--release', '--mix=' + short], /audio stream covering/)
  capture('extra-frame', 'intro.time = 10; action.time = 20.125', release, /Commercial exceeds 30s/)
  capture('rounded-over', 'intro.time = 10; action.time = 20', release, /Commercial exceeds 30s/, 'hype', '7.99')
  capture('too-little-play', 'intro.time = .75; action.time = .25', release, /half the commercial/)
  capture('no-play', 'delete action.gameplay', release, /normal player take/)
  capture('no-check', 'delete action.verify', release, /normal player take/)
  capture('slow', 'action.slow = .5', release, /speed changes/)
  capture('camera', 'action.frame = G => {G.shot = {}}', release, /left normal play/)
  capture('paused', 'action.frame = G => {G.paused = true}', release, /left normal play/)
  capture('too-long', "action.text = 'one two three four five six seven'", release, /six words/)
  capture('no-mix', '', ['--release'], /Release needs/)
  capture('first', 'intro.gameplay = true; intro.verify = () => false', release, /payoff missing in shot 0/)
  capture('last', 'action.verify = () => false', release, /payoff missing in shot 1/)
  console.log('Film passed: clean preview, cue sync, release mix, commercial cap, gameplay in both cuts and standalone stack')
} finally {
  rmSync(dir, {recursive:true, force:true})
}

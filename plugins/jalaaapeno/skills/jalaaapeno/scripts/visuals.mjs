// Render a fixed scene twice, then remove each visual effect separately.
// Run from the project with three@0.170.0 and playwright-core installed.
// node <skill>/scripts/visuals.mjs [new-output-directory]
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(resolve('package.json'))
const { chromium } = require('playwright-core')
const three = dirname(dirname(require.resolve('three')))
const kit = fileURLToPath(new URL('../assets/kit.js', import.meta.url))
const output = process.argv[2]
const executablePath = process.env.CHROME || [
  '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(p => existsSync(p))
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({viewport: {width: 640, height: 360}})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  // Serve only the kit and its local Three.js imports. No project or network inputs.
  await page.route('**/*', route => {
    const {origin, pathname} = new URL(route.request().url())
    if (origin !== 'http://localhost') return route.abort()
    if (pathname === '/') return route.fulfill({contentType:'text/html', body:
      '<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><canvas></canvas>'})
    if (pathname === '/kit.js') return route.fulfill({path:kit})
    if (/^\/(build|examples\/jsm)\/[\w/-]+(?:\.module)?\.js$/.test(pathname))
      return route.fulfill({path:join(three, pathname)})
    return route.abort()
  })
  await page.goto('http://localhost/')
  const {stats, images} = await page.evaluate(async save => {
    const K = await import('/kit.js'), T = K.THREE
    const canvas = document.querySelector('canvas')
    const stage = new K.Stage(canvas, {tier:'phone'}).style('ps5')
    stage.setSky({hour:16.9, turn:1.07, cover:.16})
    stage.camera.position.set(0,3.7,9)
    stage.camera.lookAt(0,1,0)
    stage.shadowSize = 10
    stage.shutter = stage.grade.grain = 0
    const floor = new T.Mesh(new T.PlaneGeometry(80,80), K.surface('concrete', {world:true}))
    floor.rotation.x = -Math.PI/2
    floor.receiveShadow = true
    const batches = new T.Group(), singles = new T.Group()
    // A slotted wall casts narrow bands through the haze behind the test pieces.
    const wall = new T.Mesh(K.mergeGeometries(Array.from({length:15}, (_,i) =>
      K.block(.64,6,.65,.04).translate((i-7)*2,3,-5))),floor.material)
    wall.castShadow = true
    stage.scene.add(floor, wall, batches, singles)

    // Twelve different silhouettes, defined as radius/height pairs in metres.
    const profiles = {
      bowl:    [.16,0, .17,.08, .32,.18, .4,.35, .36,.35, .28,.2, 0,.1],
      spool:   [.36,0, .36,.09, .19,.1, .19,.5, .36,.51, .36,.6, 0,.6],
      jug:     [.22,0, .35,.34, .3,.5, .12,.6, .12,.75, .16,.78, 0,.78],
      bell:    [.4,0, .4,.06, .31,.12, .22,.48, .15,.54, .06,.55, .05,.64, 0,.64],
      bottle:  [.21,0, .22,.52, .09,.67, .09,.88, .12,.89, .12,.95, 0,.95],
      chalice: [.24,0, .24,.05, .07,.12, .07,.38, .3,.55, .31,.74, .28,.74, 0,.5],
      urn:     [.22,0, .12,.14, .34,.39, .36,.55, .19,.71, .3,.8, 0,.8],
      cone:    [.34,0, .34,.07, .27,.08, .06,.7, 0,.7],
      drum:    [.32,0, .33,.1, .36,.34, .33,.58, .32,.68, 0,.68],
      pedestal:[.36,0, .36,.11, .22,.2, .19,.85, .33,.9, .33,1, 0,1],
      lamp:    [.24,0, .14,.15, .08,.43, .36,.45, .2,.8, 0,.8],
      vase:    [.13,0, .31,.36, .29,.6, .15,.85, .21,1.1, .17,1.1, 0,.86]
    }
    const materials = [K.surface('metal',{world:true}), K.surface('paint',{world:true,tint:'#207477'}),
      K.surface('paint',{world:true,tint:'#cf5325'}), K.surface('wood',{world:true})]
    const random = K.rng(35)
    for (const [i, profile] of Object.values(profiles).entries()) {
      const points = []
      for (let j=0; j<profile.length; j+=2) points.push(new T.Vector2(profile[j],profile[j+1]))
      const geometry = new T.LatheGeometry(points,32)
      const spots = Array.from({length:4}, (_,row) => ({
        x: ((i + row*5)%12 - 5.5)*.94, y:0, z:2.1 - row*1.5, size:.9+random()*.2
      }))
      const batch = K.scatter(geometry, materials[i%4], spots)
      batches.add(batch)
      for (let j=0; j<batch.count; j++) {
        const mesh = new T.Mesh(geometry, batch.material)
        batch.getMatrixAt(j,mesh.matrix)
        mesh.matrixAutoUpdate = false
        mesh.castShadow = mesh.receiveShadow = true
        singles.add(mesh)
      }
    }
    const puffs = new K.Puffs(stage,64)
    puffs.emit(new T.Vector3(-.3,.12,2.9), {n:32, speed:1.5, size:.25, life:1, alpha:.4})
    for (let i=0; i<15; i++) puffs.update(1/60)
    const gl = stage.gl.getContext()
    const gray = new T.MeshStandardMaterial({color:0x999999,roughness:1})
    const originals = batches.children.map(m => m.material)
    const stats = {models:batches.children.length, instances:singles.children.length, calls:{}, changedPixels:{}}
    const images = {}
    let reference
    singles.visible = false
    stage.render() // Settle the meter once, then freeze exposure, particles and camera.
    stage.adapt = 0
    for (const view of ['full','individual','clay','no-shadows','no-dust','no-shafts','neutral']) {
      batches.visible = view !== 'individual'
      singles.visible = !batches.visible
      batches.children.forEach((m,i) => { m.material = view === 'clay' ? gray : originals[i] })
      floor.receiveShadow = view !== 'no-shadows'
      for (const m of batches.children) m.receiveShadow = floor.receiveShadow
      puffs.mesh.visible = view !== 'no-dust'
      stage.fog.dust = view === 'no-shafts' ? 0 : stage.look.dust
      stage.grade.saturation = view === 'neutral' ? 1 : stage.look.saturation
      stage.grade.contrast = view === 'neutral' ? 1 : stage.look.contrast
      stage.cam.frame.value = 1
      stage.render()
      stats.calls[view] = stage.gl.info.render.calls
      stage.gl.setRenderTarget(null) // Read the finished canvas, not the floating-point scene target.
      const pixels = new Uint8Array(canvas.width*canvas.height*4)
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('WebGL failure in '+view)
      if (!reference) reference = pixels
      else {
        let changed = 0
        for (let i=0; i<pixels.length; i+=4) {
          for (let j=i; j<i+3; j++) if (Math.abs(reference[j]-pixels[j])>3) { changed++; break }
        }
        stats.changedPixels[view] = changed
      }
      if (save) images[view] = canvas.toDataURL().split(',')[1]
    }
    return {stats, images}
  }, Boolean(output))
  console.log(JSON.stringify(stats, null, 2))
  if (output) {
    await mkdir(output)
    for (const [view,data] of Object.entries(images)) await writeFile(join(output,view+'.png'),Buffer.from(data,'base64'))
  }
  assert.deepEqual(errors,[])
  assert.equal(stats.models,12)
  assert.equal(stats.instances,48)
  assert(stats.calls.full < stats.calls.individual, 'Instancing did not reduce draw calls')
  for (const [view,n] of Object.entries(stats.changedPixels)) {
    if (view === 'individual') assert(n < 640*360*.005, 'Instancing changed the image')
    else assert(n > 50, 'No visible change for '+view)
  }
  console.log('All six rendering checks passed on the fixed scene.')
} finally {
  await browser.close()
}

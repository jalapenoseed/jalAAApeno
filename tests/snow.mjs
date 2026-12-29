// Compare actual Three.js draws with each snow layer switched individually.
// Serve a closed set of local files through Playwright. No CDN or game input.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const executablePath = process.env.CHROME || [
  '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(p => existsSync(p))
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport:{ width:512, height:320 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({contentType:'text/html', body:
      '<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.js"}}</script>'})
    if (path === '/three.js') return route.fulfill({path:fileURLToPath(import.meta.resolve('three'))})
    if (/^\/(snow|snowpack|snow-air)\.js$/.test(path))
      return route.fulfill({path:fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/assets'+path,import.meta.url))})
    return route.abort()
  })
  await page.goto('http://localhost/')
  const stats = await page.evaluate(async () => {
    const T = await import('three'), {createSnow} = await import('/snow.js')
    const gl = new T.WebGLRenderer()
    gl.setSize(512,320)
    gl.shadowMap.enabled = true
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(60,1.6,.025,100)
    const sun = new T.DirectionalLight(0xffdfbc,2.3)
    sun.position.set(-1,1,-2)
    const dir = sun.position.clone().normalize()
    sun.castShadow = true
    const snow = createSnow({size:6,segments:96,skylight:1.1,seed:42,wind:[5,0],capacity:800})
    scene.add(sun,snow.object)
    camera.position.set(0,1.1,1.8)
    camera.lookAt(0,.31,.1)
    const context = gl.getContext(), stats = {}
    const draw = () => {
      gl.render(scene,camera)
      const data = new Uint8Array(512*320*4)
      context.readPixels(0,0,512,320,context.RGBA,context.UNSIGNED_BYTE,data)
      return data
    }
    function difference(before) {
      const after = draw()
      let changed = 0
      for (let i=0;i<before.length;i+=4)
        if ([0,1,2].some(c => Math.abs(after[i+c]-before[i+c])>2)) changed++
      return changed
    }
    const base = draw()
    stats.unstable = difference(base)
    for (const [i,name] of ['grains','scattering','glints'].entries()) {
      snow.effects.setComponent(i,0)
      stats[name] = difference(base)
      snow.effects.setComponent(i,1)
    }
    const sky = snow.object.children.find(o=>o.isHemisphereLight)
    sky.visible=false
    stats.skylight=difference(base)
    sky.visible=true
    const calm={wind:[0,0]}
    snow.stamp(0,.8,{radius:.26,pressure:1})
    snow.step(.075,calm)
    const air = snow.air.object
    air.visible=false
    const groove=draw()
    stats.contact=difference(base)
    air.visible=true
    stats.powder=difference(groove)
    for(let i=0;i<15;i++) snow.step(.1,calm)
    stats.still=difference(groove)
    for (const [name,weather] of [['spindrift',{wind:[14,1]}],['flakes',{...calm,snowfall:.00005}]]) {
      for(let i=0;i<20;i++) snow.step(.08,weather)
      air.visible=false
      const clear=draw()
      air.visible=true
      stats[name]=difference(clear)
      if(air.geometry.drawRange.count>800) throw Error('Particle cap exceeded')
    }
    const down = new T.Raycaster(new T.Vector3(.04,6,.82),new T.Vector3(0,-1,0))
    stats.collisionError=Math.abs(down.intersectObject(snow.mesh)[0].point.y-snow.sample(.04,.82).height)
    air.visible=false
    camera.lookAt(camera.position.clone().add(dir))
    for(const fov of [55,78]) {
      camera.fov=fov
      camera.updateProjectionMatrix()
      snow.setHalo(dir,0)
      const off=draw()
      snow.setHalo(dir,.8)
      stats['halo'+fov]=difference(off)
      const on=draw()
      const center=(160*512+256)*4
      if (on[center]!==off[center]) throw Error('Halo covered the sun')
      const x=Math.round(160*Math.tan(22.6*Math.PI/180)/Math.tan(fov*Math.PI/360))
      if (on[center+4*x] <= off[center+4*x]) throw Error('Halo angular radius shifted')
    }
    snow.dispose()
    if(snow.object.parent || snow.object.children.length) throw Error('Objects left in scene')
    gl.dispose()
    return stats
  })
  assert.deepEqual(errors,[])
  console.log(stats)
  assert.equal(stats.unstable,0)
  assert.equal(stats.still,0)
  assert.ok(stats.collisionError < 1e-5)
  for (const layer of ['grains','scattering','glints','skylight','contact','powder','flakes','spindrift','halo55','halo78'])
    assert.ok(stats[layer]>5,layer+' had no measurable effect')
} finally {
  await browser.close()
}

// Exercise the shipped pages through ordinary controls. No game clock or input overrides.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const skill = fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/',import.meta.url))
const three = fileURLToPath(new URL('../node_modules/three/',import.meta.url))
const logicOnly = process.argv.includes('--logic-only')
if (logicOnly) console.log('Logic only. Three.js renderer.render is disabled. No 3D frames are checked.')
const executablePath = [process.env.CHROME,'/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p && existsSync(p))
const browser = await chromium.launch({executablePath,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']})

async function sample(folder,options,run) {
  // Keep the CSS viewport intact while reducing the cost of software WebGL.
  const page = await browser.newPage({...options,deviceScaleFactor:.5})
  const errors = []
  page.setDefaultTimeout(180000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{ if (m.type()==='error') errors.push(m.text()) })
  // Serve HTML, modules and CSS directly from this checkout, including the CDN imports.
  await page.route('**/*', async route=>{
    const {origin,pathname} = new URL(route.request().url())
    if (origin==='https://game.test') return route.fulfill({path:join(skill,pathname)})
    const file = pathname.match(/^\/npm\/three@[^/]+\/(.*)$/)
    if (origin==='https://cdn.jsdelivr.net' && file)
      return route.fulfill({path:join(three,file[1]),headers:{'access-control-allow-origin':'*'}})
    return route.abort()
  })
  // Record displayed stages before navigation so even a short splash is observed.
  await page.addInitScript(skipGraphics=>{
    // Optional fast run for machines without usable shader performance.
    // Keep the scene, camera, inputs, simulation and menu animations intact.
    if (skipGraphics) Object.defineProperty(window,'__game',{
      configurable:true,
      set(api) {
        api.stage.gl.render = ()=>{}
        Object.defineProperty(window,'__game',{configurable:true,writable:true,value:api})
      }
    })
    window.phases = []
    function observe() {
      const phase = document.querySelector('.ui')?.dataset.phase ?? window.game?.mode
      if (phase && phase!==phases.at(-1)) phases.push(phase)
      if (phase==='splash' && document.querySelector('.splash .mark svg, #boot svg')?.getBoundingClientRect().width)
        window.sawLogo = true
      requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
  },logicOnly)
  const url = 'https://game.test/'+folder+'/index.html?tier=phone'
  try {
    await page.goto(url)
    await run(page)
    assert.equal(await page.evaluate(()=>window.sawLogo),true,'No displayed logo on the splash')
    assert.deepEqual(errors,[])
    console.log(folder,await page.evaluate(()=>phases.join(' → ')))
    // The capture tools explicitly opt out. A paused clock must never strand them on a menu.
    await page.goto(url+(folder==='drawn'?'&still&page=1':'&still'))
    await page.waitForFunction(()=>window.__ready)
    assert.equal(await page.evaluate(()=>{
      const g = __game.game
      return window.game ? g.mode==='play' : g.playing && !g.locked
    }),true)
    assert.deepEqual(errors,[])
  } catch (error) {
    // A crashed renderer may never answer another page.evaluate call.
    if (errors.length) console.error(folder,errors)
    throw error
  } finally { await page.close() }
}

try {
  await sample('assets',{viewport:{width:390,height:720}},async page=>{
    await page.locator('.ui[data-phase=title] .sheet:not([inert]) [data-a=new]').click()
    await page.locator('.ui[data-phase=setup] .make:not([inert]) #nm').fill('Cedar')
    assert.equal(await page.evaluate(()=>!!__game.game.playing),false)
    await page.locator('[data-a=ok]').click()
    await page.locator('.ui[data-phase=intro] [data-a=skip]:enabled').waitFor()
    assert.deepEqual(await page.evaluate(()=>{
      const g = __game.game
      return [g.look.name,!!g.playing,g.locked,!!g.shot]
    }),['Cedar',false,true,true])
    await page.locator('[data-a=skip]').click()
    await page.waitForFunction(()=>phases.at(-1)==='play' && __game.game.playing && !__game.game.locked)
    assert.deepEqual(await page.evaluate(()=>phases),['splash','title','setup','intro','play'])
    const start = await page.evaluate(()=>__game.game.hero.p.toArray())
    await page.keyboard.down('w')
    await page.waitForFunction(([x,,z])=>{
      const p = __game.game.hero.p
      return Math.hypot(p.x-x,p.z-z) > .1
    },start)
    await page.keyboard.up('w')
    assert.equal(await page.evaluate(()=>__game.game.look.name),'Cedar')
  })

  await sample('drawn',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'},async page=>{
    const start = page.locator('.sheet.title:not([inert]) [data-k=go]')
    await start.tap()
    await page.locator('.sheet.setup:not([inert]) [data-k=back]').tap()
    await start.tap()
    await page.locator('.sheet.setup:not([inert]) [data-k=shoulder]').tap()
    const next = page.locator('.comic:not([inert]) [data-k=next]')
    await next.waitFor()
    assert.deepEqual(await page.evaluate(()=>[
      game.mode,game.opts.view,game.L.clock,game.L.time,game.ui.h.classList.contains('off')
    ]),['comic','shoulder',0,0,true])
    await next.tap()
    await next.filter({hasText:'Play'}).tap()
    await page.waitForFunction(()=>phases.at(-1)==='play' && game.L.clock>0)
    assert.deepEqual(await page.evaluate(()=>phases.filter(p=>!['boot','load'].includes(p))),
      ['splash','title','setup','title','setup','comic','play'])
    await page.locator('.hud:not(.off) [aria-label=Pause]').tap()
    await page.waitForFunction(()=>game.mode==='pause')
  })
} finally { await browser.close() }

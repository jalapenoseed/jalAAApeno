// Open the packaged viewer from disk. Different clip lengths and resolutions share an aspect ratio.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const dir = mkdtempSync(join(tmpdir(),'compare-'))
function video(color,size,seconds) {
  const file = join(dir,color+'.webm')
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c='+color+':s='+size+':r=20:d='+seconds,
    '-c:v','libvpx','-threads','2','-g','5','-deadline','realtime',file])
  return file
}
let browser
try {
  const a = video('red','320x180',3), b = video('blue','160x90',2), wide = video('green','180x100',2)
  browser = await chromium.launch({executablePath:process.env.CHROME})
  const page = await browser.newPage({viewport:{width:1200,height:840}})
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(!/^(file|blob):/.test(r.url())) errors.push(r.url())})
  const url = new URL('../plugins/jalaaapeno/skills/jalaaapeno/references/compare.html',import.meta.url)
  await page.goto(url.href)
  const click = id=>page.locator('#'+id).click()
  const load = async (id,file) => {
    await page.setInputFiles('#file'+id,file)
    await page.waitForFunction(id=>!document.getElementById('mark'+id).disabled,id)
  }
  const mark = async (id,value)=>{
    await page.fill('#mark'+id,String(value))
    await page.press('#mark'+id,'Enter')
    await page.press('#mark'+id,'Tab')
  }
  const setRange = (id,value)=>page.locator('#'+id).evaluate((el,v)=>{
    el.value=v
    el.dispatchEvent(new Event('input'))
  },value)
  const synced = async (first,second)=>{
    await page.waitForFunction(([x,y])=>[...document.querySelectorAll('video')].every((v,i)=>
      v.paused && !v.seeking && Math.abs(v.currentTime-[x,y][i])<.005),[first,second])
  }
  const pixels = async () => {
    const img = await loadImage(await page.locator('#stage').screenshot())
    const ctx = createCanvas(img.width,img.height).getContext('2d')
    ctx.drawImage(img,0,0)
    return [.15,.35,.65,.85].map(x=>{
      const [r,,b] = ctx.getImageData(img.width*x,img.height*.25,1,1).data
      return r>210?'R':b>210?'B':'?'
    }).join('')
  }
  const fits = async () => assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.ok(await page.isDisabled('#play'))
  await load('A',a)
  await mark('A',1)
  assert.ok(await page.isDisabled('#play'))
  await load('B',b)
  await setRange('seekB',.5)
  await synced(1,.5)
  assert.equal(await page.getAttribute('#timeline','min'),'-0.5')
  assert.equal(await page.getAttribute('#timeline','max'),'1.5')
  assert.equal(await pixels(),'RRBB')
  const box = await page.locator('#stage').boundingBox()
  await page.mouse.click(box.x+box.width*.25,box.y+box.height*.3)
  assert.equal(await pixels(),'RBBB')
  await click('flip')
  assert.equal(await pixels(),'BRRR')
  await click('showA')
  assert.equal(await pixels(),'RRRR')
  await click('showB')
  assert.equal(await pixels(),'BBBB')
  await click('wipe')
  await setRange('timeline',-.25)
  await synced(.75,.25)
  await click('next')
  await synced(.85,.35)
  await click('back')
  await synced(.75,.25)
  await click('sync')
  await synced(1,.5)
  await page.selectOption('#rate','0.5')
  await click('play')
  await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>v.playbackRate===.5 && v.currentTime>[1.08,.58][i]))
  await click('play')
  const t = +await page.inputValue('#timeline')
  await synced(1+t,.5+t)
  await page.selectOption('#rate','2')
  await click('play')
  await synced(2.5,2)
  await click('play')
  await page.waitForFunction(()=>document.querySelector('video').currentTime<1)
  await click('play')
  await fits()
  await load('B',wide)
  assert.ok(await page.isDisabled('#wipe'))
  assert.match(await page.textContent('#status'),/aspect ratios/)
  await click('flip')
  assert.equal(await page.getAttribute('#showB','aria-pressed'),'true')
  await page.setViewportSize({width:360,height:800})
  await fits()
  await load('B',b)
  await fits()
  await mark('A',3)
  assert.ok(await page.isDisabled('#play'))
  await page.setInputFiles('#fileB',{name:'broken.webm',mimeType:'video/webm',buffer:Buffer.from('corrupt')})
  await page.waitForSelector('.error')
  assert.ok(await page.isDisabled('#showB'))
  await click('clear')
  assert.ok(await page.isVisible('#empty'))
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('video')].every(v=>!v.src)),true)
  assert.deepEqual(errors,[])
  console.log('Offline comparison passed. Checked matching, shared playback, rendered wipe, mismatched framing, bad media and mobile layout.')
} finally {
  await browser?.close()
  rmSync(dir,{recursive:true,force:true})
}

import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {cards,plates} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/techniques.mjs'

const browser=await chromium.launch({executablePath:process.env.CHROME})
try {
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(!r.url().startsWith('file:')) errors.push(r.url())})
  const url=new URL('../plugins/jalaaapeno/skills/jalaaapeno/references/techniques.html',import.meta.url)
  for (const [width,height] of [[1280,900],[390,844]]) {
    await page.setViewportSize({width,height})
    await page.goto(url.href)
    const count=()=>page.locator('details').count()
    const fits=async()=>assert.ok(await page.evaluate(()=>document.body.scrollWidth<=window.innerWidth))
    await fits()
    assert.equal(await count(),cards.length)
    assert.equal(await page.evaluate(async()=>{
      const image=new Image()
      image.src='studies.webp'
      await image.decode()
      return image.naturalWidth/image.naturalHeight
    }),1.5)
    for (const [k,plate] of plates.entries()) {
      await page.locator('.plates button').nth(k).click()
      assert.equal(await count(),plate.picks.length)
      await fits()
    }
    await page.click('#clear')
    await page.selectOption('#genre','team-sport')
    assert.equal(await count(),2)
    await page.fill('#q','interception')
    assert.equal(await count(),1)
    await page.locator('details[open] button').click()
    assert.match(await page.locator('textarea').inputValue(),/contested-pass/)
    await fits()
    await page.click('#clear')
    await page.selectOption('#system','waves')
    assert.ok(await count()>1)
    await page.fill('#q','ZZZXXxyy')
    assert.equal(await count(),0)
    await page.click('#clear')
    assert.equal(await count(),cards.length)
    await page.evaluate(()=>document.querySelectorAll('details').forEach(b=>b.open=true))
    await fits()
  }
  assert.deepEqual(errors,[])
  console.log('Offline guide passed at desktop and phone width including image filters and prompt selection.')
} finally { await browser.close() }

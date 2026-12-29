import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {installShorts} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/shorts.mjs'
const browser = await chromium.launch({executablePath:process.env.CHROME})
try {
  const page=await browser.newPage()
  for(const [width,height] of [[360,640],[390,844],[540,960],[720,1280],[1080,1920]]) {
    await page.setViewportSize({width,height})
    await page.goto('about:blank')
    await page.evaluate(installShorts)
    const result = await page.evaluate(()=>{
      const fx=window.shortOverlay
      const hud = document.createElement('div')
      hud.className='ui'
      hud.innerHTML='<div class="near">Pick up</div>'
      document.body.append(hud)
      const visible=()=>getComputedStyle(hud.firstElementChild).display!=='none'
      fx.shot({gameplay:true,hud:true},{})
      if (!visible()) return false
      const shot={text:'One rivet, three blades',low:true,note:'Three moving pieces',
        captions:[{start:.5,end:1.7,text:'A timed caption'}]}
      fx.shot(shot,{})
      if (visible()) return false
      const labels = Array.from({length:9},(_,i)=>({name:'Layer '+i,x:.1,y:.9-i/5,z:0}))
      fx.frame(false,labels,0)
      const bounds=()=>[...document.querySelectorAll('#shorts .words,#shorts .tags i,#shorts h1')]
        .map(n=>n.getBoundingClientRect()).filter(r=>r.height)
      const rects=bounds()
      const valid=rects.every((r,i)=>r.top>=innerHeight*.15-1 && r.bottom<=innerHeight*.65+1 &&
        r.left>=innerWidth*.08-1 && r.right<=innerWidth*.8+1 && (!i||r.top>rects[i-1].bottom))
      const top=rects[0].bottom/innerHeight
      fx.frame(false,[],.5)
      const text=()=>document.querySelector('#shorts span').textContent
      const active=text()==='A timed caption'
      fx.frame(false,[],1.7)
      const restored=text()===shot.text
      fx.shot({title:true},{name:'After the rain'})
      fx.frame(true,[])
      const title=bounds()[0]
      const url = 'github.com/jalapenoseed/jalAAApeno'
      fx.shot({text:'Try jalAAApeno', note:url},{})
      fx.frame(false,[],3)
      const close=bounds()[0]
      const invitation=document.querySelector('#shorts small').textContent===url &&
        close.top>=innerHeight*.15-1 && close.bottom<=innerHeight*.335+1
      let count=0
      for(const bad of [{text:'too much text '.repeat(50)},{captions:[{text:'Bad',start:3,end:2}]}]){
        try {fx.shot(bad,{})} catch {count++}
      }
      return valid && top<=.336 && rects.length>2 && active && restored && title.bottom<innerHeight*.65
        && invitation && count===2
    })
    assert(result, 'bounds failed '+width)
    console.log('Shorts passed',width,height)
  }
} finally {await browser.close()}

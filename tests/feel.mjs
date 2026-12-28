import assert from 'node:assert/strict'
import { Hands, touchStick, FramePacer, Feel, Stage } from '../plugins/jalaaapeno/skills/jalaaapeno/assets/kit.js'
const len = v => Math.hypot(v.x,v.y)
assert.equal(len(touchStick(2,0,60)),0)
const small = len(touchStick(14,0,70))
assert(small > .12 && small < .2)
assert.equal(len(touchStick(14,0,0)),small*.5)
const max = touchStick(120,60,100)
assert(Math.abs(len(max)-1)<1e-7 && max.x/max.y===2)
const stage = {scaleNow:1, pacing:new FramePacer(), resize(){this.resizes=(this.resizes??0)+1}}
const advance = (n,ms)=>{while(n-->0)Stage.prototype.pace.call(stage,ms)}
advance(1,99); advance(195,16); assert.equal(stage.scaleNow,1)
advance(125,25); assert.equal(stage.scaleNow,.86)
advance(390,16); assert.equal(stage.scaleNow,.86)
Stage.prototype.cut.call(stage); assert(stage.scaleNow>.86 && stage.scaleNow<1)
advance(1000,30); assert.equal(stage.scaleNow,.55)
const feel = new Feel()
feel.hit(.8)
assert.equal(feel.step(.02),0)
assert(Math.abs(feel.step(.07)-.02)<1e-6)
const w = new EventTarget()
globalThis.addEventListener = w.addEventListener.bind(w)
globalThis.document = new EventTarget()
globalThis.innerWidth = 390
w.style={}
const hand = new Hands(w)
function point(type,x,y) {
  w.dispatchEvent(Object.assign(new Event(type), {pointerType:'touch',pointerId:2,clientX:x,clientY:y}))
}
point('pointerdown',300,120)
point('pointercancel',300,120)
assert(!hand.pressed('hit'))
point('pointerdown',300,120)
point('pointerup',300,120)
assert(hand.pressed('hit') && !hand.pressed('hit'))
point('pointerdown',50,200)
point('pointermove',64,200)
hand.read(.016)
assert(hand.move.x>0 && hand.move.y===0)
w.dispatchEvent(new Event('blur'))
assert.equal(hand.force,0)
assert.equal(hand.touches.size,0)
console.log('Touch response, cancel, focus loss, frame pacing and hitstop passed')

// Run the example's real mesh factories against a flat, headless scene.
import assert from 'node:assert/strict'
import {Game,V,K} from '../plugins/jalaaapeno/skills/jalaaapeno/assets/game.js'
import {Solids} from '../plugins/jalaaapeno/skills/jalaaapeno/assets/play.js'
import world from '../plugins/jalaaapeno/skills/jalaaapeno/assets/world.js'

const boss = {rig:{bones:{spine:new K.THREE.Bone()}},kind:{boss:true},down:0,v:V()}
const g = Object.assign(Object.create(Game.prototype), {
  world, hero:{p:V()}, stage:{scene:new K.THREE.Scene()}, solids:new Solids(()=>0),
  tick:[], houses:[], things:[], flags:{}, bag:{}, on:{}, time:1, trunks:[], foes:[boss],
  puffs:{emit(){}}, ears:{play(){}}, got(){}, talk(){}, bar(){}, quest(){}, say(){}
})
world.build(g,K)
function tick() { for(const cb of g.tick) cb(1/60) }
tick()
const house = g.boathouse, door = house.door
const lock = house.group.getObjectByName('Boathouse padlock')
const key = boss.rig.bones.spine.getObjectByName('Boathouse key')
const touch = g.things.find(t=>t.at===door.at)
assert.ok(lock.visible && key.parent.visible)
g.use(touch)
tick()
assert.ok(lock.visible && door.locked==='key' && !door.open)
boss.down = .1
tick()
assert.equal(key.parent.visible,false)
const loot = g.item('key',V(2,0,1))
assert.ok(g.stage.scene.getObjectByName('Boathouse key'))
g.use(loot)
assert.equal(g.stage.scene.getObjectByName('Boathouse key'),undefined)
assert.ok(g.has('key'))
g.use(touch)
tick()
assert.ok(!lock.visible && !g.has('key') && door.open)
g.use(touch)
tick()
assert.ok(!lock.visible && !door.open)
for (const [locked,open] of [['key',false],[null,true],[null,false],['key',false]]) {
  door.restore({locked,open})
  tick()
  assert.equal(lock.visible, locked==='key')
}
g.flags.boat = true
world.restoreLegacyDoors(g)
tick()
assert.ok(!lock.visible && door.open)
console.log('Lock and key passed through defeat, drop, pickup, unlock, close and current and legacy restores')

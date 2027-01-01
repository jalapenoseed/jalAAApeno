// Drive the adventure kit's real route logic without a renderer. Browser tests cover the actual screens.
import assert from 'node:assert/strict'
import {Game,V} from '../plugins/jalaaapeno/skills/jalaaapeno/assets/game.js'

const crew = g=>g.choices.mode==='crew'
const setup = [
  {id:'mode'}, {id:'slot',when:crew},
  {type:'creator',when:g=>g.choices.slot==='new'},
  {id:'map'}
]

async function open(world,answers,expected) {
  const stages=[], original={name:'Existing'}, hero={p:V(),yaw:0,look:original}
  const confirm = id => {
    stages.push(id)
    assert.ok(answers.length,'Unexpected screen '+id)
    return answers.shift()
  }
  const game=Object.assign(Object.create(Game.prototype),{
    world, hero, ui:{dataset:{}}, look:original, hands:{release(){}}, stage:{cut(){}},
    locked:true, playing:false,
    selectStep(step) {return confirm(step.id)},
    creator() {
      const name=confirm('creator')
      this.applyLook(this.look={name:name??'Discard'})
      return name ? this.look : null
    },
    cover(){stages.push('transition')},
    applyLook(look){hero.look=look},
    store(key,value){this.stored=value},close(){},bar(){},
    cut(shots,opening){
      assert.ok(opening && shots.length && this.locked && !this.playing)
      stages.push('cutscene')
    },
    reveal(){assert.ok(!this.playing && this.locked); stages.push('reveal')},
    lock(value){this.locked=value},
    beginStep(){assert.ok(this.playing && !this.locked && this.ui.dataset.phase==='play'); stages.push('control')}
  })
  const accepted=await game.setup()
  assert.equal(answers.length,0)
  assert.deepEqual(stages,expected.flatMap(id=>[id,'transition']))
  if (!accepted) {
    assert.equal(game.stored,undefined)
    assert.equal(game.look,original)
    return null
  }
  assert.equal(hero.look,game.look)
  stages.length=0
  await game.begin(null)
  assert.deepEqual(stages,['cutscene','reveal','control'])
  return {...game.choices,name:game.look.name}
}

assert.deepEqual(await open({creator:false},[],[]),{name:'Existing'})
assert.deepEqual(await open({setup:[],intro:()=>[]},[],[]),{name:'Existing'})
assert.equal(await open({},[null],['creator']),null)
assert.deepEqual(await open({},['Oak'],['creator']),{name:'Oak'})
const world={setup,intro:g=>{
  assert.equal(g.hero.look,g.look)
  assert.ok(g.choices.map)
  return [{say:g.look.name+' takes the '+g.choices.map+' route.'}]
}}
assert.deepEqual(await open(world,['crew','new','Oak','ridge'],['mode','slot','creator','map']),
  {mode:'crew',slot:'new',map:'ridge',name:'Oak'})
assert.deepEqual(await open(world,['crew','saved','bay'],['mode','slot','map']),
  {mode:'crew',slot:'saved',map:'bay',name:'Existing'})
// Reversing out of the creator and switching to solo must discard both the preview and the slot.
assert.deepEqual(await open(world,['crew','new','Oak',null,null,null,'solo','bay'],
  ['mode','slot','creator','map','creator','slot','mode','map']),
  {mode:'solo',map:'bay',name:'Existing'})
assert.deepEqual(await open({setup:[{id:'team'},{id:'mode'}]},['red','local'],['team','mode']),
  {team:'red',mode:'local',name:'Existing'})
console.log('Setup, conditional creator, Back, direct start, opening shot and control handover passed.')

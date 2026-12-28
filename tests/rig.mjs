// Pass a GLB made by tests/rig.py and the skill's Blender exporter.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { glb, wear, THREE } from '../plugins/jalaaapeno/skills/jalaaapeno/assets/kit.js'
globalThis.ProgressEvent ??= class extends Event {}
const url = 'data:model/gltf-binary;base64,'+readFileSync(process.argv[2]).toString('base64')
const model = await glb(url, { tall: 1.8 })
const hero={ rig:{ group:new THREE.Group(), size: 1 }, arms:{ t:-1 }, v:new THREE.Vector3() }
const prop = new THREE.Group()
const motion = wear(hero,model,{on:[{group:prop,bone:/hinge/i}]})
const root = model.bones.hinge
assert(root && prop.parent===root)
const start = root.quaternion.clone()
assert(motion.actions.idle && !motion.missing.includes('idle'))
assert(Math.abs(new THREE.Box3().setFromObject(model.group,true).max.y-1.8)<.001)
hero.pose(hero.rig,motion.actions.idle.getClip().duration/2)
assert(start.angleTo(root.quaternion)>.25)
hero.pose(hero.rig,motion.actions.idle.getClip().duration/2)
assert(start.angleTo(root.quaternion)<.001)
console.log('Rig, scale, attachment, clip motion and loop passed')

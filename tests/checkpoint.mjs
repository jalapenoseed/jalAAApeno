// Synthetic bytes exercise the archive. Editors still need to open each take.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {check} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/checkpoint.mjs'

const cli = resolve('plugins/jalaaapeno/skills/jalaaapeno/scripts/checkpoint.mjs')
const dir = mkdtempSync(join(tmpdir(),'checkpoint test-'))
const input = join(dir,'private project take.MP4')
const notes = ['--technique=Reduce jump height','--result=The runner lands before the arch']
const run = (...args) => {
  const r = spawnSync(process.execPath,[cli,...args],{cwd:dir,encoding:'utf8'})
  if (r.error) throw r.error
  assert.ok(!r.stdout.includes(dir) && !r.stderr.includes(dir))
  return r
}
const add = (source='live', stage='blockout', file=input) =>
  run('add','shots',stage,file,'--source='+source,...notes)
const failure = (r,why) => {
  assert.equal(r.status,1,r.stdout)
  assert.match(r.stderr,why)
}
try {
  assert.match(run('--help').stdout,/reconstruction/)
  failure(run('check','shots'),/Missing/)
  failure(add(),/nonempty/)
  writeFileSync(input,'')
  failure(add(),/nonempty/)
  const bytes = Buffer.alloc(1048577,42)
  writeFileSync(input,bytes)
  failure(add('unknown'),/source/)
  failure(add('live','../escape'),/stage/)
  failure(run('add','shots','qa',input,...notes),/source/)
  failure(run('add','shots','qa',input,'--source=live',notes[0]),/result/)
  failure(run('add','shots','qa',input,'--source=debug',notes[1],'--technique='+input),/paths/)
  const first = add()
  assert.equal(first.status,0,first.stderr)
  assert.ok(!first.stdout.includes('private project'))
  const archive = join(dir,'shots'), log = join(archive,'manifest.json')
  const original = readFileSync(log,'utf8')
  assert.ok(!original.includes(dir) && !original.includes('private project'))
  const take = (await check(archive)).checkpoints[0]
  assert.equal(take.file,'001-blockout.mp4')
  assert.deepEqual(readFileSync(join(archive,take.file)),bytes)
  assert.equal(take.sha256,createHash('sha256').update(bytes).digest('hex'))

  // A stale lock and an unrelated take must both survive a failed write.
  for (const [name,why] of [['.checkpoint.lock',/busy/],['002-blockout.mp4',/exists/]]) {
    const path = join(archive,name)
    writeFileSync(path,'preserve')
    failure(add(),why)
    assert.equal(readFileSync(path,'utf8'),'preserve')
    assert.equal(readFileSync(log,'utf8'),original)
    rmSync(path)
  }
  const bad = JSON.parse(original)
  bad.checkpoints[0].file = '../outside.mp4'
  writeFileSync(log,JSON.stringify(bad))
  failure(run('check','shots'),/metadata/)
  failure(add(),/metadata/)
  assert.equal(readFileSync(log,'utf8'),JSON.stringify(bad))
  writeFileSync(log,original)

  // Reusing a renderer's output name must preserve both takes.
  writeFileSync(input,'changed')
  assert.equal(add('debug').status,0)
  const sound = join(dir,'session.wav')
  writeFileSync(sound,'audio')
  assert.equal(add('reconstruction','sound',sound).status,0)
  const moved = join(dir,'portable archive')
  renameSync(archive,moved)
  rmSync(input)
  const takes = (await check(moved)).checkpoints
  assert.deepEqual(takes.map(t=>t.source),['live','debug','reconstruction'])
  assert.equal(run('check',moved).status,0)
  assert.deepEqual(readFileSync(join(moved,take.file)),bytes)
  const second = join(moved,takes[1].file)
  writeFileSync(second,'CHANGED')
  failure(run('check',moved),/SHA-256 mismatch/)
  writeFileSync(second,'different length')
  failure(run('check',moved),/Size changed/)
  rmSync(second)
  failure(run('check',moved),/Missing/)
  console.log('Checkpoint archive checks passed.')
} finally {
  rmSync(dir,{recursive:true,force:true})
}

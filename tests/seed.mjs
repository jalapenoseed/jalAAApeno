// Safe to run from any checkout. Exercise the CLI with isolated history files.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
const root = fileURLToPath(new URL('../plugins/jalaaapeno/skills/jalaaapeno/',import.meta.url))
const dir = mkdtempSync(join(tmpdir(),'jal-seed-'))
function run(args,expected) {
  const p = spawnSync(process.execPath,[join(root,'scripts/seed.mjs'),...args],{encoding:'utf8',cwd:dir,timeout:5000})
  if (p.error) throw p.error
  if (expected) {
    assert.equal(p.status,1)
    assert.match(p.stderr,expected)
  } else {
    assert.equal(p.status,0,p.stderr)
    return JSON.parse(p.stdout)
  }
}
try {
  const history = join(dir,'draws.json'), h = '--history='+history
  const replay = seed => run([h,'--seed='+seed])
  const fixed = replay(42)
  assert.deepEqual(fixed.streams,{layout:2781533845,encounters:3630219366,detail:4173870242})
  assert.equal(fixed.selected.move,'Shape a current')
  for (const seed of [0,42,4294967295]) assert.deepEqual(replay(seed),replay(seed))
  assert(!existsSync(history))
  const drawn = []
  for(let n=0;n<40;n++) {
    const result=run([h])
    assert(!drawn.slice(-16).includes(result.choice))
    assert.equal(new Set(Object.values(result.streams)).size,3)
    drawn.push(result.choice)
    if (!n) assert.deepEqual(result,replay(result.seed))
  }
  assert.equal(JSON.parse(readFileSync(history)).length,16)
  const example = readFileSync(join(root,'references/start.md'),'utf8').split(/```json\r?\n/)[1].split('```')[0]
  const options = JSON.parse(example)
  writeFileSync(join(dir,'ideas.json'),example)
  const before = readFileSync(history,'utf8')
  run(['ideas.json','--no-history'])
  assert.equal(readFileSync(history,'utf8'),before)
  const seen = []
  for (let i=0;i<options.length;i++) {
    const result=run(['ideas.json',h])
    assert.deepEqual(result.selected,options[result.choice-1])
    assert(!seen.includes(result.choice))
    seen.push(result.choice)
    const used=readFileSync(history,'utf8')
    assert.deepEqual(result,run(['ideas.json',h,'--seed='+result.seed]))
    assert.equal(readFileSync(history,'utf8'),used)
    assert(!used.includes(result.selected.move))
  }
  run(['ideas.json',h],/used recently/)
  writeFileSync(join(dir,'bad.json'),JSON.stringify([options[0],{...options[0],move:options[0].move.toUpperCase()+'!'}]))
  run(['bad.json',h],/Vary the move/)
  run(['ideas.json','--history=ideas.json'],/separate/)
  for(const n of ['-1','4294967296','1.25','hello']) run([h,'--seed='+n],/32-bit/)
  writeFileSync(history,'["not our file"]')
  run([h],/Unrecognized/)
  assert.equal(readFileSync(history,'utf8'),'["not our file"]')
  console.log('Seed passed: 40 fresh draws, 16-choice exclusion, exact replays, constrained options, exhaustion and invalid inputs')
} finally { rmSync(dir,{recursive:true,force:true}) }

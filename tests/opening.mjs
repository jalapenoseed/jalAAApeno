// Synthetic opening paths. The separate browser suite exercises the two playable kits.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {template} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/one-shot.mjs'
import {checkGameplay,planErrors,makeSession} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/gameplay.mjs'
import {openingReviewErrors} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/opening.mjs'
import {exportBoard,checkExport} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/board.mjs'
import {fixtureBoard} from './board-fixture.mjs'
import {planGame,playGame} from './gameplay-fixture.mjs'

const source=readFileSync(new URL('../plugins/jalaaapeno/skills/jalaaapeno/references/opening.md',import.meta.url),'utf8')
const [race,observed]=[...source.matchAll(/```json\s+([\s\S]*?)\s*```/g)].map(m=>JSON.parse(m[1]))
const data=planGame({...template(['racing'],[],true),board:fixtureBoard()})
data.gameplay.opening=race
const local=race.routes[0]
const online=structuredClone(local)
online.id='online'
online.selections.unshift({id:'account',enter:'Lift the sign-in screen.',choice:'Choose a profile.'})
online.selections.push({id:'driver',enter:'Pan across the garage.',choice:'Pick a driver or an empty slot.'})
const create=structuredClone(online)
create.id='create'
create.selections.push({id:'creator',enter:'Zoom into the fitting room.',choice:'Set the driver appearance.'})
race.routes.push(online,create,{...local,id:'quick-start',selections:[]})
assert.deepEqual(planErrors(data),[])

function reject(change) {
  const test=structuredClone(data)
  change(test.gameplay.opening)
  assert.match(planErrors(test).join(),/gameplay\.opening/,String(change))
}
for (const field of Object.keys(race)) reject(p=>delete p[field])
for (const field of Object.keys(local)) reject(p=>delete p.routes[0][field])
for (const field of ['id','enter','choice']) reject(p=>p.routes[2].selections[1][field]='TODO')
for (const id of ['splash','title','cutscene','gameplay','mode','bad id'])
  reject(p=>p.routes[0].selections[1].id=id)
reject(p=>p.routes[0].cutscene=p.title)
reject(p=>p.routes[1].id=local.id)
for (const value of [null,{},[],[null]]) reject(p=>p.routes=value)
reject(p=>p.routes[0].selections=[null])

const dir=mkdtempSync(join(tmpdir(),'opening-'))
try {
  const path=join(dir,'proof.json')
  const file=exportBoard(data.board,path,join(dir,'prompts'),data)
  const board=readFileSync(file,'utf8'), master=readFileSync(join(dir,'prompts','000-master.txt'),'utf8')
  const sequences=[
    observed.sequence,
    ['splash','title','account','mode','vehicle','driver','cutscene','gameplay'],
    ['splash','title','account','mode','vehicle','driver','creator','cutscene','gameplay'],
    ['splash','title','cutscene','gameplay']
  ]
  for(const text of [board,master]) {
    for(const seq of sequences) assert.ok(text.includes(seq.join(' → ')))
    for(const entry of [race.splash,race.toTitle,race.title,local.cutscene,local.toCutscene,local.toGameplay,
        local.firstAction,...create.selections.flatMap(s=>[s.enter,s.choice])]) assert.ok(text.includes(entry))
  }
  assert.deepEqual(checkExport(data.board,path,data),[])
  const reordered=structuredClone(data)
  reordered.gameplay.opening.routes[0].selections.reverse()
  assert.deepEqual(planErrors(reordered),[])
  assert.ok(checkExport(data.board,path,reordered).length)

  writeFileSync(join(dir,'fixture.rules'),'Synthetic opening test.')
  const run=await makeSession(data,dir,'prototype','fixture.rules')
  assert.equal(run.opening.length,4)
  for (const row of run.opening) assert.deepEqual(row.sequence,[])
  assert.ok(!('choices' in run.opening.at(-1)))
  const reports=run.opening.map((row,i)=>({...row,sequence:sequences[i],transitions:observed.transitions,
    control:observed.control,...(i===3?{}:{choices:observed.choices})}))
  const check=rows=>openingReviewErrors(rows,race,s=>typeof s==='string'&&s.trim())
  assert.deepEqual(check([...reports].reverse()),[])
  for (const bad of [[],null,[...reports,reports[0]],[reports[1],...reports.slice(1)]]) assert.ok(check(bad).length)
  for (const [i,row] of reports.entries()) {
    function rejectReview(change) {
      const copy=structuredClone(reports)
      change(copy[i])
      assert.ok(check(copy).length,String(change))
    }
    for (const k of Object.keys(row)) rejectReview(r=>delete r[k])
    for (const j of row.sequence.keys()) {
      rejectReview(r=>r.sequence.splice(j,1))
      rejectReview(r=>r.sequence.splice(j,0,r.sequence[j]))
      if (j) rejectReview(r=>r.sequence.splice(j-1,2,r.sequence[j],r.sequence[j-1]))
    }
  }
  const game=await playGame({...template(),board:fixtureBoard()},dir)
  for (const stage of ['prototype','final']) {
    const f=join(dir,game.gameplay[stage]), clean=readFileSync(f,'utf8')
    for(const change of [r=>r.sequence.reverse(),r=>r.control='TBD',r=>r.transitions='',r=>r.choices='pending']) {
      const session=JSON.parse(clean)
      change(session.opening[0])
      writeFileSync(f,JSON.stringify(session))
      assert.ok((await checkGameplay(game,dir)).some(e=>e.startsWith(stage+': session.opening.')))
    }
    writeFileSync(f,clean)
  }
  assert.deepEqual(await checkGameplay(game,dir),[])
  game.gameplay.opening.routes[0].toCutscene='Run a different transition after the departure.'
  assert.match((await checkGameplay(game,dir)).join(),/Plan changed/)
  console.log('Openings passed for direct, local, account and creator routes, the board, master prompts and both sessions.')
} finally { rmSync(dir,{recursive:true,force:true}) }

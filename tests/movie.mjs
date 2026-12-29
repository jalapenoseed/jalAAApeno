// Use actual encoded pictures and mixes, including broken release candidates.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {inspectMovie} from '../plugins/jalaaapeno/skills/jalaaapeno/scripts/movie.mjs'

const dir = mkdtempSync(join(tmpdir(), 'movie test-'))
const picture = 'testsrc2=size=90x160:duration=2:rate=10'
const tone = 'sine=frequency=600:sample_rate=48000:duration='
function encode(name, sources) {
  const path = join(dir, name + '.mp4')
  execFileSync('ffmpeg', ['-v','error',...sources.flatMap(s => ['-f','lavfi','-i',s]),
    '-c:v','libx264','-c:a','aac',path])
  return path
}
try {
  const expected = {seconds:2, runtime:2, width:90, height:160}
  assert.deepEqual(inspectMovie(encode('valid', [picture, tone+'2'])), expected)
  assert.deepEqual(inspectMovie(encode('long mix', [picture, tone+'3'])), {...expected,runtime:3})
  assert.throws(() => inspectMovie(encode('short mix', [picture, tone+'0.5'])), /cover picture/)
  assert.throws(() => inspectMovie(encode('quiet', [picture, tone+'2,volume=-55dB'])), /near-silent/)
  assert.throws(() => inspectMovie(encode('silent', [picture, 'anullsrc=d=2'])), /near-silent/)
  assert.throws(() => inspectMovie(encode('mute', [picture])), /Missing audio/)
  assert.throws(() => inspectMovie(encode('sound only', [tone+'2'])), /Missing video/)
  const invalid = join(dir, 'invalid.mp4')
  assert.throws(() => inspectMovie(invalid), /Missing local movie/)
  writeFileSync(invalid, 'invalid media')
  assert.throws(() => inspectMovie(invalid), /Cannot read/)
  console.log('Movie passed: separate picture and full runtime, long mix and seven rejected exports')
} finally {
  rmSync(dir, {recursive:true,force:true})
}

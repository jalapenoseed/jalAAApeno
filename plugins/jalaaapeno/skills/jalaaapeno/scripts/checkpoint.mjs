// Keep each take while the game still looks or sounds like this.
import {createHash} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {lstat, mkdir, open, readFile, rename, unlink, writeFile} from 'node:fs/promises'
import {extname, join} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'

const usage = `Usage
  node checkpoint.mjs add DIR STAGE FILE --source=live|debug|reconstruction --technique="..." --result="..."
  node checkpoint.mjs check DIR

Example
  node checkpoint.mjs add evidence blockout jump.mp4 --source=live --technique="Shorten gap" --result="A running jump reaches the ledge"

For paired films save blockout, assets, motion, gameplay (live) and verification.
Use additional stage names such as rig or sound for extra takes.
Save a closed capture before changing the build. Keep the whole directory together.`

const fail = message => { throw Error(message) }
function validate({stage, source, technique, result}) {
  if (typeof stage !== 'string' || !/^[a-z][a-z0-9-]{0,47}$/.test(stage))
    fail('Use a stage starting with a lowercase letter, then lowercase letters, digits or hyphens. Maximum 48 characters.')
  if (!['live','debug','reconstruction'].includes(source))
    fail('Set --source to live, debug or reconstruction.')
  for (const [field,text] of Object.entries({technique,result})) {
    if (typeof text !== 'string' || !text.trim() || /[\x00-\x1f]/.test(text))
      fail('Describe --'+field+' in one line.')
    if (/file:\/\/|[a-z]:[\\/]|(?:^|[\s("'=])(?:~|\.{1,2})?[\\/]\S/i.test(text))
      fail('Remove local paths from --'+field+'.')
  }
}

async function stat(file) {
  try { return await lstat(file) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}

function name(index, stage, extension) {
  return String(index+1).padStart(3, '0')+'-'+stage+extension
}

async function manifest(directory, create = false) {
  const path = join(directory,'manifest.json')
  const info = await stat(path)
  if (!info && create) return {version:1, checkpoints:[]}
  if (!info?.isFile()) fail('Missing or linked manifest.json. Use add to start a new archive.')
  let data
  try { data = JSON.parse(await readFile(path,'utf8')) }
  catch { fail('Cannot read manifest.json. Restore a valid copy before adding another take.') }
  if (data?.version !== 1 || !Array.isArray(data.checkpoints) || !data.checkpoints.length)
    fail('Expected a version 1 manifest with at least one checkpoint.')
  for (const [i,take] of data.checkpoints.entries()) {
    if (!take || typeof take.file !== 'string') fail('Missing file at checkpoint '+(i+1))
    validate(take)
    const ext = extname(take.file)
    if (!/^\.[a-z0-9]{1,12}$/.test(ext) || take.file !== name(i,take.stage,ext) ||
        !Number.isSafeInteger(take.bytes) || take.bytes < 1 ||
        typeof take.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(take.sha256))
      fail('Invalid metadata at checkpoint '+(i+1))
  }
  return data
}

export async function check(directory) {
  const data = await manifest(directory)
  for (const {file, bytes, sha256} of data.checkpoints) {
    const path = join(directory,file), info = await stat(path)
    if (!info?.isFile()) fail('Missing or linked capture '+file)
    if (info.size !== bytes) fail('Size changed for '+file)
    const hash = createHash('sha256')
    for await (const chunk of createReadStream(path)) hash.update(chunk)
    if (hash.digest('hex') !== sha256) fail('SHA-256 mismatch for '+file)
  }
  return data
}

async function add(directory, stage, input, {source, technique, result}) {
  const take = {stage,source,technique,result}
  validate(take)
  const before = await stat(input)
  if (!before?.isFile() || !before.size) fail('Choose an existing, nonempty regular file. Finish recording first.')
  await mkdir(directory,{recursive:true,mode:0o700})
  const lock = join(directory,'.checkpoint.lock')
  try { await writeFile(lock,'',{flag:'wx',mode:0o600}) }
  catch (e) {
    if (e.code === 'EEXIST') fail('Archive busy. Retry after the other writer finishes. For a stale lock see references/checkpoints.md.')
    throw e
  }
  let created
  try {
    const data = await manifest(directory,true)
    const ext = extname(input).toLowerCase()
    take.file = name(data.checkpoints.length,stage,/^\.[a-z0-9]{1,12}$/.test(ext) ? ext : '.bin')
    const path = join(directory,take.file)
    const output = await open(path,'wx',0o600)
    created = path
    const stream = createReadStream(input), hash = createHash('sha256')
    stream.on('data',chunk => hash.update(chunk))
    await pipeline(stream,output.createWriteStream())
    const after = await stat(input)
    if (after?.size !== before.size || after.mtimeMs !== before.mtimeMs || stream.bytesRead !== before.size)
      fail('Source changed during capture. Finish recording and retry.')
    take.bytes = stream.bytesRead
    take.sha256 = hash.digest('hex')
    data.checkpoints.push(take)
    await writeFile(lock,JSON.stringify(data,null,2)+'\n')
    await rename(lock,join(directory,'manifest.json'))
    return take
  } catch (e) {
    if (created) await unlink(created).catch(()=>{})
    await unlink(lock)
    if (e.code === 'EEXIST') fail('A destination file already exists. Preserve it and use a fresh directory.')
    throw e
  }
}

async function run([op,...args]) {
  if (op === '--help') return console.log(usage)
  if (op === 'check' && args.length === 1) {
    const data = await check(args[0])
    return console.log('Verified '+data.checkpoints.length+' checkpoint(s). Review the contents and source labels before editing.')
  }
  if (op !== 'add') fail(usage)
  const options = {source:{type:'string'},technique:{type:'string'},result:{type:'string'}}
  const {positionals,values} = parseArgs({args,options,allowPositionals:true})
  if (positionals.length !== 3) fail(usage)
  const take = await add(...positionals,values)
  console.log('Saved '+take.file+' ('+take.source+') in manifest.json')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run(process.argv.slice(2)).catch(e => {
    console.error(!e.code ? e.message : e.code.startsWith('ERR_PARSE_ARGS') ? usage :
      'Checkpoint failed ('+e.code+'). Check input and archive permissions, space and file names.')
    process.exitCode = 1
  })

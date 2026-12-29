// Inspect the delivered picture and mix. Listen separately for narration and sync.
import {spawnSync} from 'node:child_process'
import {statSync} from 'node:fs'
import {resolve} from 'node:path'

export function inspectMovie(path) {
  const file = resolve(path)
  if (!statSync(file, {throwIfNoEntry:false})?.isFile()) throw Error('Missing local movie: ' + file)
  function run(tool, args) {
    const result = spawnSync(tool, args, {encoding:'utf8', windowsHide:true})
    if (result.error) throw result.error
    if (result.status !== 0) throw Error(`Cannot read ${file} with ${tool}: ${result.stderr.trim().slice(-500)}`)
    return result
  }
  const {streams,format} = JSON.parse(run('ffprobe', ['-v','error','-of','json','-show_entries',
    'format=duration:stream=index,codec_type,width,height,start_time,duration,sample_rate,channels:stream_disposition=default,attached_pic:stream_side_data=rotation',
    '-i',file]).stdout)
  function pick(type) {
    const choices = streams.filter(s => s.codec_type === type && !s.disposition?.attached_pic)
    return choices.find(s => s.disposition?.default) ?? choices[0]
  }
  const video = pick('video'), audio = pick('audio')
  if (!video) throw Error('Missing video stream: ' + file)
  if (!audio) throw Error('Missing audio stream: ' + file)

  // Decode independently so a longer audio track cannot inflate picture duration.
  const input = ['-nostdin','-hide_banner','-nostats','-xerror','-i',file]
  const picture = run('ffmpeg', [...input,'-map','0:'+video.index,'-progress','pipe:1','-f','null','-'])
  const times = [...picture.stdout.matchAll(/^out_time_us=(\d+)/gm)]
  const decoded = Number(times.at(-1)?.[1]) / 1e6
  const seconds = video.duration == null ? decoded : Number(video.duration)
  let {width,height} = video
  if (!/^frame=\s*[1-9]/m.test(picture.stdout) || !(seconds > 0 && width > 0 && height > 0))
    throw Error('No decodable picture: ' + file)
  if (video.side_data_list?.some(s => Math.abs(s.rotation) % 180 === 90)) [width,height] = [height,width]

  const {stderr} = run('ffmpeg', [...input,'-map','0:'+audio.index,'-af','volumedetect','-f','null','-'])
  const mean = Number(stderr.match(/mean_volume: ([-.\d]+) dB/)?.[1])
  if (!(mean > -55)) throw Error('Missing or near-silent audio: ' + file)
  // Some FFmpeg builds also print a zero-sample line while initializing the filter.
  const samples = Number(stderr.match(/n_samples: ([1-9]\d*)/)?.[1])
  const length = samples / (audio.sample_rate * audio.channels)
  const offset = Number(audio.start_time ?? 0) - Number(video.start_time ?? 0)
  const overlap = Math.min(seconds, offset + length) - Math.max(0, offset)
  if (!(overlap >= seconds - Math.min(.5, seconds * .1))) throw Error('Audio does not cover picture: ' + file)
  // Keep cue timings tied to picture. A TV spot's hard cap also counts leading audio
  // and tails. Prefer the encoded presentation duration to padded AAC decoder output.
  const container = Number(format?.duration) || 0
  const audioSpan = Number(audio.duration) || (container ? 0 : length)
  const runtime = Math.max(container, seconds - Math.min(0,offset), audioSpan + Math.max(0,offset))
  return {seconds,runtime,width,height}
}

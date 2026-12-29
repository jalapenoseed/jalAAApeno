// Evaluated inside the capture page. Keep this function self-contained.
export function installShorts({guides = false} = {}) {
  const box = document.createElement('div')
  box.id = 'shorts'
  box.innerHTML = `<style>
    #shorts{position:fixed;inset:0;z-index:2147483646;pointer-events:none;color:white;
      font:700 8vw/1.08 var(--body,system-ui,sans-serif);text-align:center;
      text-shadow:0 .35vw 1vw #000,0 0 2vw #0009;overflow:hidden}
    #shorts *{box-sizing:border-box}
    #shorts .safe{position:absolute;left:8%;right:20%;top:15%;bottom:35%}
    #shorts .words{position:absolute;top:0;width:100%;padding:.4em .2em;
      text-wrap:balance;overflow-wrap:anywhere;white-space:pre-line}
    #shorts .words span,#shorts .words small{display:block;color:#fff;margin:0}
    #shorts small{font:600 .56em/1.18 system-ui,sans-serif;padding-top:.4em}
    #shorts .name{position:absolute;top:60%;transform:translateY(-50%);width:100%;overflow-wrap:anywhere}
    #shorts .name>*{width:100%!important;max-height:22vh;margin:0!important;filter:drop-shadow(0 3px 14px #000a)}
    #shorts h1{font:inherit}
    #shorts .tags i{position:absolute;right:1%;max-width:47%;font:600 3.5vw/1.2 system-ui,sans-serif;
      overflow-wrap:anywhere;padding:.12em .45em;background:#0009;border-radius:.28em;text-align:right}
    #shorts .tags i::before{content:'';display:inline-block;vertical-align:middle;width:3vw;
      height:1px;background:currentColor;margin-right:1.2vw}
    #shorts .review{outline:2px solid #8fffb2;box-shadow:0 0 0 200vmax #aa173655}
    #shorts [hidden]{display:none!important}
    body:not(.jal-show-hud) .ui :is(.goal,.bar,.near,.say,.got,.sheet,.rec){display:none!important}
    </style><div class="safe"><div class="words"><span></span><small></small></div><div class="name" hidden></div><div class="tags"></div></div>`
  document.body.append(box)
  const find = sel => box.querySelector(sel)
  const safe = find('.safe'), words = find('.words'), title = find('.name'), tags = find('.tags')
  if (guides) safe.classList.add('review')
  function fit(node, height, min) {
    let size = Math.floor(innerWidth * .08)
    do {
      node.style.fontSize = size + 'px'
      if (node.scrollHeight <= height && node.scrollWidth <= node.clientWidth+1) return
    } while (--size >= min)
    throw new Error('Shorten this shot or split its caption: ' + node.textContent)
  }
  function check() {
    const b = safe.getBoundingClientRect()
    for (const e of box.querySelectorAll('.words,.words span,small,.name,.name>*,.tags i')) {
      const r = e.getBoundingClientRect()
      if (r.width && r.height && (r.top < b.top-1 || r.left < b.left-1 || r.bottom > b.bottom+1 || r.right > b.right+1))
        throw new Error('Outside Shorts guide: '+e.textContent)
    }
  }
  let shot, previous
  function captionAt(t) {
    const line = shot.captions?.find(c => c.start <= t && t < c.end) ?? shot
    if (line === previous) return
    previous = line
    words.hidden = !line.text && !line.note
    find('span').textContent = line.text || ''
    find('small').textContent = line.note || ''
    find('small').hidden = !line.note
    if (!words.hidden) fit(words, innerHeight*.185, Math.floor(innerWidth*.053))
  }
  window.shortOverlay = {
    shot(s, world) {
      // Legacy low flags are deliberately ignored. Captions are plain text.
      shot = s
      document.body.classList.toggle('jal-show-hud',s.hud === true)
      previous = null
      let last = 0
      for (const cue of s.captions ?? []) {
        if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) ||
            cue.start < last || cue.end <= cue.start || !cue.text)
          throw new Error('Use ordered non-overlapping caption times in shot seconds')
        last = cue.end
      }
      captionAt(0)
      title.hidden = true
      title.replaceChildren()
      if (s.title) {
        if (world.logo) title.innerHTML = world.logo
        else {
          const h = document.createElement('h1')
          h.textContent = world.name
          title.append(h)
        }
      }
      tags.replaceChildren()
      check()
    },
    frame(showTitle, labels = [], t = 0) {
      captionAt(t)
      title.hidden = !showTitle
      tags.replaceChildren()
      if (showTitle) fit(title, innerHeight*.22, Math.floor(innerWidth*.053))
      else {
        const b = safe.getBoundingClientRect()
        let next = words.hidden ? 4 : words.offsetHeight + 8
        const visible = labels.filter(o => o.z>=-1 && o.z<=1 && Math.abs(o.x)<=1 && Math.abs(o.y)<=1)
        for (const item of visible.sort((a,b) => b.y-a.y)) {
          const tag = document.createElement('i')
          tag.textContent = item.name
          tags.append(tag)
          const h = tag.offsetHeight
          const y = Math.max(next, Math.min(b.height-h-3, (1-item.y)*innerHeight/2-b.top-h/2))
          if (y+h > b.height-1) { tag.remove(); break }
          tag.style.top = y+'px'
          next = y + h + 4
        }
      }
      check()
    }
  }
}

// The screen. Rule: nothing stays on it that the player does not need this second. Three buttons, a stick that shows only under the thumb, a small pause. No score, no bars, no labels.
import { V, clamp, FORMS, HUE, TUNE } from './core.js';
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ICON = { rock: '<path d="M20 34L44 14L76 20L88 48L74 80L38 86L14 64Z"/>', paper: '<path d="M18 14H70L84 28V86H18Z"/>', scissors: '<path d="M24 12L58 56L48 64ZM76 12L42 56L52 64Z"/><circle cx="32" cy="74" r="13" fill="none" stroke-width="9"/><circle cx="68" cy="74" r="13" fill="none" stroke-width="9"/>' };
const svg = (f) => `<svg viewBox="0 0 100 100"><g fill="${HUE[f]}" stroke="#fffaf0" stroke-width="12" stroke-linejoin="round">${ICON[f].replace(/fill="none"/g, 'fill="#fffaf0"')}</g><g fill="${HUE[f]}" stroke="#16121f" stroke-width="4" stroke-linejoin="round">${ICON[f].replace(/stroke-width="9"/g, `stroke="${HUE[f]}" stroke-width="7"`)}</g></svg>`;
const still = new URLSearchParams(location.search).has('still');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
async function fade(node, entering) {
  if (still || reduced.matches || !node.animate) return;
  const animation = node.animate({ opacity: entering ? [0, 1] : [1, 0] }, {
    duration: entering ? 220 : 155, easing: 'ease-in-out',
  });
  await animation.finished.catch(() => {}); // A player can close an overlay while it fades.
}

export class UI {
  constructor(game) {
    this.game = game; this.says = []; this.v = V(); const h = (this.h = el('hud off', '<div class="base"></div><div class="nub"></div><div class="cap"></div>')); document.body.append(h); this.base = h.children[0]; this.nub = h.children[1]; this.capE = h.children[2]; this.k = {};
    for (const f of FORMS) { const b = (this.k[f] = el('k', svg(f) + '<i></i>', 'button')); b.setAttribute('aria-label', f); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); game.audio.unlock?.(); try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } b.classList.add('dn'); game.input.press(f); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { b.classList.remove('dn'); game.input.release(f); }); h.append(b); }
    const p = el('pause', '', 'button'); p.setAttribute('aria-label', 'Pause'); p.onclick = () => game.pause(true); h.append(p); game.input.onStick = (o, s, on) => { this.base.style.opacity = this.nub.style.opacity = on ? 0.35 : 0; this.base.style.transform = `translate(${o.x}px,${o.y}px)`; this.nub.style.transform = `translate(${o.x + s.x * 44}px,${o.y - s.y * 44}px)`; }; addEventListener('resize', () => this.layout()); this.layout();
  }
  /** paper sits where the thumb rests, because it is also the jump. The other two are one short stretch away */
  layout() { const L = this.game.opts?.lefty, W = innerWidth, H = innerHeight, low = H > W ? 46 : 12, S = { paper: [60, 58, 88], rock: [160, 62, 74], scissors: [62, 156, 74] }; for (const f in S) { const [x, y, d] = S[f]; this.k[f].style.cssText = `width:${d}px;height:${d}px;bottom:calc(${low + y - d / 2}px + env(safe-area-inset-bottom));${L ? 'left' : 'right'}:${x - d / 2}px`; } document.documentElement.classList.toggle('lefty', !!L); }
  hud(on) {
    this.h.classList.toggle('off', !on);
    this.game.stage.gl.domElement.inert = !on;
  }
  /** a beaten body's button greys and fills back up: that is the whole health display */
  update(s) { for (const f of FORMS) { const b = this.k[f]; b.classList.toggle('cur', f === s.form); b.classList.toggle('out', s.bench[f] > 0); b.lastChild.style.height = `${clamp((s.bench[f] ?? 0) / TUNE.bench) * 100}%`; } }
  tick(dt) { for (const q of this.says) { q.t -= dt; const p = q.at?.(); if (q.t < 0 || (p && this.off(p))) { q.e.remove(); q.dead = true; continue; } if (p) { const s = this.v; q.e.style.transform = `translate(-50%,-100%) translate(${clamp((s.x * 0.5 + 0.5) * innerWidth, 90, innerWidth - 90)}px,${clamp((0.5 - s.y * 0.5) * innerHeight, 60, innerHeight * 0.6)}px)`; } } this.says = this.says.filter((q) => !q.dead); if (this.capT > 0 && (this.capT -= dt) <= 0) this.capE.classList.remove('on'); }
  off(p) { this.v.copy(p).project(this.game.stage.cam); return this.v.z > 1 || Math.abs(this.v.x) > 1.1 || Math.abs(this.v.y) > 1.1; }
  /** one voice at a time. Without a place it is a line at the top */
  say(who, text, at = null, { time } = {}) { this.game.audio.murmur?.(1, text); const t = time ?? 1.2 + text.length * 0.055; if (!at) { this.capE.textContent = text; this.capE.classList.add('on'); this.capT = t; return; } for (const q of this.says) q.t = Math.min(q.t, 0.05); const e = el('say', esc(text)); document.body.append(e); this.says.push({ e, at, t }); }
  /** only for the moments that matter */
  burst(text, { at, kind, form = 'rock' } = {}) { if (kind !== 'shoot' && kind !== 'lose') return; const e = el('burst', esc(text)); e.style.color = HUE[form]; if (at && !this.off(at)) { e.style.left = `${(this.v.x * 0.5 + 0.5) * 100}%`; e.style.top = `${(0.5 - this.v.y * 0.5) * 100}%`; } document.body.append(e); setTimeout(() => e.remove(), 650); }
  nope(f) { this.k[f].animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 160); }
  beat() {} goal(t) { if (t) this.say('', t); }
  async splash(studio) {
    const boot = document.getElementById('boot');
    boot.querySelector('strong').textContent = studio ?? this.game.GAME.name;
    await new Promise((resolve) => setTimeout(resolve, reduced.matches ? 600 : 1150));
    await fade(boot, false);
    boot.remove();
  }
  navigate(pad) {
    const edge = pad.nav && pad.nav !== this.lastNav;
    this.lastNav = pad.nav;
    if (!this.top?.isConnected || this.top.inert) return;
    if (edge) this.moveFocus(pad.nav);
    if (pad.accept) this.top.querySelector('button:focus')?.click();
    if (pad.cancel) this.top.querySelector('[data-k="back"], [data-k="skip"]')?.click();
  }
  moveFocus(delta) {
    const buttons = [...this.top.querySelectorAll('button')];
    const i = buttons.indexOf(document.activeElement);
    buttons[(i + delta + buttons.length) % buttons.length]?.focus();
  }
  /** Only arm the visible screen. One tap or held key can never advance two screens. */
  async choose(node, focus, animate = true) {
    this.top = node;
    node.inert = true;
    document.body.append(node);
    if (animate) await fade(node, true);
    node.inert = false;
    (node.querySelector(focus) ?? node.querySelector('button')).focus();
    const pick = await new Promise((resolve) => {
      node.onclick = (event) => {
        const button = event.target.closest('button');
        if (!button || node.inert) return;
        node.inert = true;
        this.game.audio.unlock?.();
        this.game.audio.sfx('click');
        resolve(button.dataset.k);
      };
      node.onkeydown = (event) => {
        const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.code];
        if (dir) this.moveFocus(dir);
        else if (event.code === 'Escape') {
          const back = node.querySelector('[data-k="back"], [data-k="skip"]');
          if (!back) return;
          if (!event.repeat) back.click();
        } else if (event.code === 'Space' || event.code === 'Enter') {
          if (!event.repeat) event.target.closest('button')?.click();
        } else return;
        event.preventDefault();
        event.stopPropagation();
      };
    });
    if (node.classList.contains('comic') && (pick === 'skip' || node.dataset.last)) {
      this.game.stage.render(); // Fade to the chosen camera even when skipping the wide shot.
    }
    if (animate) await fade(node, false);
    node.remove();
    return pick;
  }
  sheet(title, items, body = '', style = '') {
    const node = el('sheet ' + style, `<div>${title}${body}${items.map(([n, k]) => `<button data-k="${k}">${esc(n)}</button>`).join('')}</div>`);
    return this.choose(node, 'button', !!style);
  }
  async title() {
    const g = this.game, G = g.GAME;
    for (;;) {
      g.mode = 'title';
      const k = await this.sheet(`<div class="shapes" aria-hidden="true">${FORMS.map(svg).join('')}</div><h1>${esc(G.name)}</h1><p>${esc(G.line)}</p>`,
        [['Start', 'go'], ['Settings', 'set']], '', 'title');
      if (k === 'set') { await this.settings(); continue; }
      g.mode = 'setup';
      const view = await this.chooseView();
      if (view === 'back') continue;
      g.opts.view = view;
      g.store();
      return { page: 0 };
    }
  }
  /** Photograph the current level from both real gameplay cameras. */
  chooseView() {
    const g = this.game, saved = g.opts.view;
    const node = el('sheet setup', '<div><h2>Choose your view</h2><div class="views"></div><button data-k="back">Back</button></div>');
    for (const [view, label] of [['top', 'From above'], ['shoulder', 'Over the shoulder']]) {
      g.opts.view = view;
      g.frameStart();
      const button = el('', `<canvas width="360" height="264"></canvas>${label}`, 'button');
      g.stage.snap(button.firstChild, g.stage.cam.clone());
      button.dataset.k = view;
      node.querySelector('.views').append(button);
    }
    g.opts.view = saved;
    g.frameStart();
    return this.choose(node, saved === 'shoulder' ? '[data-k="shoulder"]' : '[data-k="top"]');
  }
  async pause(on) { if (!on) { this.top?.remove(); return; } for (;;) { const k = await this.sheet('<h2>Paused</h2>', [['Carry on', 'on'], ['Back to the flag', 'flag'], ['Settings', 'set']]); if (k === 'set') { await this.settings(); continue; } this.game.pause(false); if (k === 'flag') this.game.P.back?.(); return; } }
  async settings() { const o = this.game.opts; for (;;) { const k = await this.sheet('<h2>Settings</h2>', [[`Camera: ${o.view === 'shoulder' ? 'behind the shoulder' : 'from above'}`, 'view'], [`Buttons: ${o.lefty ? 'left' : 'right'} hand`, 'lefty'], [`Shake: ${o.shake ? 'on' : 'off'}`, 'shake'], [`Sound: ${o.sound ? 'on' : 'off'}`, 'sound'], ['Back', 'back']], '<p>Stick to move. Three shapes: rock rolls and slams, paper jumps and glides, scissors dash. Keys: W A S D, J K L, Space, Shift.</p>'); if (k === 'back') return; if (k === 'view') { o.view = o.view === 'shoulder' ? 'top' : 'shoulder'; if (this.game.mode === 'title') this.game.frameStart(); else if (this.game.P) this.game.cam.behind(this.game.P); } if (k === 'lefty') o.lefty = !o.lefty; if (k === 'shake') o.shake = o.shake ? 0 : 1; if (k === 'sound') o.sound = o.music = o.sound ? 0 : 1; this.game.apply(); this.game.store(); } }
  async results(s) { return this.sheet(`<h2>Done</h2><p>${Math.round(s.time)} seconds, ${s.losses} lost, ${s.rings} of ${s.all} rings</p>`, [['Next', 'next'], ['Again', 'again']]); }
  async ending(G) { await this.sheet(`<h1>${esc(G.endLine ?? 'The end')}</h1><p>${esc(G.studio)}</p>`, [['Back to the start', 'x']]); }
  async cover(on) {
    if (on) {
      this.cv = el('cover');
      document.body.append(this.cv);
      await fade(this.cv, true);
    } else this.cv?.remove();
  }
  /** Photographs of the living page. Dialog and play wait for a fresh input. */
  async comic(panels) {
    const g = this.game;
    for (const [index, panel] of panels.entries()) {
      panel.act?.(g.L);
      g.syncBody(0);
      const node = el('comic', '<div class="panel"><canvas></canvas></div><div class="actions"><button data-k="skip">Skip</button><button data-k="next"></button></div>');
      const canvas = node.querySelector('canvas');
      canvas.width = innerHeight > innerWidth ? 640 : 960;
      canvas.height = Math.round(canvas.width * (innerHeight > innerWidth ? 1.25 : 0.52));
      g.stage.snap(canvas, panel.shot);
      if (panel.text ?? panel.bubble) canvas.after(el('txt', esc(panel.text ?? panel.bubble)));
      const last = index === panels.length - 1;
      if (last) node.dataset.last = 'true';
      node.querySelector('[data-k="next"]').textContent = !last ? 'Next' : g.def.intro && !g.quiet ? 'Play' : 'Continue';
      g.audio.sfx('page');
      if (await this.choose(node, '[data-k="next"]') === 'skip') break;
    }
  }
}

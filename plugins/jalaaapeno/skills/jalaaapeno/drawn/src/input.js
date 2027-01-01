// Keys, mouse, pad and thumbs, all into one small object. Pressing a shape IS the attack, so there are only five buttons.
const KEYS = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'jump', KeyJ: 'rock', Digit1: 'rock', KeyK: 'paper', Digit2: 'paper', KeyL: 'scissors', Digit3: 'scissors', ShiftLeft: 'count', ShiftRight: 'count', KeyC: 'count', Escape: 'pause', KeyP: 'pause', Enter: 'ok', KeyQ: 'cl', KeyE: 'cr' };
export class Input {
  constructor(el) {
    this.down = new Set(); this.hit = new Set(); this.stick = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.touch = matchMedia?.('(pointer:coarse)').matches ?? false; this.any = null; this.sense = 1;
    addEventListener('keydown', (e) => { const k = KEYS[e.code]; if (!k) return; if (e.target?.tagName === 'INPUT') return; if (!e.repeat) { this.down.add(k); this.hit.add(k); this.any?.(k); } if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); }); addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) this.down.delete(k); }); addEventListener('blur', () => this.down.clear());
    // drag anywhere that is not a button: camera
    this.drags = new Map(); el.addEventListener('pointerdown', (e) => { this.any?.('tap'); if (e.pointerType === 'touch') this.touch = true; if (e.pointerType === 'touch' && this.isStick(e.clientX, e.clientY) && !this.sid) { this.sid = e.pointerId; this.so = { x: e.clientX, y: e.clientY }; this.onStick?.(this.so, this.stick, true); } else this.drags.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture?.(e.pointerId); });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === this.sid) { let x = (e.clientX - this.so.x) / 52, y = (e.clientY - this.so.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick.x = x; this.stick.y = -y; this.onStick?.(this.so, this.stick, true); return; } const d = this.drags.get(e.pointerId); if (!d) return; this.look.x += (e.clientX - d.x) * 0.0052 * this.sense; this.look.y += (e.clientY - d.y) * 0.0036 * this.sense; d.x = e.clientX; d.y = e.clientY; });
    const end = (e) => { if (e.pointerId === this.sid) { this.sid = null; this.stick.x = this.stick.y = 0; this.onStick?.(this.so, this.stick, false); } this.drags.delete(e.pointerId); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('contextmenu', (e) => e.preventDefault()); this.lefty = false;
  }
  reset() {
    this.down.clear(); this.hit.clear(); this.drags.clear();
    this.stick.x = this.stick.y = this.look.x = this.look.y = 0;
    this.waitNeutral = this.gpEngaged;
  }
  isStick(x, y) { return (this.lefty ? x > innerWidth * 0.52 : x < innerWidth * 0.48) && y > innerHeight * 0.3; }
  /** the HUD calls these for its own buttons */
  press(k) { this.down.add(k); this.hit.add(k); this.any?.(k); } release(k) { this.down.delete(k); }
  read(dt) {
    const D = this.down, H = this.hit, o = { x: (D.has('r') ? 1 : 0) - (D.has('l') ? 1 : 0) + this.stick.x, y: (D.has('u') ? 1 : 0) - (D.has('d') ? 1 : 0) + this.stick.y, lookX: this.look.x + ((D.has('cr') ? 1 : 0) - (D.has('cl') ? 1 : 0)) * dt * 2.4, lookY: this.look.y, jump: H.has('jump'), hold: D.has('jump'), rock: H.has('rock'), paper: H.has('paper'), scissors: H.has('scissors'), paperHold: D.has('paper'), count: D.has('count'), pause: H.has('pause'), byTouch: this.touch }; this.look.x = this.look.y = 0; H.clear();
    const g = [...(navigator.getGamepads?.() ?? [])].find(Boolean); if (g) { const B = (i) => !!g.buttons[i]?.pressed, dz = (v) => (Math.abs(v) < 0.16 ? 0 : v), was = this.gp ?? {}, now = { jump: B(0), rock: B(2), paper: B(3), scissors: B(1), count: B(7) || B(5) || B(6), pause: B(9) };
      this.gpEngaged = Object.values(now).some(Boolean) || g.axes.slice(0, 4).some((v) => dz(v));
      if (this.waitNeutral) {
        this.waitNeutral = this.gpEngaged;
        this.gp = now;
        return o;
      }
      o.nav = B(13) || B(15) ? 1 : B(12) || B(14) ? -1 : Math.sign(dz(g.axes[0] ?? 0)) || Math.sign(dz(g.axes[1] ?? 0));
      o.accept = now.jump && !was.jump;
      o.cancel = now.scissors && !was.scissors;
      o.x += dz(g.axes[0] ?? 0); o.y -= dz(g.axes[1] ?? 0); o.lookX += dz(g.axes[2] ?? 0) * dt * 2.8; o.lookY += dz(g.axes[3] ?? 0) * dt * 1.8; for (const k of ['jump', 'rock', 'paper', 'scissors', 'pause']) if (now[k] && !was[k]) o[k] = true; o.hold ||= now.jump; o.paperHold ||= now.paper; o.count ||= now.count; this.gp = now; }
    return this.fake ? Object.assign(o, this.fake(o, dt)) : o;
  }
}

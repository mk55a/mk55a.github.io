// The projector on the Films page: a beam across the title, with grain drifting through it.
import { C, cl, calm } from './shared.js';
export class Beam {
  constructor(c) {
    this.c = c; this.g = c.getContext('2d'); this.T = 0; this.mx = this.my = -999;
    c.parentElement.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; this.vx = cl(x - this.mx, -30, 30); this.vy = cl(y - this.my, -30, 30); this.mx = x; this.my = y; this.stir(); });
  }
  build() {
    const W = this.c.clientWidth, H = this.c.clientHeight; if (!W) return false; if (W === this.W && H === this.H) return true;
    this.W = W; this.H = H; this.D = Math.min(1.5, devicePixelRatio || 1); this.c.width = Math.round(W * this.D); this.c.height = Math.round(H * this.D);
    this.n = W < 700 ? 170 : 420; this.p = Array.from({ length: this.n }, () => ({ u: Math.random(), v: Math.random() * 2 - 1, s: 1.2 + Math.random() * 2.2, k: Math.random() * 6.28, x: 0, y: 0, a: 0, b: 0, vx: 0, vy: 0 })); return true;
  }
  spot(u, v) { // u: from the lens to the wall, v: across the beam
    const W = this.W, H = this.H, x = W * 1.02 - u * W * 1.1, mid = H * .06 + u * H * .42, half = 8 + u * H * .56; return [x, mid + v * half];
  }
  stir() { if (calm() || !this.p) return; for (const m of this.p) { const dx = m.x - this.mx, dy = m.y - this.my, q = Math.hypot(dx, dy); if (q < 90) { const f = 1 - q / 90; m.vx += this.vx * f * 9; m.vy += this.vy * f * 9; } } }
  run(on) { cancelAnimationFrame(this.raf); if (!on || !this.build()) return; if (calm()) return this.paint(0); let l = performance.now(); const f = (t) => { this.raf = requestAnimationFrame(f); const dt = cl((t - l) / 1000, .001, .033); l = t; this.T += dt; this.paint(dt); }; this.raf = requestAnimationFrame(f); }
  paint(dt) {
    const g = this.g, W = this.W, H = this.H, T = this.T, fl = calm() ? 1 : .94 + .04 * Math.sin(T * 23) + .03 * Math.sin(T * 7.3);
    g.setTransform(this.D, 0, 0, this.D, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = 1; i <= 12; i++) { const w = i / 12, a = .026; const A = this.spot(0, -w), B = this.spot(1, -w), D = this.spot(1, w), E = this.spot(0, w), l = g.createLinearGradient(W, 0, 0, H * .5); l.addColorStop(0, C.spark); l.addColorStop(.25, C.accent); l.addColorStop(1, 'transparent'); g.globalAlpha = a * fl * 1.5; g.fillStyle = l; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...D); g.lineTo(...E); g.fill(); }
    g.fillStyle = C.spark; const dr = Math.exp(-dt * 2.2);
    for (const m of this.p) {
      m.vx *= dr; m.vy *= dr; m.a += (m.vx - m.a * .6) * dt; m.b += (m.vy - m.b * .6) * dt; m.v += Math.sin(T * .4 + m.k) * dt * .03; m.u += dt * .008; if (m.u > 1) m.u = .02;
      const [x, y] = this.spot(m.u, m.v * .95); m.x = x + m.a; m.y = y + m.b + Math.sin(T * .5 + m.k) * 6;
      g.globalAlpha = (1 - Math.abs(m.v) * .75) * (.35 + .65 * Math.abs(Math.sin(T * .7 + m.k))) * (1.1 - m.u * .8) * fl; g.fillRect(m.x, m.y, m.s, m.s);
    }
    g.globalAlpha = 1;
  }
}

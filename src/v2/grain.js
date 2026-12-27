// Words made of grain, as on the home page. The text underneath stays real text.
import { C, cl, calm, pad } from './shared.js';
export class Grain {
  constructor(root) { this.root = root; this.c = root.querySelector('canvas'); this.g = this.c.getContext('2d'); this.n = 0; this.first = true; this.move = (e) => { if (e.pointerType === 'touch' || calm()) return; const r = this.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now(), d = Math.max(8, t - (this.mt || 0)); this.push(x, y, cl((x - (this.mx ?? x)) / d, -1.2, 1.2), cl((y - (this.my ?? y)) / d, -1.2, 1.2)); this.mx = x; this.my = y; this.mt = t; }; root.addEventListener('pointermove', this.move); root.addEventListener('pointerdown', (e) => { const r = this.c.getBoundingClientRect(); this.burst(e.clientX - r.left, e.clientY - r.top); }); }
  build() {
    const box = this.c.getBoundingClientRect(); if (!box.width) return false; const key = Math.round(box.width) + 'x' + Math.round(box.height); if (key === this.key) return false; this.key = key; this.D = Math.min(2, window.devicePixelRatio || 1); this.W = box.width; this.H = box.height; this.c.width = Math.round(box.width * this.D); this.c.height = Math.round(box.height * this.D); const P = [], C = []; let st = 2;
    this.root.querySelectorAll('[data-g]').forEach((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e), fs = parseFloat(cs.fontSize); st = Math.max(1.5, fs / 34); const a = pad(r.width + 4, r.height + 4), g = a.getContext('2d', { willReadFrequently: true }); g.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily; const t = e.textContent, m = g.measureText(t); g.fillText(t, 0, (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); const d = g.getImageData(0, 0, a.width, a.height).data, am = e.dataset.g === 'a' ? 1 : 0; for (let y = st / 2; y < a.height; y += st) for (let x = st / 2; x < a.width; x += st) if (d[((y | 0) * a.width + (x | 0)) * 4 + 3] > 110) { P.push(r.left - box.left + x + (Math.random() - .5) * st * .8, r.top - box.top + y + (Math.random() - .5) * st * .8); C.push(am); } });
    this.root.querySelectorAll('img').forEach((e) => { // a photo: more grains where it is lighter (Floyd-Steinberg), amber in the mid tones and pale in the light
      const r = e.getBoundingClientRect(), ox = r.left - box.left, oy = r.top - box.top; st = Math.max(1.7, r.width / 235);
      const w = r.width / st | 0, h = r.height / st | 0, a = pad(w, h), g = a.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(e, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data, tone = new Float32Array(w * h).map((_, i) => d[i * 4] / 255), left = tone.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, on = left[i] > .5, k = left[i] - on;
        if (x + 1 < w) left[i + 1] += k * 7 / 16; if (y + 1 < h) { if (x) left[i + w - 1] += k * 3 / 16; left[i + w] += k * 5 / 16; if (x + 1 < w) left[i + w + 1] += k / 16; }
        if (on) { P.push(ox + (x + .5 + (Math.random() - .5) * .5) * st, oy + (y + .5 + (Math.random() - .5) * .5) * st); C.push(tone[i] + (Math.random() - .5) * .22 < .84 ? 1 : 0); }
      }
    });
    const n = this.n = C.length; this.st = st; this.t = new Float32Array(P); this.col = C; this.p = new Float32Array(P); this.v = new Float32Array(n * 2); this.h = new Float32Array(n); this.d = new Float32Array(n); return true;
  }
  show() { // gather once, then stop drawing until someone stirs it
    if (!this.build()) return; const go = this.first && !calm(); this.first = false; if (go) for (let i = 0; i < this.n; i++) { this.p[i * 2] += (Math.random() - .3) * 260; this.p[i * 2 + 1] += (Math.random() - .5) * this.H * 1.1; this.h[i] = 1; this.d[i] = Math.random() * .3; }
    this.paint(); this.root.querySelectorAll('[data-g]').forEach((e) => { e.style.color = 'transparent'; }); if (go) { this.wake(); if (this.root.tagName === 'H1') setTimeout(() => this.breeze(), 2600); }
  }
  burst(x, y) { if (calm()) return; let any = false; for (let i = 0; i < this.n; i++) { const dx = this.p[i * 2] - x, dy = this.p[i * 2 + 1] - y, q = Math.hypot(dx, dy) || 1; if (q < 90) { const f = (1 - q / 90) * 520; this.v[i * 2] += dx / q * f; this.v[i * 2 + 1] += dy / q * f; this.h[i] = 1; any = true; } } if (any) this.wake(); }
  breeze(again) { // once, on its own: shows that the words can be stirred
    if (calm() || (this.mt && !again) || document.hidden) return; const t0 = performance.now(); const f = (t) => { const k = (t - t0) / 1100; if (k > 1 || (this.mt && !again)) return; const m = this.W / 9000, x = this.W * k; let any = false; for (let i = 0; i < this.n; i++) { const d = Math.abs(this.p[i * 2] - x); if (d < 34) { this.v[i * 2 + 1] -= (1 - d / 34) * (22 + m * 60); this.h[i] = Math.min(.9, this.h[i] + .25); any = true; } } if (any) this.wake(); requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  push(x, y, vx, vy) { if (!this.n || (!vx && !vy)) return; const R = 46; let any = false; for (let i = 0; i < this.n; i++) { const dx = this.p[i * 2] - x, dy = this.p[i * 2 + 1] - y, q = dx * dx + dy * dy; if (q < R * R) { const f = 1 - Math.sqrt(q) / R; this.v[i * 2] += (vx * 420 + dx * 4) * f; this.v[i * 2 + 1] += (vy * 420 + dy * 4) * f; this.h[i] = Math.min(1, this.h[i] + f * .8); any = true; } } if (any) this.wake(); }
  wake() { if (this.raf) return; let last = performance.now(); const f = (t) => { const dt = cl((t - last) / 1000, .001, .033); last = t; const more = this.step(dt); this.paint(); this.raf = more ? requestAnimationFrame(f) : 0; }; this.raf = requestAnimationFrame(f); }
  step(dt) { const dr = Math.exp(-dt * 13); let more = false; for (let i = 0; i < this.n; i++) { if (this.d[i] > 0) { this.d[i] -= dt; more = true; continue; } const a = i * 2, b = a + 1, ex = this.t[a] - this.p[a], ey = this.t[b] - this.p[b]; this.v[a] = (this.v[a] + ex * 130 * dt) * dr; this.v[b] = (this.v[b] + ey * 130 * dt) * dr; this.p[a] += this.v[a] * dt; this.p[b] += this.v[b] * dt; if (Math.abs(ex) + Math.abs(ey) + Math.abs(this.v[a]) * .05 + Math.abs(this.v[b]) * .05 < .3) this.h[i] = Math.max(0, this.h[i] - dt * 3); else this.h[i] = Math.max(.12, this.h[i] - dt * .9); if (this.h[i] > 0) more = true; } return more; }
  paint() { const g = this.g, s = this.st + .55; g.setTransform(this.D, 0, 0, this.D, 0, 0); g.clearRect(0, 0, this.W, this.H); for (let k = 0; k < 3; k++) { g.fillStyle = [C.text, C.accent, C.spark][k]; g.beginPath(); for (let i = 0; i < this.n; i++) if ((this.h[i] > .45 ? 2 : this.col[i]) === k) g.rect(this.p[i * 2] - s / 2, this.p[i * 2 + 1] - s / 2, s, s); g.fill(); } }
}

// Every [data-grain] heading and [data-portrait] on the page: gathers when it scrolls into view.
export function grains() {
  const by = new Map([...document.querySelectorAll('[data-grain], [data-portrait]')].map((r) => [r, new Grain(r)]));
  const eye = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; const g = by.get(e.target), img = e.target.querySelector('img'); if (img) img.decode().then(() => g.show(), () => e.target.classList.add('plain')); else g.show(); }), { rootMargin: '0px 0px -6% 0px' });
  by.forEach((_, r) => eye.observe(r));
  addEventListener('resize', () => by.forEach((g) => { if (!g.first) g.show(); }));
  return by;
}

// The red thread on the About page. It arrives from Act II (its red cube becomes the name plate), passes behind
// the scene, comes out below and splits: Games and Films. Opened any other way, it draws itself in.
import { lineBetween, pointsFor, pointsOf } from '../thread/paths.js';

const root = document.documentElement;
const page = document.querySelector('.about-page');
const vn = page.querySelector('[data-vn]');
const fork = page.querySelector('.fork');
const line = Object.fromEntries(['in', 'out', 'games', 'films'].map((k) => [k, page.querySelector(`.t-${k}`)]));
const knot = page.querySelector('.t-knot');
const plate = () => (vn.querySelector('.scene.on') ?? vn).querySelector('.plate');

function lay() {
  const o = page.getBoundingClientRect();
  const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; };
  const p = at(plate());
  const v = at(vn);
  const a = fork.querySelector('[href="/games"]');
  const g = at(a.querySelector('b'));
  const f = at(fork.querySelector('[href="/films"] b'));
  const GAP = 18;
  line.in.setAttribute('d', `M -20 ${p.y + 70} C ${p.l * 0.4} ${p.y + 78} ${p.l * 0.5} ${p.y} ${p.l + 2} ${p.y}`);

  const stacked = f.t > g.b;
  const x = stacked ? v.l + 20 : p.x;
  const k = stacked ? { x: x + 26, y: (g.y + f.y) / 2 } : { x: x + Math.min(96, (g.l - x) * 0.3), y: g.y + 26 };
  line.out.setAttribute('d', `M ${x} ${v.b} C ${x} ${v.b + (k.y - v.b) * 0.75} ${x} ${k.y} ${k.x} ${k.y}`);
  knot.setAttribute('cx', k.x);
  knot.setAttribute('cy', k.y);
  const bend = (e) => `M ${k.x} ${k.y} C ${k.x + (e.l - k.x) * 0.45} ${k.y} ${k.x + (e.l - k.x) * 0.4} ${e.y} ${e.l - GAP} ${e.y}`;
  line.games.setAttribute('d', bend(g));
  if (stacked) line.films.setAttribute('d', bend(f));
  else {
    // side by side, the Films thread dips under Games on its way
    const under = at(a);
    const low = under.b + 14;
    const rise = (f.l - GAP - under.r) / 2;
    line.films.setAttribute('d', `M ${k.x} ${k.y} C ${k.x + (g.l - k.x) * 0.35} ${k.y} ${k.x + (g.l - k.x) * 0.55} ${low} ${g.l + 40} ${low} L ${under.r - 10} ${low} C ${under.r + rise + 10} ${low} ${under.r + rise - 10} ${f.y} ${f.l - GAP} ${f.y}`);
  }
}

lay();
new ResizeObserver(lay).observe(page);
vn.querySelectorAll('.box').forEach((b) => new ResizeObserver(lay).observe(b));
vn.addEventListener('scene', lay);
document.fonts?.ready.then(lay);

const drawn = () => {
  page.classList.add('drawn');
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { page.classList.add('split'); io.disconnect(); } }, { rootMargin: '0px 0px -30px 0px' }).observe(fork);
};

for (const a of fork.querySelectorAll('a')) {
  const name = `to-${a.dataset.branch}`;
  for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => page.classList.add(name));
  for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => page.classList.remove(name));
}

// --- Arriving from Act II ---
// The page opened with that thread already on it, where it lay (the inline script in about.astro).
const carried = document.querySelector('.carried');
if (root.classList.contains('arriving') && window.__thread) {
  const t = window.__thread;
  const path = carried.querySelector('path');
  const cube = carried.querySelector('rect');
  const N = 90;
  const from = pointsFor(path, t.points, N);
  const end = from[N];
  let began = 0;
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  const frame = (now) => {
    began ||= now;
    const e = ease(Math.min(1, (now - began) / 1300));
    // measured each frame: the page may still be settling (fonts, a scroll)
    const p = plate().getBoundingClientRect();
    const m = line.in.getScreenCTM();
    const to = pointsOf(line.in, N).map(([x, y]) => [x + m.e + scrollX, y + m.f + scrollY]);
    path.setAttribute('d', lineBetween(from, to, e));
    path.style.strokeWidth = t.width + (4 - t.width) * e;
    const mix = (a, b) => a + (b - a) * e;
    const s = t.voxel;
    const box = { x: mix(end[0] - s, p.left + scrollX), y: mix(end[1] - s, p.top + scrollY), width: mix(s * 2, p.width), height: mix(s * 2, p.height) };
    for (const key in box) cube.setAttribute(key, box[key]);
    if (e > 0.35) root.classList.add('landing');
    if (now - began < 1300) return requestAnimationFrame(frame);
    page.classList.add('carried-in', 'drawn');
    root.classList.remove('arriving', 'landing');
    carried.remove();
    dispatchEvent(new Event('thread-arrived'));
    drawn();
  };
  requestAnimationFrame(frame);
} else {
  carried?.remove();
  requestAnimationFrame(() => requestAnimationFrame(drawn));
}

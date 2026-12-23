// The red thread on the About page. It arrives from Act II and ends here: its red cube becomes the name plate.
// Opened any other way, it draws itself in.
import { lineBetween, pointsFor, pointsOf } from '../thread/paths.js';

const root = document.documentElement;
const page = document.querySelector('.about-page');
const vn = page.querySelector('[data-vn]');
const line = page.querySelector('.thread path');
const plate = () => (vn.querySelector('.scene.on') ?? vn).querySelector('.plate');

function lay() {
  const o = page.getBoundingClientRect();
  const p = plate().getBoundingClientRect();
  const x = p.left - o.left;
  const y = (p.top + p.bottom) / 2 - o.top;
  line.setAttribute('d', `M -20 ${y + 70} C ${x * 0.4} ${y + 78} ${x * 0.5} ${y} ${x + 2} ${y}`);
}

lay();
new ResizeObserver(lay).observe(page);
vn.querySelectorAll('.box').forEach((b) => new ResizeObserver(lay).observe(b));
vn.addEventListener('scene', lay);
document.fonts?.ready.then(lay);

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
    const m = line.getScreenCTM();
    const to = pointsOf(line, N).map(([x, y]) => [x + m.e + scrollX, y + m.f + scrollY]);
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
  };
  requestAnimationFrame(frame);
} else {
  carried?.remove();
  requestAnimationFrame(() => page.classList.add('drawn'));
}

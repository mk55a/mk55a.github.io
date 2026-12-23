// Leaving the story for the About page, which picks the red thread up where Act II left it.
// thread: Act II's threadOnScreen(), or nothing (then the page just clears). See lib/about-thread.js.
const PAPER = '#F7F4EE';
let leaving = null;

export function toAbout(thread) {
  if (leaving) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { location.href = '/about/'; return; }
  document.documentElement.style.background = document.body.style.background = PAPER;
  leaving = [...document.querySelectorAll('.stage, .top, .hint, .acts')].map((el) =>
    el.animate({ opacity: 0 }, { duration: thread ? 520 : 280, easing: 'ease-in-out', fill: 'forwards' }));
  if (thread) {
    dispatchEvent(new Event('thread-to-identity')); // counted, see Visits.astro
    const { points, width, voxel } = thread;
    const end = points.at(-1);
    const d = 'M' + points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L');
    document.body.insertAdjacentHTML('beforeend', `<svg aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:9;pointer-events:none">
      <path d="${d}" fill="none" stroke="#C8102E" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="${end.x - voxel}" y="${end.y - voxel}" width="${voxel * 2}" height="${voxel * 2}" rx="2" fill="#C8102E" /></svg>`);
    document.body.lastElementChild.animate({ opacity: [0, 1] }, { duration: 260 });
    try { sessionStorage.setItem('thread', JSON.stringify({ points, width, voxel, w: innerWidth, h: innerHeight })); } catch { /* it draws itself in instead */ }
  }
  setTimeout(() => { location.href = '/about/'; }, thread ? 560 : 280);
}

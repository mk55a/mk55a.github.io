// Clips play only while on screen, and not at all on a data saver. With reduced motion they wait for you to press play.
import { calm } from './shared.js';
const videos = [...document.querySelectorAll('video[data-src]')];
if (innerWidth < 700) videos.forEach((v) => { if (v.dataset.small) v.dataset.src = v.dataset.small; }); // a lighter file for phones
if (calm()) videos.forEach((v) => { if (!v.closest('a')) { v.src = v.dataset.src; v.preload = 'none'; v.controls = true; } });
else if (!navigator.connection?.saveData) {
  const io = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
    v.play().catch(() => {});
  }), { threshold: 0.35 });
  videos.forEach((v) => io.observe(v));
}

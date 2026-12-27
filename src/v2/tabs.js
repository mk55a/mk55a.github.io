// The section tabs: one highlight slides to the section you are in (src/components/v2/Tabs.astro).
import { calm } from './shared.js';
const strip = document.querySelector('[data-tabs]');
if (strip) {
  const pill = strip.querySelector('i'), links = [...strip.querySelectorAll('a')], secs = links.map((a) => document.getElementById(a.hash.slice(1)));
  let at = -2, tick = 0, was = 0;
  const place = () => {
    const a = links[at];
    // The edge facing the new section sets off first and the other one catches up, so the pill stretches across.
    if (a) {
      const l = a.offsetLeft, on = strip.classList.contains('on');
      pill.dataset.go = !on || l === was ? '' : l > was ? 'right' : 'left';
      pill.style.setProperty('--l', l + 'px'); pill.style.setProperty('--r', l + a.offsetWidth + 'px');
      was = l;
    }
    strip.classList.toggle('on', !!a);
    strip.scrollTo({ left: a ? a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2 : 0, behavior: calm() ? 'auto' : 'smooth' });
  };
  const look = () => {
    tick = 0;
    let k = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < Math.min(220, innerHeight * 0.3)) k = i; });
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 30) k = secs.length - 1;
    if (k === at) return;
    at = k;
    links.forEach((a, i) => { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    place();
  };
  const soon = () => { tick ||= requestAnimationFrame(look); };
  look();
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', () => { place(); soon(); });
  document.fonts.ready.then(place);
}

// Any link into Games or Films from another part of the site: this page clears to the same bone paper, then the next
// one opens on it in its own way (see games/index.astro and films.astro).
const PAPER = '#F7F4EE';
let clearing = null;

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest?.('a');
  const to = link?.getAttribute('href');
  if (!['/games', '/films'].includes(to) || location.pathname.startsWith(to)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  if (clearing) return;
  document.documentElement.style.background = document.body.style.background = PAPER;
  const fade = (sel, delay = 0) => [...document.querySelectorAll(sel)].map((el) =>
    el.animate({ opacity: 0 }, { duration: 260, delay, easing: 'ease-in', fill: 'forwards' }));
  clearing = document.querySelector('.stage') ? fade('.stage, .top, .hint, .acts') : fade('main, footer'); // inside pages keep the header
  setTimeout(() => { location.href = to; }, 260);
});

// Back button: the browser may bring this page back exactly as it was left, cleared.
addEventListener('pageshow', () => {
  clearing?.forEach((a) => a.cancel());
  clearing = null;
  document.documentElement.style.background = document.body.style.background = '';
});

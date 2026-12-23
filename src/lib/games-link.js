// Any link into /games from another part of the site: this page clears to the same bone paper, then the Games page
// loads in on it (see games/index.astro). From the finale, the word you chose stays up while the rest clears.
const PAPER = '#F7F4EE';
let clearing = null;

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest?.('a');
  if (link?.getAttribute('href') !== '/games' || location.pathname.startsWith('/games')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  if (clearing) return;
  document.documentElement.style.background = document.body.style.background = PAPER;
  const fork = link.closest('.act-fork');
  const fade = (sel, delay = 0) => [...document.querySelectorAll(sel)].map((el) =>
    el.animate({ opacity: 0 }, { duration: 260, delay, easing: 'ease-in', fill: 'forwards' }));
  clearing = fork
    ? [...fade('.top, .hint, .acts, .fork-name, .fork-about, .fork-body > :not(.fork-link-games), .fork-replay'), ...fade('.stage', 260)]
    : document.querySelector('.stage') ? fade('.stage, .top, .hint, .acts') : fade('main, footer'); // inside pages keep the header
  setTimeout(() => { location.href = '/games'; }, fork ? 520 : 260);
});

// Back button: the browser may bring this page back exactly as it was left, cleared.
addEventListener('pageshow', () => {
  clearing?.forEach((a) => a.cancel());
  clearing = null;
  document.documentElement.style.background = document.body.style.background = '';
});

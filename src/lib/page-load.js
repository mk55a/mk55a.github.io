// The end of Games or Films loading in: the CSS in games/index.astro and films.astro does the drawing, this tallies
// the numbers (Games) and takes the loading state off again.
const root = document.documentElement;

if (root.classList.contains('loading')) {
  document.querySelectorAll('.stats dd').forEach((el, i) => {
    const text = el.textContent, n = parseInt(text.replace(/\D/g, ''), 10);
    if (!n) return;
    let start = null;
    const step = (now) => {
      start ??= now + 1150 + i * 90;
      const k = Math.max(0, Math.min(1, (now - start) / 900));
      el.textContent = k === 1 ? text : text.replace(/\d+/, Math.round(n * (1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  document.querySelector('.site-nav').addEventListener('animationend', (e) => {
    if (e.animationName !== 'load') return;
    setTimeout(() => {
      root.classList.remove('loading');
      dispatchEvent(new Event('page-loaded'));
    }, 300);
  });
}

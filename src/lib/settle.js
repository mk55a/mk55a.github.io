// The shipped games slide into place as you scroll to them: each starts a little off its spot (--dx, --dy, --r)
// and --k runs from 0 to 1 while it comes up the screen. Once in place it stays.
const cards = [...document.querySelectorAll('[data-settle] > li')];

if (cards.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let waiting = new Set(cards);
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    for (const li of waiting) {
      const t = Math.max(0, Math.min(1, (vh - li.getBoundingClientRect().top) / (vh * 0.55)));
      const k = Math.max(+li.style.getPropertyValue('--k') || 0, t * (2 - t));
      li.style.setProperty('--k', k.toFixed(3));
      if (t === 1) waiting.delete(li);
    }
    if (!waiting.size) removeEventListener('scroll', queue);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

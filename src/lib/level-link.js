// Any link into /games from another part of the site: dark tiles build up from the click until they
// cover the screen, then the page changes. /games opens on the same dark, so the cut is invisible (see level-intro.js).
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const INK = '#0A0A0A';
let cover = null;

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest?.('a');
  if (link?.getAttribute('href') !== '/games' || reduced.matches || location.pathname.startsWith('/games')) return;
  e.preventDefault();
  if (cover) return;
  const box = link.getBoundingClientRect();
  const fromKeyboard = !e.clientX && !e.clientY;
  build(fromKeyboard ? box.x + box.width / 2 : e.clientX, fromKeyboard ? box.y + box.height / 2 : e.clientY);
  setTimeout(() => { location.href = '/games'; }, 430);
});

// Back button: the browser may bring this page back exactly as it was left, covered.
addEventListener('pageshow', () => { cover?.remove(); cover = null; });

function build(cx, cy) {
  const W = innerWidth, H = innerHeight;
  cover = document.createElement('canvas');
  cover.width = W; cover.height = H;
  cover.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:100';
  document.body.append(cover);
  const g = cover.getContext('2d');
  const s = Math.max(40, Math.ceil(Math.max(W, H) / 22));
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const start = performance.now();
  const canvas = cover;
  (function frame(now) {
    const t = (now - start) / 1000;
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
      const k = Math.min(1, (t - (Math.hypot(x + s / 2 - cx, y + s / 2 - cy) / far) * 0.24) / 0.14);
      if (k <= 0) continue;
      const w = k === 1 ? s + 1 : s * k; // +1: no hairlines between finished tiles
      g.fillStyle = k < 0.6 ? '#C8102E' : INK;
      g.fillRect(x + (s - w) / 2, y + (s - w) / 2, w, w);
    }
    if (t < 0.45 && canvas.isConnected) requestAnimationFrame(frame);
  })(start);
}

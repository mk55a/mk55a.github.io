// Buttons on the inside pages.
// Magnetic: near the cursor a button leans towards it, its icon a little further, and springs back.
// Fill: the hover colour floods in from the point where the cursor came in.
// Copy: the Email button copies the address and says so, since mail links often open nothing.
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const REACH = 22; // px outside the button where the pull starts
const PULL = 0.3;
const MAX = 6; // px; less than the gap between buttons

const buttons = [...document.querySelectorAll('.btn:not(.locked)')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));

if (fine) {
  for (const { el } of buttons) {
    const origin = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--fx', `${e.clientX - r.left}px`);
      el.style.setProperty('--fy', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointerenter', origin);
    el.addEventListener('pointerleave', origin);
  }
}

if (fine && !still) {
  const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));
  let raf = 0;
  let mouse = null;

  const tick = () => {
    // only the closest button is pulled, so neighbours don't fight over the cursor
    let best = null;
    let bestD = REACH;
    if (mouse) for (const b of buttons) {
      const r = b.el.getBoundingClientRect();
      if (!r.width) continue;
      const cx = r.left + r.width / 2 - b.x; // where it sits at rest
      const cy = r.top + r.height / 2 - b.y;
      const dx = mouse.x - cx;
      const dy = mouse.y - cy;
      const d = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
      if (d < bestD) { bestD = d; best = { b, dx, dy, fade: 1 - d / REACH }; }
    }
    let moving = false;
    for (const b of buttons) {
      const on = best?.b === b;
      b.tx = on ? clamp(best.dx * PULL) * best.fade : 0;
      b.ty = on ? clamp(best.dy * PULL) * best.fade : 0;
      b.vx = (b.vx + (b.tx - b.x) * 0.16) * 0.74;
      b.vy = (b.vy + (b.ty - b.y) * 0.16) * 0.74;
      b.x += b.vx;
      b.y += b.vy;
      if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) + Math.abs(b.vx) + Math.abs(b.vy) > 0.05) moving = true;
      else { b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0; }
      b.el.style.setProperty('--mx', `${b.x.toFixed(2)}px`);
      b.el.style.setProperty('--my', `${b.y.toFixed(2)}px`);
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; wake(); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; wake(); });
}

for (const el of document.querySelectorAll('[data-copy-email]')) {
  const label = el.querySelector('.label');
  const say = el.querySelector('[role="status"]');
  const rest = label.textContent;
  let timer = 0;
  el.addEventListener('click', async (e) => {
    const address = el.href.replace('mailto:', '');
    if (!navigator.clipboard) return; // no clipboard: let the mail link work
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      location.href = el.href;
      return;
    }
    clearTimeout(timer);
    el.classList.add('copied');
    label.textContent = 'Copied';
    say.textContent = 'Email address copied';
    timer = setTimeout(() => {
      el.classList.remove('copied');
      label.textContent = rest;
      say.textContent = '';
    }, 1800);
  });
}

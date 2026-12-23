// The 404 page's thread: it draws in from the left edge to the right, snaps, and both loose ends fall,
// swing and sway. They shy away from the cursor or a finger.
// Each end is a rope: points joined by fixed-length links, moved by gravity (Verlet), pinned at one end.
const svg = document.querySelector('[data-snapped-thread]');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LINK = 12, GRAVITY = 0.42, DRAG = 0.985, REACH = 95, STEP = 1000 / 60;
const DRAW = 750, SNAP = 1150; // ms after the page opens

const make = (cls) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  if (cls) p.setAttribute('class', cls);
  return svg.appendChild(p);
};
const whole = make();
const paths = [make(), make()], frays = [make('fray'), make('fray')];

let w, h, sides, ropes, snapped = false, time = 0;
const mouse = { x: -999, y: -999 };

// The parts that stay put, as points a link apart, each ending where its loose end hangs from.
const walk = (from, c1, c2, to) => {
  const at = (t) => { const u = 1 - t; return ['x', 'y'].map((k) => u * u * u * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * to[k]); };
  const out = [{ ...from }];
  for (let t = 0; t <= 1; t += 0.002) {
    const [x, y] = at(t), last = out[out.length - 1];
    if (Math.hypot(x - last.x, y - last.y) >= LINK) out.push({ x, y });
  }
  return out;
};

function layout() {
  ({ clientWidth: w, clientHeight: h } = svg);
  const phone = w < 700; // a wider break there, so the ends are long enough to hang
  const y = h * (phone ? 0.24 : 0.27), a = { x: w * (phone ? 0.38 : 0.5), y }, b = { x: w * (phone ? 0.88 : 0.8), y: y - 6 };
  sides = [
    walk({ x: -10, y: y + h * 0.17 }, { x: a.x * 0.32, y: y + h * 0.17 }, { x: a.x * 0.44, y: y - h * 0.1 }, a),
    walk({ x: w + 30, y: y + 14 }, { x: b.x + (w - b.x) * 0.7, y: y + 14 }, { x: b.x + (w - b.x) * 0.4, y: y - 20 }, b),
  ];
  // Before it snaps, the middle is one piece between the two; it breaks nearer the right.
  const p = sides[0].at(-1), q = sides[1].at(-1), n = Math.max(8, Math.round((q.x - p.x) / LINK));
  const mid = Array.from({ length: n - 1 }, (_, i) => {
    const t = (i + 1) / n;
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t + Math.sin(t * Math.PI) * 16 };
  });
  const cut = Math.round(mid.length * 0.62);
  const rope = (side, loose) => [...side.slice(-3).map((o) => ({ ...o, pin: true })), ...loose].map((o) => ({ ...o, px: o.x, py: o.y }));
  ropes = [rope(sides[0], mid.slice(0, cut)), rope(sides[1], mid.slice(cut).reverse())];
}

function step() {
  time += STEP;
  ropes.forEach((r, k) => {
    r.forEach((o, i) => {
      if (o.pin) return;
      const vx = (o.x - o.px) * DRAG, vy = (o.y - o.py) * DRAG;
      o.px = o.x; o.py = o.y;
      o.x += vx + Math.sin(time / 1300 + k * 2 + i * 0.08) * 0.016;
      o.y += vy + GRAVITY;
      const dx = o.x - mouse.x, dy = o.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < REACH && d > 0) { const f = (1 - d / REACH) * 1.1; o.x += (dx / d) * f; o.y += (dy / d) * f * 0.5; }
    });
    const pull = (a, b, len, onlyIfCloser, k = 1) => {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      if (onlyIfCloser && d >= len) return;
      const m = ((d - len) / d) * k * (a.pin || b.pin ? 1 : 0.5);
      if (!a.pin) { a.x += dx * m; a.y += dy * m; }
      if (!b.pin) { b.x -= dx * m; b.y -= dy * m; }
    };
    for (let n = 0; n < 12; n++) {
      for (let i = 0; i < r.length - 2; i++) pull(r[i], r[i + 2], LINK * 1.9, true, 0.2); // it bends round, never sharp
      for (let i = 0; i < r.length - 1; i++) pull(r[i], r[i + 1], LINK);
    }
  });
}

const line = (pts) => {
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) d += `Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${((pts[i].x + pts[i + 1].x) / 2).toFixed(1)} ${((pts[i].y + pts[i + 1].y) / 2).toFixed(1)}`;
  const e = pts.at(-1);
  return `${d}L${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
};

function draw() {
  const full = ropes.map((r, k) => [...sides[k].slice(0, -3), ...r]);
  if (!snapped) { whole.setAttribute('d', line([...full[0], ...full[1].slice().reverse()])); return; }
  full.forEach((pts, k) => {
    paths[k].setAttribute('d', line(pts));
    const e = pts.at(-1), b = pts.at(-3), dir = Math.atan2(e.y - b.y, e.x - b.x);
    frays[k].setAttribute('d', [-0.5, 0.06, 0.62].map((a, i) => {
      const l = [17, 21, 15][i], x = e.x + Math.cos(dir + a) * l, y = e.y + Math.sin(dir + a) * l;
      return `M${e.x.toFixed(1)} ${e.y.toFixed(1)}Q${(e.x + Math.cos(dir + a * 0.3) * l * 0.55).toFixed(1)} ${(e.y + Math.sin(dir + a * 0.3) * l * 0.55).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(''));
  });
}

function snap() {
  snapped = true;
  whole.remove();
  // the ends spring back from the break
  ropes.forEach((r, k) => r.forEach((o, i) => { if (!o.pin) { const f = i / r.length; o.px += (k ? -7 : 7) * f; o.py += 5 * f; } }));
}

const settle = () => { snapped = true; whole.remove(); for (let i = 0; i < 900; i++) step(); draw(); };

layout();
if (still) settle();
else {
  draw();
  const length = whole.getTotalLength();
  whole.animate({ strokeDasharray: [`0 ${length}`, `${length} ${length}`] }, { duration: DRAW, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' });

  let last = performance.now(), start = last, owed = 0, seen = true;
  const frame = (now) => {
    requestAnimationFrame(frame);
    owed = Math.min(owed + now - last, 100);
    last = now;
    if (!seen) return;
    if (!snapped) { if (now - start > SNAP) snap(); else { owed = 0; return; } }
    if (owed < STEP) return;
    for (; owed >= STEP; owed -= STEP) step();
    draw();
  };
  requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(svg);

  const move = (e) => { const r = svg.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
  const away = () => { mouse.x = mouse.y = -999; };
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', move, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') away(); });
  addEventListener('pointercancel', away);
  document.documentElement.addEventListener('pointerleave', away);
}

let width = w;
addEventListener('resize', () => {
  if (svg.clientWidth === width && svg.clientHeight === h) return;
  layout();
  width = w;
  if (snapped) settle(); else draw();
});

if (import.meta.env.DEV) window.__snap = { snap, step, draw, mouse, get ropes() { return ropes; } };

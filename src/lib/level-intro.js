// The Games page opens like a level. The red dot from the header is the player: it runs in as a cube, trailing the
// red thread, jumps the blocks and hits the last one. The screen breaks into tiles that fall away from the page,
// and the player flies up to become the dot next to the name. About two seconds; any click, key or scroll skips the run.
// The inline script in games/index.astro decides whether it plays, and covers the page (html.level-intro) until this loads.
const RUN = 1.35, HIT = 0.12, FALL = 0.95, FLY = 0.75;
const INK = '#0A0A0A', BONE = '#F7F4EE', RED = '#C8102E';
const root = document.documentElement;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);

export function playIntro() {
  if (!root.classList.contains('level-intro')) return;
  window.__levelIntro = true; // tells the inline fail-safe that we made it
  const canvas = document.createElement('canvas');
  canvas.className = 'level';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const g = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  document.fonts?.load("80px 'Instrument Serif'");
  document.fonts?.load("12px 'IBM Plex Mono'");

  // --- The level ---
  const u = Math.round(Math.max(26, Math.min(56, Math.min(W, H) / 14)));
  const p = u * 0.8;
  const ground = Math.round(H * 0.68);
  const wide = W >= 700;
  const endX = W * (wide ? 0.74 : 0.78), startX = -p;
  const path = endX - startX;
  const reach = Math.max(path * 0.13, u * 2.2);
  const at = (f) => startX + path * f;
  const walls = wide ? [{ x: at(0.34), h: 1 }, { x: at(0.62), h: 2 }] : [{ x: at(0.48), h: 1 }];
  const jumps = walls.map((w) => ({ x: w.x, h: (w.h + 1.2) * u }));
  const blockY = ground - u * 5.2; // top of the block to hit
  jumps.push({ x: endX, h: ground - (blockY + u) - p });
  const lift = (x) => {
    for (const j of jumps) { const d = (x - j.x) / reach; if (Math.abs(d) < 1) return j.h * (1 - d * d); }
    return 0;
  };
  const turn = (x) => jumps.reduce((a, j) => a + clamp((x - j.x + reach) / (j.x === endX ? reach : 2 * reach)), 0) * Math.PI / 2;
  const playerY = (x) => ground - p / 2 - lift(x);

  function cube(x, y, s, front, top, side) {
    const d = s * 0.26;
    g.fillStyle = front; g.fillRect(x, y, s, s);
    g.fillStyle = top; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - d); g.lineTo(x + s + d, y - d); g.lineTo(x + s, y); g.fill();
    g.fillStyle = side; g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + s + d, y - d); g.lineTo(x + s + d, y + s - d); g.lineTo(x + s, y + s); g.fill();
  }

  function drawWorld(x, bump) {
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    // a faint grid: the tiles it will break into
    g.strokeStyle = 'rgba(247,244,238,0.055)'; g.lineWidth = 1; g.beginPath();
    for (let i = tile; i < W; i += tile) { g.moveTo(i + 0.5, 0); g.lineTo(i + 0.5, H); }
    for (let i = tile; i < H; i += tile) { g.moveTo(0, i + 0.5); g.lineTo(W, i + 0.5); }
    g.stroke();

    const left = wide ? W * 0.08 : 24;
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.fillStyle = '#EE3A55'; g.font = "400 16px 'IBM Plex Mono', monospace";
    if ('letterSpacing' in g) g.letterSpacing = '2px';
    const size = Math.min(170, W * 0.2, H * 0.2);
    const base = Math.min(H * 0.34, blockY + (wide ? u : -u));
    g.fillText('LEVEL 01', left + 4, base - size * 0.86);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.fillStyle = BONE; g.font = `400 ${size}px 'Instrument Serif', Georgia, serif`;
    g.fillText('Games', left, base);

    g.fillStyle = 'rgba(247,244,238,0.6)'; g.font = "400 12px 'IBM Plex Mono', monospace";
    if ('letterSpacing' in g) g.letterSpacing = '1.5px';
    g.fillText(`LOADING ${Math.round(clamp((x - startX) / path) * 100)}%`, left, H - 32);
    g.textAlign = 'right';
    g.fillText(matchMedia('(hover: none)').matches ? 'TAP TO SKIP' : 'CLICK TO SKIP', W - left, H - 32);
    if ('letterSpacing' in g) g.letterSpacing = '0px';

    g.fillStyle = 'rgba(247,244,238,0.28)'; g.fillRect(0, ground, W, 1.5);
    for (const w of walls) for (let i = 1; i <= w.h; i++) cube(w.x - u / 2, ground - u * i, u, '#3A3936', '#6F6B63', '#24231F');

    const by = blockY - bump * u * 0.45;
    cube(endX - u / 2, by, u, BONE, '#FFFFFF', '#B9B3A6');
    g.fillStyle = RED; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${u * 0.62}px Georgia, serif`;
    g.fillText('✦', endX, by + u * 0.53);

    // the thread, everywhere the player has been
    g.strokeStyle = RED; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, playerY(0));
    for (let i = 0; i < x; i += 6) g.lineTo(i, playerY(i));
    if (x > 0) g.lineTo(x, playerY(x));
    g.stroke();
  }

  function drawPlayer(x, y, s, angle, round) {
    g.save(); g.translate(x, y); g.rotate(angle);
    g.fillStyle = RED; g.beginPath();
    if (g.roundRect) g.roundRect(-s / 2, -s / 2, s, s, (s / 2) * round); else g.rect(-s / 2, -s / 2, s, s);
    g.fill(); g.restore();
  }

  // --- Breaking up ---
  const tile = Math.max(44, Math.ceil(Math.max(W, H) / 22));
  let shot = null, bits = [], sparks = [], from = null, dot = null;
  function shatter(x) {
    shot = document.createElement('canvas');
    shot.width = canvas.width; shot.height = canvas.height;
    shot.getContext('2d').drawImage(canvas, 0, 0);
    from = { x, y: playerY(x), a: turn(x) };
    const far = Math.hypot(W, H);
    for (let y = 0; y < H; y += tile) for (let i = 0; i < W; i += tile) {
      const dx = i + tile / 2 - from.x, dy = y + tile / 2 - from.y;
      bits.push({ x: i, y, wait: (Math.hypot(dx, dy) / far) * 0.3 + Math.random() * 0.06, vx: Math.sign(dx) * (20 + Math.random() * 90), vy: -60 - Math.random() * 160, spin: (Math.random() - 0.5) * 5 });
    }
    for (let i = 0; i < 16; i++) sparks.push({ a: Math.random() * 6.28, v: 160 + Math.random() * 320, s: u * (0.12 + Math.random() * 0.14) });
    const mark = document.querySelector('.site-nav .name-link i')?.getBoundingClientRect();
    dot = mark?.width ? { x: mark.x + mark.width / 2, y: mark.y + mark.height / 2, s: mark.width } : null;
    root.classList.add('level-open'); // drops the plain cover: the page shows between the tiles
    canvas.style.pointerEvents = 'none';
    countUp();
  }

  function drawFall(t) {
    g.clearRect(0, 0, W, H);
    for (const b of bits) {
      const k = Math.max(0, t - b.wait);
      const y = b.y + b.vy * k + 2600 * k * k;
      if (y > H + tile) continue;
      const w = Math.min(tile, W - b.x), h = Math.min(tile, H - b.y), s = 1 - Math.min(0.35, k * 0.6);
      g.save();
      g.translate(b.x + b.vx * k + w / 2, y + h / 2); g.rotate(b.spin * k); g.scale(s, s);
      g.drawImage(shot, b.x * dpr, b.y * dpr, w * dpr, h * dpr, -w / 2, -h / 2, w + 0.6, h + 0.6);
      g.restore();
    }
    g.fillStyle = RED;
    for (const s of sparks) {
      const size = s.s * clamp(1 - t / 0.6);
      if (size) g.fillRect(from.x + Math.cos(s.a) * s.v * t, from.y + Math.sin(s.a) * s.v * t + 900 * t * t, size, size);
    }
    if (dot && t < FLY) {
      const k = ease(t / FLY);
      drawPlayer(from.x + (dot.x - from.x) * k, from.y + (dot.y - from.y) * k + Math.sin(k * Math.PI) * u * 1.6, p + (dot.s - p) * k, from.a + k * Math.PI * 2, k);
    } else if (!dot) drawPlayer(from.x, from.y + 1500 * t * t, p, from.a + t * 4, 0);
    if (dot && t >= FLY) root.classList.add('level-landed');
  }

  // --- Clock ---
  let last = null, clock = 0, broke = null, skipped = false;
  const skip = () => { skipped = true; };
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  events.forEach((n) => addEventListener(n, skip, { passive: true }));

  function draw(time) {
    if (broke === null) {
      const x = startX + path * clamp(time / RUN);
      const bump = Math.sin(clamp((time - RUN) / HIT) * Math.PI);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawWorld(x, bump);
      if (time < RUN + HIT && !skipped) { drawPlayer(x, playerY(x), p, turn(x), 0); return true; }
      shatter(x); broke = time;
    }
    drawFall(time - broke);
    return time - broke < FALL;
  }
  function frame(now) {
    // Slow frames while the page loads slow the run down a little rather than skipping part of it.
    clock += last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    if (draw(clock)) requestAnimationFrame(frame); else end();
  }
  function end() {
    events.forEach((n) => removeEventListener(n, skip));
    canvas.remove();
    root.classList.remove('level-intro', 'level-open', 'level-landed');
    dispatchEvent(new Event('level-done'));
  }
  if (import.meta.env.DEV && location.search.includes('step')) window.__level = { draw, end };
  else requestAnimationFrame(frame);
}

// The three numbers under the intro tally up like a score.
function countUp() {
  document.querySelectorAll('.stats dd').forEach((el, i) => {
    const text = el.textContent, n = parseInt(text.replace(/\D/g, ''), 10);
    if (!n) return;
    const start = performance.now() + 250 + i * 120;
    const step = (now) => {
      const k = clamp((now - start) / 900);
      el.textContent = k === 1 ? text : text.replace(/\d+/, Math.round(n * (1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

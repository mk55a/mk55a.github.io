// The sequencer: plays Acts I and II by itself and stops at Act III, where the visitor plays.
// Handles the pause button and click / keyboard / tab navigation,
// and swaps the UI colours to suit each act. Act III (Three.js) loads only when it's near.
import { createAct1 } from './act1.js';
import { createAct2 } from './act2.js';
import { lineBetween, pointsFor, pointsOf } from './paths.js';
import '../lib/buttons.js';
import '../lib/level-link.js'; // Games links leave through the level's tiles
import { sound } from './sound.js';

const ORDER = ['ink', 'light', 'matter', 'fork'];
// The story plays itself: once a scene is fully up it holds this long (ms), then cuts to the next.
// All in, Act III opens about 23 seconds after the page does.
const HOLD = { ink: 3800, light: 3200 };
// Names in the address bar.
const SLUG = { light: 'in-frame', matter: 'interact', fork: 'finale' };
const touch = matchMedia('(pointer: coarse)').matches;
const HINTS = touch
  ? {
      ink: 'Tap to skip ahead',
      light: 'Drag your light · Tap to skip ahead',
      matter: 'Swipe to knock · Tap to blast · Follow the thread',
      fork: 'Choose a thread',
    }
  : {
      ink: 'Click to skip ahead',
      light: 'Move your light · Click to skip ahead',
      matter: 'Sweep to knock · Click to blast · Follow the thread',
      fork: 'Choose a thread',
    };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections = Object.fromEntries(ORDER.map((id) => [id, document.querySelector(`section[data-act="${id}"]`)]));
const hint = document.querySelector('.hint');
const indicator = document.querySelectorAll('.acts [data-go]');
const pauseBtn = document.querySelector('.pause');
const soundBtn = document.querySelector('.sound-toggle');

let act3 = null;
const loadAct3 = () =>
  (act3 ??= import('./act3.js').then(({ createAct3 }) =>
    createAct3(sections.matter, { reducedMotion, onWin: () => go('fork') }),
  ));

const finale = createFinale(sections.fork);
const acts = {
  ink: createAct1(sections.ink, { reducedMotion }),
  light: createAct2(sections.light, { reducedMotion }),
  matter: { enter: (line) => loadAct3().then((a) => a.enter(line)), leave: () => loadAct3().then((a) => a.leave()), stop: () => act3?.then((a) => a.stop()) },
  fork: finale,
};

if (import.meta.env.DEV) window.__act3 = loadAct3; // for testing

let current = null;
let busy = false;

async function go(id, opts = {}) {
  if (busy || id === current || !acts[id]) return;
  if (current) document.body.classList.remove('boot');
  busy = true;
  play.total = 0;
  indicator.forEach((b) => b.style.setProperty('--p', ORDER.indexOf(b.dataset.go) < ORDER.indexOf(id) ? 1 : 0));
  const prev = current;
  // Act I → II is a match cut: Act I goes dark around the thread and holds while Act II fades up on the same thread.
  const hold = prev === 'ink' && id === 'light' && !reducedMotion;
  // Act III → finale too: the thread on screen, wherever the visitor left it, becomes the trunk of the fork.
  let line = prev === 'matter' && id === 'fork' && !reducedMotion ? (await loadAct3()).threadOnScreen() : null;
  // And Act II → III: the thread slides through the dark to where Act III's lies.
  const next = prev === 'light' && id === 'matter' && !reducedMotion ? loadAct3().then((a) => (line = a.threadOnScreen(true))) : null;
  document.body.classList.toggle('dark', hold || prev === 'light'); // light text while the lamp is out
  if (prev) {
    await acts[prev].leave?.(opts.at, next);
    if (hold || next) {
      sections[prev].classList.add('hold');
      setTimeout(() => { sections[prev].classList.remove('hold'); acts[prev].stop(); }, 900);
    } else acts[prev].stop?.();
    if (line && prev === 'matter') {
      sections.matter.classList.add('hold');
      setTimeout(() => sections.matter.classList.remove('hold'), 900);
    }
  }
  if (id === 'matter' || id === 'light') loadAct3(); // warm up Three.js before it's needed

  for (const [key, el] of Object.entries(sections)) el.classList.toggle('active', key === id);
  document.body.dataset.act = id;
  setTimeout(() => document.body.classList.remove('dark'), 800); // Act III's lights are up by then
  hint.textContent = HINTS[id];
  indicator.forEach((b) => b.setAttribute('aria-current', b.dataset.go === id ? 'step' : 'false'));
  current = id;
  history.replaceState(null, '', id === 'ink' ? location.pathname : '#' + (SLUG[id] ?? id));
  const ready = await acts[id].enter(line);
  busy = false;
  if (HOLD[id] && !reducedMotion) startClock(ready + HOLD[id]);
  else { setProgress(1); setPauseable(false); }
}

// --- Autoplay ------------------------------------------------------------------
// One clock per scene. It fills the scene's tab and cuts when full. It runs on animation frames, so it
// stops by itself while the page is in a background tab. Paused, the scene stays up until Play or a click.
const play = { t: 0, total: 0, last: 0, paused: false, warmed: false };
const setProgress = (p) => document.querySelector(`.acts [data-go="${current}"]`)?.style.setProperty('--p', p.toFixed(4));
const setPauseable = (on) => pauseBtn.classList.toggle('show', on);

function startClock(total) {
  Object.assign(play, { t: 0, total, last: performance.now() });
  setPauseable(true);
}

function clock(now) {
  requestAnimationFrame(clock);
  const dt = Math.min(1000, now - play.last);
  play.last = now;
  if (!play.total || busy) return;
  if (!play.paused) play.t += Math.max(0, dt);
  setProgress(Math.min(1, play.t / play.total));
  // Act III is heavy to set up: do it while the finished script page is just being read, not mid-animation.
  if (current === 'ink' && !play.warmed && play.t > play.total - HOLD.ink + 1700) {
    play.warmed = true;
    loadAct3().then((a) => a.warm());
  }
  if (play.t >= play.total) go(ORDER[ORDER.indexOf(current) + 1]);
}

// The page was skipped to its end: still leave time to read it.
function skipTyping() {
  if (!acts.ink.advance()) return false;
  play.t = Math.max(play.t, play.total - HOLD.ink);
  return true;
}

pauseBtn.addEventListener('click', () => {
  play.paused = !play.paused;
  pauseBtn.classList.toggle('paused', play.paused);
  pauseBtn.setAttribute('aria-label', play.paused ? 'Play the story' : 'Pause the story');
});

const next = () => (current === 'ink' && skipTyping()) || go(ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(current) + 1)]);
const prev = () => go(ORDER[Math.max(0, ORDER.indexOf(current) - 1)]);

// --- Input ---------------------------------------------------------------------
// In Acts I and II a click anywhere cuts ahead. Act III owns its clicks (the red voxel ends it).
// A drag is for smudging ink or moving the light, not for cutting.
let downAt = null;
window.addEventListener('pointerdown', (e) => (downAt = { x: e.clientX, y: e.clientY }));
document.querySelector('.stage').addEventListener('click', (e) => {
  if (e.target.closest('a, button, [role="button"]')) return;
  if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10) return;
  if (current === 'ink' && skipTyping()) return;
  if (current === 'ink' || current === 'light') go(ORDER[ORDER.indexOf(current) + 1], { at: { x: e.clientX, y: e.clientY } });
});

window.addEventListener('keydown', (e) => {
  if (e.target.closest?.('a, button, input, [role="button"]') && (e.key === 'Enter' || e.key === ' ')) return;
  if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
});

// The name plays the story from the top (in Act I the link simply reloads the page).
document.querySelector('.name-link').addEventListener('click', (e) => {
  if (current === 'ink' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  go('ink');
});
indicator.forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
document.querySelector('.act-matter .skip').addEventListener('click', () => go('fork'));

soundBtn.addEventListener('click', async () => {
  const on = await sound.toggle();
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.querySelector('span').textContent = on ? 'On' : 'Off';
  if (on && current === 'light' && sections.light.classList.contains('lit')) sound.projector(true);
});

// Back from /games or /films via the browser: start clean.
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

// Phones in portrait get their own composition: a taller viewBox, and CSS re-flows the groups.
function layout() {
  const portrait = innerHeight > innerWidth * 1.1;
  document.body.classList.toggle('portrait', portrait);
  document.querySelectorAll('svg[data-portrait]').forEach((svg) => {
    svg.dataset.landscape ??= svg.getAttribute('viewBox');
    svg.setAttribute('viewBox', portrait ? svg.dataset.portrait : svg.dataset.landscape);
  });
}
layout();
window.addEventListener('resize', layout);

// Deep links (#in-frame, #interact, #finale) start mid-story.
const hash = location.hash.slice(1);
const start = Object.keys(SLUG).find((id) => SLUG[id] === hash) ?? hash;
requestAnimationFrame(clock);
go(ORDER.includes(start) ? start : 'ink');

// --- Finale ----------------------------------------------------------------------
function createFinale(section) {
  const trunk = section.querySelector('.fork-trunk');
  const knot = section.querySelector('.fork-knot');
  const home = { d: trunk.getAttribute('d'), x: 600, y: 456, r: 9, w: 5 };
  let raf = 0;
  let timer = 0;

  function reset() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    trunk.setAttribute('d', home.d);
    trunk.setAttribute('pathLength', '1');
    trunk.style.strokeWidth = '';
    knot.setAttribute('cx', home.x);
    knot.setAttribute('cy', home.y);
    knot.setAttribute('r', home.r);
  }

  // Take over Act III's thread exactly where it is on screen, then let it settle into the trunk.
  function pickUp(line) {
    const N = 90;
    const m = trunk.getScreenCTM();
    trunk.removeAttribute('pathLength');
    const from = pointsFor(trunk, line.points, N);
    const to = pointsOf(trunk, N);
    const w = line.width / m.a;
    const r = line.voxel / m.a;
    const draw = (e) => {
      trunk.setAttribute('d', lineBetween(from, to, e));
      trunk.style.strokeWidth = w + (home.w - w) * e;
      knot.setAttribute('cx', from[N][0] + (to[N][0] - from[N][0]) * e);
      knot.setAttribute('cy', from[N][1] + (to[N][1] - from[N][1]) * e);
      knot.setAttribute('r', r + (home.r - r) * Math.min(1, e * 1.6));
    };
    draw(0);
    section.classList.add('from-thread');
    // the glass fades to paper first; then the line moves
    timer = setTimeout(() => {
      const start = performance.now();
      const step = (now) => {
        const k = Math.min(1, Math.max(0, (now - start) / 1300));
        draw(k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
        if (k < 1) { raf = requestAnimationFrame(step); return; }
        section.classList.add('drawn');
      };
      raf = requestAnimationFrame(step);
    }, 650);
  }

  const replay = section.querySelector('.fork-replay');
  const links = section.querySelectorAll('.fork-link');
  links.forEach((a) => {
    const on = () => section.classList.add(`hover-${a.dataset.branch}`);
    const off = () => section.classList.remove(`hover-${a.dataset.branch}`);
    a.addEventListener('pointerenter', on);
    a.addEventListener('pointerleave', off);
    a.addEventListener('focus', on);
    a.addEventListener('blur', off);
  });
  const doReplay = () => go('ink');
  replay.addEventListener('click', doReplay);
  replay.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doReplay(); } });

  return {
    enter(line) {
      reset();
      section.classList.remove('drawn', 'from-thread');
      if (line) pickUp(line);
      else requestAnimationFrame(() => requestAnimationFrame(() => section.classList.add('drawn')));
      sound.chord();
    },
    leave() { return Promise.resolve(); },
    stop() { reset(); section.classList.remove('drawn', 'from-thread', 'hover-games', 'hover-films'); },
  };
}

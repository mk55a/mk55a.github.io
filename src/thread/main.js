// The sequencer: plays Act I by itself and stops at Act II, where the visitor plays. Act II leads to /about.
// Handles the pause button and click / keyboard / tab navigation,
// and swaps the UI colours to suit each act. Act II (Three.js, act2.js) loads only when it's near.
import { createAct1 } from './act1.js';
import { toAbout } from './to-about.js';
import '../lib/buttons.js';
import '../lib/clear-page.js'; // links to Games and Films clear this page first
import { sound } from './sound.js';

const ORDER = ['ink', 'matter'];
// The first act plays itself: once the page is typed it holds this long (ms), then moves on to the second.
const HOLD = { ink: 3200 };
// Names in the address bar.
const SLUG = { matter: 'interact' };
const touch = matchMedia('(pointer: coarse)').matches;
const HINTS = touch
  ? {
      ink: 'Tap to skip ahead',
      matter: 'Swipe to knock · Tap to blast · Follow the thread',
    }
  : {
      ink: 'Click to skip ahead',
      matter: 'Sweep to knock · Click to blast · Follow the thread',
    };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections = Object.fromEntries(ORDER.map((id) => [id, document.querySelector(`section[data-act="${id}"]`)]));
const hint = document.querySelector('.hint');
const indicator = document.querySelectorAll('.acts [data-go]');
const pauseBtn = document.querySelector('.pause');
const soundBtn = document.querySelector('.sound-toggle');

let act2 = null;
const loadAct2 = () =>
  (act2 ??= import('./act2.js').then(({ createAct2 }) =>
    createAct2(sections.matter, { reducedMotion, onWin: () => about() }),
  ));

const acts = {
  ink: createAct1(sections.ink, { reducedMotion }),
  matter: { enter: (line) => loadAct2().then((a) => a.enter(line)), leave: () => loadAct2().then((a) => a.leave()), stop: () => act2?.then((a) => a.stop()) },
};

if (import.meta.env.DEV) window.__act2 = loadAct2; // for testing

let current = null;
let busy = false;

async function go(id, opts = {}) {
  if (busy || id === current || !acts[id]) return;
  if (current) document.body.classList.remove('boot');
  busy = true;
  play.total = 0;
  indicator.forEach((b) => b.style.setProperty('--p', ORDER.indexOf(b.dataset.go) < ORDER.indexOf(id) ? 1 : 0));
  const prev = current;
  let line = null;
  // Act I → II: the page clears and the thread slides to where Act II's lies.
  const next = prev === 'ink' && id === 'matter' && !reducedMotion ? loadAct2().then((a) => (line = a.threadOnScreen(true))) : null;
  if (prev) {
    await acts[prev].leave?.(opts.at, next);
    if (next) {
      sections[prev].classList.add('hold');
      setTimeout(() => { sections[prev].classList.remove('hold'); acts[prev].stop(); }, 900);
    } else acts[prev].stop?.();
  }

  for (const [key, el] of Object.entries(sections)) el.classList.toggle('active', key === id);
  document.body.dataset.act = id;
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
  // Act II is heavy to set up: do it while the finished script page is just being read, not mid-animation.
  if (current === 'ink' && !play.warmed && play.t > play.total - HOLD.ink + 1700) {
    play.warmed = true;
    loadAct2().then((a) => a.warm());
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

// The story ends on the About page. The thread never breaks: it goes along, from wherever the visitor left it.
async function about() {
  if (busy) return;
  busy = true;
  sound.chord();
  toAbout(current === 'matter' ? (await loadAct2()).threadOnScreen() : null);
}
document.querySelectorAll('a[href="/about"]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  about();
}));

const next = () => (current === 'ink' && skipTyping()) || (current === 'matter' ? about() : go('matter'));
const prev = () => go(ORDER[Math.max(0, ORDER.indexOf(current) - 1)]);

// --- Input ---------------------------------------------------------------------
// In Act I a click anywhere cuts ahead. Act II owns its clicks (the red voxel ends it).
// A drag is for smudging ink, not for cutting.
let downAt = null;
window.addEventListener('pointerdown', (e) => (downAt = { x: e.clientX, y: e.clientY }));
document.querySelector('.stage').addEventListener('click', (e) => {
  if (e.target.closest('a, button, [role="button"]')) return;
  if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10) return;
  if (current === 'ink' && skipTyping()) return;
  if (current === 'ink') go(ORDER[ORDER.indexOf(current) + 1], { at: { x: e.clientX, y: e.clientY } });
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

soundBtn.addEventListener('click', async () => {
  const on = await sound.toggle();
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.querySelector('span').textContent = on ? 'On' : 'Off';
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

// The deep link #interact starts mid-story. (#finale was a screen of its own once; About took its place.)
const hash = location.hash.slice(1);
const start = Object.keys(SLUG).find((id) => SLUG[id] === hash) ?? hash;
if (hash === 'finale') location.replace('/about/');
requestAnimationFrame(clock);
go(ORDER.includes(start) ? start : 'ink');

// The Me page: ask a question and the answer blows in letter by letter, like the grain, while a ripple goes through the portrait.
// The motion itself is CSS (src/pages/about.astro); this splits the text, swaps the answers and counts the numbers up.
import '../lib/buttons.js';
import './arrive.js';
import { calm, fontReady } from './shared.js';
import { grains } from './grain.js';
let face;
fontReady.then(grains).then((by) => { face = by.get(document.querySelector('[data-portrait]')); });

const asks = [...document.querySelectorAll('[data-ask]')], scenes = [...document.querySelectorAll('[data-scene]')];
let now = scenes[0], timer = 0, raf = 0;
// Every letter holds its place from the start, so lines never move. Screen readers get the sentence whole.
scenes.forEach((s) => {
  const say = s.querySelector('[data-say]'), line = document.createElement('span'), whole = document.createElement('span');
  let i = 0;
  whole.className = 'visually-hidden'; whole.textContent = say.textContent;
  line.ariaHidden = 'true'; line.append(...say.childNodes);
  line.querySelectorAll('span').forEach((w) => w.replaceChildren(...[...w.textContent].map((c) => {
    const b = document.createElement('b'), r = () => (Math.random() * 2 - 1).toFixed(2);
    b.textContent = c; b.style.cssText = `--i:${i++};--x:${r()};--y:${r()};--r:${r()}`;
    return b;
  })));
  say.append(whole, line);
  s.style.setProperty('--n', i);
  s.querySelectorAll('.shelf li, .scores div, .row > *').forEach((e, k) => e.style.setProperty('--k', k));
});

const count = (scene) => { // the numbers run up to their value; anything around the digits stays
  cancelAnimationFrame(raf);
  const list = [...scene.querySelectorAll('.scores dd')].map((e) => { e.dataset.v ??= e.textContent; return [e, e.dataset.v, parseInt(e.dataset.v.match(/\d+/), 10)]; });
  if (!list.length) return;
  const t0 = performance.now(), wait = 450, put = (k) => list.forEach(([e, v, n]) => { e.textContent = v.replace(/\d+/, Math.round(n * k)); });
  if (calm()) return put(1);
  const f = (t) => { const k = Math.min(1, Math.max(0, (t - t0 - wait) / 1000)); put(1 - (1 - k) ** 3); if (k < 1) raf = requestAnimationFrame(f); };
  put(0); raf = requestAnimationFrame(f);
};
const enter = (scene) => {
  scenes.forEach((s) => { s.hidden = s !== scene; s.classList.remove('in', 'out', 'done'); });
  void scene.offsetWidth; // start its animations afresh
  scene.classList.add('in');
  count(scene);
};
const ask = (id) => {
  const next = scenes.find((s) => s.dataset.scene === id), quick = calm() || now === next;
  asks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ask === id)));
  clearTimeout(timer);
  if (!quick) scenes.find((s) => !s.hidden)?.classList.add('out');
  now = next;
  timer = setTimeout(() => enter(next), quick ? 0 : 200);
};
asks.forEach((b) => b.addEventListener('click', () => { ask(b.dataset.ask); face?.breeze(true); }));
scenes.forEach((s) => s.querySelector('[data-say]').addEventListener('click', () => s.classList.add('done'))); // a click finishes the line
enter(now);

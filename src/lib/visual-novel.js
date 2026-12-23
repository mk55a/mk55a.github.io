// The About page's visual novel: ask a question, the answer types itself out in the dialogue box.
// Click the box (or Skip) to finish a line; keys 1 to 4 ask, Escape goes back to the questions.
const vn = document.querySelector('[data-vn]');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CHAR = 24; // ms per letter
const PAUSE = { '.': 320, '?': 320, ':': 200, ',': 130 };

if (vn) {
  const scenes = [...vn.querySelectorAll('.scene')];
  const asks = [...vn.querySelectorAll('[data-ask]')];
  const title = vn.querySelector('[data-title]');
  let timer = 0;

  // Each letter is in place from the start, unseen, so the lines never re-flow. Screen readers get the sentence whole.
  for (const say of vn.querySelectorAll('.say')) {
    const text = say.textContent;
    const line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    line.append(...say.childNodes);
    line.querySelectorAll('.w').forEach((w) => w.replaceChildren(...[...w.textContent].map((ch) => Object.assign(document.createElement('span'), { className: 'c', textContent: ch }))));
    say.append(Object.assign(document.createElement('span'), { className: 'visually-hidden', textContent: text }), line);
  }

  function finish() {
    clearTimeout(timer);
    vn.querySelectorAll('.scene.on .c').forEach((c) => c.classList.add('up'));
    vn.classList.remove('talking');
  }

  function type(scene) {
    clearTimeout(timer);
    const letters = [...scene.querySelectorAll('.c')];
    letters.forEach((c) => c.classList.remove('up'));
    vn.classList.add('talking');
    let i = 0;
    const next = () => {
      if (i >= letters.length) return vn.classList.remove('talking');
      const c = letters[i++];
      c.classList.add('up');
      timer = setTimeout(next, CHAR + (i < letters.length ? PAUSE[c.textContent] ?? 0 : 0));
    };
    timer = setTimeout(next, 350);
  }

  function ask(id, opening) {
    const n = scenes.findIndex((s) => s.dataset.id === id);
    if (n < 0) return;
    vn.dataset.scene = id;
    vn.classList.toggle('answering', !opening);
    scenes.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; });
    asks.forEach((b) => b.setAttribute('aria-current', String(b.dataset.ask === id)));
    asks[n].classList.add('seen');
    title.textContent = `Scene ${n + 1} — ${scenes[n].dataset.name}`;
    vn.dispatchEvent(new Event('scene'));
    type(scenes[n]);
    if (still) finish();
  }

  // Back to the questions: the last answer stays in the box, and the ones already asked are ticked.
  function questions() {
    finish();
    vn.classList.remove('answering');
    const first = asks.find((b) => !b.classList.contains('seen')) ?? asks[0];
    first.focus({ preventScroll: true });
  }

  vn.classList.add('live');
  asks.forEach((b) => b.addEventListener('click', () => ask(b.dataset.ask)));
  vn.querySelectorAll('[data-again]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); questions(); }));
  vn.querySelector('[data-skip]').addEventListener('click', finish);
  vn.querySelectorAll('.box').forEach((b) => b.addEventListener('click', () => vn.classList.contains('talking') && finish()));
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (asks[+e.key - 1]) ask(asks[+e.key - 1].dataset.ask);
    if (e.key === 'Escape' && vn.classList.contains('answering')) questions();
  });
  // Coming from the story, the red thread lands first.
  if (document.documentElement.classList.contains('arriving')) addEventListener('thread-arrived', () => ask('who', true), { once: true });
  else ask('who', true); // it opens on the first answer, with the questions beside it
}

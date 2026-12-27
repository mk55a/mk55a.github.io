// How words arrive: under the grain headlines, a paragraph comes in word by word in reading order, once, when you reach it.
// Until this runs, `html.js` keeps those paragraphs out of sight (v2.css); the text itself is never changed.
import { calm } from './shared.js';
import '../lib/settle.js';
const paras = [...document.querySelectorAll('main .lead, main .big:not([data-say])')];
const split = (el) => {
  let i = 0;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  for (const t of texts) t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map((w) => {
    if (/^\s/.test(w)) return w;
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.setProperty('--i', i++); return s;
  }));
};
if (!calm()) {
  paras.forEach(split);
  const eye = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); eye.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  paras.forEach((p) => eye.observe(p));
}
document.documentElement.classList.add('ready');

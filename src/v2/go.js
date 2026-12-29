// Moving between pages. The browser keeps the old page on screen until the new one is ready, so:
// 1. pages one click away are fetched early, 2. the menu underlines your choice at once, 3. if it still takes a moment, a loading circle shows.
const root = document.documentElement, menu = [...document.querySelectorAll('.top nav a')], first = menu.find((a) => a.hasAttribute('aria-current'));
const page = (a) => { // the page a link opens, if it is another page of this site
  if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || /\.\w+$/.test(a.pathname)) return null;
  return a.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') ? null : a.pathname;
};
// The page, then its style sheet and script. They wait in the browser's cache.
const got = new Set();
const get = (path) => {
  if (!path || got.has(path) || navigator.connection?.saveData) return;
  got.add(path);
  fetch(path, { priority: 'low' }).then((r) => (r.ok ? r.text() : '')).then((html) => {
    for (const [file] of html.matchAll(/\/_astro\/[\w.-]+\.(?:css|js)(?=")/g)) if (!got.has(file)) { got.add(file); fetch(file, { priority: 'low' }).catch(() => 0); }
  }).catch(() => got.delete(path));
};
const early = () => menu.forEach((a) => get(page(a)));
const idle = () => (window.requestIdleCallback ? requestIdleCallback(early, { timeout: 2500 }) : setTimeout(early, 600));
if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
for (const kind of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(kind, (e) => get(page(e.target.closest?.('a[href]'))), { passive: true });

const ring = document.createElement('div');
ring.className = 'loading'; ring.setAttribute('role', 'status'); document.body.append(ring);
let timer = 0, giveUp = 0;
const mark = (link) => menu.forEach((a) => { if (a === link) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
const stop = () => { clearTimeout(timer); clearTimeout(giveUp); root.classList.remove('leaving'); ring.textContent = ''; mark(first); };
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]'), to = page(a);
  if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  clearTimeout(timer); clearTimeout(giveUp);
  mark(menu.find((m) => page(m) && (m.pathname === '/' ? to === '/' : to.startsWith(m.pathname))) ?? (to === '/' ? menu[0] : first));
  timer = setTimeout(() => { root.classList.add('leaving'); ring.innerHTML = '<span class="visually-hidden">Loading</span>'; }, 150);
  giveUp = setTimeout(stop, 15000); // the page never came: give this one back
});
addEventListener('pageshow', (e) => { if (e.persisted) stop(); }); // back button

// Small helpers the light, library-free drawings share.
export const TAU = Math.PI * 2;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pad = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// The page's palette (src/styles/v2.css), for canvases.
export const C = {};
export const readColours = () => { const s = getComputedStyle(document.documentElement); for (const k of ['text', 'hi', 'accent', 'spark']) C[k] = s.getPropertyValue('--' + k).trim(); };
readColours();
export const fontReady = Promise.race([document.fonts.load('800 60px "Anek Latin Variable"', 'ABC'), new Promise((r) => setTimeout(r, 1500))]).catch(() => 0);

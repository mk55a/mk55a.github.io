// The red thread, and how it is handed from one act to the next.

// Act I: crawls in from off the left of the page, along the foot of the script, and off the right.
export const THREAD_INK = 'M -60 748 C 160 748 260 772 420 758 S 700 724 900 748 S 1240 778 1660 744';

// --- Handing the thread from one act to the next ---
// Both lines are cut into the same number of evenly spaced points, then moved point by point.

// Client-pixel points as n + 1 evenly spaced points in the path's own space.
export function pointsFor(path, points, n) {
  const inv = path.getScreenCTM().inverse();
  const pts = points.map((p) => new DOMPoint(p.x, p.y).matrixTransform(inv));
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const out = [];
  for (let k = 0, i = 1; k <= n; k++) {
    const s = (at.at(-1) * k) / n;
    while (i < pts.length - 1 && at[i] < s) i++;
    const f = Math.min(1, Math.max(0, (s - at[i - 1]) / (at[i] - at[i - 1] || 1)));
    out.push([pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f]);
  }
  return out;
}

// The path's current shape as n + 1 evenly spaced points.
export function pointsOf(path, n) {
  const len = path.getTotalLength();
  return Array.from({ length: n + 1 }, (_, k) => { const p = path.getPointAtLength((len * k) / n); return [p.x, p.y]; });
}

// The line between two such lists (t from 0 to 1), as path data.
export const lineBetween = (from, to, t) =>
  'M' + from.map(([x, y], k) => (x + (to[k][0] - x) * t).toFixed(1) + ' ' + (y + (to[k][1] - y) * t).toFixed(1)).join('L');

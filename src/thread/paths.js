// The red thread's two shapes, shared by Act I and Act II so the match cut lines up exactly.
// Both use the same commands (M C S S), so one can be morphed into the other number by number.

// Act I: crawls in from off the left of the page, along the foot of the script, and off the right.
export const THREAD_INK = 'M -60 748 C 160 748 260 772 420 758 S 700 724 900 748 S 1240 778 1660 744';

// Act II: the same thread as red film leader, sagging a little and threaded up into the projector's feed reel.
export const LEADER_THREADED = 'M -60 754 C 260 760 620 782 900 790 S 1192 792 1222 700 S 1240 606 1258 592';

// Leaving Act II: the film has run out, and the end has slipped off the reel onto the floor.
export const LEADER_SLACK = 'M -60 754 C 260 760 620 782 900 790 S 1110 806 1180 812 S 1280 824 1330 814';

const NUM = /-?\d+(?:\.\d+)?/g;

// A path between a and b (t from 0 to 1). The two must share their commands.
export function lerpPath(a, b, t) {
  const nb = b.match(NUM).map(Number);
  let i = 0;
  return a.replace(NUM, (n) => {
    const v = Number(n) + (nb[i++] - Number(n)) * t;
    return v.toFixed(1);
  });
}

// --- Handing the thread from one act to the next, when their shapes don't share commands ---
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

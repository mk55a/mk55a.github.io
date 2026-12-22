// Act II · In Frame. Opens in the dark on the red thread exactly where Act I left it (the match cut).
// The thread drops and threads itself into the projector as red film leader; the gate clicks shut, the
// tally lights, the projector flickers up and the film rolls. The cursor is a second light: the shadow on
// the wall swings away from it.
// Leaving for Act III: the film runs out. The thread's end slips off the reel, the screen flares white with nothing
// left in the gate, the lamp dies and the room goes black, all but the thread, which slides to where Act III's lies.
// Leaving for anywhere else, the tail is pulled through the projector and gone.
import { sound } from './sound.js';
import { THREAD_INK, LEADER_THREADED, LEADER_SLACK, lerpPath, lineBetween, pointsFor, pointsOf } from './paths.js';

export function createAct2(section, { reducedMotion }) {
  const spot = section.querySelector('#spot');
  const wallShadow = section.querySelector('#wall-shadow');
  const figure = section.querySelector('#figure');
  const leader = section.querySelector('.leader');
  const run = section.querySelector('.leader-run');
  let timers = [];
  let raf = 0;
  let morphRaf = 0;
  const target = { x: 1080, y: 330 };
  const now = { x: 1080, y: 330 };
  const CLASSES = ['tally-on', 'lit', 'rolling', 'runout', 'cut', 'blackout', 'titled', 'threaded'];

  const later = (ms, fn) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));

  function toSvg(e) {
    const m = spot.getScreenCTM(); // the scene group may be scaled (portrait)
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function onMove(e) {
    const p = toSvg(e);
    if (p) Object.assign(target, p);
  }

  function loop() {
    const k = reducedMotion ? 1 : 0.12;
    now.x += (target.x - now.x) * k;
    now.y += (target.y - now.y) * k;
    spot.setAttribute('cx', now.x.toFixed(1));
    spot.setAttribute('cy', now.y.toFixed(1));
    // Light from the cursor pushes the wall shadow the other way and stretches it as it nears.
    const dx = Math.max(-1, Math.min(1, (now.x - 700) / 700));
    const near = Math.max(0, 1 - Math.abs(now.x - 690) / 900);
    wallShadow.setAttribute('transform', `translate(${(-dx * 120).toFixed(1)} 0) translate(695 590) scale(${(1 + near * 0.25).toFixed(3)}) translate(-695 -590)`);
    figure.setAttribute('transform', `translate(${(-dx * 6).toFixed(1)} 0)`);
    raf = requestAnimationFrame(loop);
  }

  // The thread drops from the page line to the floor and up into the feed reel.
  function thread(ms) {
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      leader.setAttribute('d', lerpPath(THREAD_INK, LEADER_THREADED, e));
      if (k < 1) morphRaf = requestAnimationFrame(step);
    };
    morphRaf = requestAnimationFrame(step);
  }

  // The end comes off the reel and falls.
  function slip(ms) {
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms));
      leader.setAttribute('d', lerpPath(LEADER_THREADED, LEADER_SLACK, k * k));
      if (k < 1) morphRaf = requestAnimationFrame(step);
    };
    morphRaf = requestAnimationFrame(step);
  }

  // In the dark, the thread slides to where Act III's lies on screen.
  function handOver(line, ms, done) {
    cancelAnimationFrame(morphRaf);
    leader.setAttribute('d', LEADER_SLACK);
    leader.style.filter = 'none'; // Act III's thread is clean-edged
    const from = pointsOf(leader, 90);
    const to = pointsFor(leader, line.points, 90);
    const w = line.width / Math.hypot(leader.getScreenCTM().a, leader.getScreenCTM().b);
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms));
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      leader.setAttribute('d', lineBetween(from, to, e));
      leader.style.strokeWidth = 5 + (w - 5) * e;
      if (k < 1) morphRaf = requestAnimationFrame(step);
      else done();
    };
    morphRaf = requestAnimationFrame(step);
  }

  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(raf);
    cancelAnimationFrame(morphRaf);
    window.removeEventListener('pointermove', onMove);
  }

  function resetLeader(d) {
    leader.setAttribute('d', d);
    leader.style.transition = 'none';
    leader.style.filter = leader.style.strokeWidth = '';
    leader.style.strokeDasharray = 'none';
    leader.style.strokeDashoffset = '0';
  }

  return {
    enter() {
      clear();
      section.classList.remove(...CLASSES);
      resetLeader(THREAD_INK);
      if (reducedMotion) leader.setAttribute('d', LEADER_THREADED);
      else later(450, () => { thread(1700); sound.scratch(true); });
      later(2150, () => { sound.scratch(false); sound.click(); section.classList.add('threaded', 'tally-on'); });
      later(2600, () => { section.classList.add('lit', 'rolling'); sound.projector(true); });
      later(3500, () => section.classList.add('titled'));
      window.addEventListener('pointermove', onMove);
      loop();
      return reducedMotion ? 0 : 3500; // ms until the scene is fully up
    },

    // next: a promise of where Act III's thread is on screen, when that is where we are going
    leave(_at, next) {
      clear();
      cancelAnimationFrame(morphRaf);
      leader.setAttribute('d', LEADER_THREADED);
      section.classList.add('lit', 'rolling', 'threaded', 'runout');
      if (next && !reducedMotion) {
        resetLeader(LEADER_THREADED);
        timers.push(setTimeout(() => slip(550), 850));
        for (let i = 0; i < 6; i++) timers.push(setTimeout(() => sound.click(), 900 + i * (80 + i * 14)));
        return new Promise((r) => {
          timers.push(setTimeout(async () => {
            section.classList.add('cut', 'blackout');
            sound.projector(false);
            sound.thud();
            const line = await next;
            handOver(line, 1200, r);
          }, 1700));
        });
      }
      // the tail is pulled through: the leader vanishes from its far end into the projector, speeding up
      const L = leader.getTotalLength();
      leader.style.transition = 'none';
      leader.style.strokeDasharray = `${L} ${L}`;
      leader.style.strokeDashoffset = '0';
      leader.getBoundingClientRect();
      leader.style.transition = reducedMotion ? 'none' : 'stroke-dashoffset 0.9s cubic-bezier(0.55, 0, 0.9, 0.5)';
      leader.style.strokeDashoffset = `${-L}`;
      // then the loose end slaps round the reel: flap, flap, flap
      if (!reducedMotion) for (let i = 0; i < 7; i++) timers.push(setTimeout(() => sound.click(), 900 + i * (80 + i * 14)));
      timers.push(setTimeout(() => { section.classList.add('cut'); sound.projector(false); sound.thud(); }, reducedMotion ? 0 : 1900));
      return new Promise((r) => {
        timers.push(setTimeout(() => section.classList.add('blackout'), reducedMotion ? 0 : 2050));
        timers.push(setTimeout(r, reducedMotion ? 0 : 2800));
      });
    },

    stop() {
      clear();
      sound.projector(false);
      sound.scratch(false);
      section.classList.remove(...CLASSES);
      resetLeader(THREAD_INK);
    },
  };
}

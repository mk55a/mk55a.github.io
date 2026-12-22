// Act I · Ink. Types the opening page of a script (a click skips to the end of it). On the line
// "starts to move" the red thread crawls in from off the page. The cursor leaves wet ink.
// Leaving: the lamp goes out. Everything falls into the dark except the thread, which Act II picks up
// in exactly the same place: a match cut.
import { sound } from './sound.js';

const PAPER = '#ECE7DC';

export function createAct1(section, { reducedMotion }) {
  const canvas = section.querySelector('.ink-canvas');
  const ctx = canvas.getContext('2d');
  const lines = [...section.querySelectorAll('[data-line]')];
  const thread = section.querySelector('#ink-thread');
  const threadLength = thread.getTotalLength();

  let timers = [];
  let typing = false; // the page is still being typed
  let raf = 0;
  let last = null;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function reset() {
    clearTimers();
    cancelAnimationFrame(raf);
    lines.forEach((t) => (t.textContent = ''));
    section.classList.remove('titled', 'lamp-out');
    thread.style.transition = 'none';
    thread.style.strokeDasharray = `${threadLength}`;
    thread.style.strokeDashoffset = `${threadLength}`;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // The thread crawls in from the left edge.
  function drawThread(instant) {
    if (parseFloat(thread.style.strokeDashoffset) === 0) return;
    thread.getBoundingClientRect();
    thread.style.transition = instant || reducedMotion ? 'none' : 'stroke-dashoffset 1.8s cubic-bezier(0.45, 0, 0.25, 1)';
    thread.style.strokeDashoffset = '0';
    if (!instant) sound.scratch(true), timers.push(setTimeout(() => sound.scratch(false), 1800));
  }

  // The script page: quick typing, a beat between lines, longer where the script asks for a pause.
  function typePage() {
    typing = true;
    const CHAR = 11; // ms per character
    let t = 300;
    for (const el of lines) {
      const text = el.dataset.line;
      t += Number(el.dataset.pause ?? 0) * 0.5;
      if (reducedMotion) { el.textContent = text; continue; }
      [...text].forEach((ch, i) => {
        timers.push(setTimeout(() => {
          el.textContent = text.slice(0, i + 1) + (i < text.length - 1 ? '▌' : '');
          if (ch !== ' ' && i % 3 === 0) sound.tick();
        }, t + i * CHAR));
      });
      t += text.length * CHAR + 110;
      if ('thread' in el.dataset) timers.push(setTimeout(() => drawThread(false), t));
    }
    if (reducedMotion) drawThread(true);
    timers.push(setTimeout(finishPage, reducedMotion ? 0 : t));
    return reducedMotion ? 0 : t;
  }

  function finishPage() {
    typing = false;
    section.classList.add('titled');
  }

  // A click while typing: show the whole page and the thread at once.
  function skipToEnd() {
    if (!typing) return false;
    clearTimers();
    lines.forEach((el) => (el.textContent = el.dataset.line));
    sound.scratch(false);
    drawThread(false);
    finishPage();
    return true;
  }

  // --- Wet ink under the cursor ---------------------------------------------
  function onMove(e) {
    const p = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (last) {
      const dist = Math.hypot(p.x - last.x, p.y - last.y);
      const speed = dist / Math.max(1, p.t - last.t); // px per ms
      const width = Math.max(0.6, 3.4 - speed * 1.6);
      ctx.strokeStyle = 'rgba(10,10,10,0.55)';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      if (speed > 1.2 && Math.random() < 0.25) {
        // a flick throws a droplet
        ctx.fillStyle = 'rgba(10,10,10,0.7)';
        ctx.beginPath();
        ctx.arc(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30, Math.random() * 2.4 + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    last = p;
  }

  // The ink slowly soaks into the paper and fades.
  function fadeLoop() {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.012)';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.restore();
    raf = requestAnimationFrame(fadeLoop);
  }

  function unlisten() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', resize);
  }

  return {
    enter() {
      resize();
      reset();
      const typed = typePage();
      window.addEventListener('pointermove', onMove);
      window.addEventListener('resize', resize);
      fadeLoop();
      return typed; // ms until the page is fully typed
    },

    // A click while the page is typing finishes it instead of leaving the act.
    advance() {
      return skipToEnd();
    },

    // The lamp goes out; only the thread stays lit.
    leave() {
      skipToEnd();
      clearTimers();
      unlisten();
      sound.scratch(false);
      last = null;
      thread.style.transition = 'none';
      thread.style.strokeDashoffset = '0';
      section.classList.add('lamp-out');
      sound.click();
      return new Promise((r) => setTimeout(r, reducedMotion ? 0 : 1300));
    },

    stop() {
      clearTimers();
      typing = false;
      cancelAnimationFrame(raf);
      unlisten();
      sound.scratch(false);
    },
  };
}

export { PAPER };

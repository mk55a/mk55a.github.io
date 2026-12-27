// The home page: A Thousand Heroes. A sentence you can change, and a shadow puppet who walks it.
import { PAL, INK, RED, TAU, cl, sm, mix, ease, rnd, curve, leather, punch, dot, edge, petal, flower, Stage } from './puppets.js';
// ---------- the story: edit the words here ----------
const HEROES = ['An archer', 'A queen', 'A child'];
const WANTS = ['to win', 'to go home', 'to be remembered'];
const TRIALS = ['the sea', 'the dark', 'the giant'];
const NEEDS = ['to let go', 'to listen', 'to understand']; // each one is the key to the trial in the same place
const MEET = ['The sea has never lost a fight. Whatever you hold on to, it pulls.', 'There is no road here. Only something in the black, humming.', 'The giant has crushed every hero who came to fight. Not one of them asked why.'];
const FAIL = [[0, 'The sea roars. You hear it perfectly. It is still the sea.', 'Now you know exactly how deep it is. That does not help.'], ['You let go of the wall. Now you have no wall either.', 0, 'You cannot understand what you cannot see. Not yet.'], ['You drop everything you own. The giant steps on it.', 'It is shouting. You hear every word, and none of the reason.', 0]];
const PASS = ['You stop fighting the water, and the water carries you.', 'You stand very still. The humming turns into a road.', 'Nobody had ever asked. The giant sits down.'];
const AFTER = ['There was nothing left to win.', 'Home was where it had always been.', 'Nobody asked for a name, and that was fine.'];
const BACK = ['The archer came back without the bow.', 'The queen came back on foot, and did not mind.', 'The child came back older, with better questions.'];
class Home {
  constructor(page) {
    this.page = page; this.state = { h: 0, w: 0, t: 0, need: -1, phase: 'choose', say: '', found: [] }; const S = this.S = new Stage(); S.lamps = 1; this.p = 0; this.hx = 0; this.wk = 0; this.walk = 0; this.calmT = 0; this.fury = 0; this.shove = 0; this.pt = 0; this.dip = 1; this.formH = 1; this.formT = 1; this.oldT = 0; this.halo = 0; this.joy = 0; this.tk = [1, 0, 0]; this.look = 1;
    this.canvas = (el) => { this.el = el; }; this.say = (el) => { this.root = el; };
    this.move = (e) => { const r = this.el.getBoundingClientRect(), z = r.width / (S.W || r.width), n = performance.now(); S.poke((e.clientX - r.left) / z, (e.clientY - r.top) / z, (n - (this.mt || n)) / 1000); this.mt = n; };
    this.down = (e) => { if (e.button || (e.target.closest && e.target.closest('[data-skip],[data-w]'))) return; this.hold(); };
    this.kd = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { this.state.phase === 'home' ? this.again() : this.hold(); } } }; this.ku = () => { this.held = false; }; this.tapped = () => { if (this.state.phase === 'home') this.again(); };
    this.up = () => { this.held = false; };
  }
  start() {
    ['pointerup', 'pointercancel', 'blur'].forEach((n) => window.addEventListener(n, this.up)); this.bind(); const loop = (n) => { this.raf = requestAnimationFrame(loop); const d = cl((n - (this.last || n)) / 1000, .001, 1 / 30); this.last = n; if (this.ready()) { this.step(d); this.draw(); } };
    this.fontOk = (document.fonts ? Promise.race([document.fonts.load('800 60px "Anek Latin Variable"', 'ABC'), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => 0).then(() => { this.dirty = true; this.sayEl.classList.add('dusted'); if (this.ready()) { this.step(.001); this.draw(); } this.raf = requestAnimationFrame(loop); });
  }
  setState(o) { this.state = { ...this.state, ...o }; this.show(); this.dirty = true; }
  bind() { // the page's buttons
    const $ = (s) => this.page.querySelector(s), v = this.view(); this.canvas($('canvas')); this.say(this.sayEl = $('[data-say]'));
    this.page.addEventListener('pointerdown', this.down); this.page.addEventListener('pointermove', this.move);
    [['hero', v.nextH], ['want', v.nextW], ['trial', v.nextT], ['again', v.tapped]].forEach(([n, f]) => $(`[data-b="${n}"]`).addEventListener('click', f));
    const walk = $('[data-b="walk"]'); walk.addEventListener('keydown', this.kd); walk.addEventListener('keyup', this.ku); walk.addEventListener('blur', this.up); walk.addEventListener('contextmenu', (e) => e.preventDefault());
    this.page.querySelectorAll('[data-need]').forEach((b) => b.addEventListener('click', () => this.need(+b.dataset.need))); this.show();
  }
  show() { // put the story's state on the page
    const v = this.view(), P = this.page, had = P.contains(document.activeElement) && document.activeElement;
    P.querySelectorAll('[data-t]').forEach((e) => { const t = v[e.dataset.t]; if (e.textContent !== t) e.textContent = t; });
    P.querySelectorAll('[data-if]').forEach((e) => { e.hidden = !v[e.dataset.if]; });
    P.querySelectorAll('[data-l]').forEach((e) => { e.setAttribute('aria-label', v[e.dataset.l]); e.setAttribute('aria-disabled', v.locked); });
    P.querySelectorAll('[data-act]').forEach((e) => { if (+e.dataset.act === v.act) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    if (had && had.offsetParent === null) P.querySelector('.tools button:not([hidden]):not([hidden] *)')?.focus(); // the button under the keyboard went away: go to the next one
  }
  hold() { if (this.state.phase === 'choose') this.held = true; }
  hint() { return this.port; }

  ready() {
    const S = this.S, r = S.fit(this.el); if (!r) return false; if (r === 2) {
      const W = S.W, H = S.H, P = this.port = S.port; S.cast(P ? Math.min(H * .27, W * .42) : Math.min(H * .33, W * .19)); S.sky(Math.min(H * .10, W * .11)); this.gy0 = P ? .83 : .815; const d0 = this.dip; this.dip = 0; this.flat = S.hills((x) => this.ground(x)); this.dip = 1; this.shore = S.hills((x) => this.ground(x)); this.dip = d0; this.fars = S.far(P ? [[.12, .74, .16]] : [[.05, .72, .22], [.30, .70, .16], [.45, .71, .20]], .64); this.x0 = W * (P ? .20 : .17); this.x1 = W * (P ? .40 : .50); this.art(); this.dirty = true;
    } if (this.dirty) { this.dirty = false; S.words(this.root); } return true;
  }
  ground(x) { const S = this.S, u = x / S.W, e = S.port ? .56 : .62; return S.H * (this.gy0 + .012 * Math.sin(u * 9 + .6) + .005 * Math.sin(u * 23) + this.dip * .16 * sm(e, e + .14, u)); }
  art() {
    const S = this.S, H = S.H, W = S.W, s = S.s, P = S.port;
    // sea: curling waves
    const wt = this.wt = H * (P ? .15 : .20), n = Math.ceil(W * .62 / wt) + 3; this.wn = n; s.wave = [0, 1, 2].map((k) => S.piece(n + .4, 2.6, 0, .3, wt, (c) => { c.fillStyle = INK; for (let i = 0; i < n; i++) { c.save(); c.translate(i, 0); const p = curve([[0, .46], [.24, .40], [.48, .14], [.70, -.04], [.90, -.02], [1.0, .16], [.95, .30], [.83, .30], [.80, .20], [.86, .16], [.78, .10], [.70, .20], [.76, .40], [1.02, .46], [1.02, 1.2], [1.02, 2.3], [0, 2.3], [0, 1.2]], 6); leather(c, i === n - 1 ? curve([[0, .46], [.24, .40], [.48, .14], [.70, -.04], [.90, -.02], [1.0, .16], [.95, .30], [.83, .30], [.80, .20], [.86, .16], [.78, .10], [.70, .20], [.72, .44], [.86, .74], [1.08, .96], [1.3, 1.2], [1.3, 2.3], [0, 2.3], [0, 1.2]], 6) : p, INK); c.restore(); } for (let i = 0; i < n; i++) { c.save(); c.translate(i, 0); leather(c, i === n - 1 ? curve([[.02, .56], [.28, .48], [.52, .22], [.66, .16], [.62, .30], [.64, .48], [.78, .80], [1, 1.04], [1.2, 1.26], [1.2, 2.3], [0, 2.3], [0, 1.2]], 6) : curve([[.02, .56], [.28, .48], [.52, .22], [.66, .16], [.64, .30], [.70, .48], [1, .56], [1, 1.2], [1, 2.3], [0, 2.3], [0, 1.2]], 6), ['rgba(8,62,84,.97)', 'rgba(10,84,102,.96)', 'rgba(14,108,118,.95)'][k]); punch(c, () => { for (let j = 0; j < 7; j++) { const t = j / 6; dot(c, mix(.14, .86, t), .43 - .43 * Math.sin(t * 2.3), .017); } flower(c, .5, .78, .17, [2, 0, 3][k], i); for (let j = 0; j < 5; j++) petal(c, .1 + j * .2, 1.12, Math.PI / 2, 0, .15, .05); for (let j = 0; j < 4; j++) dot(c, .02 + j * .25, .98, .02); flower(c, 0, 1.55, .16, 1, 0); }); c.restore(); } }));
    s.fish = S.piece(1.5, 1, .75, .5, H * (P ? .10 : .14), (c) => { const p = curve([[-.62, -.26], [-.40, -.04], [-.1, -.24], [.28, -.22], [.56, .02], [.28, .22], [-.1, .22], [-.40, .06], [-.62, .28], [-.50, .02]]); leather(c, p, INK); leather(c, curve([[-.30, 0], [-.05, -.16], [.24, -.15], [.42, .02], [.24, .15], [-.05, .15]]), RED); punch(c, () => { dot(c, .36, -.04, .035); for (let r = 0; r < 4; r++) for (let j = -1; j <= 1; j++) { c.lineWidth = .02; c.beginPath(); c.arc(.12 - r * .12, j * .09, .05, -1.2, 1.2); c.stroke(); } }); });
    // dark: a cloud with eyes
    const dr = this.dr = H * (P ? .30 : .40); s.dark = S.piece(2.9, 2.5, 1.35, 1.25, dr, (c) => { c.fillStyle = 'rgb(10,7,14)'; const B = [[0, 0, .82], [-.55, .25, .55], [.6, .2, .72], [-.2, -.5, .55], [.42, -.55, .6], [-.62, .75, .5], [.1, .75, .75], [.95, .75, .6], [1, -.2, .5]]; B.forEach(([x, y, r]) => { dot(c, x, y, r); for (let i = 0; i < 16; i++) dot(c, x + Math.cos(i / 16 * TAU) * r * .97, y + Math.sin(i / 16 * TAU) * r * .97, r * .15); }); punch(c, () => { c.lineCap = 'round'; c.lineWidth = .012; [[-.62, -.16, .3], [.1, -.92, .3], [.95, .30, .28], [-.72, .62, .26], [.62, -.78, .2]].forEach(([x, y, r]) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 1.5, q = r * .7 * i / 40; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }); }); });
    s.eye = S.piece(1.3, .8, .65, .4, dr * .22, (c) => { c.fillStyle = 'rgb(255,226,140)'; petal(c, -.55, 0, 0, 0, 1.1, .5); c.fillStyle = 'rgb(150,20,12)'; dot(c, 0, 0, .17); c.fillStyle = '#000'; dot(c, 0, 0, .08); }); s.star = [0, 2, 3].map((k) => S.piece(2.2, 2.2, 1.1, 1.1, dr * .15, (c) => { c.fillStyle = 'rgb(224,246,236)'; flower(c, 0, 0, 1, k, 0); }));
    this.eyes = [[-.38, -.20, 1], [.22, -.38, .8], [.52, .12, 1.1], [-.52, .42, .7], [.02, .22, .85], [.92, -.12, .6], [-.12, -.72, .6], [.42, .62, .8], [-.18, .82, .6], [.98, .58, .7]];
    // giant
    const gh = this.gh = H * (P ? .50 : .74), BL = 'rgba(16,62,74,.97)'; const giant = (open) => S.piece(1.3, 1.3, .65, 1.05, gh, (c) => {
      const body = curve([[-.10, -.52], [.10, -.52], [.30, -.46], [.36, -.30], [.30, -.10], [.34, .12], [.30, .22], [-.30, .22], [-.34, .12], [-.30, -.10], [-.36, -.30], [-.30, -.46]]); leather(c, body, INK); leather(c, curve([[-.10, -.50], [.10, -.50], [.27, -.44], [.33, -.30], [.27, -.10], [.30, .12], [-.30, .12], [-.27, -.10], [-.33, -.30], [-.27, -.44]]), BL); const cl2 = curve([[-.31, -.02], [.31, -.02], [.33, .12], [.30, .22], [-.30, .22], [-.33, .12]]); leather(c, cl2, INK); leather(c, cl2, RED); edge(c, cl2, .014, .024, .006);
      punch(c, () => { for (let k = 0; k < 4; k++) for (let i = -7; i <= 7; i++) { const a = Math.PI / 2 + i * .17, r = .13 + k * .032; dot(c, Math.cos(a) * r * 1.25, -.50 + Math.sin(a) * r, .0065); } flower(c, 0, -.17, .085, 0, 0); flower(c, -.17, .10, .055, 3, 0); flower(c, 0, .11, .06, 2, 0); flower(c, .17, .10, .055, 3, 0); });
      // horns, crown, ears
      [-1, 1].forEach((d) => { leather(c, curve([[.13 * d, -.80], [.20 * d, -.84], [.27 * d, -.93], [.27 * d, -1.02], [.22 * d, -.95], [.14 * d, -.88]]), INK); c.fillStyle = INK; c.beginPath(); c.ellipse(.205 * d, -.68, .035, .06, .2 * d, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .014; c.beginPath(); c.arc(.215 * d, -.585, .034, 0, TAU); c.stroke(); });
      const cr = curve([[-.17, -.80], [.17, -.80], [.15, -.88], [.10, -.86], [.08, -.95], [.035, -.89], [0, -1.02], [-.035, -.89], [-.08, -.95], [-.10, -.86], [-.15, -.88]], 5); leather(c, cr, INK); punch(c, () => { for (let i = -5; i <= 5; i++) dot(c, i * .027, -.825, .008); petal(c, 0, -.92, -Math.PI / 2, -.03, .05, .014); });
      const f = curve([[0, -.84], [.13, -.82], [.19, -.72], [.185, -.60], [.12, -.50], [0, -.465], [-.12, -.50], [-.185, -.60], [-.19, -.72], [-.13, -.82]]); leather(c, f, INK); leather(c, curve([[0, -.815], [.115, -.80], [.168, -.71], [.163, -.605], [.105, -.52], [0, -.49], [-.105, -.52], [-.163, -.605], [-.168, -.71], [-.115, -.80]]), BL);
      [-1, 1].forEach((d) => { c.fillStyle = INK; c.save(); c.translate(.078 * d, -.755); c.rotate((open ? .32 : -.10) * d); c.fillRect(-.055, -.014, .11, .026); c.restore(); if (open) { punch(c, () => { c.beginPath(); c.ellipse(.078 * d, -.705, .046, .034, 0, 0, TAU); c.fill(); }); c.fillStyle = 'rgb(150,16,12)'; dot(c, .072 * d, -.703, .020); c.fillStyle = INK; dot(c, .072 * d, -.703, .010); } else punch(c, () => { c.lineWidth = .010; c.lineCap = 'round'; c.beginPath(); c.arc(.078 * d, -.725, .040, .45, Math.PI - .45); c.stroke(); }); });
      leather(c, curve([[-.03, -.70], [.03, -.70], [.055, -.625], [0, -.605], [-.055, -.625]]), INK); punch(c, () => { dot(c, -.022, -.625, .007); dot(c, .022, -.625, .007); flower(c, 0, -.775, .022, 0, 0); });
      if (open) { leather(c, curve([[-.11, -.575], [0, -.592], [.11, -.575], [.085, -.515], [0, -.500], [-.085, -.515]]), INK); leather(c, curve([[-.085, -.565], [0, -.575], [.085, -.565], [.06, -.528], [0, -.518], [-.06, -.528]]), 'rgb(120,10,10)'); punch(c, () => { [-.075, .075].forEach((x) => { c.beginPath(); c.moveTo(x - .015, -.528); c.lineTo(x + .015, -.528); c.lineTo(x, -.592); c.fill(); }); [-.03, 0, .03].forEach((x) => c.fillRect(x - .010, -.572, .019, .015)); }); } else punch(c, () => { c.lineWidth = .010; c.lineCap = 'round'; c.beginPath(); c.arc(0, -.585, .062, .5, Math.PI - .5); c.stroke(); });
      [-1, 1].forEach((d) => { c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = .026; c.beginPath(); c.moveTo(.01 * d, -.598); c.bezierCurveTo(.09 * d, -.625, .14 * d, -.545, .20 * d, -.59); c.bezierCurveTo(.24 * d, -.63, .205 * d, -.655, .19 * d, -.63); c.stroke(); });
    }); s.giant = giant(true); s.giantC = giant(false);
    s.garm = S.piece(.5, .95, .25, .1, gh, (c) => { const p = curve([[-.075, -.03], [.075, -.03], [.075, .18], [.055, .34], [.075, .44], [.05, .52], [-.04, .52], [-.06, .44], [-.05, .34], [-.08, .18]]); leather(c, p, INK); leather(c, curve([[-.055, 0], [.055, 0], [.056, .18], [.038, .34], [.05, .44], [.03, .495], [-.025, .495], [-.04, .44], [-.033, .34], [-.06, .18]]), BL); punch(c, () => { [.10, .33].forEach((y) => { for (let i = -2; i <= 2; i++) dot(c, i * .018, y, .007); c.fillRect(-.05, y - .024, .1, .005); c.fillRect(-.05, y + .018, .1, .005); }); for (let i = 0; i < 3; i++) c.fillRect(-.012 + i * .018, .445, .005, .05); }); });
    s.mace = S.piece(.5, .9, .25, .62, gh, (c) => { c.fillStyle = INK; c.fillRect(-.016, -.35, .032, .55); dot(c, 0, -.42, .125); for (let i = 0; i < 12; i++) petal(c, 0, -.42, i / 12 * TAU, .10, .19, .035); c.fillStyle = RED; dot(c, 0, -.42, .10); punch(c, () => { flower(c, 0, -.42, .092, 0, 0); for (let i = 0; i < 6; i++) dot(c, 0, -.24 + i * .07, .006); }); });
  }
  // ---------- time ----------
  step(dt) {
    const S = this.S, st = this.state, W = S.W, M = S.M; S.T += dt; this.pt += dt; const ph = st.phase; const key = ph === 'home' ? 'feast' : ['gold', 'night', 'red'][st.t]; for (let i = 0; i < 9; i++) S.pal[i] = ease(S.pal[i], PAL[key][i], 2, dt); this.dip = ease(this.dip, st.t === 0 ? 1 : 0, 5, dt); for (let i = 0; i < 3; i++) this.tk[i] = ease(this.tk[i], st.t === i ? 1 : 0, 5, dt);
    this.formH = Math.min(1, this.formH + dt * 1.5); this.formT = Math.min(1, this.formT + dt * 1.3); this.shove = Math.max(0, this.shove - dt * 1.5); let go = 0;
    if (ph === 'choose') { if (this.held) { go = 1; this.p = cl(this.p + dt / 2.3); } this.hx = mix(this.x0, this.x1, this.p); if (this.p >= 1) { this.held = false; this.pt = 0; this.shove = 1; this.setState({ phase: 'trial', say: MEET[st.t] }); } }
    else if (ph === 'trial') this.hx = this.x1 - sm(0, 1, this.shove) * M * .22 * (this.shove > 0 ? 1 : 0);
    else if (ph === 'pass') { const t = cl((this.pt - .9) / 3); go = this.pt > .9 ? 1 : 0; this.hx = mix(this.x1, W + M * .5, t); if (t >= 1) { this.pt = 0; this.setState({ phase: 'home', say: BACK[st.h] + ' ' + AFTER[st.w], found: st.found.includes('' + st.h + st.w + st.t) ? st.found : [...st.found, '' + st.h + st.w + st.t] }); this.hx = -M * .4; } }
    else { const t = cl(this.pt / 2.6); go = t < 1 ? 1 : 0; this.hx = mix(-M * .4, W * (S.port ? .34 : .36), t); }
    const dx = this.hx - (this.ox === undefined ? this.hx : this.ox); this.ox = this.hx; if (Math.abs(dx) < M * .2 && ph !== 'trial') this.wk += dx / (M * (st.h === 2 ? .095 : .135)); this.walk = ease(this.walk, go, 9, dt); this.fury = ease(this.fury, ph === 'trial' ? 1 : ph === 'choose' ? .25 * this.p : 0, 3.5, dt); this.calmT = ease(this.calmT, ph === 'pass' || ph === 'home' ? 1 : 0, 2.4, dt); this.halo = ease(this.halo, ph === 'home' ? 1 : 0, 2, dt); this.joy = ease(this.joy, ph === 'home' && this.pt > 2.5 && this.pt < 5.5 ? 1 : 0, 6, dt);
    S.lamps += cl((ph === 'choose' ? 1 + 6 * this.p : ph === 'trial' ? 7 : ph === 'pass' ? 14 : 21) - S.lamps, -dt * 22, dt * 8); S.blow(dt);
  }
  pick(k, n) { const st = this.state; if (st.phase !== 'choose') return; const o = { [k]: (st[k] + 1) % n }; if (k === 't') { this.formT = 0; } if (k === 'h') this.formH = 0; this.setState(o); this.later = k; this.ready(); const S = this.S, M = S.M; if (k === 'h') S.pour(0, [this.hx - M * .5, this.ground(this.hx) - M * 1.12, M, M * 1.15], () => this.heroNow(1, o.h)); if (k === 't') { const d = [this.tk, this.dip]; this.tk = [0, 0, 0]; this.tk[o.t] = 1; S.pour(4, [S.W * .58, S.H * .08, S.W * .42, S.H * .86], () => this.trial(), 700); this.tk = d[0]; this.dip = d[1]; } if (k === 'w') S.pour(2, [this.hx - M * .5, this.ground(this.hx) - M * 1.1, M, M * 1.1], () => this.heroNow(1), 160); }
  need(i) { const st = this.state; if (st.phase !== 'trial') return; const ok = i === st.t; this.pt = 0; if (!ok) this.shove = 1; this.setState({ need: i, say: ok ? PASS[st.t] : FAIL[st.t][i], phase: ok ? 'pass' : 'trial' }); this.ready(); const M = this.S.M; if (ok) this.S.pour(2, [this.S.W * .58, this.S.H * .1, this.S.W * .42, this.S.H * .8], () => this.trial(), 600); }
  again() { const f = this.state.found; let n = 0, k = [0, 0, 0]; const all = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) if (!f.includes('' + a + b + c)) all.push([a, b, c]); const fresh = all.filter((a) => a[0] !== this.state.h && a[2] !== this.state.t); k = (fresh.length ? fresh : all.length ? all : [[0, 0, 0]])[Math.floor(Math.random() * (fresh.length || all.length || 1))]; this.p = 0; this.pt = 0; this.formH = 0; this.formT = 0; this.ox = undefined; this.held = false; this.setState({ h: k[0], w: k[1], t: k[2], need: -1, phase: 'choose', say: '' }); }
  // ---------- picture ----------
  surf(x) { const S = this.S; return S.H * (S.port ? .855 : .84) + Math.sin(S.T * 1.6 + x * .012) * S.H * .008; }
  heroNow(al, kind = this.state.h) { const S = this.S, st = this.state, x = this.hx, sea = st.t === 0 && st.phase === 'pass' ? sm(.60, .74, x / S.W) : 0, gy = mix(this.ground(x), this.surf(x) - S.H * .012, sea); S.g.save(); S.g.globalAlpha *= al; S.hero({ kind, wk: this.wk, walk: this.walk * (1 - sea), shove: sm(0, 1, this.shove), bare: st.phase === 'home' || (sea > .5 && kind === 0), halo: this.halo, joy: this.joy }, x, gy, sea > 0 ? null : (X) => this.ground(X)); S.g.restore(); }
  trial() {
    const S = this.S, g = S.g, s = S.s, W = S.W, H = S.H, T = S.calm ? 0 : S.T, c = this.calmT, f = this.fury, P = S.port, form = sm(.25, 1, this.formT);
    if (this.tk[0] > .02) { g.save(); g.globalAlpha *= this.tk[0] * form; const rise = H * (.10 + .16 * f - .10 * c), x0 = W * (P ? .50 : .555); if (this.tk[0] > .5) { const u = (T * .22) % 1, fx = W * .72 + u * W * .2, a = Math.sin(u * Math.PI); if (a > .02) this.S.put(s.fish, fx, this.surf(0) + H * .06 - rise - a * H * (P ? .10 : .14), -1 + u * 2, 1, 1, sm(0, .2, a)); }
      [0, 1, 2].forEach((k) => { const o = Math.sin(T * (.8 + .15 * k) + k * 1.9) * this.wt * (.22 + .10 * f); S.put(s.wave[k], x0 + (this.wn + .1 + k * .42) * this.wt + o, this.surf(k * 200) - H * .05 - rise * (1 - k * .30) + k * H * .035 + Math.sin(T * 1.3 + k * 2) * H * .010 * (1 + f), 0, -1, 1 - .35 * c * (1 - k * .3)); }); g.restore(); }
    if (this.tk[1] > .02) { g.save(); g.globalAlpha *= this.tk[1] * form; const cx = W * (P ? .84 : .83), cy = H * (P ? .60 : .52), z = (1 + .12 * f - .10 * c) * (1 + .012 * Math.sin(T * 1.4)); S.put(s.dark, cx, cy, .02 * Math.sin(T * .7), z, z, 1 - .55 * c); this.eyes.forEach(([x, y, k], i) => { const bl = Math.pow(Math.abs(Math.sin(T * .7 + i * 1.9)), .12) * (1 - c), px = cx + x * this.dr * z, py = cy + y * this.dr * z; if (bl > .05) S.put(s.eye, px, py, (rnd(i) - .5) * .5, k * (1 + .25 * f), k * bl * (1 + .4 * f)); if (c > .03) S.put(s.star[i % 3], px, py, T * .1, k * c, k * c); }); g.restore(); }
    if (this.tk[2] > .02) { g.save(); g.globalAlpha *= this.tk[2] * form; const gx = W * (P ? .80 : .845), gy = H * (P ? .86 : .90) + c * this.gh * .26 + Math.sin(T * 1.1) * 3, r = Math.sin(T * 1.7) * .02, G = this.gh, up = f; const L = [gx - G * .32, gy - G * .40], R = [gx + G * .32, gy - G * .40], aL = mix(mix(.25, P ? 2.35 : 2.4, up), .15, c) + r, hx = L[0] - Math.sin(aL) * G * .46, hy = L[1] + Math.cos(aL) * G * .46; S.put(s.mace, hx, hy, mix(-.25, P ? -.75 : .15, up) * (1 - c) - 1.9 * c * .3, .82, .82, 1 - c); S.put(s.garm, L[0], L[1], aL); S.put(s.garm, R[0], R[1], -mix(.22, .55, up) - r, -1, 1); S.put(s.giant, gx, gy, r * .5, 1, 1, 1); if (c > .02) S.put(s.giantC, gx, gy, r * .5, 1, 1, sm(.2, .8, c)); g.restore(); }
  }
  draw() {
    const S = this.S, g = S.g, W = S.W, H = S.H, st = this.state; S.cloth(.40, .62); if (S.port) S.put(S.s.sun, W * .86, H * .50, S.T * .04, .8, .8, this.tk[0] * .9); else { S.put(S.s.sun, W * .87, H * .20, S.calm ? 0 : S.T * .04, 1, 1, this.tk[0]); S.put(S.s.moon, W * .66, H * .20, 0, .8, .8, this.tk[1]); }
    S.put(this.fars, 0, 0);
    this.trial(); if (this.dip < .99) { g.globalAlpha = 1; g.drawImage(this.flat, 0, 0, W, H); } if (this.dip > .01) { g.globalAlpha = sm(0, .6, this.dip); if (this.dip < .99) { g.save(); g.restore(); } g.drawImage(this.shore, 0, 0, W, H); g.globalAlpha = 1; }
    this.heroNow(sm(.35, .95, this.formH)); S.dust(); S.row(S.lamps);
  }
  view() {
    const s = this.state, ch = s.phase === 'choose', tr = s.phase === 'trial', hm = s.phase === 'home';
    return { tapped: this.tapped, hero: HEROES[s.h], want: s.need >= 0 ? NEEDS[s.need] : WANTS[s.w], trial: TRIALS[s.t], mid: hm ? 'who learned' : 'who wants', last: hm ? 'came home from' : 'must face',
      locked: !ch, heroL: 'Hero: ' + HEROES[s.h] + '. Change', wantL: 'Wish: ' + WANTS[s.w] + '. Change', trialL: 'Trial: ' + TRIALS[s.t] + '. Change', nextH: () => this.pick('h', 3), nextW: () => this.pick('w', 3), nextT: () => this.pick('t', 3),
      trialing: tr, walking: ch, done: hm, text: ch ? 'Press a red word to change the hero, the wish or the trial. Then hold to walk.' : s.say, ask: 'They can’t pass as they are. Change what they want:',
      count: s.found.length + ' of 27 journeys found', act: ch ? 1 : hm ? 3 : 2 };
  }
}

new Home(document.querySelector('[data-home]')).start();

// The Games page. Light on purpose: no libraries, and every drawing sleeps when it is off screen or has settled.
import '../lib/buttons.js';
import './tabs.js';
import './arrive.js';
import './clips.js';
import { calm, fontReady } from './shared.js';
import { grains } from './grain.js';
import { City } from './city.js';

fontReady.then(grains);

const city = new City(document.querySelector('[data-city]')), hint = document.querySelector('[data-break]');
hint.addEventListener('click', () => city.shatter());
city.onbreak = () => { hint.querySelector('span').textContent = 'Break it again'; };
if (calm()) hint.hidden = true;
new IntersectionObserver((l) => l.forEach((e) => city.run(e.isIntersecting && !document.hidden))).observe(city.c);
addEventListener('resize', () => { city.build(); if (calm()) city.paint(); });
document.addEventListener('visibilitychange', () => { const r = city.c.getBoundingClientRect(); city.run(!document.hidden && r.bottom > 0 && r.top < innerHeight); });

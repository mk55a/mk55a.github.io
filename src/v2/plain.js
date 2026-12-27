// Pages with nothing but words and clips.
import '../lib/buttons.js';
import './clips.js';
import './arrive.js';
import { fontReady } from './shared.js';
import { grains } from './grain.js';
fontReady.then(grains);

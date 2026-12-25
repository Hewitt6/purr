// hear.js - the only sense of the arm that counts as a reward: a contact pickup in the palm, under the wool.
// What it gets is a mixture: the purr (22 to 27 pulses per second), the hum of its own motors, the rubbing of wool on fur, a little hiss.
// It looks for something that repeats 21 to 28 times per second (autocorrelation) and calls the strength of that "purr". One number per moment, 0 to 1.
// Two versions: Pickup works on the raw signal at 1000 samples per second, as a real board would do it; heard() is what comes out of it on average, for the thousands of tries in the dream.
import { sin, cos, exp, pow } from './num.js'; const { sqrt, max, min, abs, PI } = Math;
// how much of the purr arrives: 1 with the palm on the cat, less through the air, and little through the back of the hand
export const carry = (dist, touching, up) => touching ? 1 : (.42 + .58 * up) / (1 + pow(dist / .07, 1.6));
// how loud is everything else, compared with a full purr under the palm: motors (0..1 of their top speed), rubbing (m/s)
export const din = (motors, slip) => .025 + .34 * min(1, motors) + .55 * min(.5, slip);
// below this likeness from one pulse to the next the ear does not believe it: loud noise alone reaches .3
export const SURE = .38, FULL = .57;
// signal S among noise N: what does the detector say?
export const heard = (S, N) => { const p = S * S + N * N, r = (S * S / (p + 1e-9) * .97 - SURE) / (1 - SURE); return r > 0 ? sqrt(p * r) : 0; };

export const RATE = 1000, WIN = 384; // samples per second, length of the window (0.38 s, about nine pulses)
export class Pickup {
  constructor(r) { this.r = r; this.buf = new Float32Array(WIN); this.i = 0; this.n = 0; this.ph = 0; this.br = 0; this.m = 0; this.lp = 0; this.hp = 0; this.level = 0; this.hz = 0; this.raw = 0; this.w = new Float32Array(WIN); }
  // one sample. S: purr that arrives here, N: noise, motors: for the pitch of their hum
  put(S, N, motors = 0) {
    const dt = 1 / RATE; this.br += dt / 1.32; if (this.br >= 1) this.br -= 1; const out = this.br < .54, f = out ? 23.6 : 26.2, e = out ? min(1, this.br / .05, (.54 - this.br) / .05) : min(1, (this.br - .54) / .05, (1 - this.br) / .05) * .82; this.ph += f * dt; if (this.ph >= 1) this.ph -= 1; const t = this.ph / f, pulse = exp(-t * 95) * sin(2 * PI * 88 * t + .3) * 2.9 * max(0, e);
    this.m += dt * (70 + 260 * motors) * 2 * PI; const w = (this.r() * 2 - 1); this.lp += (w - this.lp) * .55; const noise = (.62 * sin(this.m) * (motors > .01 ? 1 : 0) + 1.55 * this.lp) * 1.0; const x = S * pulse + N * noise; this.raw = x; this.buf[this.i] = x; this.i = (this.i + 1) % WIN; this.n++; return x;
  }
  // now and then (ten times a second is enough): how much of it is a purr?
  listen() { const w = this.w, n = WIN; let m = 0; for (let k = 0; k < n; k++) { w[k] = this.buf[(this.i + k) % n]; m += w[k]; } m /= n; let e = 0; for (let k = 0; k < n; k++) { w[k] -= m; e += w[k] * w[k]; } let best = 0, at = 0; for (let lag = 36; lag <= 48; lag++) { let s = 0, a = 0, b = 0; for (let k = lag; k < n; k++) { s += w[k] * w[k - lag]; a += w[k] * w[k]; b += w[k - lag] * w[k - lag]; } const r = s / (sqrt(a * b) + 1e-9); if (r > best) { best = r; at = lag; } } const r = max(0, (best - SURE) / (1 - SURE)); this.hz = at ? RATE / at : 0; this.sure = best; return this.level = min(1.2, sqrt(e / n * r) / FULL); }
}
void cos; void abs;

// purr.js - the purr itself, made sample by sample. The same class runs in the page, in Node and in front of the pickup of the arm.
// What happens in a cat: muscles close and open the gap between the vocal folds about 25 times per second, breathing in and breathing out.
// Every closing gives a soft knock to the body (chest, throat, mouth), in between air rushes through the gap: a low rumble, not single bangs, because each pulse still rings when the next one comes.
// Breathing out and in sound different, with a short gap between them.
const { sin, exp, max, min, tan, PI } = Math, sat = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
export const THROAT = {
  out: 24.2, in: 25.6, cycle: 1.9, share: .56, gap: .05, // pulses per second out and in, seconds for one breath, share of breathing out
  rough: 1, // no pulse is like the one before
  sharp: 300, second: .45, open: .5, // how fast the folds close, strength and place of the second, softer knock in the same period
  air: .5, blow: 1.6, bed: .12, // rushing air, how much it is cut into pulses, and what is always there
  low: 1, slope: .62, airlow: .5, airslope: .30, wide: 1, bright: 1.35, // how knock and air fall towards high frequencies (per resonator), how damped the body is, how much brighter the in-breath is
  size: 1, inn: .85, // size of the cat, loudness of breathing in
};
const RES = [[58, 46], [105, 60], [190, 90], [340, 140], [620, 230], [1120, 420], [2050, 800], [3800, 1700]];
export class Purr {
  constructor(sr = 44100, r = Math.random, o = {}) { this.sr = sr; this.r = r; this.o = o = { ...THROAT, ...o }; this.breath = 0; this.ph = 0; this.per = 1; this.amp = 1; this.lv = 0; this.env = 0; this.cyc = o.cycle; this.k1 = this.k2 = 0; this.deep = 1; this.last = 0; this.n1 = this.n2 = 0; this.f = RES.map(([f, w], j) => { const F = min(f / o.size, sr * .45), g = tan(PI * F / sr), k = w * o.wide / f; return { g, k, a1: 1 / (1 + g * (g + k)), a: o.low * (j ? o.slope ** (j - 1) : .7), b: o.airlow * (j ? (j === 1 ? .5 : 1) * o.airslope ** max(0, (j - 3) * .5) : .15), c: o.bright ** (j - 3), x: 0, y: 0 }; }); }
  // n samples are added to out. level 0..1 (how content), gain
  add(out, n, level, gain = 1, at = 0) {
    const { sr, r, o, f } = this, dt = 1 / sr; for (let i = 0; i < n; i++) {
      this.lv += (level - this.lv) * dt * 5; const L = this.lv; this.breath += dt / this.cyc; if (this.breath >= 1) { this.breath -= 1; this.cyc = o.cycle * (.9 + .2 * r()) * (1.1 - .15 * L); this.deep = .85 + .3 * r(); }
      const b = this.breath, outw = b < o.share, u = outw ? b / o.share : (b - o.share) / (1 - o.share), len = this.cyc * (outw ? o.share : 1 - o.share), up = sat(u * len / o.gap), dn = sat((1 - u) * len / o.gap), e = up * up * (3 - 2 * up) * dn * dn * (3 - 2 * dn) * (outw ? .8 + .2 * sin(PI * min(1, u * 1.2)) : o.inn * (.7 + .3 * sin(PI * u))) * this.deep; this.env = e;
      const hz = (outw ? o.out * (1.03 - .06 * u) : o.in * (.98 + .04 * u)) * (.97 + .05 * L); this.ph += hz * dt * this.per; if (this.ph >= 1) { this.ph -= 1; this.per = 1 + (r() - .5) * .08 * o.rough; this.amp = 1 + (r() - .5) * .5 * o.rough; this.k1 += 1; this.op = o.open * (.9 + .2 * r()); } if (this.ph > this.op && this.last <= this.op) this.k2 += o.second * (.7 + .6 * r()); this.last = this.ph;
      const ks = this.k1 - this.k2; this.k1 *= exp(-dt * o.sharp * (outw ? 1 : 1.2)); this.k2 *= exp(-dt * o.sharp * .7); const w = .5 + .5 * sin(2 * PI * (this.ph - .15)), air = (r() * 2 - 1) * (o.bed + (1 - o.bed) * w ** o.blow), A = e * this.amp * (.3 + .7 * L), N = o.air * e * this.amp * (.3 + .7 * L) * 3;
      let y = 0; for (let j = 0; j < 8; j++) { const p = f[j], x = (ks * p.a * A + air * p.b * N) * (outw ? 1 : p.c), v3 = x - p.y, v1 = p.a1 * (p.x + p.g * v3), v2 = p.y + p.g * v1; p.x = 2 * v1 - p.x; p.y = 2 * v2 - p.y; y += v1 * p.k; } out[at + i] += y * gain;
    }
    return out;
  }
}

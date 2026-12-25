// cat.js - what a cat feels. One small model for every cat in this piece; only the numbers in CATS differ. Nothing in here knows about robots or learning.
//
// THE SKIN. Every place on the body has a taste from -1 (never) to 1 (please). A touch is nice when the place is right, the speed is right
//   (an upside-down U over the logarithm of the speed, as measured for the nerve fibres that feel caresses), the pressure is right, and it goes with the fur
//   (sideways is half as nice, against it is bad; on the short fur of the head this matters less).
// FIVE FEELINGS, all from 0 to about 1:
//   joy    what the skin says, smoothed over one or two seconds. Purring is a switch: it starts when the joy passes 'easy', goes on until the joy has sunk to 60 % of that,
//          and it is louder the greater the joy. This sound is the only thing the arm is ever told.
//   anger  every touch that is not nice adds to it; it fades in some seconds. Ears turn at .25, the tail beats at .45, at .8 the cat moves away a little,
//          at 1.1 (or when it has to move away for the third time) it bites or walks off, and the try is over.
//   fear   quick things that are near, things from above. It fades too. A cat that is afraid does not purr. At .7 it runs.
//   trust  slow. Grows while a hand is near and nothing bad happens, breaks with fright and anger. Trust makes fear smaller.
//   bored  one number for every place: every stroke over it uses up a little of the joy, some seconds of peace bring it back.
//          Too much (over .72) and what was nice becomes a nuisance, quickly. Every cat owner has a scar from this.
// COSY. A hand that lies still, low and open next to a cat that trusts it is a nice thing too: joy from closeness times trust squared. That is all there is.
//   For a cat with much trust this is far less than a good stroke. For a cat without trust it is the only way to any joy at all.
import { exp, log } from './num.js'; const { abs, max, min, sqrt } = Math, sat = (x) => x < 0 ? 0 : x > 1 ? 1 : x, soft = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const ZONES = ['nose', 'brow', 'ears', 'cheeks', 'chin', 'neck', 'shoulders', 'back', 'flanks', 'rump', 'tail', 'belly', 'paws'], NZ = ZONES.length, Z = Object.fromEntries(ZONES.map((z, i) => [z, i]));

export const WHY = [...ZONES, 'against', 'fast', 'hard', 'bored', 'bonk', 'scare'], W0 = NZ;
// taste: -1 .. 1 for every place. speed m/s, press newton: what it likes best, ..W: how tolerant it is (width on the logarithm). grain: how much it hates strokes against the fur.
// bored: how much joy one stroke uses up, fresh: seconds until most of it is back. patience: divides all anger. trust: what it starts with. shy: how much and from how far it fears things. startle: a speed that frightens, m/s.
// easy: how little joy is enough to start the purr.
// calm: seconds near a quiet hand until trust has grown by two thirds. stay: how long it stays at most. home: it does not come by itself, it sits so far away.
export const CATS = {
  dumpling: { name: 'DUMPLING', pose: 'loaf', stay: 14, build: { size: 1.06, fat: 1, leg: .9, head: 1.10, wide: 1.07, cheek: 1.12, muzzle: .86, ear: .82, earW: .92, tail: .92, tailR: 1.15 },
    taste: { nose: -.2, brow: .7, ears: -.5, cheeks: .85, chin: .8, neck: .85, shoulders: .9, back: 1, flanks: .65, rump: .9, tail: -.2, belly: .1, paws: -.4 },
    speed: .2, speedW: 1.35, press: 1.2, pressW: 1.8, grain: .4, bored: .025, fresh: 6, patience: 2, trust: .75, shy: .2, startle: .9, calm: 60, easy: .15 },
  duchess: { name: 'THE DUCHESS', pose: 'sit', stay: 14, build: { size: 1, fat: .25, leg: .92, head: 1.08, wide: 1.04, cheek: 1.08, muzzle: .62, ear: .74, earW: .88, tail: .95, tailR: 1.1 },
    taste: { nose: -.3, brow: .4, ears: -.6, cheeks: 1, chin: .95, neck: .35, shoulders: -.2, back: -.4, flanks: -.6, rump: -1, tail: -1, belly: -1, paws: -.9 },
    speed: .09, speedW: 1, press: .9, pressW: 1.5, grain: .8, bored: .42, fresh: 3, patience: .9, trust: .55, shy: .28, startle: .6, calm: 60, easy: .11 },
  nobody: { name: "NOBODY'S CAT", pose: 'loaf', stay: 180, home: 1.25, build: { size: .98, fat: -1, leg: 1.1, head: 1.0, wide: .96, cheek: .84, muzzle: 1.10, ear: 1.02, earW: .96, tail: 1.05, tailR: .74, torn: 1 },
    taste: { nose: -.5, brow: .1, ears: -.8, cheeks: .3, chin: .2, neck: -.1, shoulders: -.3, back: -.4, flanks: -.7, rump: -.9, tail: -1, belly: -1, paws: -1 },
    speed: .06, speedW: .8, press: .4, pressW: .9, grain: 1, bored: .2, fresh: 10, patience: .45, trust: .04, shy: 1, startle: .06, calm: 42, easy: .15 },
};
// a cat that does not exist: drawn from what is known about most cats (cheeks and chin yes, base of the tail and belly rather not), with a lot of character
export function anyCat(r) {
  const g = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .707; }, warm = g() * .28, t = { nose: -.35, brow: .45, ears: -.6, cheeks: .85, chin: .75, neck: .4, shoulders: .3, back: .25, flanks: -.15, rump: -.25, tail: -.7, belly: -.8, paws: -.7 }, taste = {}; for (const z of ZONES) taste[z] = max(-1, min(1, t[z] + warm + g() * .26));
  return { name: '', pose: r() < .5 ? 'loaf' : 'sit', stay: 14, build: { size: .95 + r() * .12, fat: r() < .3 ? r() : r() * .8 - .5, leg: .9 + r() * .2, head: .96 + r() * .12, ear: .85 + r() * .3, cheek: .9 + r() * .2, muzzle: .8 + r() * .3, tail: .9 + r() * .15, tailR: .8 + r() * .5 }, taste,
    speed: .13 * exp(g() * .4), speedW: .9 + r() * .45, press: 1 * exp(g() * .3), pressW: 1.3 + r() * .5, grain: .4 + r() * .6, bored: .02 + r() * r() * .18, fresh: 2.5 + 4 * r(), patience: .8 + r() * 1.2, trust: .5 + r() * .3, shy: .15 + r() * .2, startle: .6 + r() * .4, calm: 60, easy: .11 + .05 * r() };
}

// where on the body is a touch? u: 0 nose .. 1 tip of the tail, a: 0 on top, .5 side, 1 below; part: weights of trunk head ear foreleg hindleg tail (from skin())
const at = (x, m, s) => { x = (x - m) / s; return exp(-x * x); };
export function zones(u, a, p, w) {
  a = abs(a); const T = p[4], H = p[5], top = 1 - soft(.2, .5, a), low = soft(.6, .85, a), side = max(0, 1 - top - low), sum = T + H + 1e-9; w.fill(0);
  if (H > 0) { const f = soft(.02, .055, u); w[0] += H * (1 - f) * (1 - low); w[4] += H * low; w[1] += H * f * top; w[3] += H * f * side; }
  if (T > 0) { const n = 1 - soft(.28, .34, u), r = soft(.62, .73, u), s = (1 - n) * (1 - soft(.36, .46, u)), b = max(0, 1 - n - r - s); w[5] += T * n * (1 - low * .7); w[4] += T * n * low * .7; w[6] += T * s * (1 - low); w[7] += T * b * top; w[8] += T * (b * side + r * side * .5); w[9] += T * r * (top + side * .5); w[11] += T * (b + r + s) * low; }
  w[2] += p[6]; w[12] += p[7] + p[8]; w[10] += p[9]; void sum; void at; return w;
}

const AGAINST = NZ, FAST = NZ + 1, HARD = NZ + 2, BORED = NZ + 3, BONK = NZ + 4, SCARE = NZ + 5;
export class Mind {
  constructor(c, r) { const j = r ? () => r() * 2 - 1 : () => 0; this.c = c; this.t = Float64Array.from(ZONES, (z) => c.taste[z]); this.joy = 0; this.anger = max(0, .05 + .05 * j()); this.fear = 0; this.trust = sat(c.trust + .04 * j()); this.bored = new Float64Array(NZ); this.w = new Float64Array(NZ); this.v0 = c.speed * exp(.12 * j()); this.purr = 0; this.purring = 0; this.why = new Float64Array(NZ + 6); this.nice = 0; this.bad = 0; }
  // h: the hand. dist metres to the cat, v its speed, low height over the floor, open 0..1, up 1 when it hangs above the cat
  // touch: null or { u, a, p (parts), v slip speed, fur -1..1 against or with the hair, F newton, hit speed at which it landed, open }
  step(dt, h, touch) {
    const c = this.c, W = this.w, B = this.bored, why = this.why, kp = dt / c.patience; let nice = 0, bad = 0;
    if (touch) {
      zones(touch.u, touch.a, touch.p, W); const v = touch.v, F = touch.F, lv = log((v + .004) / this.v0) / c.speedW, lf = log((F + .02) / c.press) / c.pressW, move = sat(v / .03), along = sat(.5 + .6 * touch.fur), firm = sat(F / .12); let yes = 0, no = 0, dull = 0, z = 0, worst = 0;
      for (let i = 0; i < NZ; i++) { const w = W[i]; if (w < .001) continue; const t = this.t[i], b = B[i]; if (t > 0) yes += w * t * max(0, 1 - b); else { no -= w * t; if (w * -t > worst) { worst = w * -t; z = i; } } if (b > .72) dull += w * (b - .72); } for (let i = 0; i < NZ; i++) B[i] += (.4 + .6 * W[i]) * v / .06 * c.bored * dt; // mostly this place, a little the whole cat
      nice = yes * exp(-lv * lv - lf * lf) * along * (.45 + .55 * touch.open); let x;
      if (no > 0) { bad += x = no * (.35 + .65 * move) * firm * 1.5; why[z] += x * kp; } if (touch.fur < 0) { bad += x = c.grain * -touch.fur * move * firm * .8 * (1 - .6 * touch.p[5]); why[AGAINST] += x * kp; } x = soft(3, 7, v / this.v0) * soft(.15, .5, v) * 1.4; if (x > 0) { bad += x; why[FAST] += x * kp; } x = soft(3.2, 8, F / c.press) * 1.5; if (x > 0) { bad += x; why[HARD] += x * kp; } if (dull > 0) { bad += x = dull * 11 * move; why[BORED] += x * kp; }
      if (touch.hit > .22) { const k = soft(.2, .9, touch.hit) * 1.1 / sqrt(c.patience); this.anger += k; this.fear += k * .3 * (1 - this.trust); why[BONK] += k; }
    }
    // fear of quick things; from above it is worse
    if (h.v > .002) { const q = h.v / c.startle, scare = exp(-h.dist / (.22 + 1.5 * c.shy * c.shy)) * (q * q / (1 + q * q)) * (1 + .6 * h.up) * c.shy * 3 * (1 - .8 * this.trust); this.fear += scare * dt; if (scare > .15) why[SCARE] += (scare - .15) * dt; } this.fear -= this.fear / 2.6 * dt;
    // cosy: close, still, low, open
    const q = h.v / .012, kind = exp(-q * q) * (1 - .75 * soft(.05, .30, h.low)) * (.4 + .6 * h.open), cosy = this.trust * this.trust * exp(-h.dist / .16) * kind * .4;
    this.anger = max(0, this.anger + (bad / c.patience - this.anger / 3.2) * dt); if (!touch) for (let i = 0; i < NZ; i++) B[i] -= B[i] / c.fresh * dt; // only peace helps
    const drive = max(nice, cosy) * sat(1 - this.anger * 1.6) * sat(1 - this.fear * 2.2); this.joy += (drive - this.joy) * dt / (drive > this.joy ? .7 : 2.4); this.nice = nice; this.bad = bad;
    this.trust = sat(this.trust + ((1 - this.trust) * (kind * exp(-h.dist / 2.5) / c.calm + nice * .05) - this.trust * (this.fear * .55 + max(0, this.anger - .2) * .12)) * dt); if (this.joy > c.easy) this.purring = 1; else if (this.joy < c.easy * .6) this.purring = 0; const loud = this.purring ? .22 + .78 * sat((this.joy - c.easy * .6) / (.6 - c.easy * .6)) : 0; return this.purr += (loud - this.purr) * dt / (loud > this.purr ? .22 : .35);
  }
  get ears() { return sat(max(soft(.12, .7, this.anger), this.fear * 1.2)); } // 0 forward .. 1 flat. Anybody can see this
  get tail() { return soft(.3, .9, this.anger); }
}

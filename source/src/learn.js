// learn.js - how the arm learns: the cross-entropy method, one of the oldest and simplest ways there is.
//   1. Draw a try: seventeen numbers near what is known so far (mean), more or less far away (spread).
//   2. Do it, listen, write down how much purr arrived in the palm: its strength times the seconds it lasted.
//   3. Look at the few best tries in memory. Their middle is the new mean, their differences are the new spread. Old luck counts a little less every time.
//   Now and then it tries a new idea instead. And the longer nothing has purred, the more often it forgets all it knows and tries something completely different.
// No gradients, no network, no table of right answers. The learner never sees the cat's taste, only the seconds.
import { POLICY, NQ, Q, encode } from './sim.js'; import { log, cos } from './num.js'; const { sqrt, PI, max, min } = Math, sq = (x) => x * x;
export const gauss = (r) => sqrt(-2 * log(1 - r() + 1e-12)) * cos(2 * PI * r());
// the newborn arm: it knows nothing about cats, but it is not lazy (it does not wait half a night before its first touch)
export const NEWBORN = () => { const m = new Float64Array(NQ), s = new Float64Array(NQ).fill(.62); m[Q.wait] = -.62; m[Q.pause] = -.55; m[Q.open] = .2; m[Q.turn] = -.6; s[Q.wait] = s[Q.pause] = .22; s[Q.turn] = .4; return { m, s }; };
export const LEARN = { keep: 6, fade: .985, floor: .07, roof: .85, idea: .1, calm: 6, crazy: 30, stretch: 1.1, near: .5 };
export class Learner {
  constructor(r, prior = NEWBORN(), o = {}) { this.r = r; this.o = { ...LEARN, ...o }; this.m = Float64Array.from(prior.m); this.s = Float64Array.from(prior.s); this.m0 = Float64Array.from(prior.m); this.s0 = Float64Array.from(prior.s); this.mem = []; this.n = 0; this.dry = 0; }
  ask() { const { m, s, m0, s0, r, o } = this, z = new Float64Array(NQ), lost = (this.dry - o.calm) / o.crazy; if (lost > 0 && r() < min(.9, lost)) { for (let i = 0; i < NQ; i++) z[i] = r() * 2 - 1; return z; } const idea = this.mem.length && r() < o.idea, M = idea ? m0 : m, D = idea ? s0 : s; for (let i = 0; i < NQ; i++) { let x = M[i] + D[i] * gauss(r); if (x < -1) x = min(1, -2 - x); if (x > 1) x = max(-1, 2 - x); z[i] = x; } return z; }
  // R: how much purr arrived in the palm (strength times seconds)
  tell(z, R) {
    const { o, mem, m, s } = this; this.n++; for (const e of mem) e[0] *= o.fade; this.dry = R > .05 ? 0 : this.dry + 1; if (R > .05) { mem.push([R, z]); mem.sort((a, b) => b[0] - a[0]); if (mem.length > 24) mem.pop(); }
    const E = mem.slice(0, o.keep), k = E.length; if (!k) return;
    // few good tries: stay near them, with a part of the old curiosity. Many: trust their differences
    let W = 0; const w = E.map((e, i) => { const x = e[0] / E[0][0] * (1 - i / (o.keep + 1)); W += x; return x; }), doubt = (1 - k / o.keep) * o.near; for (let i = 0; i < NQ; i++) { let a = 0, v = 0; for (let j = 0; j < k; j++) a += w[j] * E[j][1][i]; a /= W; for (let j = 0; j < k; j++) v += w[j] * sq(E[j][1][i] - a); m[i] = a; s[i] = max(o.floor, min(o.roof, sqrt(v / W * o.stretch * o.stretch + sq(doubt * this.s0[i])))); }
  }
  // what stays when a new cat comes: how one touches (speed, pressure ...) stays, where one touches is open again
  next(open = {}) { const p = { m: Float64Array.from(this.m), s: Float64Array.from(this.s) }; for (let i = 0; i < NQ; i++) p.s[i] = max(p.s[i], open[POLICY[i][0]] ?? open.rest ?? .2); return p; }
}
export const WHERE = { place: .55, around: .5, go: .4, drift: .4, rest: .22 };
void encode;

// NIGHT SCHOOL. Many small rooms at once: every row of rooms has its own cat that does not exist, every room its own arm with its own idea.
// Three quarters of the arms try something like what is known by now, one quarter begins like a newborn. In every row only the arm that heard the longest purr is remembered. The middle of these winners is what most cats like; their differences are how much cats differ.
// This is the new starting point for a cat never met before. (In robotics: practice in many random simulations, then quick learning in the real room.)
export class School {
  constructor(r, prior, { cats = 24, arms = 6, fresh = .25 } = {}) { this.r = r; this.m = Float64Array.from(prior.m); this.s = Float64Array.from(prior.s); this.cats = cats; this.arms = arms; this.fresh = fresh; this.gen = 0; this.old = []; }
  // the ideas of one night hour: arms x cats, each a list of seventeen numbers
  ask() { const L = new Learner(this.r, this), B = new Learner(this.r); return Array.from({ length: this.cats * this.arms }, () => (this.r() < this.fresh ? B : L).ask()); }
  tell(Z, R) { const W = []; for (let c = 0; c < this.cats; c++) { let b = -1, g = .15; for (let a = 0; a < this.arms; a++) if (R[c * this.arms + a] > g) { g = R[c * this.arms + a]; b = c * this.arms + a; } if (b >= 0) W.push(Z[b]); } this.gen++; this.won = W.length; this.old.push(...W); this.old = this.old.slice(-this.cats * 2); const E = this.old; if (E.length < 5) return;
    for (let i = 0; i < NQ; i++) { let a = 0, v = 0; for (const z of E) a += z[i]; a /= E.length; for (const z of E) v += sq(z[i] - a); const k = .7; this.m[i] += (a - this.m[i]) * k; this.s[i] += (max(.09, sqrt(v / E.length) * 1.05) - this.s[i]) * k; } }
}
// many arms, one cat: the same method with a whole class trying at once. For act five, and to see how good one can get at all.
export class Class {
  constructor(r, prior = NEWBORN(), { size = 64, elite = 10 } = {}) { this.r = r; this.m = Float64Array.from(prior.m); this.s = Float64Array.from(prior.s); this.size = size; this.elite = elite; this.gen = 0; this.best = null; this.keep = []; }
  ask() { const L = new Learner(this.r, this); return Array.from({ length: this.size }, () => L.ask()); }
  tell(Z, R) { this.gen++; const all = Z.map((z, i) => [R[i], z]).concat(this.keep.map(([a, z]) => [a * .8, z])).filter((e) => e[0] > .05).sort((a, b) => b[0] - a[0]), E = all.slice(0, this.elite); this.keep = E.slice(0, 4); if (E.length && (!this.best || E[0][0] > this.best[0])) this.best = E[0]; if (E.length < 3) { for (let i = 0; i < NQ; i++) { if (E.length) this.m[i] += (E[0][1][i] - this.m[i]) * .5; else this.s[i] = min(.85, this.s[i] * 1.12); } return; } for (let i = 0; i < NQ; i++) { let a = 0, v = 0; for (const e of E) a += e[1][i]; a /= E.length; for (const e of E) v += sq(e[1][i] - a); this.m[i] = a; this.s[i] = max(.035, sqrt(v / E.length) * 1.05); } }
}

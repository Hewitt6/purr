// story.js - one long chain. What the arm knows when an act begins comes from everything it did before, so nothing in here may be left out or changed.
// The page works the chain out ahead, a few milliseconds per picture, while somebody watches the first cat. That is why every act can be opened at any moment.
import { CATS, anyCat } from './cat.js'; import { Try, rng } from './sim.js'; import { Learner, NEWBORN, WHERE, School } from './learn.js';
// a cat of the night: a character that was drawn by chance, on one of eight bodies that were drawn by chance
let bodies = null; export const BODIES = () => bodies ??= Array.from({ length: 8 }, (_, i) => { const c = anyCat(rng(900 + i)); return { build: c.build, pose: i % 2 ? 'loaf' : 'sit' }; }); export const dreamCat = (r) => { BODIES(); return { ...anyCat(r), ...bodies[r() * 8 | 0] }; };
export const HOURS = 14, TRIES = 60, EVENINGS = 100, heardIt = (x) => x > .1;
export class Story {
  constructor(seed = 6329) { this.seed = seed; this.know = this.dusk = this.school = null; this.rooms = []; this.first = this.eve = 0; this.over = false; this.g = this.chain(); }
  *chain() {
    const { seed } = this, L = new Learner(rng(seed * 977 + 5), NEWBORN()); for (let i = 0; i < TRIES; i++) { const z = L.ask(), t = new Try(z, CATS.dumpling, seed * 1000 + i); t.run(); L.tell(z, t.sum); this.first += t.loud; yield; }
    this.know = L.next(WHERE); { const E = this.learner('duchess'); for (let i = 0; i < TRIES; i++) { const z = E.ask(), t = new Try(z, CATS.duchess, this.number('duchess', i)); t.run(); E.tell(z, t.sum); this.eve += t.loud; yield; } } // only counted, for the paper
    this.dusk = L.next({ ...WHERE, rest: .3 }); // what stays for the next cat, and what it takes along into the night
    const N = this.night(); for (let g = 0; g < HOURS; g++) { const h = N.hour(g), R = []; for (let i = 0; i < h.Z.length; i++) { const t = N.room(h, i); t.run(); R.push(t.sum); yield; } N.S.tell(h.Z, R); this.rooms.push(R.filter(heardIt).length); } this.school = N.learned();
  }
  // the night: 24 cats that do not exist, six arms for each, fourteen hours. The same rooms are the ones on the stage
  night() { const { seed } = this, S = new School(rng(seed * 31 + 7), this.dusk), r = rng(seed * 77 + 3); return { S, hour: (g) => ({ g, C: Array.from({ length: S.cats }, () => dreamCat(r)), Z: S.ask() }), room: (h, i) => new Try(h.Z[i], h.C[i / S.arms | 0], seed * 1e5 + h.g * 1000 + i), learned: () => ({ m: S.m, s: S.s.map((x) => Math.max(x, .2)) }) }; }
  // goes on for so many milliseconds. true: finished
  work(ms) { const t = performance.now(); while (!this.over && performance.now() - t < ms) if (this.g.next().done) this.over = true; return this.over; }
  // the learner of an act
  learner(act) { const s = this.seed; return act === 'dumpling' ? new Learner(rng(s * 977 + 5), NEWBORN()) : new Learner(rng((s + { duchess: 200, morning: 300, nobody: 400, yours: 500 }[act]) * 977 + 5), act === 'duchess' ? this.know : this.school); }
  number(act, i) { return (this.seed + { dumpling: 0, duchess: 200, morning: 300, nobody: 400, yours: 500 }[act]) * 1000 + i; }
}

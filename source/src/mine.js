// mine.js - act five: a cat that the visitor makes up. Three looks, four lines from one end to the other, and for every place on the body one of three words:
// it loves that (1), it does not mind (0), leave that alone (-1). All of it fits into a link. The same cat always gives the same lesson, on every computer.
import { CATS, ZONES, NZ } from './cat.js'; import { exp } from './num.js'; const { min, max, round } = Math, mix = (a, b, k) => a + (b - a) * k;
export const COATS = ['dumpling', 'duchess', 'nobody'], LINES = [['slow strokes', 'quick strokes'], ['a light hand', 'a firm hand'], ['patient', 'quick to bite'], ['trusting', 'shy']], STEPS = 8;
// the one that waits here: a cat whose place is not the one that the arm expects after its night school
export const BLANK = () => ({ coat: 1, s: [3, 4, 3, 2], z: ZONES.map((n) => ({ rump: 1, flanks: 1, cheeks: -1, chin: -1, ears: -1 })[n] || 0), name: '' });
// the numbers of cat.js. The middle of every line is about the cat that one meets most often (anyCat in cat.js), the ends are cats that one remembers
export function catOf(o) {
  const L = CATS[COATS[o.coat]], [v, f, p, t] = o.s.map((x) => x / STEPS), taste = {}; ZONES.forEach((n, i) => { taste[n] = [-.9, .12, .95][o.z[i] + 1]; });
  return { name: o.name, pose: L.pose, stay: 14, build: L.build, taste, speed: .13 * exp((v - .5) * 1.7), speedW: 1.1, press: exp((f - .5) * 1.5), pressW: 1.5, grain: .6, bored: .07, fresh: 4, patience: 1.25 * exp((.5 - p) * 2), trust: mix(.80, .28, t), shy: mix(.12, .60, t), startle: mix(1, .28, t), calm: 60, easy: .13 };
}
// the link: look, four lines, thirteen places in base three, name
export const code = (o) => { let n = 0; for (const x of o.z) n = n * 3 + x + 1; return o.coat + o.s.join('') + n.toString(36).padStart(5, '0') + (o.name ? '.' + encodeURIComponent(o.name) : ''); };
export function read(hash) {
  const m = /^#?cat=([0-2])([0-8]{4})([0-9a-z]{5})(?:\.(.{1,120}))?$/.exec(hash || ''); if (!m) return null; let n = parseInt(m[3], 36), name = ''; if (n >= 3 ** NZ) return null; const z = []; for (let i = 0; i < NZ; i++) { z.unshift(n % 3 - 1); n = Math.floor(n / 3); } try { name = clean(decodeURIComponent(m[4] || '')); } catch { name = ''; } return { coat: +m[1], s: [...m[2]].map(Number), z, name };
}
export const clean = (t) => String(t).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trimStart().slice(0, 14);
// the name as the pen can write it; empty if it cannot
export const written = (t) => { const s = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); return /^[A-Za-z0-9 .,'!?()+:=%/-]*$/.test(s) ? s : ''; };
void min; void max; void round;

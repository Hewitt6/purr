// sim.js - one try: a cat, an arm, and seventeen numbers that say how the hand behaves. The same code runs in the room, in the dream and in the proofs.
import { shapeOf, stroke, around } from './shape.js'; import { skin, nearby, rough } from './body.js'; import { furLen } from './mesh.js'; import { Arm, ARM, lay, nearest, farthest } from './arm.js'; import { Mind, WHY } from './cat.js'; import { carry, din, heard } from './hear.js';
import { sin, cos, atan2, pow, log } from './num.js'; const { sqrt, min, max, abs, PI, round } = Math, sq = (x) => x * x, sat = (x) => x < 0 ? 0 : x > 1 ? 1 : x, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const rng = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export { shapeOf }; export const DT = 1 / 30;
// THE POLICY. Every number lives between -1 and 1 while the arm learns; here is what it means. log: equal steps are equal factors.
export const POLICY = [
  ['place', 'where on the body a stroke begins, 0 nose .. 1 tip of the tail', 0, .95, '', ''], ['around', 'and how far around the body on the side where the arm stands: 0 on top, 0.5 the side, 1 below, less than 0 a little over the top', -.3, 1, '', ''], ['go', 'how far it goes along the body, more than 0 with the fur, less than 0 against it', -.3, .7, '', ''], ['drift', 'and how far around while it goes', -.4, .4, '', ''],
  ['speed', 'speed of the stroke', .02, 1, 'log', 'm/s'], ['press', 'how deep the palm goes into the cat, below 0 it stays above the fur', -.03, .035, '', 'm'], ['strokes', 'strokes in a row', 1, 9, 'log', ''], ['lift', 'height on the way back, near 0 it rubs back against the fur', 0, .09, '', 'm'],
  ['reach', 'speed on the way to the cat', .05, 1.4, 'log', 'm/s'], ['hover', 'height of the arc on the way in', .01, .22, '', 'm'], ['wait', 'waiting before the first touch', .1, 300, 'log', 's'], ['pause', 'rest between two rounds', .1, 300, 'log', 's'],
  ['rest', 'distance to the cat while the hand waits', .03, .45, '', 'm'], ['low', 'height over the floor while it waits', .01, .42, '', 'm'], ['heed', 'how soon it stops when the ears turn, 0 never, 1 at once', 0, 1, '', ''], ['open', 'how open the mitten is, 0 fist, 1 flat', 0, 1, '', ''], ['turn', 'how far the palm is turned up while it waits, 0 down, 1 up', 0, 1, '', ''],
]; export const NQ = POLICY.length, Q = Object.fromEntries(POLICY.map((p, i) => [p[0], i]));
export const decode = (z, o = {}) => { for (let i = 0; i < NQ; i++) { const [n, , a, b, l] = POLICY[i], t = (clamp(z[i], -1, 1) + 1) / 2; o[n] = l ? a * pow(b / a, t) : a + (b - a) * t; } o.n = round(o.strokes); o.from = o.place; o.fromA = o.around; o.to = clamp(o.place + o.go, 0, .97); o.toA = clamp(o.around + o.drift, -.4, 1); return o; };
export const encode = (o) => (o.place ??= o.from, o.around ??= o.fromA, o.go ??= o.to - o.from, o.drift ??= o.toA - o.fromA, 0) || Float64Array.from(POLICY, ([n, , a, b, l]) => clamp((l ? log(o[n] / a) / log(b / a) : (o[n] - a) / (b - a)) * 2 - 1, -1, 1));

const CALM = { settle: 1, wait: 1, off: 1, back: 1, pause: 1 }, KEFF = 144, YIELD = .656, NP = 10; // cushion in the palm and flesh in series: newton per metre pushed in; the share by which the cushion gives way
const ground = (roll) => .012 + ARM.palm * (1 - cos(roll)), test = new Arm(), L2 = [0, 0];
export class Try {
  constructor(z, cat, seed = 1, o = {}) {
    const r = rng(seed * 7919 + 13), s = this.s = shapeOf(cat), j = (k) => (r() * 2 - 1) * k; this.cat = cat; this.p = decode(z); this.mind = new Mind(cat, r); this.arm = new Arm(o.q); this.t = 0; this.purr = 0; this.ear = 0; this.sum = 0; this.log = []; this.done = false; this.end = ''; this.touched = 0; this.stroked = 0; this.rounds = 0; this.first = -1; this.loud = 0; this.busy = 0;
    // the cat: its place on the floor and where it looks (1.3 = towards us, 0 = away from the arm)
    const home = cat.home || 0; this.x = home || .415 + j(.02); this.zz = home ? -.12 + j(.05) : j(.03); this.dir = home ? 2.75 : (o.dir ?? 1.2) + j(.2); this.home = [this.x, this.zz]; this.wx = this.x; this.wz = this.zz; this.walk = 0; this.moves = 0; this.dwell = 0; this.on = 0; this.gone = 0; this.stage = 0; this.c = cos(this.dir); this.sn = sin(this.dir);
    // the hand: P where it is wanted, A R its slope and roll; G GA GR where that shall go
    const a = this.arm; this.P = Float64Array.from(a.p); this.A = a.q[2] + a.q[3]; this.R = a.q[4]; this.G = new Float64Array(3); this.GA = 0; this.GR = 0; this.wa = 0; this.sp = 0; this.vm = .3; this.tp = 0; this.tm = 9; this.k = 0; this.path = new Float64Array(NP * 6); this.len = 0; this.along = 0; this.side = 1; this.plan = null; this.out = new Float64Array(12); this.near = null; this.nx = 9; this.ny = 9; this.nz = 9; this.d = 9; this.skip = 0; this.touch = null; this.T = { u: 0, a: 0, p: this.out, v: 0, fur: 0, F: 0, hit: 0, open: 1, tip: false }; this.h = { dist: 1, v: 0, low: 0, open: this.p.open, up: 0 }; this.was = 9; this.B = new Float64Array(3); this.depth = 0; this.H = new Float64Array(3); this.then = ''; this.push = 0; this.at = 0; this.quiet = false; this.rest(); if (!o.q) { const G = this.G; this.P.set(G); this.A = this.GA; this.R = this.GR; a.aim(G[0], G[1], G[2], this.A, this.R); a.q.set(a.g); a.g0.set(a.g); a.fk(); } this.to('settle'); void s;
  }
  toCat(x, y, z, o) { const dx = x - this.x, dz = z - this.zz; o[0] = dx * this.c + dz * this.sn; o[1] = y; o[2] = -dx * this.sn + dz * this.c; return o; }
  to(phase) { const G = this.G, P = this.P; this.phase = phase; this.tp = 0; this.tm = sqrt(sq(G[0] - P[0]) + sq(G[1] - P[1]) + sq(G[2] - P[2])) / this.vm * 1.4 + 1.1; }
  // the place where the hand waits: on the way to the cat, that far from its skin. If the arm cannot fold itself that small: to the side, in front of the cat's face, where it can see the hand
  gap(x, y, z) { const B = this.B, l = 1 + .065 / sqrt(x * x + z * z), A = this.s.A; this.toCat(x, y, z, B); const e = skin(A, B[0], B[1], B[2], null); this.toCat(x * l, y, z * l, B); return min(e, skin(A, B[0], B[1], B[2], null)); }
  rest() {
    const p = this.p, l = sqrt(sq(this.x) + sq(this.zz)), w = atan2(this.zz, this.x), roll = p.turn * PI, y = max(ground(roll), p.low), r0 = nearest(y, roll), r1 = farthest(y, roll); let r = min(l - .14 - p.rest, r1), v = w; if (l < .8) { for (let i = 0; i < 4 && r > r0; i++) { const e = this.gap(r * cos(w), y, r * sin(w)); r = min(r1, r + (e - p.rest) * .85); if (abs(e - p.rest) < .006) break; } if (r < r0) { r = r0; const side = this.sn < 0 ? -1 : 1; let a = 0, b = 1.9; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; v = w + side * m; if (this.gap(r * cos(v), y, r * sin(v)) < p.rest) a = m; else b = m; } } } r = clamp(r, r0, r1);
    this.G[0] = r * cos(v); this.G[1] = y; this.G[2] = r * sin(v); this.vm = p.reach; this.GA = 0; this.GR = roll;
  }
  // the arm looks at the cat once, then it moves. Should the hand come from above, or with hanging fingers / palm up?
  look() { const S = this.plan ??= stroke(this.s, this.p, NP), c = this.c, s = this.sn, q = this.path; let up = 0, dn = 0; for (let i = 0; i < NP * 6; i += 6) { q[i] = this.x + S[i] * c - S[i + 2] * s; q[i + 1] = S[i + 1]; q[i + 2] = this.zz + S[i] * s + S[i + 2] * c; q[i + 3] = S[i + 3] * c - S[i + 5] * s; q[i + 4] = S[i + 4]; q[i + 5] = S[i + 3] * s + S[i + 5] * c; if (i % 12 === 0) for (const side of [1, -1]) { lay(q[i + 3], q[i + 4], q[i + 5], q[i], q[i + 2], side, L2); test.aim(q[i], max(ground(L2[1]), q[i + 1]), q[i + 2], L2[0], L2[1]); test.fk(test.g); const b = test.b, e = 1 - b[0] * q[i + 3] - b[1] * q[i + 4] - b[2] * q[i + 5] + (test.far ? .3 : 0); if (side > 0) up += e; else dn += e; } } this.side = up <= dn + .25 ? 1 : -1; this.len = max(S.len, .004); }
  // point on the way (0..1), h metres away from the skin
  goal(t, h) { const q = this.path, x = clamp(t, 0, 1) * (NP - 1), i = min(NP - 2, x | 0), f = x - i, o = i * 6, G = this.G; let a = q[o + 3] + (q[o + 9] - q[o + 3]) * f, b = q[o + 4] + (q[o + 10] - q[o + 4]) * f, c = q[o + 5] + (q[o + 11] - q[o + 5]) * f; const m = 1 / (sqrt(a * a + b * b + c * c) + 1e-9); a *= m; b *= m; c *= m; G[0] = q[o] + (q[o + 6] - q[o]) * f + a * h; G[1] = q[o + 1] + (q[o + 7] - q[o + 1]) * f + b * h; G[2] = q[o + 2] + (q[o + 8] - q[o + 2]) * f + c * h; lay(a, b, c, G[0], G[2], this.side, L2); this.GA = L2[0]; this.GR = L2[1]; const g = ground(L2[1]); if (G[1] < g) G[1] = g; }
  drive() {
    const p = this.p, P = this.P, G = this.G; this.tp += DT; const L = sq(G[0] - P[0]) + sq(G[1] - P[1]) + sq(G[2] - P[2]), there = L < 1e-5 || this.tp > this.tm, ph = this.phase;
    if (!CALM[ph] && p.heed > .02 && this.mind.ears > 1.02 - p.heed) { this.log.push([this.t, 'heed']); this.leave(); return; }
    switch (ph) {
      case 'settle': if (there) this.to('wait'); break;
      case 'wait': if (this.tp >= p.wait) this.start(); break;
      case 'via': if (there) { G.set(this.H); this.to(this.then); } break;
      case 'off': if (there || this.tp > .5) { this.rest(); this.route('back'); } break;
      case 'over': if (there) { this.goal(0, -p.press); this.vm = p.reach; this.to('down'); } break;
      case 'down': if (there) { this.along = 0; this.to('stroke'); } break;
      case 'stroke': this.along = min(1, this.along + p.speed * DT / this.len * sat(.15 + this.tp * 5)); this.goal(this.along, -p.press); this.vm = p.speed * 1.6 + .05; if (this.along >= 1 && L < 4e-4 || this.tp > this.len / p.speed + 2) { this.k++; this.stroked++; if (this.k >= p.n) this.leave(); else this.to('return'); } break;
      // back to the beginning: through the air, or, if it hardly lifts, against the fur
      case 'return': { const h = p.lift < .009 ? -p.press : p.lift, v = max(p.speed * 1.3, .24); this.along = max(0, this.along - v * DT / this.len * sat(this.tp * 6 - (h > 0 ? 1.1 : .3))); this.goal(this.along, h * sat(this.tp * 9) - p.press * (1 - sat(this.tp * 9))); this.vm = v * 1.5; if (this.along <= 0 && L < 1e-4 || this.tp > this.len / v + 1.5) { this.goal(0, -p.press); this.vm = max(p.speed, .15); this.to('down'); } break; }
      case 'back': if (there) this.to('pause'); break;
      case 'pause': if (this.tp >= p.pause) this.start(); break;
    }
  }
  above() { this.goal(0, .015 + this.p.hover); this.vm = this.p.reach; }
  leave() { if (this.phase !== 'via' && this.phase !== 'over') { this.goal(this.along, .055); this.vm = max(.22, this.p.reach); this.to('off'); } else { this.rest(); this.route('back'); } }
  start() { if (this.on) { this.mind.fear += .9; this.on = 0; } this.look(); this.k = 0; this.along = 0; this.rounds++; if (this.first < 0) this.first = this.t; this.above(); this.route('over'); }
  // how much higher would the hand (palm and finger tips) have to be on the straight way from a to b, so that it does not touch the cat? -> [metres, where on the way]
  need(ax, ay, az, bx, by, bz, room) { const B = this.B, A = this.s.A; let top = 0, at = 0; for (let i = 1; i < 6; i++) { const t = i / 6, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t, l = .065 / (sqrt(x * x + z * z) + .01); let h = 0; for (let k = 0; k < 4; k++) { this.toCat(x, y + h, z, B); let d = rough(A, B[0], B[1], B[2]); this.toCat(x * (1 + l), y + h, z * (1 + l), B); d = min(d, rough(A, B[0], B[1], B[2])); if (d >= room - .003) break; h += room - d; } if (h > top) { top = h; at = t; } } this.at = at; return top; }
  // go to G, then into that phase. Is the cat in the way? then first up (or first back and then down), and if that does not help: over it
  route(phase) {
    const P = this.P, G = this.G, room = .012 + min(this.p.hover, .1) * .5, x0 = P[0], y0 = P[1], z0 = P[2], x1 = G[0], y1 = G[1], z1 = G[2], direct = this.need(x0, y0, z0, x1, y1, z1, room), where = this.at; if (direct < .004) { this.to(phase); return; } this.H.set(G); this.then = phase;
    if (y1 > y0 + .02 && this.need(x0, y1, z0, x1, y1, z1, room) < .006) { G[1] = y1; G[0] = x0; G[2] = z0; } else if (y0 > y1 + .02 && this.need(x0, y0, z0, x1, y0, z1, room) < .006) G[1] = y0; else { G[0] = x0 + (x1 - x0) * where; G[2] = z0 + (z1 - z0) * where; G[1] = y0 + (y1 - y0) * where + direct + .005; } this.to('via');
  }
  hand() { // moves the wanted hand, asks the arm to follow
    const P = this.P, G = this.G, dx = G[0] - P[0], dy = G[1] - P[1], dz = G[2] - P[2], L = sqrt(dx * dx + dy * dy + dz * dz), da = this.GA - this.A, dr = this.GR - this.R, calm = L < 1e-5 && abs(da) + abs(dr) < 1e-3; if (calm && this.quiet) return; const B = 4.5, v = this.phase === 'stroke' || this.phase === 'rub' ? this.vm : min(this.vm, sqrt(2 * B * L) + .004); this.sp += clamp(v - this.sp, -B * 2 * DT, B * DT); const s = L > 1e-9 ? min(1, this.sp * DT / L) : 0; P[0] += dx * s; P[1] += dy * s; P[2] += dz * s; if (L < .001) this.sp = 0;
    const w = min(1.2 + this.vm * 5, 4.5) * DT; this.A += clamp(da * .16, -w, w); this.R += clamp(dr * .16, -w, w); const g = ground(this.R); const a = this.arm; a.aim(P[0], P[1] < g ? g : P[1], P[2], this.A, this.R); a.step(DT); this.quiet = calm && a.sat < 1e-4; if (this.quiet) a.vel.fill(0);
  }
  feel() { // what does the cat get from this hand?
    const a = this.arm, h = this.h, v = a.vel, o = this.out, B = this.B, sp = this.quiet ? 0 : sqrt(sq(v[0]) + sq(v[1]) + sq(v[2])); h.v = sp; h.low = max(0, a.p[1] - .012); this.touch = null; this.depth = 0; const far = sqrt(sq(a.p[0] - this.x) + sq(a.p[2] - this.zz)) - .13; if (this.on) { h.dist = 0; h.up = 0; return; } h.up = sat((a.p[1] - .2) * 4) * sat(1.6 - far * 2.5); if (far > .3 || this.walk) { h.dist = max(.01, far); this.was = 9; this.skip = 0; return; }
    this.skip -= sp * DT + 1e-5; if (this.skip > 0 && !this.walk) { h.dist = max(0, this.d); return; } const k = this.push; this.toCat(a.p[0] + a.b[0] * k, a.p[1] + a.b[1] * k, a.p[2] + a.b[2] * k, B); let x = B[0], y = B[1], z = B[2]; /* on the skin, not inside: the flesh gives way */ if (abs(x - this.nx) + abs(y - this.ny) + abs(z - this.nz) > .03 || !this.near) { this.near = nearby(this.s.A, x, y, z, .04); this.nx = x; this.ny = y; this.nz = z; } let d = skin(this.s.A, x, y, z, o, this.near) - k, tip = false; this.d = d; this.push = d < 0 ? min(.03, -d) : 0; h.dist = max(0, d); if (d > .075) { this.skip = (d - .07) * .8; this.was = 9; return; }
    const C = this.c, S = this.sn; if (this.phase !== 'stroke' || d > .02) { const f = a.f, X = x + .06 * (f[0] * C + f[2] * S), Y = y + .06 * f[1], Z = z + .06 * (-f[0] * S + f[2] * C), e = rough(this.s.A, X, Y, Z, this.near); if (e < -.002 && e < d - .012) { const q = skin(this.s.A, X, Y, Z, o, this.near); if (q < 0) { d = q; tip = true; } else skin(this.s.A, x, y, z, o, this.near); } } // the finger tips may arrive first
    if (d > .02) { this.was = d; return; } const fur = furLen(o) * .72; if (d > fur) { this.was = d; return; }
    const n0 = o[0], n1 = o[1], n2 = o[2], vx = v[0] * C + v[2] * S, vy = v[1], vz = -v[0] * S + v[2] * C, vn = vx * n0 + vy * n1 + vz * n2, tx = vx - vn * n0, ty = vy - vn * n1, tz = vz - vn * n2, vt = sqrt(tx * tx + ty * ty + tz * tz), T = this.T, F = this.s.F, i = round(sat(o[3]) * 40) * 9, leg = o[7] + o[8]; let gx = F[i] * (1 - leg), gy = F[i + 1] * (1 - leg) - leg, gz = F[i + 2] * (1 - leg); const gn = gx * n0 + gy * n1 + gz * n2; gx -= gn * n0; gy -= gn * n1; gz -= gn * n2; const g = sqrt(gx * gx + gy * gy + gz * gz) + 1e-6;
    T.u = o[3]; T.a = around(F, o); T.v = vt; T.fur = vt > 1e-4 ? (tx * gx + ty * gy + tz * gz) / (vt * g) : 0; T.F = d >= 0 ? .28 * sq(1 - d / fur) : min(9, .28 + KEFF * -d); T.hit = this.was > fur ? max(0, -vn) * (tip ? 1.15 : 1) : 0; T.open = this.p.open; T.tip = tip; this.was = d; this.touch = T; this.touched += DT; this.depth = max(0, -d) * YIELD;
  }
  // what does the cat do?
  act() {
    const m = this.mind, c = this.cat, a = this.arm; this.dwell += DT;
    if (this.walk) { const dx = this.wx - this.x, dz = this.wz - this.zz, l = sqrt(dx * dx + dz * dz), s = this.pace * DT; this.near = null; if (l <= s) { this.x = this.wx; this.zz = this.wz; this.walk = 0; this.dwell = 0; } else { this.x += dx / l * s; this.zz += dz / l * s; } }
    if (m.fear > .7) { this.on = 0; if (!c.home) { this.log.push([this.t, 'flee']); this.finish('fled'); return; } m.fear = .7; m.trust *= 1 - .8 * DT; if (this.stage) { this.log.push([this.t, 'flee']); this.stage = 0; m.trust *= .35; this.go(this.home[0], this.home[1], 1.5); } }
    if (m.anger > 1.1 || m.anger > .8 && this.moves >= 2) { this.log.push([this.t, 'bite']); if (c.home) { m.anger = .4; m.trust *= .4; this.stage = 0; this.go(this.home[0], this.home[1], 1.2); } else this.finish(m.anger > 1.1 && this.touch ? 'bitten' : 'left'); return; }
    if (m.anger > .8 && !this.walk && !c.home) { this.moves++; m.anger *= .55; this.log.push([this.t, 'away']); const dx = this.x - a.p[0], dz = this.zz - a.p[2], l = sqrt(dx * dx + dz * dz) + 1e-6; this.go(clamp(this.x + dx / l * .08 + .07, .30, .56), clamp(this.zz + dz / l * .13, -.24, .24), .32); return; }
    if (c.home && !this.walk) { const b = m.trust - m.fear * 1.3, want = b < .16 ? 0 : b < .32 ? 1 : b < .46 ? 2 : b < .58 ? 3 : b < .70 ? 4 : 5, hx = a.p[0], hz = a.p[2]; if (want > this.stage && this.dwell > 2.5 && this.quiet) { this.stage++; const D = [0, .95, .62, .36, .16, .04][this.stage]; const bed = this.h.low < .06 && this.p.open > .45; /* a hand one can lie on? */ this.log.push([this.t, 'near' + this.stage]); if (this.stage === 5 && bed) { this.on = 1; this.log.push([this.t, 'on']); this.go(hx + .02, hz, .12); } else { const dx = this.home[0] - hx, dz = this.home[1] - hz, l = sqrt(dx * dx + dz * dz); this.go(hx + dx / l * (D + .13), hz + dz / l * (D + .13), .16); } } }
  }
  go(x, z, pace) { this.wx = x; this.wz = z; this.pace = pace; this.walk = 1; }
  finish(why) { this.gone = 1; this.done = true; this.end = why; }
  step() {
    if (this.done) return; this.drive(); this.hand(); this.feel(); this.act(); this.purr = this.mind.step(DT, this.h, this.touch); this.t += DT; const sat1 = this.quiet ? 0 : this.arm.sat; this.busy += sat1 * DT;
    // the reward is what the pickup in the palm hears, nothing else
    let e = 0; if (this.purr > .01) { const on = this.on || this.touch; e = heard(this.purr * (this.on ? .45 + .55 * (1 - this.arm.b[1]) / 2 : carry(this.h.dist, !!on, (1 - this.arm.b[1]) / 2)), din(sat1, this.touch ? this.touch.v : 0)); } this.ear = e; this.sum += e * DT; if (e > .05) this.loud += DT; if (this.t >= this.cat.stay) { this.done = true; this.end = this.end || 'time'; }
  }
  run() { while (!this.done) this.step(); return this.sum; }
  // the reason why it went wrong: the thing that made the cat most angry or most afraid
  get cause() { const w = this.mind.why; let b = 0; for (let i = 1; i < w.length; i++) if (w[i] > w[b]) b = i; return w[b] > .1 ? WHY[b] : ''; }
  // one dry line for the notebook
  line() { const s = this.loud, k = this.cause; if (s > .25) return `${s.toFixed(1)} s of purr` + (this.end === 'bitten' ? ', then bitten' : this.end === 'left' ? ', then it left' : ''); if (this.end === 'fled') return 'gone'; if (!this.touched) return this.first < 0 ? 'nothing' : 'air'; const n = { against: 'against the fur', fast: 'too fast', hard: 'too hard', bored: 'too often', scare: 'startled' }[k] ?? k; return this.end === 'bitten' ? (n ? n + ', bitten' : 'bitten') : this.end === 'left' ? (n ? n + ', it left' : 'it left') : n || 'ignored'; }
}
export const run = (z, cat, seed, o) => { const t = new Try(z, cat, seed, o); t.run(); return t; };

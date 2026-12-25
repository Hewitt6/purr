// acts.js - the scripts of the later acts. As in the first one: every try is a real one, this file only decides what is seen of it, and what cat and arm do between two tries.
import { DT } from './sim.js'; import { CATS, ZONES } from './cat.js'; import { BLANK, COATS, catOf, written } from './mine.js'; import { record, plan, best, firstAt, cutAt, sat, dumpling } from './play.js'; const { min, max, log, exp } = Math;
// one lesson: ask the learner, play the try, tell it how long the purr was
const lesson = (D, act, name) => { const cat = CATS[name] || name, L = D.learner = D.story.learner(act), R = []; return { R, L, cat, next() { const i = R.length, z = L.ask(), r = record(z, cat, D.story.number(act, i)); L.tell(z, r.sum); R.push(r); return r; } }; };
const total = (R) => Math.round(R.reduce((a, r) => a + r.loud, 0));
// tries that nobody shows: only on the paper
const skip = (D, S, from, to) => { for (let i = from; i <= to; i++) { while (S.R.length < i) S.next(); const r = S.R[i - 1]; D.strip?.add(i, plan(r.z, S.cat), r.line, r.loud, r.ear, r.touch); } };

const WIDE = { at: [.30, .205, 0], yaw: -.42, pitch: .13, d: 1.62, fov: 28, w: .95, soft: 1.6 }, NEAR = { at: [.36, .215, .02], yaw: -.38, pitch: .10, d: 1.14, w: .74 }, LOW = { at: [.39, .20, .02], yaw: -.16, pitch: .04, d: 1.0, w: .66 }, FACE = { at: [.445, .265, .05], yaw: -.20, pitch: .07, d: .74, w: .46 };
// from her other side: there the hand does not hide the face
const SIDE = { at: [.415, .262, .03], yaw: .98, pitch: .06, d: .76, w: .50, key: [.62, 1.25, 1.30] };

// ---- ACT TWO, evening ----
export function* duchess(D) {
  yield* D.page('THE DUCHESS', 'know'); const S = lesson(D, 'duchess', 'duchess'), { R } = S; while (R.length < 60) S.next(); const show = (n, o) => D.watch(R[n - 1], n, { before: .1, warm: .9, ...o });
  // she comes in, sits down, has a look at what lives here now
  D.bring('duchess'); D.pos = { x: 1.00, z: .74, d: -2.3 }; D.walkTo = { x: .66, z: .02, via: [[.375, -.135], [.415, 0]], d: 1.2, pace: .40 }; D.tailUp = 1; D.arm.aim(.20, .20, .05, -.2, 0); D.arm.q.set(D.arm.g); D.arm.fk(); D.reach([.20, .20, .05, -.2, 0], .5); D.shot({ ...WIDE, at: [.40, .19, .05], yaw: -.30 }, true); D.fade = 3; D.blackG = 0; D.warmUp(.6);
  yield* D.wait(1.5); D.shot({ ...WIDE, soft: 1.0 }); yield* D.until(() => !D.walkTo, 5); D.tailUp = 0; yield* D.wait(.35); D.act('arm', 1.5, { lid: .5 }); yield* D.wait(.9);
  // the arm is sure of itself: it knows how this is done
  D.reach([.21, .40, .03, .8, -1.7], .9); D.openG = 1; yield* D.wait(.75); D.openG = .25; yield* D.wait(.22); D.openG = 1; yield* D.wait(.4); D.reach([.22, .36, .02, -.2, 0], .9); yield* D.wait(.5);
  { const r = R[0], off = cutAt(r, 'off', 0, 14); yield* show(1, { win: [max(0, off - 3.0), off + 2.4], shot: NEAR, move: { ...FACE, soft: .8 }, cues: [[off + .25, 'camera', 2.1, { lid: .44, roll: .05 }]] }); }
  { const r = R[1], off = cutAt(r, 'off', 0, 6); yield* show(2, { win: [off - 1.5, off + 2.2], shot: NEAR, cues: [[off - .22, 'slap', .8], [off + .75, 'arm', 1.3, { lid: .40 }]] }); }
  { const r = R[2], off = cutAt(r, 'off', 0, 6); yield* show(3, { win: [off - 1.0, off + 1.5], shot: LOW, cues: [[off + .05, 'shake', .7], [off + .7, 'away', .8]] }); }
  // she turns her back on it
  { const r = R[4], off = cutAt(r, 'off', 0, 6); yield* show(5, { win: [off - 1.1, off + .5], shot: NEAR, cues: [], line: false }); D.gone = true; D.say('huff', .8); const p = D.now(); D.shot({ ...WIDE, d: 1.45, soft: 1.2 }); D.walkTo = { x: p.x + .10, z: p.z + .02, d: -.62, pace: .24 }; yield* D.until(() => !D.walkTo, 3); yield* D.wait(.5); D.reach([.24, .24, .05, -.2, 0], .25); yield* D.wait(1.5); }
  { const r = R[9], a = firstAt(r, 'away'); yield* show(10, { win: [a - 1.2, a + 1.9], shot: LOW, cues: [[a + .7, 'arm', 1.2, { lid: .45 }]] }); }
  // nothing at all, for once
  yield* show(11, { win: [3, 6.4], shot: WIDE, cues: [[3.7, 'arm', 1.5, { lid: .7 }], [5.5, 'camera', 1.4, { lid: .5, roll: .08 }]] });
  { const r = R[11], off = cutAt(r, 'off', 0, 6); yield* show(12, { win: [off - .8, off + 1.3], shot: NEAR, cues: [[off + .1, 'arm', 1.3, { lid: .40 }]] }); }
  { const L = [13, 14, 16, 19, 22, 26], sh = [NEAR, FACE, NEAR, LOW, NEAR, FACE, LOW, NEAR]; let k = 0, last = 12; for (const n of L) { skip(D, S, last + 1, n - 1); last = n; const r = R[n - 1], [a, b] = best(r, 2.0, .5, .6), hit = cutAt(r, 'hit', 0, 14); yield* show(n, { win: hit > 0 && r.line.startsWith('bonk') ? [hit - .55, hit + .75] : [a, min(b, a + 1.15)], shot: sh[k % 8], cues: k % 3 === 1 ? [[a + .6, 'camera', .8, { lid: .4 }]] : [], line: false, before: 0 }); k++; } }
  // the first purr of the evening. It is a short one
  { const r = R[26], a = firstAt(r, 'purr'), off = cutAt(r, 'off', 0, 8); yield* show(27, { win: [a - 1.9, off + 2.0], shot: { ...SIDE, d: .84 }, move: { ...SIDE, d: .70, soft: .5 }, cues: [[off + .9, 'camera', 1.3, { lid: .5 }]] }); }
  { const r = R[27], off = cutAt(r, 'off', 0, 14); yield* show(28, { win: [off - 1.4, off + 1.9], shot: SIDE, cues: [[off + .05, 'shake', .75], [off + .85, 'arm', 1.0, { lid: .4 }]] }); }
  skip(D, S, 29, 59); yield* D.wait(.5);
  // the last try, and she goes
  { const r = R[59], a = firstAt(r, 'away'); yield* show(60, { win: [a - 1.2, a + .7], shot: { ...WIDE, d: 1.5 }, cues: [] }); D.gone = true; D.say('huff', 1); D.tailUp = 1; D.walkTo = { x: .86, z: .34, via: [[1.25, 1.05]], pace: .44 }; D.shot({ ...WIDE, soft: 1 }); yield* D.wait(1.3); D.focus = 1.55; D.reach([.25, .04, .10, -.10, .0], .34); D.openG = .2; yield* D.wait(1.5); }
  D.strip.zg = 1; D.strip.caption(`60 tries, ${total(R)} seconds of purr. Dumpling gave ${Math.round(D.story.first)}.`); yield* D.wait(4.0);
}

// a smooth way through several places: [seconds, { x, y, d, yaw, pitch }]
const track = (K) => (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const P = (j) => K[max(0, min(K.length - 1, j))], a = P(i), b = P(i + 1), h = b[0] - a[0], u = sat((t - a[0]) / h), o = {}; for (const k in a[1]) { const f = (q) => k === 'd' ? log(q[1].d) : q[1][k], m = (j) => j <= 0 || j >= K.length - 1 ? 0 : (f(P(j + 1)) - f(P(j - 1))) / (P(j + 1)[0] - P(j - 1)[0]), v = (2 * u ** 3 - 3 * u * u + 1) * f(a) + (u ** 3 - 2 * u * u + u) * h * m(i) + (3 * u * u - 2 * u ** 3) * f(b) + (u ** 3 - u * u) * h * m(i + 1); o[k] = k === 'd' ? exp(v) : v; } return o; };

// ---- ACT THREE: 144 rooms. Every arm and every cat in this house is a real try, and what the arms learn here is what they know the next morning ----
const RATE = [1, 4, 5.5, 7, 8, 8, 8, 8, 8, 8, 8, 8, 7, 1.5], ROOMS = [31, 32];
export function* night(D) {
  const H = D.getHouse(), S = D.strip; yield* D.page('NIGHT SCHOOL', 'dusk', '144 rooms. A lamp is on while a cat purrs.', function* () { for (const _ of H.g) yield; }); const N = D.story.night(), wideQ = max(1, 1.25 / D.aspect);
  // the lamp is out, the arm sleeps. Over there somebody has still light
  D.light = [.03, .02, 1.2, .55]; D.lightG = [...D.light]; D.arm.aim(.11, .05, .21, -.9, .1); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .15; D.focus = 1.3; D.shot({ at: [.20, .15, .05], yaw: -.46, pitch: .12, d: 1.30, fov: 28, w: .80 }, true); D.fade = 3; D.blackG = 0; yield* D.wait(1.3); D.shot({ at: [1.02, .74, -1.25], yaw: -.16, pitch: .02, d: 1.32, w: .84, soft: .85 }); for (let t = 0; t < 2.3; t += D.dt) { D.focus += (2.6 - D.focus) * D.dt * 1.3; yield; }
  D.fade = 7; D.blackG = 1; yield* D.wait(.45); D.focus = null; H.arrange(D.aspect < .9 ? 6 : 12); let h = N.hour(0), t = 0; H.begin(h, N); D.house = H; const a = H.at(ROOMS[0]), b = H.at(ROOMS[1]), X = (a[0] + b[0]) / 2, Y = a[1], far = H.far(D.aspect, .97), W = { x: 0, y: .42, d: far, yaw: .10, pitch: -.02 }, w = H.w / 2, hh = H.h / 2;
  const way = track([[0, { x: X, y: Y + .02, d: 2.7 * wideQ, yaw: .06, pitch: .02 }], [5.2, { x: X - .12, y: Y + .02, d: 3.2 * wideQ, yaw: .02, pitch: .01 }], [14.2, W], [16.5, { ...W, yaw: .04 }], [22, { x: -w * .30, y: -hh * .42, d: 6.2 * wideQ, yaw: -.72, pitch: -.07 }], [29, { x: w * .26, y: .2, d: 6.6 * wideQ, yaw: -.60, pitch: -.12 }], [35.5, { x: w * .10, y: hh * .30, d: 7.4 * wideQ, yaw: .55, pitch: -.20 }], [43, { ...W, yaw: -.14 }], [58, { ...W, d: far * .95, yaw: .08 }]]);
  const go = function* (f) { while (!f()) { t += D.dt; Object.assign(D.HC, way(t)); yield; } }, pause = function* (s) { const e = t + s; yield* go(() => t >= e); }; D.blackG = 0;
  let first = 0; for (let g = 0; g < 14; g++) { S?.hour(g + 1); D.nightRate = RATE[g]; if (g === 13) H.wonG.fill(0); yield* go(() => { S?.print(H.heard, H.count); return H.done; }); const R = H.sums(); if (!g) first = H.count; H.winners(R); S?.print(H.heard, H.count, Uint8Array.from(H.wonG)); D.say('pat', g ? .35 : .5); N.S.tell(h.Z, R); yield* pause(g === 0 ? 1.5 : g < 13 ? .22 : 1.2); if (g < 13) { h = N.hour(g + 1); H.begin(h, N); } }
  // it gets light
  H.wonG.fill(0); if (S) { S.zg = 1; S.caption(`14 hours, 2,016 tries. A purr in ${first} of 144 rooms in the first hour, in ${H.count} in the last.`); } const t0 = t; yield* go(() => { const k = sat((t - t0) / 4.5); H.u.dawn.value = .85 * k * k * (3 - 2 * k); return t - t0 > 4.6; }); D.fade = 5; D.blackG = 1; yield* pause(.7); H.u.dawn.value = 0; D.house = null;
}

// ---- the same cat, the next morning ----
export function* morning(D) {
  yield* D.page('THE DUCHESS, NEXT MORNING', 'school'); const S = lesson(D, 'morning', 'duchess'), { R } = S; while (R.length < 60) S.next(); const show = (n, o) => D.watch(R[n - 1], n, { before: .1, warm: .9, ...o });
  const DAY = [.62, .05, 2.6, 1.55]; D.bring('duchess'); D.day = D.dayG = .8; D.light = [...DAY]; D.lightG = [...DAY]; D.pos = { x: .415, z: 0, d: 1.2 }; D.arm.aim(.20, .30, .03, -.2, 0); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .8; D.shot(WIDE, true); D.warmUp(1); D.fade = 3; D.blackG = 0; yield* D.wait(.9); D.act('arm', 1.5, { lid: .42 }); yield* D.wait(1.3);
  { const r = R[0], a = firstAt(r, 'purr'), off = cutAt(r, 'off', 0, 9); yield* show(1, { win: [max(0, a - 1.9), off + 1.5], shot: { ...SIDE, d: .92 }, move: { ...SIDE, d: .66, w: .44, soft: .32 }, cues: [] }); }
  D.say('chirp', .5); skip(D, S, 2, 3); { const r = R[3], a = firstAt(r, 'purr'); yield* show(4, { win: [a - .4, a + 2.4], shot: { ...SIDE, yaw: .72, pitch: .10, d: 1.0, w: .7 }, cues: [], line: false }); }
  skip(D, S, 5, 30); { const r = R[30], a = firstAt(r, 'purr'); yield* show(31, { win: [a - .3, a + 1.7], shot: { ...SIDE, d: .70 }, cues: [], line: false }); } skip(D, S, 32, 59);
  { const r = R[59], a = firstAt(r, 'purr'); yield* show(60, { win: [a - .6, a + 3.6], shot: { ...SIDE, yaw: .80, d: 1.0, w: .72 }, move: { ...SIDE, d: .74, soft: .4 }, cues: [], line: false }); D.strip.zg = 1; D.strip.caption(`60 tries, ${total(R)} seconds of purr. The evening before it was ${Math.round(D.story.eve)}.`); D.act('slow', 1.8); yield* D.wait(4.0); }
}

// ---- ACT FOUR: it lives under the cupboard. Everything the arm knows is wrong here. An evening is three minutes long, there are a hundred of them ----
const COLD = [.46, .60, 2.7, .72], GAP = { at: [1.02, .085, -.10], yaw: -1.02, pitch: .055, d: .92, fov: 28, w: .62, soft: 1.2, key: [-.62, 1.30, .92] }, OVER = { at: [.80, .115, -.06], yaw: -.86, pitch: .085, d: 1.12, fov: 28, w: .84, soft: 1.2, key: [-.62, 1.30, .92] }, SEAT = { at: [.80, .172, -.06], yaw: -.80, pitch: .075, d: 1.20, fov: 28, w: .86, soft: 1.0, key: [-.62, 1.30, .92] }, BED = { at: [.52, .125, -.03], yaw: -.34, pitch: .10, d: .96, fov: 28, w: .66, soft: .6 }, LAST = { at: [.345, .165, -.02], yaw: -.27, pitch: .070, d: 1.24, fov: 28, w: .86, soft: .22 };
// how fast the time runs: [until second, how many seconds in one]
const when = (...L) => (t) => { while (L.length && t >= L[0]) { L[1](); L.splice(0, 2); } }; // [second, what to do then, ...]: also if the time makes big steps
const pace = (L) => (t) => { for (const [u, r] of L) if (t < u) return r; return L.at(-1)[1]; };
export function* nobody(D) {
  yield* D.page("NOBODY'S CAT", 'school', '100 evenings of three minutes'); const S = lesson(D, 'nobody', 'nobody'), { R } = S, st = D.strip; if (st) st.full = 125; const show = (n, o) => D.watch(R[n - 1], n, { before: 0, warm: .5, cues: [], line: false, ...o }); S.next();
  D.light = [...COLD]; D.lightG = [...COLD]; D.rain = D.rainG = 1; D.bring('nobody'); D.start(R[0], 0); D.shot({ ...GAP, d: .80 }, true); D.warmUp(1.5); D.fade = 1.6; D.blackG = 0;
  // two eyes
  for (let t = 0; t < 3.4; t += D.dt) { if (t > 1.6 && t - D.dt <= 1.6) D.act('slow', 1.5); yield; }
  // it tries what it knows, and stops every time the ears turn. They are always turned
  yield* show(1, { win: [0, 4.2], shot: OVER }); for (let i = 2, k = 0; i <= 23; i++, k++) { S.next(); if (k < 4 || k % 3 === 0) yield* show(i, { win: [1, k < 3 ? 2.2 : 1.6], shot: OVER, warm: .2 }); else skip(D, S, i, i); }
  // one evening it waits, by chance. Somebody comes out. It does not purr, so the arm never hears of it
  S.next(); yield* show(24, { win: [157, 179.9], shot: { ...SEAT, at: [.90, .172, -.07], yaw: -.92, d: 1.16 }, rate: pace([[164, 6], [173.2, 1], [180, 6]]), line: true, after: .3 });
  skip(D, S, 25, 34); while (R.length < 100) S.next();
  // it nearly comes. The arm cannot stand it
  yield* show(35, { win: [40, 53.0], shot: { ...SEAT, at: [.84, .165, -.07], d: 1.22 }, rate: pace([[46.6, 9], [99, 1]]) });
  // and then it stays where it is, for once
  yield* show(36, { win: [40, 166.4], shot: SEAT, move: { ...SEAT, at: [.70, .160, -.05], d: 1.14, soft: .5 }, line: true, rate: pace([[44.0, 8], [47.6, 1], [59.3, 9], [68.0, 1], [157.4, 21], [181, 1]]), during: ((w) => (t, T) => { w(t); D.slowly = T.on > 0; })(when(60.5, () => D.shot(BED), 160.5, () => D.shot({ ...OVER, soft: 1.3 }))) });
  // the other evenings, from far away
  { let early = 0; for (let i = 36; i < 99; i++) { const E = R[i].E.map((e) => e[1]); if (E.includes('on') && E.includes('flee')) early++; } skip(D, S, 37, 99); if (st) { st.zg = 1; st.caption(`Evenings 1 to 99. After the 36th the hand moved too early ${early} more times.`); } D.shot({ ...OVER, at: [.66, .11, -.05], yaw: -.70, d: 1.15, soft: .35 }); yield* D.wait(5.6); if (st) st.zg = 0; yield* D.wait(.9); }
  // the last one
  yield* show(100, { win: [44.5, 179.99], shot: { ...SEAT, at: [.66, .165, -.05], yaw: -.50, d: 1.20 }, line: false, text: (r) => r.line + (r.E.some((e) => e[1] === 'stroke') ? '' : '. Did nothing.'), rate: pace([[48.6, 4], [51.6, 1], [64.8, 8], [74, 1], [181, 7]]), during: ((w) => (t, T) => { w(t); D.slowly = T.on > 0;
    // the rain stops, the light goes round, the battery gets low
    if (t > 84) D.rainG = 0; const k = sat((t - 92) / 74), day = Math.sin(Math.PI * k) ** 1.4; D.dayG = day; D.lightG = COLD.map((x, i) => x + ([.30, .03, 2.5, 1.35][i] - x) * day); if (t > 128) D.battery = min(1, D.battery + D.dt * .5); })(when(62, () => D.shot({ ...BED, soft: .8 }), 74, () => D.shot(LAST))) });
  D.slowly = true; D.act('sleep', 60); yield* D.wait(9); if (st) st.title('End'); D.ended = true; yield* D.wait(7);
}

// ---- ACT FIVE: a cat that the visitor makes up (mine.js, yours.js). Its paint stays on the fur during the lesson; the arm cannot see it ----
const TABLE = { at: [.40, .165, 0], yaw: -.30, pitch: .12, d: 1.25, fov: 28, w: .72, soft: 2.2, key: [-.30, 1.28, 1.22] }, PAIR = { at: [.33, .20, .01], yaw: -.40, pitch: .12, d: 1.36, w: .86, key: [-.30, 1.28, 1.22] };
export function* yours(D) {
  const M = D.mine || { o: BLANK(), open() {}, close() {}, words() {}, go: true, turn: 0, once: 1 }, st = D.strip; let told = ''; const arm = () => { D.arm.aim(.19, .30, .03, -.2, 0); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .8; };
  for (;;) {
    // it sits there and lets itself be painted
    let coat = -1; const put = function* () { coat = M.o.coat; yield* D.quick(D.grown(COATS[coat])); D.bring(COATS[coat], null, catOf(M.o)); D.T = null; D.pos = { x: .415, z: 0, d: 1.2 + M.turn }; arm(); D.light = [1.15, 1, 1.5, 1.5]; D.lightG = [...D.light]; D.shot(TABLE, true); D.warmUp(1); M.on = true; D.fade = 4; D.blackG = 0; };
    yield* D.page(''); if (st) st.upg = 0; M.open(); if (told) M.words(told); yield* put();
    while (!M.go) { D.pos.d += (1.2 + M.turn - D.pos.d) * min(1, D.dt * 9); if (M.o.coat !== coat) { D.fade = 8; D.blackG = 1; yield* D.until(() => D.black > .98, 1); yield* put(); } yield; }
    // the lesson: the arm that comes from the night school, sixty tries
    const cat = catOf(M.o), name = written(M.o.name) || 'Your cat', look = COATS[M.o.coat], want = [...M.o.z]; M.close(); if (st) st.upg = 1; yield* D.page(name, 'school', 'It cannot see the paint.');
    const S = lesson(D, 'yours', cat), { R } = S; while (R.length < 60) S.next(); const show = (n, o) => D.watch(R[n - 1], n, { before: .1, warm: .9, ...o }), heard = (r) => r.loud > .25, f = R.findIndex(heard) + 1, g = f && R.findIndex((r) => r.loud > 1) + 1 || f, /* from where one sees the hand: behind the shoulders from its own side, at the head from the other */ from = (n) => { const z = R[n - 1].on, b = z[6] + z[7] + z[8] + z[9] + z[10], h = z[0] + z[1] + z[2] + z[3] + z[4]; return b > h ? { ...PAIR, at: [.32, .185, 0], yaw: -.74, pitch: .19 } : h > 0 ? { ...PAIR, yaw: .30 } : PAIR; }, near = (n) => { const s = from(n); return { ...s, d: s.d * .84, w: s.w * .84, soft: .5 }; }, sum = (a, b) => total(R.slice(a, b)), T = sum(0, 60);
    D.bring(look, null, cat); D.pos = { x: .415, z: 0, d: 1.2 }; arm(); D.shot(WIDE, true); D.warmUp(1); M.on = true; D.fade = 3; D.blackG = 0; yield* D.wait(.8); D.act('arm', 1.4, { lid: .5 }); yield* D.wait(1.1); D.say('chirp', .4);
    const purrs = (n, o) => { const a = firstAt(R[n - 1], 'purr'); return show(n, { win: [max(0, a - 1.9), min(14, a + 3)], cues: [], ...o }); };
    D.light = [1.1, 1, 1.3, 1.3]; D.lightG = [...D.light];
    if (g === 1) { yield* purrs(1, { shot: from(1), move: near(1) }); const n = 15 + max(0, R.slice(14, 24).findIndex(heard)); skip(D, S, 2, n - 1); yield* purrs(n, { shot: from(n), line: false }); }
    else if (f) { yield* show(1, { shot: WIDE, move: from(1) }); if (g > 2) yield* show(2, { shot: from(2), len: 3 }); if (g > 4) { skip(D, S, 3, g - 2); yield* show(g - 1, { shot: from(g - 1), len: 3 }); } else skip(D, S, 3, g - 1); yield* purrs(g, { shot: from(g), move: near(g) }); }
    else for (const [i, n] of [1, 2, 20, 40, 60].entries()) { skip(D, S, [1, 2, 3, 21, 41][i], n - 1); yield* show(n, { shot: from(n), len: i ? 3 : 4.4 }); }
    if (f) { let e = 60; while (e > 45 && !heard(R[e - 1])) e--; const n = st ? st.S.filter((s) => !s.wide).length : 0; if (heard(R[e - 1]) && e > n + 1) { skip(D, S, n + 1, e - 1); yield* purrs(e, { shot: from(e), move: near(e), line: false }); skip(D, S, e + 1, 60); } else skip(D, S, n + 1, 60); }
    const on = ZONES.map((n, k) => [R.slice(50).filter(heard).reduce((a, r) => a + r.on[k], 0), n]).sort((a, b) => b[0] - a[0]), there = R.reduce((a, r) => a + r.on.reduce((b, x, k) => b + (want[k] > 0 ? x * DT : 0), 0), 0), gone = R.filter((r) => r.end === 'fled').length; if (st) { st.zg = 1; st.caption(f ? `${T} seconds of purr. The first ten tries ${sum(0, 10)}, the last ten ${sum(50, 60)}.` : '60 tries, no purr.'); }
    told = f ? `${name} purred for ${T} seconds, for the first time in try ${f}. At the end the hand was ${!on[0][0] ? 'next to the cat, and still' : 'mostly on the ' + on[0][1] + (on[1][0] > on[0][0] * .4 ? ' and the ' + on[1][1] : '')}.` : !want.includes(1) ? `60 tries, no purr. There is no place that ${name === 'Your cat' ? 'your cat' : name} loves.` : gone > 30 ? `60 tries, no purr. ${name} ran away ${gone} times.` : there > 5 ? `60 tries, no purr. The hand was at the right place, but not in the way ${name === 'Your cat' ? 'your cat' : name} likes.` : '60 tries, no purr. The arm never found the place.';
    D.act('slow', 1.8); yield* D.wait(5.2); if (M.once) return;
  }
}

// ---- the whole piece, one act after the other. Nobody has to click ----
export const PARTS = [['Dumpling', function* (D) { yield* D.page(''); yield* dumpling(D); }], ['The Duchess', duchess], ['Night school', function* (D) { yield* night(D); yield* morning(D); }], ["Nobody's cat", nobody]];
export const OWN = 4; // the tab of the visitor's own cat. The story does not go there by itself
export function* flow(D, i, mark) { if (i === OWN) { D.ended = false; mark(i); yield* yours(D); return; } for (; i < PARTS.length; i++) { D.ended = false; mark(i); yield* PARTS[i][1](D); } }

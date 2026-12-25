// acts.js - the scripts of the later acts. As in the first one: every try is a real one, this file only decides what is seen of it, and what cat and arm do between two tries.
import { DT } from './sim.js'; import { CATS, ZONES } from './cat.js'; import { BLANK, COATS, calmly, catOf, written } from './mine.js'; import { record, plan, best, firstAt, cutAt, sat, when, dumpling } from './play.js'; const { min, max, log, exp } = Math;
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
  skip(D, S, 4, 4);
  // she turns her back on it
  { const r = R[4], off = cutAt(r, 'off', 0, 6); yield* show(5, { win: [off - 1.1, off + .5], shot: NEAR, cues: [], line: false }); D.gone = true; D.say('huff', .8); const p = D.now(); D.shot({ ...WIDE, d: 1.45, soft: 1.2 }); D.walkTo = { x: p.x + .10, z: p.z + .02, d: -.62, pace: .24 }; yield* D.until(() => !D.walkTo, 3); yield* D.wait(.5); D.reach([.24, .24, .05, -.2, 0], .25); yield* D.wait(1.5); }
  skip(D, S, 6, 9); { const r = R[9], a = firstAt(r, 'away'); yield* show(10, { win: [a - 1.2, a + 1.9], shot: LOW, cues: [[a + .7, 'arm', 1.2, { lid: .45 }]] }); }
  // nothing at all, for once
  yield* show(11, { win: [3, 6.4], shot: WIDE, cues: [[3.7, 'arm', 1.5, { lid: .7 }], [5.5, 'camera', 1.4, { lid: .5, roll: .08 }]] });
  { const r = R[11], off = cutAt(r, 'off', 0, 6); yield* show(12, { win: [off - .8, off + 1.3], shot: NEAR, cues: [[off + .1, 'arm', 1.3, { lid: .40 }]] }); }
  { const L = [13, 14, 16, 19, 22, 26], sh = [NEAR, FACE, NEAR, LOW, FACE, NEAR]; let k = 0, last = 12; for (const n of L) { skip(D, S, last + 1, n - 1); last = n; const r = R[n - 1], [a, b] = best(r, 2.0, .5, .6), hit = cutAt(r, 'hit', 0, 14); yield* show(n, { win: hit > 0 && r.line.startsWith('bonk') ? [hit - .55, hit + .75] : [a, min(b, a + 1.15)], shot: sh[k % 6], cues: k % 3 === 1 ? [[a + .6, 'camera', .8, { lid: .4 }]] : [], line: false, before: 0 }); k++; } }
  // the first purr of the evening. It is a short one
  { const r = R[26], a = firstAt(r, 'purr'), off = cutAt(r, 'off', 0, 8); yield* show(27, { win: [a - 1.9, off + 2.0], shot: { ...SIDE, d: .84 }, move: { ...SIDE, d: .70, soft: .5 }, cues: [[off + .9, 'camera', 1.3, { lid: .5 }]] }); }
  { const r = R[27], off = cutAt(r, 'off', 0, 14); yield* show(28, { win: [off - 1.4, off + 1.9], shot: SIDE, cues: [[off + .05, 'shake', .75], [off + .85, 'arm', 1.0, { lid: .4 }]] }); }
  // from now on it knows where: the cheek, the brow. Slower and slower, and she bears it a little longer
  { const L = [[30, 1.3, SIDE], [34, 1.9, { ...SIDE, d: .90, yaw: .86 }], [48, 1.7, { ...SIDE, d: .72 }], [59, 2.1, { ...SIDE, d: .84, yaw: .90 }]]; let last = 28; for (const [n, len, shot] of L) { skip(D, S, last + 1, n - 1); last = n; const a = firstAt(R[n - 1], 'purr'); yield* show(n, { win: [a - .45, a + len], shot, cues: [], before: 0, after: .3 }); } }
  // the last try, and she goes
  { const r = R[59], a = firstAt(r, 'away'); yield* show(60, { win: [a - 1.2, a + .7], shot: { ...WIDE, d: 1.5 }, cues: [] }); D.gone = true; D.say('huff', 1); D.tailUp = 1; D.walkTo = { x: .86, z: .34, via: [[1.25, 1.05]], pace: .44 }; D.shot({ ...WIDE, soft: 1 }); yield* D.wait(1.3); D.focus = 1.55; D.reach([.25, .04, .10, -.10, .0], .34); D.openG = .2; yield* D.wait(1.5); }
  D.strip.zg = 1; D.strip.caption(`60 tries, ${total(R)} seconds of purr. Dumpling gave ${Math.round(D.story.first)}.`); yield* D.wait(4.0);
}

// a smooth way through several places: [seconds, { x, y, d, yaw, pitch }]
const track = (K) => (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const P = (j) => K[max(0, min(K.length - 1, j))], a = P(i), b = P(i + 1), h = b[0] - a[0], u = sat((t - a[0]) / h), o = {}; for (const k in a[1]) { const f = (q) => k === 'd' ? log(q[1].d) : q[1][k], m = (j) => j <= 0 || j >= K.length - 1 ? 0 : (f(P(j + 1)) - f(P(j - 1))) / (P(j + 1)[0] - P(j - 1)[0]), v = (2 * u ** 3 - 3 * u * u + 1) * f(a) + (u ** 3 - 2 * u * u + u) * h * m(i) + (3 * u * u - 2 * u ** 3) * f(b) + (u ** 3 - u * u) * h * m(i + 1); o[k] = k === 'd' ? exp(v) : v; } return o; };

// ---- ACT THREE: 144 rooms. Every arm and every cat in this house is a real try, and what the arms learn here is what they know the next morning ----
const RATE = [1, 5, 7, 8, 10, 10, 10, 10, 10, 13, 13, 13, 12, 3.4], ROOMS = [31, 32];
export function* night(D) {
  D.part = 0; const H = D.getHouse(), S = D.strip; yield* D.page('NIGHT SCHOOL', 'dusk', '144 rooms. Where a cat has purred, the lamp stays on.', function* () { for (const _ of H.g) yield; }); const N = D.story.night(), wideQ = max(1, 1.25 / D.aspect);
  // the lamp is out, the arm sleeps. Over there somebody has still light
  D.light = [.03, .02, 1.2, .55]; D.lightG = [...D.light]; D.arm.aim(.11, .05, .21, -.9, .1); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .15; D.focus = 1.3; D.shot({ at: [.20, .15, .05], yaw: -.46, pitch: .12, d: 1.30, fov: 28, w: .80 }, true); D.fade = 3; D.blackG = 0; yield* D.wait(1.1); D.shot({ at: [1.02, .74, -1.25], yaw: -.16, pitch: .02, d: 1.32, w: .84, soft: .85 }); for (let t = 0; t < 2.3; t += D.dt) { D.focus += (2.6 - D.focus) * D.dt * 1.3; yield; }
  D.fade = 7; D.blackG = 1; yield* D.wait(.45); D.focus = null; H.arrange(D.aspect < .9 ? 6 : 12); let h = N.hour(0), t = 0; H.begin(h, N); D.house = H; const a = H.at(ROOMS[0]), b = H.at(ROOMS[1]), X = (a[0] + b[0]) / 2, Y = a[1], far = H.far(D.aspect, .97), W = { x: 0, y: .42, d: far, yaw: .10, pitch: -.02 }, w = H.w / 2, hh = H.h / 2;
  const way = track([[0, { x: X, y: Y + .02, d: 2.7 * wideQ, yaw: .06, pitch: .02 }], [4.4, { x: X - .12, y: Y + .02, d: 3.2 * wideQ, yaw: .02, pitch: .01 }], [10.4, W], [12.6, { ...W, yaw: .04 }], [17.2, { x: -w * .30, y: -hh * .42, d: 6.2 * wideQ, yaw: -.72, pitch: -.07 }], [22.6, { x: w * .26, y: .2, d: 6.6 * wideQ, yaw: -.60, pitch: -.12 }], [27.2, { x: w * .10, y: hh * .30, d: 7.4 * wideQ, yaw: .55, pitch: -.20 }], [31.0, { ...W, yaw: -.14 }], [41.6, { ...W, d: far * .95, yaw: .08 }]]);
  const go = function* (f) { while (!f()) { t += D.dt; Object.assign(D.HC, way(t)); yield; } }, pause = function* (s) { const e = t + s; yield* go(() => t >= e); }; D.blackG = 0;
  let first = 0; for (let g = 0; g < 14; g++) { S?.hour(g + 1); yield* go(() => { D.nightRate = g || t < 5 ? RATE[g] : 2.1; S?.print(H.heard, H.count); return H.done; }); const R = H.sums(); if (!g) first = H.count; S?.print(H.heard, H.count); D.say('pat', g ? .35 : .5); N.S.tell(h.Z, R); if (!g) S?.note('New cats every hour.'); /* that is why the numbers also go down */ yield* pause(g === 0 ? 1.0 : g < 9 ? .20 : g < 13 ? .12 : .8); if (g < 13) { h = N.hour(g + 1); H.begin(h, N); } }
  // it gets light
  if (S) { S.zg = 1; S.scale = [50 / 72 * 14, '50']; S.caption(`14 hours, 2,016 tries. A purr in ${first} of 144 rooms in the first hour, in ${H.count} in the last.`); } const t0 = t; yield* go(() => { const k = sat((t - t0) / 4.5); H.u.dawn.value = .85 * k * k * (3 - 2 * k); return t - t0 > 4.8; }); D.fade = 5; D.blackG = 1; yield* pause(.7); H.u.dawn.value = 0; D.house = null;
}

// ---- the same cat, the next morning ----
export function* morning(D) {
  D.part = 1; yield* D.page('THE DUCHESS, NEXT MORNING', 'school'); const S = lesson(D, 'morning', 'duchess'), { R } = S; while (R.length < 60) S.next(); const show = (n, o) => D.watch(R[n - 1], n, { before: .1, warm: .9, ...o });
  const DAY = [.62, .05, 2.6, 1.55]; D.bring('duchess'); D.day = D.dayG = .8; D.light = [...DAY]; D.lightG = [...DAY]; D.pos = { x: .415, z: 0, d: 1.2 }; D.arm.aim(.20, .30, .03, -.2, 0); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .8; D.shot(WIDE, true); D.warmUp(1); D.fade = 3; D.blackG = 0; yield* D.wait(.9); D.act('arm', 1.5, { lid: .42 }); yield* D.wait(1.3);
  { const r = R[0], a = firstAt(r, 'purr'), off = cutAt(r, 'off', 0, 9); yield* show(1, { win: [max(0, a - 1.9), off + 1.5], shot: { ...SIDE, d: .92 }, move: { ...SIDE, d: .66, w: .44, soft: .32 }, cues: [] }); }
  D.say('chirp', .5); skip(D, S, 2, 3); { const r = R[3], a = firstAt(r, 'purr'); yield* show(4, { win: [a - .4, a + 2.4], shot: { ...SIDE, yaw: .72, pitch: .10, d: 1.0, w: .7 }, cues: [], line: false }); }
  skip(D, S, 5, 30); { const r = R[30], a = firstAt(r, 'purr'); yield* show(31, { win: [a - .3, a + 1.7], shot: { ...SIDE, d: .70 }, cues: [], line: false }); } skip(D, S, 32, 59);
  { const r = R[59], a = firstAt(r, 'purr'); yield* show(60, { win: [a - .6, a + 3.6], shot: { ...SIDE, yaw: .80, d: 1.0, w: .72 }, move: { ...SIDE, d: .74, soft: .4 }, cues: [], line: false }); D.strip.zg = 1; D.strip.caption(`60 tries, ${total(R)} seconds of purr. The evening before it was ${Math.round(D.story.eve)}.`); D.act('slow', 1.8); yield* D.wait(4.0); }
}

// ---- ACT FOUR: it lives under the cupboard. Everything the arm knows is wrong here. An evening is three minutes long, there are a hundred of them ----
// lamp: so many times as bright shines the lantern, so that one sees the face under the cupboard
const COLD = [.46, .60, 2.7, .72], GAP = { at: [1.02, .085, -.10], yaw: -1.02, pitch: .055, d: .92, fov: 28, w: .62, soft: 1.2, lamp: 4.5, key: [-.62, 1.30, .92] }, OVER = { at: [.80, .115, -.06], yaw: -.86, pitch: .085, d: 1.12, fov: 28, w: .84, soft: 1.2, key: [-.62, 1.30, .92] }, SEAT = { at: [.80, .172, -.06], yaw: -.80, pitch: .075, d: 1.20, fov: 28, w: .86, soft: 1.0, key: [-.62, 1.30, .92] }, BED = { at: [.52, .125, -.03], yaw: -.34, pitch: .10, d: .96, fov: 28, w: .66, soft: .6 }, LAST = { at: [.345, .165, -.02], yaw: -.27, pitch: .070, d: 1.24, fov: 28, w: .86, soft: .22 };
// how fast the time runs: [until second, how many seconds in one]
const pace = (L) => (t) => { for (const [u, r] of L) if (t < u) return r; return L.at(-1)[1]; };
export function* nobody(D) {
  yield* D.page("NOBODY'S CAT", 'school', '100 evenings of three minutes'); const S = lesson(D, 'nobody', 'nobody'), { R } = S, st = D.strip; if (st) { st.full = 125; st.scale = [100, '100 s']; } const show = (n, o) => D.watch(R[n - 1], n, { before: 0, warm: .5, cues: [], line: false, ...o }); S.next();
  D.light = [...COLD]; D.lightG = [...COLD]; D.rain = D.rainG = 1; D.bring('nobody'); D.start(R[0], 0); D.shot({ ...GAP, d: .80 }, true); D.warmUp(1.5); D.fade = 1.6; D.blackG = 0;
  // two eyes
  for (let t = 0; t < 3.4; t += D.dt) { if (t > 1.6 && t - D.dt <= 1.6) D.act('slow', 1.5); yield; }
  // it tries what it knows, and stops every time the ears turn. They are always turned
  const DIM = { ...OVER, lamp: 4 }; yield* show(1, { win: [0, 4.2], shot: DIM }); for (let i = 2, k = 0; i <= 23; i++, k++) { S.next(); if (k < 4 || k % 3 === 0) yield* show(i, { win: [1, k < 3 ? 2.2 : 1.6], shot: DIM, warm: .2 }); else skip(D, S, i, i); }
  // one evening it waits, by chance. Somebody comes out. It does not purr, so the arm never hears of it
  S.next(); if (st) st.teach = { ring: 1 }; yield* show(24, { win: [157, 179.9], shot: { ...SEAT, at: [.90, .172, -.07], yaw: -.92, d: 1.16 }, rate: pace([[164.2, 6], [174.8, 1], [180, 6]]), say: 171.6, cues: [[169.9, 'slow', 1.8]], line: true });
  // why it goes on as before: one line on the paper, then the same mistake again
  if (st) { st.note('No purr, so the arm never knew.'); yield* D.until(() => !st.busy, 2); } yield* D.wait(1.9);
  S.next(); yield* show(25, { win: [1, 2.9], shot: DIM, warm: .2 }); skip(D, S, 26, 34); while (R.length < 100) S.next();
  // it nearly comes. The arm cannot stand it
  yield* show(35, { win: [40, 53.0], shot: { ...SEAT, at: [.84, .165, -.07], d: 1.22 }, rate: pace([[46.6, 9], [99, 1]]), text: () => 'startled' }); // (much later in this evening the hand touched the belly and was bitten; that is not shown)
  // and then it stays where it is, for once
  yield* show(36, { win: [40, 166.4], shot: SEAT, move: { ...SEAT, at: [.70, .160, -.05], d: 1.14, soft: .5 }, line: true, rate: pace([[44.0, 8], [47.6, 1], [59.3, 9], [68.0, 1], [157.4, 21], [181, 1]]), during: ((w) => (t, T) => { w(t); D.slowly = T.on > 0; })(when(60.5, () => D.shot(BED), 160.5, () => D.shot({ ...OVER, soft: 1.3 }))) });
  // the next evening it knows. The evening after that it moves too early
  yield* show(37, { win: [130, 178], shot: { ...BED, d: 1.06, w: .74 }, move: { ...BED, d: .92, soft: .8 }, rate: () => 17, during: () => { D.slowly = true; }, after: .3 });
  yield* show(38, { win: [84, 93.5], shot: { ...SEAT, at: [.66, .16, -.05], yaw: -.62, d: 1.18, w: 1.04 }, rate: pace([[88.4, 6], [99, 1]]), during: (t, T) => { D.slowly = T.on > 0; }, after: .5 });
  // the other evenings, from far away
  { let early = 0; for (let i = 36; i < 99; i++) { const E = R[i].E.map((e) => e[1]); if (E.includes('on') && E.includes('flee')) early++; } skip(D, S, 39, 99); if (st) { st.zg = 1; st.caption(`Evenings 1 to 99. After the 36th the hand moved too early ${early} more times.`); } D.shot({ ...OVER, at: [.66, .11, -.05], yaw: -.70, d: 1.15, w: 1.02, soft: .35 }); yield* D.wait(5.6); if (st) st.zg = 0; yield* D.wait(.9); }
  // the last one
  yield* show(100, { win: [44.5, 179.99], shot: { ...SEAT, at: [.66, .165, -.05], yaw: -.50, d: 1.20 }, line: false, text: (r) => r.line + (r.E.some((e) => e[1] === 'stroke') ? '' : '. Did nothing.'), rate: pace([[48.6, 4], [51.6, 1], [64.8, 8], [74, 1], [181, 12]]), during: ((w) => (t, T) => { w(t); D.slowly = T.on > 0; if (t > 84) D.rainG = 0; })(when(62, () => D.shot({ ...BED, soft: .8 }), 74, () => D.shot(LAST))) });
  yield* D.until(() => !st?.busy, 2); yield* D.wait(1.5); if (st) { st.note('Nobody wrote that down for it.'); yield* D.until(() => !st.busy, 2); yield* D.wait(2.4); }
  // the evening is over, but the simulation goes on, nearly as long as this arm would have waited: 296 seconds. The light goes round
  if (st) { st.note('The evening was over. Nobody got up.'); yield* D.until(() => !st.busy, 2); } yield* D.wait(.8); D.slowly = true; D.softly = .5; const t0 = D.T.t, to = 290, secs = 12;
  yield* D.linger(to, (to - t0) / secs, (t) => { const k = sat((t - t0) / (to - t0) * 1.04), day = Math.sin(Math.PI * k) ** 1.4; D.dayG = day; D.lightG = COLD.map((x, i) => x + ([.30, .03, 2.5, 1.35][i] - x) * day); if (k > .5 && D.actor.cue?.do !== 'sleep') D.act('sleep', 1e9); });
  // it goes on breathing and purring as long as somebody looks
  yield* D.wait(.6); if (st) st.title('End', 'The next cat is yours.'); D.ended = true; yield* D.wait(2.6); D.beckon = true; yield* D.wait(4);
}

// ---- ACT FIVE: a cat that the visitor makes up (mine.js, yours.js). Its knitted patches stay on during the lesson; the arm cannot see them ----
const KEY = [-.30, 1.28, 1.22], TABLE = { at: [.415, .150, 0], yaw: -.30, pitch: .12, d: 1.15, fov: 28, w: .56, hh: .46, soft: 2.2, key: KEY }, PAIR = { at: [.33, .20, .01], yaw: -.40, pitch: .12, d: 1.36, w: .86, key: KEY }, AWAY = { at: [.60, .16, -.05], yaw: -.52, pitch: .10, d: 1.42, fov: 28, w: 1.06, soft: 1.2, key: KEY };
const heard = (r) => r.loud > .25, sum = (R, a = 0, b = 999) => total(R.slice(a, b)), did = (r) => r.line + (r.E.some((e) => e[1] === 'stroke') ? '' : '. Did nothing.');
export function* yours(D) {
  const M = D.mine || { o: BLANK(), open() {}, close() {}, words() {}, go: true, turn: 0, once: 1 }, st = D.strip; let told = ''; const arm = () => { D.arm.aim(.19, .30, .03, -.2, 0); D.arm.q.set(D.arm.g); D.arm.fk(); D.q.set(D.arm.q); D.open = D.openG = .8; };
  for (;;) {
    // it sits there and lets itself be dressed
    let coat = -1; const put = function* () { coat = M.o.coat; yield* D.quick(D.grown(COATS[coat])); D.bring(COATS[coat], calmly(coat), catOf(M.o)); D.T = null; D.tidy = false; D.pos = { x: .415, z: 0, d: 1.2 + M.turn }; arm(); D.light = [1.15, 1, 1.5, 1.5]; D.lightG = [...D.light]; D.shot(TABLE, true); D.warmUp(1); M.on = true; D.fade = 4; D.blackG = 0; };
    yield* D.page(''); if (st) st.upg = 0; M.open(); if (told) M.words(told); yield* put();
    while (!M.go) { D.pos.d += (1.2 + M.turn - D.pos.d) * min(1, D.dt * 9); if (M.o.coat !== coat) { D.fade = 8; D.blackG = 1; yield* D.until(() => D.black > .98, 1); yield* put(); } yield; }
    // the lesson: the arm that comes from the night school, sixty tries
    const cat = catOf(M.o), name = written(M.o.name) || 'Your cat', look = COATS[M.o.coat]; M.close(); if (st) st.upg = 1; yield* D.page(name, 'school', 'It cannot see the patches.');
    D.bring(look, cat.pose, cat); D.tidy = true; /* the needles would stand in front of the hand when it is at the belly */ D.light = [1.1, 1, 1.3, 1.3]; D.lightG = [...D.light]; M.on = true; const S = lesson(D, 'yours', cat); while (S.R.length < 60) S.next();
    told = yield* (cat.home ? distant : close)(D, S, name, arm, [...M.o.z]); D.act('slow', 1.8); yield* D.wait(5.2); if (M.once) return;
  }
}
// a cat that loves some place: it sits down beside the arm, like Dumpling
function* close(D, S, name, arm, want) {
  const { R } = S, st = D.strip, who = name === 'Your cat' ? 'your cat' : name, show = (n, o) => D.watch(R[n - 1], n, { before: .1, warm: .9, ...o }), f = R.findIndex(heard) + 1, g = f && R.findIndex((r) => r.loud > 1) + 1 || f;
  // from where one sees the hand: behind the shoulders from its own side, at the head from the other
  const from = (n) => { const z = R[n - 1].on, b = z[6] + z[7] + z[8] + z[9] + z[10], h = z[0] + z[1] + z[2] + z[3] + z[4]; return b > h ? { ...PAIR, at: [.32, .185, 0], yaw: -.74, pitch: .19 } : h > 0 ? { ...PAIR, yaw: .30 } : PAIR; }, near = (n) => { const s = from(n); return { ...s, d: s.d * .84, w: s.w * .84, soft: .5 }; }, at = (n) => R[n - 1].top.reduce((b, x, k, z) => x > z[b] ? k : b, 0);
  const purrs = (n, o) => { const a = firstAt(R[n - 1], 'purr'); return show(n, { win: [max(0, a - 1.9), min(14, a + 3)], cues: [], ...o }); }, brief = (n, after = .25) => { const a = firstAt(R[n - 1], 'purr'); return show(n, { win: heard(R[n - 1]) ? [max(0, a - .6), min(14, a + 1.3)] : undefined, len: 2.6, lead: .7, tail: .8, shot: from(n), cues: heard(R[n - 1]) ? [] : undefined, line: false, before: 0, after }); };
  arm(); D.pos = { x: .415, z: 0, d: 1.2 }; D.shot(WIDE, true); D.warmUp(1); D.fade = 3; D.blackG = 0; yield* D.wait(.8); D.act('arm', 1.4, { lid: .5 }); yield* D.wait(1.1); D.say('chirp', .4); let last = 0; const upto = (n) => { skip(D, S, last + 1, n - 1); last = n; };
  if (f) {
    upto(1); if (g === 1) yield* purrs(1, { shot: from(1), move: near(1) }); else { yield* show(1, { shot: WIDE, move: from(1) }); if (g > 2) { upto(2); yield* show(2, { shot: from(2), len: 3 }); } }
    // the tries in which something new happened: a place that it had not touched before, a longer purr than ever, a cat that has had enough
    const seen = new Set([at(1)]), L = []; let best = g === 1 ? R[0].loud : 0, end = 60; while (end > g && !heard(R[end - 1])) end--; for (let n = 2; n < end; n++) { const r = R[n - 1], z = at(n), left = /left|bitten|fled/.test(r.end) && !L.some((q) => q[2]); let w = 0; if (heard(r) && r.loud > best * 1.12) w = 2; if (heard(r) && !seen.has(z)) w = 3; if (left && n > 2) w = 2.5; if (heard(r)) { best = max(best, r.loud); seen.add(z); } if (w && n !== g && (n > 2 || g === 1)) L.push([n, w, left]); }
    const few = L.filter((q) => q[0] < g).sort((a, b) => b[1] - a[1]).slice(0, 1), more = L.filter((q) => q[0] > g), far = []; for (const w of [3, 2.5, 2]) for (const q of more) if (q[1] === w && far.length < 5 && far.every((x) => Math.abs(x[0] - q[0]) > 2)) far.push(q); const order = [...few.map((q) => q[0]), ...far.map((q) => q[0])].sort((a, b) => a - b);
    for (const n of order) if (n < g) { upto(n); yield* brief(n); } if (g > 1) { upto(g); yield* purrs(g, { shot: from(g), move: near(g) }); } for (const n of order) if (n > g) { upto(n); yield* brief(n); } if (end > last) { upto(end); yield* purrs(end, { shot: from(end), move: near(end), line: false }); }
  } else { const L = [1, 2], kinds = new Set([R[0].line, R[1].line]); for (let n = 3; n < 60 && L.length < 6; n++) if (!kinds.has(R[n - 1].line) && n > L.at(-1) + 4) { kinds.add(R[n - 1].line); L.push(n); } L.push(60); for (const [i, n] of L.entries()) { upto(n); if (i < 1) yield* show(n, { shot: from(n), len: 4.4 }); else yield* brief(n, .35); } }
  skip(D, S, last + 1, 60);
  const T = sum(R), good = R.slice(50).filter(heard), on = ZONES.map((n, k) => [good.reduce((a, r) => a + r.top[k], 0), n]).sort((a, b) => b[0] - a[0]), there = R.reduce((a, r) => a + r.on.reduce((b, x, k) => b + (want[k] > 0 ? x * DT : 0), 0), 0), gone = R.filter((r) => r.end === 'fled').length; if (st) { st.zg = 1; st.caption(f ? `${T} seconds of purr. The first ten tries ${sum(R, 0, 10)}, the last ten ${sum(R, 50, 60)}.` : '60 tries, no purr.'); }
  return f ? `${name} purred for ${T} seconds, for the first time in try ${f}. At the end the hand was ${!on[0][0] ? 'next to the cat, and still' : 'mostly ' + (on[0][1] === 'belly' ? 'under' : 'on') + ' the ' + on[0][1] + (on[1][0] > on[0][0] * .4 ? ` and ${on[1][1] === 'belly' ? 'under' : 'on'} the ` + on[1][1] : '')}.` : gone > 30 ? `60 tries, no purr. ${name} ran away ${gone} times.` : there > 5 ? `60 tries, no purr. The hand was at the right place, but not in the way ${who} likes.` : '60 tries, no purr. The arm never found the place.';
}
// a cat that loves no place at all does not sit down beside an arm. The same evenings as with Nobody's cat, with the numbers of the visitor
function* distant(D, S, name) {
  const { R, cat } = S, st = D.strip, who = name === 'Your cat' ? 'your cat' : name, has = (r, k) => r.E.some((e) => e[1] === k), f = R.findIndex((r) => has(r, 'on') && heard(r)) + 1, p = R.findIndex(heard) + 1; if (st) { st.full = 1.08 * max(20, ...R.map((r) => r.loud)); st.scale = [50, '50 s']; }
  const show = (n, o) => D.watch(R[n - 1], n, { before: 0, warm: .6, cues: [], ...o }); D.start(R[0], 0); D.shot(AWAY, true); D.warmUp(1.2); D.fade = 3; D.blackG = 0; yield* D.wait(1.0); if (st) { st.note('It keeps its distance. 60 evenings of three minutes.'); yield* D.until(() => !st.busy, 2.4); } yield* D.wait(.9);
  // the moment of an evening that says most
  const part = (r) => { for (const k of ['bite', 'flee', 'touch', 'near2', 'near1']) { const t = firstAt(r, k); if (t >= 0) return [max(0, t - 1.6), t + 2.0]; } return [1, 3.4]; };
  let last = 0; const upto = (n) => { skip(D, S, last + 1, n - 1); last = n; }, end = f || p || 60, L = [1, 2]; for (const k of ['near1', 'flee', 'touch']) { const n = R.findIndex((r, i) => i > 1 && i < end - 1 && !heard(r) && has(r, k)) + 1; if (n && !L.includes(n)) L.push(n); } L.sort((a, b) => a - b);
  for (const n of L) { if (n >= end) break; upto(n); yield* show(n, { win: part(R[n - 1]), shot: AWAY, after: .3, line: false }); }
  // evenings in which it comes: fast while nothing happens, slowly when it lies down
  const whole = function* (n, o = {}) { const r = R[n - 1], a = max(.5, firstAt(r, 'near1')), b = firstAt(r, 'on'), c = b < 0 ? firstAt(r, 'purr') : b; upto(n); yield* show(n, { win: [max(0, a - 1.5), 179.99], shot: AWAY, text: did, rate: (t) => t < a + 2.4 ? 1.2 : t < c - 1.2 ? 9 : t < c + 7.5 ? 1 : 26, during: ((w) => (t, T) => { w(t); D.slowly = T.on > 0; })(when(c - 1.2, () => D.shot({ ...BED, d: 1.05, w: .78, key: KEY, soft: .8 }))), ...o }); };
  if (f || p) { yield* whole(f || p); yield* D.wait(.8); let e = 60; while (e > last + 1 && !has(R[e - 1], 'on')) e--; if (e > last + 1) { upto(e); const r = R[e - 1], b = firstAt(r, 'on'); if (b >= 0) yield* show(e, { win: [b + 6, 179.99], shot: { ...BED, yaw: -.62, d: 1.15, w: .84, key: KEY }, move: { ...BED, yaw: -.30, d: .98, soft: .4, key: KEY }, text: did, rate: () => 34, during: () => { D.slowly = true; } }); } } else for (const n of [20, 40, 60]) if (n > last) { upto(n); yield* show(n, { win: part(R[n - 1]), shot: AWAY, after: .3 }); }
  skip(D, S, last + 1, 60); const n = R.filter((r) => has(r, 'on')).length; if (st) { st.zg = 1; st.caption(p ? `60 evenings, ${sum(R).toLocaleString('en')} seconds of purr.` : '60 evenings, no purr.'); } void cat;
  return f ? `There is no place that ${who} loves. On evening ${f} the hand kept still, and ${who} lay down on it${n > 1 ? `, and ${n - 1} more times after that` : ''}.` : p ? `There is no place that ${who} loves. On evening ${p} the hand kept still beside ${who}, and there was a purr.` : `60 evenings, no purr. There is no place that ${who} loves, and the arm never kept still for long enough.`;
}

// ---- the whole piece, one act after the other. Nobody has to click ----
export const PARTS = [['Dumpling', function* (D) { yield* D.page(''); yield* dumpling(D); }], ['The Duchess', duchess], ['Night school', function* (D, from) { if (!from) yield* night(D); yield* morning(D); }], ["Nobody's cat", nobody]];
export const OWN = 4; // the tab of the visitor's own cat. The story does not go there by itself
export function* flow(D, i, mark, from = 0) { if (i === OWN) { D.ended = D.beckon = false; mark(i); yield* yours(D); return; } for (; i < PARTS.length; i++, from = 0) { D.ended = D.beckon = false; D.part = 0; mark(i); yield* PARTS[i][1](D, from); } }

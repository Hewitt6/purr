// body.js - the body of a cat: joints, poses, and one smooth skin around them.
// The learning and the picture use this same file: what the hand touches is what you see.
// Cat frame: x forward, y up, z to the right of the cat, origin on the floor under the trunk. Numbers in here are centimetres, results are metres.
import { sin, cos, atan2, exp, log, acos, hypot } from './num.js'; const { sqrt, abs, min, max, PI } = Math;

// what makes one cat different from another
export const build = (o = {}) => ({ size: 1, fat: 0, leg: 1, legR: 1, head: 1, wide: 1, ear: 1, earW: 1, muzzle: 1, cheek: 1, neck: 1, tail: 1, tailR: 1, eye: 1, torn: 0, ...o });

// ---- pose: a list of numbers, so that two poses can be mixed ----
export const KEYS = ['px', 'py', 'pa', 'cx', 'cy', 'ca', 'arch', 'wide', 'hx', 'hy', 'hz', 'yaw', 'pitch', 'roll', 'flx', 'fly', 'flz', 'fla', 'frx', 'fry', 'frz', 'fra', 'hlx', 'hly', 'hlz', 'hla', 'hrx', 'hry', 'hrz', 'hra', 'elbow', 'knee', 'te', 'ta', 'tec', 'tac', 'tecc', 'turn', 'earL', 'earR', 'flatL', 'flatR', 'breath', 'bend', 'kneeY', 'kneeW'];
export const K = Object.fromEntries(KEYS.map((k, i) => [k, i])), NK = KEYS.length;
const D = PI / 180, both = (f, h) => { const o = {}; [['fl', -1], ['fr', 1]].forEach(([n, s]) => { o[n + 'x'] = f[0]; o[n + 'y'] = f[1]; o[n + 'z'] = f[2] * s; o[n + 'a'] = f[3]; }); [['hl', -1], ['hr', 1]].forEach(([n, s]) => { o[n + 'x'] = h[0]; o[n + 'y'] = h[1]; o[n + 'z'] = h[2] * s; o[n + 'a'] = h[3]; }); return o; };
// px py pa: hips and their slope. cx cy ca: chest. h..: head and where it looks. f/h l/r: paws. te ta: where the tail starts to go (up, to the right), tec tac: how it bends
export const POSES = {
  stand: (b) => ({ px: -12.0, py: 5.2 + 15.0 * b.leg, pa: 2 * D, cx: 6.6, cy: 4.8 + 14.2 * b.leg, ca: 9 * D, arch: .55, wide: 0, hx: 15.4 + .9 * b.neck, hy: 11.6 + 14.2 * b.leg + 1.6 * b.neck, pitch: -8 * D, ...both([8.6, 0, 2.9, 66 * D], [-13.2, 0, 3.4, 62 * D]), elbow: .22, knee: .25, te: 12 * D, tec: -17 * D, tecc: 5.2 * D, ta: 0, tac: 0 }),
  // low and quick, away from a hand that comes from above
  slink: (b) => ({ px: -11.2, py: 4.6 + 9.4 * b.leg + b.fat * .8, pa: 6 * D, cx: 6.9, cy: 4.2 + 8.6 * b.leg + b.fat * .8, ca: 3 * D, arch: .2, wide: .08, hx: 16.6 + .9 * b.neck, hy: 9.4 + 8.4 * b.leg + b.fat * .8, pitch: -3 * D, ...both([9.4, 0, 3.0, 50 * D], [-10.6, 0, 3.8, 46 * D]), elbow: .45, knee: .5, te: -14 * D, tec: -6 * D, tecc: 3 * D, ta: 0, tac: 0 }),
  sit: (b) => ({ px: -6.9, py: 6.0 + b.fat * 1.2, pa: 52 * D, cx: 1.7, cy: 6.6 + 12.2 * b.leg + b.fat, ca: 66 * D, arch: 1.5 + b.fat * .6, wide: .10, hx: 6.0, hy: 14.0 + 13.6 * b.leg + 2.6 * b.neck, pitch: -5 * D, ...both([5.9, 0, 2.3, 74 * D], [3.4 + b.fat, 0, 5.2 + b.fat, 5 * D]), elbow: .12, knee: .85, te: -40 * D, tec: 10 * D, tecc: 0, ta: 38 * D, tac: 21 * D }),
  loaf: (b) => ({ px: -7.6, py: 7.7 + b.fat * 1.3, pa: 34 * D, cx: 5.6, cy: 8.1 + b.fat * 1.0, ca: -4 * D, arch: .8 + b.fat * .4, wide: .22, hx: 12.6 + .7 * b.neck, hy: 14.6 + b.fat * 1.0 + 1.3 * b.neck, pitch: -4 * D, ...both([8.6, .1, 3.2, 3 * D], [1.0, 0, 5.2 + b.fat * 1.6, 3 * D]), elbow: .8, knee: 1.0, te: -46 * D, tec: 12 * D, tecc: 0, ta: 52 * D, tac: 22 * D }),
};
// a thin cat that has folded its legs close to the body (else its elbows look like wings). Nobody's cat is shown like this; the black cats of visitors also feel like this
POSES.tuck = (b) => ({ ...POSES.loaf(b), elbow: .05, knee: .12, kneeY: -.40 });
export function pose(b, name, o) { const p = new Float64Array(NK), s = { ...POSES[name](b), ...o }; for (const k in s) if (k in K) p[K[k]] = s[k]; return p; }
export const mix = (a, b, t, o = new Float64Array(NK)) => { for (let i = 0; i < NK; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };

// ---- the shapes under the skin: round cones a -> b, squeezed by w along the side vector s ----
const L = ['rump', 'hips', 'loin', 'ribs', 'belly', 'breast', 'neck', 'nape', 'skull', 'cheekL', 'cheekR', 'jaw', 'muzzle', 'padL', 'padR', 'bridge', 'chin', 'browL', 'browR', 'earL', 'earR', 'bladeL', 'armL', 'foreL', 'pawL', 'toesL', 'bladeR', 'armR', 'foreR', 'pawR', 'toesR', 'hamL', 'thighL', 'shankL', 'heelL', 'footL', 'hamR', 'thighR', 'shankR', 'heelR', 'footR', 't0', 't1', 't2', 't3', 't4', 't5', 't6'];
export const PRIM = Object.fromEntries(L.map((n, i) => [n, i])), NP = L.length, NAMES = L;
export const PART = Int8Array.from(L, (n) => /^t\d/.test(n) ? 5 : /^ear/.test(n) ? 2 : /^(skull|cheek|jaw|muzzle|pad|bridge|chin|brow)/.test(n) ? 1 : /^(arm|fore|paw|toes)/.test(n) ? 3 : /^(shank|heel|foot)/.test(n) ? 4 : 0); // trunk head ear front leg hind leg tail
export const GROUP = Int8Array.from(L, (n, i) => [0, 1, 2, 3, 4, 5][PART[i]] === 3 ? (/L$/.test(n) ? 3 : 4) : PART[i] === 4 ? (/L$/.test(n) ? 5 : 6) : PART[i] === 5 ? 7 : PART[i] === 2 ? 2 : PART[i]), NG = 8, KG = [1.5, .5, .3, .6, .6, .6, .6, .6].map((x) => x * .01), KU = .009;
// where on the way from the nose (0) to the tip of the tail (1) each shape lies: [at a, at b]
const SR = { rump: [.72, .78], hips: [.72, .60], loin: [.60, .47], ribs: [.47, .35], belly: [.62, .46], breast: [.36, .31], neck: [.33, .23], nape: [.35, .2], skull: [.2, .12], cheekL: [.15, .1], cheekR: [.15, .1], jaw: [.17, .06], muzzle: [.09, .03], padL: [.03, .02], padR: [.03, .02], bridge: [.09, .01], chin: [.04, .03], browL: [.1, .1], browR: [.1, .1], earL: [.17, .17], earR: [.17, .17], bladeL: [.42, .34], bladeR: [.42, .34], hamL: [.74, .7], hamR: [.74, .7], thighL: [.7, .6], thighR: [.7, .6] };
export const S0 = new Float64Array(NP), S1 = new Float64Array(NP); L.forEach((n, i) => { const t = /^t(\d)/.exec(n), r = t ? [.78 + t[1] * .22 / 7, .78 + (+t[1] + 1) * .22 / 7] : SR[n] ?? (/^(arm|fore|paw|toes)/.test(n) ? [.36, .34] : [.7, .7]); S0[i] = r[0]; S1[i] = r[1]; });

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => sqrt(dot(a, a)), nor = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// two bones between a and c: where is the joint?
function joint(a, c, l1, l2, pole) { const v = sub(c, a), d = max(.1, len(v)), u = nor(v), dd = min(d, (l1 + l2) * .999), x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = sqrt(max(0, l1 * l1 - x * x)); let p = add(pole, u, -dot(pole, u)); p = nor(p); return add(add(a, u, x * d / dd), p, h); }

// where a knee looks. w = 1, only in a walking cat: forward, at right angles to the leg, however far the foot is behind (w = 0 in every pose that the simulation knows)
function bow(a, c, y, side, w, s) { if (!w) return [1, y, side * s]; const X = c[0] - a[0], Y = c[1] - a[1], m = max(.1, sqrt(X * X + Y * Y)), k = Y < 0 ? 1 : -1; return [1 - w - Y * k / m * w, y * (1 - w) + X * k / m * w, (side * (1 - w) + .20 * w) * s]; }

export const newRig = () => ({ A: new Float64Array(NP * 12), head: { o: [0, 0, 0], f: [1, 0, 0], u: [0, 1, 0], r: [0, 0, 1] }, axis: new Float64Array(3 * 18), ears: [null, null], low: 0 });
// A holds for every shape: ax ay az ra  bx by bz rb  sx sy sz w   (metres)
export function rig(b, q, R = newRig()) {
  const A = R.A, U = .01 * b.size, F = b.fat, f = max(0, F), thin = max(0, -F), put = (n, a, ra, c, rb, s, w = 1) => { const o = PRIM[n] * 12; A[o] = a[0] * U; A[o + 1] = a[1] * U; A[o + 2] = a[2] * U; A[o + 3] = ra * U; A[o + 4] = c[0] * U; A[o + 5] = c[1] * U; A[o + 6] = c[2] * U; A[o + 7] = rb * U; A[o + 8] = s[0]; A[o + 9] = s[1]; A[o + 10] = s[2]; A[o + 11] = w; }, Z = [0, 0, 1];
  // spine from the hips to the chest; bend turns the chest to the side, turn rolls the whole trunk
  const br = q[K.breath], bd = q[K.bend], P = [q[0], q[1], 0], C = [q[3] - 1.6 * abs(bd), q[4], 7 * bd], dp = [cos(q[2]), sin(q[2]), 0], dc0 = [cos(q[5]), sin(q[5]), 0], dc = nor([dc0[0], dc0[1], sin(bd) * .9]), LL = len(sub(C, P)), at = (t) => { const a = t * t, c = a * t, h1 = 2 * c - 3 * a + 1, h2 = c - 2 * a + t, h3 = 3 * a - 2 * c, h4 = c - a, p = [0, 1, 2].map((i) => h1 * P[i] + h2 * LL * dp[i] + h3 * C[i] + h4 * LL * dc[i]); return p; }, zs = (t) => nor([-(dp[2] + (dc[2] - dp[2]) * t), 0, 1]), nrm = (t) => { const d = nor(lerp(dp, dc, t)); return nor(cross(zs(t), d)); }, sp = (t) => add(at(t), nrm(t), sin(PI * t) * q[6]);
  const s0 = sp(0), s1 = sp(.33), s2 = sp(.68), s3 = sp(1), n0 = nrm(0), n1 = nrm(.33), n2 = nrm(.68), n3 = nrm(1), W = 1 + q[7] + f * .10, zc = zs(1);
  put('rump', s0, 4.5 + f * 1.3 - thin * .7, add(add(s0, dp, -3.6), n0, .4), 3.3 + f * .9 - thin * .6, Z, .98 * W);
  put('hips', s0, 4.6 + f * 1.6 - thin * .8, s1, 4.5 + f * 2.3 - thin * 1.1, Z, .95 * W);
  put('loin', s1, 4.5 + f * 2.3 - thin * 1.1, s2, 5.2 + f * 1.9 - thin * .5 + br * .28, Z, .95 * W);
  put('ribs', s2, 5.2 + f * 1.9 - thin * .5 + br * .28, add(s3, n3, -.2), 4.7 + f * 1.1 - thin * .5, zc, .9 * W);
  put('belly', add(s1, n1, -1.3 - f * 1.5), 4.0 + f * 2.7 - thin * 1.2, add(s2, n2, -1.3 - f * .8), 4.5 + f * 2.0 - thin * .7 + br * .32, Z, 1.0 * W);
  put('breast', add(add(s3, dc, .8), n3, -1.0), 4.2 + f * .9 - thin * .4, add(add(s3, dc, 2.8), n3, -.3), 3.4 + f * .8 - thin * .3, zc, .94 * (1 + q[7] * .4));
  // head
  const hy = q[K.yaw], hp = q[K.pitch], hr = q[K.roll], hf = [cos(hp) * cos(hy), sin(hp), cos(hp) * sin(hy)], r0 = [-sin(hy), 0, cos(hy)], u0 = cross(r0, hf), hright = add([r0[0] * cos(hr), r0[1] * cos(hr), r0[2] * cos(hr)], u0, -sin(hr)), hup = add([u0[0] * cos(hr), u0[1] * cos(hr), u0[2] * cos(hr)], r0, sin(hr)), H = [q[8], q[9], q[10]], h = b.head, M = b.muzzle, cw = b.wide, hd = (x, y, z) => [0, 1, 2].map((i) => H[i] + (hf[i] * x + hup[i] * y + hright[i] * z) * h);
  R.head.o = H.map((x) => x * U); R.head.f = hf; R.head.u = hup; R.head.r = hright; R.head.s = h * U;
  const nb = add(add(s3, dc, 1.2), n3, .9), occ = hd(-2.2, -.7, 0); put('neck', nb, 4.1 + f * .9 - thin * .7, occ, 3.0 * h + f * .7 - thin * .45, zc, .95); put('nape', add(add(s3, dc, -1.6), n3, 1.5 + f * .4), 3.4 + f * .9 - thin * .6, hd(-2.6, .3, 0), 2.7 * h + f * .4 - thin * .3, zc, .95);
  put('skull', hd(-1.5, .75, 0), 3.2 * h, hd(.7, 1.0, 0), 2.85 * h, hright, 1.12 * cw); const ck = b.cheek; for (const [n, s] of [['L', -1], ['R', 1]]) { put('cheek' + n, hd(-.7, -1.0, 1.75 * s * cw), 2.0 * ck * h, hd(1.1, -1.15, 1.6 * s * cw), 1.6 * ck * h, hright, 1); put('pad' + n, hd(2.3 + .95 * M, -1.22, .72 * s), .72 * h, hd(2.45 + 1.0 * M, -1.28, .66 * s), .64 * h, hright, 1); put('brow' + n, hd(1.2, 1.65, .9 * s * cw), 1.12 * h, hd(1.7, 1.35, 1.5 * s * cw), .62 * h, hright, 1); }
  put('jaw', hd(-1.4, -1.9, 0), 1.75 * h, hd(1.8 + .4 * M, -2.05, 0), .66 * h, hright, 1.12); put('muzzle', hd(1.2, -.5, 0), 1.45 * h, hd(2.2 + .95 * M, -1.0, 0), .74 * h, hright, 1.14); put('bridge', hd(1.4, .95, 0), 1.0 * h, hd(2.55 + 1.2 * M, -.18, 0), .40 * h, hright, 1.05); put('chin', hd(1.95 + .8 * M, -2.15, 0), .50 * h, hd(2.1 + .85 * M, -2.12, 0), .44 * h, hright, 1.15);
  // ears: turn 0 = forward, 1 = back; flat 0 = up, 1 = pressed to the head
  for (const [n, s, i] of [['earL', -1, 0], ['earR', 1, 1]]) { const tn = q[K[n]], fl = q[i ? K.flatR : K.flatL], a = (.42 + 1.60 * tn) * s, lean = .40 + .90 * fl, back = -.16 - .55 * fl; let d = [back, cos(lean), sin(lean) * s]; d = nor(d); let n0e = [cos(a), .12 - .5 * fl, sin(a)]; n0e = nor(add(n0e, d, -dot(n0e, d))); const bs = [-.70 - .5 * fl, 2.20 - .35 * fl, 2.10 * s * cw], w = (v) => [0, 1, 2].map((k) => hf[k] * v[0] + hup[k] * v[1] + hright[k] * v[2]), E = 5.0 * b.ear, tip = [bs[0] + d[0] * E, bs[1] + d[1] * E, bs[2] + d[2] * E]; put(n, hd(...bs), 1.95 * b.earW * h, hd(...tip), .28 * h, w(n0e), .34); R.ears[i] = { base: hd(...bs).map((x) => x * U), dir: w(d), face: w(n0e), len: E * h * U, wide: 1.95 * b.earW * h * U }; }
  // legs
  const g = b.leg, lr = b.legR * (1 + f * .18 - thin * .12), out = q[K.elbow], ko = q[K.knee]; let low = 0;
  for (const [n, s, i] of [['L', -1, K.flx], ['R', 1, K.frx]]) {
    const T = [q[i], q[i + 1], q[i + 2]], a = q[i + 3], bl = [T[0] - 1.9 * lr, T[1] + 1.12 * lr, T[2]], wr = [bl[0] - 2.5 * g * cos(a), bl[1] + 2.5 * g * sin(a), bl[2] - .15 * s], side = zc, sh = add(add(add(s3, dc, 1.4), n3, -1.1), side, (3.1 + f * .7 - thin * .35) * s), top = add(add(add(s3, dc, -3.4), n3, 3.7 + f * .7), side, (1.7 + f * .3) * s), el = joint(sh, wr, 8.0 * g, 8.6 * g, [-1, -.12, out * s]);
    put('blade' + n, top, 1.75 + f * .7 - thin * .2, sh, 2.45 + f * .7 - thin * .4, side, .8); put('arm' + n, sh, 2.45 * lr + f * .4, el, 1.5 * lr, side, .85); put('fore' + n, el, 1.5 * lr, wr, 1.0 * lr, side, .95); put('paw' + n, wr, 1.02 * lr, bl, 1.12 * lr, side, 1.1); put('toes' + n, bl, 1.12 * lr, [T[0] - .75 * lr, T[1] + .92 * lr, T[2] + .1 * s], .92 * lr, side, 1.32); }
  for (const [n, s, i] of [['L', -1, K.hlx], ['R', 1, K.hrx]]) {
    const T = [q[i], q[i + 1], q[i + 2]], a = q[i + 3], bl = [T[0] - 2.1 * lr, T[1] + 1.1 * lr, T[2]], hk = [bl[0] - 5.4 * g * cos(a), bl[1] + 5.4 * g * sin(a) + .1, bl[2] + .1 * s], hp0 = add(add(s0, n0, -.7), Z, (2.7 + f * .9 - thin * .3) * s), kn = joint(hp0, hk, 9.0 * g, 9.4 * g, bow(hp0, hk, .35 + q[K.kneeY], ko, q[K.kneeW], s));
    put('ham' + n, add(add(hp0, dp, -1.6), n0, .3), 3.3 + f * 1.0 - thin * .8, lerp(hp0, kn, .62), 2.6 * lr + f * .5 - thin * .4, Z, .8); put('thigh' + n, hp0, 3.6 + f * 1.1 - thin * .8, kn, 2.15 * lr + f * .3 - thin * .2, Z, .76); put('shank' + n, kn, 1.95 * lr, hk, 1.0 * lr, Z, .85); put('heel' + n, hk, 1.0 * lr, bl, 1.05 * lr, Z, .95); put('foot' + n, bl, 1.12 * lr, [T[0] - .75 * lr, T[1] + .92 * lr, T[2] + .1 * s], .92 * lr, Z, 1.32); }
  // tail
  let p = add(add(s0, dp, -5.6 - f * .5), n0, 1.3), e = q[K.te], z = q[K.ta]; const TL = 3.95 * b.tail; if (q[2] > .6) p = add(add(s0, dp, -4.6), n0, .6); const tail = [p]; for (let i = 0; i < 7; i++) { const d = [-cos(e) * cos(z), sin(e), cos(e) * sin(z)], rr = (1.42 - .06 * i) * b.tailR; let c = add(p, d, TL); if (c[1] < rr + .05) { c[1] = rr + .05; c = add(p, nor(sub(c, p)), TL); c[1] = max(c[1], rr + .05); } p = c; tail.push(p); e += q[K.tec] + i * q[K.tecc]; z += q[K.tac]; }
  R.rope?.(tail, TL, b.tailR); /* only in the picture, see catview.js */ for (let i = 0; i < 7; i++) put('t' + i, tail[i], (1.45 - .06 * i) * b.tailR, tail[i + 1], (1.42 - .075 * (i + (i === 6))) * b.tailR, Z, 1);
  void low; void acos; void hypot;
  // the line inside the body from the nose to the tip of the tail, for "where"
  const ax = [hd(2.6 + 1.7 * M, -.45, 0), hd(1.7, -.2, 0), hd(-1.2, .3, 0), lerp(occ, nb, .55), s3, s2, sp(.5), s1, s0, tail[0], ...tail.slice(1)]; for (let i = 0; i < ax.length; i++) for (let k = 0; k < 3; k++) R.axis[i * 3 + k] = ax[i][k] * U; R.up = [hup, hup, hup, nor(add(hup, n3)), n3, n2, nrm(.5), n1, n0, n0]; R.na = ax.length; return R;
}
export const AXS = [0, .06, .15, .25, .35, .47, .535, .60, .72, .78, ...Array.from({ length: 7 }, (_, i) => .78 + (i + 1) * .22 / 7)];

// ---- the skin: distance from a point to the smooth surface (negative inside). out: nx ny nz s part ear leg ----
const dd = new Float64Array(NP), hh = new Float64Array(NP), gx = new Float64Array(NP), gy = new Float64Array(NP), gz = new Float64Array(NP), gm = new Float64Array(NG), gd = new Float64Array(NG), gs = new Float64Array(NG);
export const ALL = Uint8Array.from(L, (_, i) => i), NOEARS = Uint8Array.from([...ALL].filter((i) => PART[i] !== 2));
// the shapes that matter within r of a point
export function nearby(A, x, y, z, r, from = ALL) { let m = 1e9; for (const i of from) { const d = dist(A, i, x, y, z); dd[i] = d; if (d < m) m = d; } const o = []; for (const i of from) if (dd[i] - m < 2 * r + .045) o.push(i); return Uint8Array.from(o); }
function dist(A, i, x, y, z) { const o = i * 12, px = x - A[o], py = y - A[o + 1], pz = z - A[o + 2], bx = A[o + 4] - A[o], by = A[o + 5] - A[o + 1], bz = A[o + 6] - A[o + 2]; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12); h = h < 0 ? 0 : h > 1 ? 1 : h; let qx = px - bx * h, qy = py - by * h, qz = pz - bz * h; const w = A[o + 11], sx = A[o + 8], sy = A[o + 9], sz = A[o + 10], k = (qx * sx + qy * sy + qz * sz) * (1 / w - 1); qx += sx * k; qy += sy * k; qz += sz * k; return (sqrt(qx * qx + qy * qy + qz * qz) - A[o + 3] - (A[o + 7] - A[o + 3]) * h) * (w < 1 ? .5 + .5 * w : 1); }
// only roughly how far away the body is (never much more than the truth), for looking ahead
export function rough(A, x, y, z, list = ALL) { const N = list.length; let m = 1e9, t = 1e9; for (let j = 0; j < N; j++) { const i = list[j], o = i * 12, px = x - A[o], py = y - A[o + 1], pz = z - A[o + 2], bx = A[o + 4] - A[o], by = A[o + 5] - A[o + 1], bz = A[o + 6] - A[o + 2]; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12); h = h < 0 ? 0 : h > 1 ? 1 : h; const qx = px - bx * h, qy = py - by * h, qz = pz - bz * h, d = sqrt(qx * qx + qy * qy + qz * qz) - A[o + 3] - (A[o + 7] - A[o + 3]) * h; dd[i] = d; if (GROUP[i] === 0) { if (d < t) t = d; } else if (d < m) m = d; } let S = 0; for (let j = 0; j < N; j++) { const i = list[j]; if (GROUP[i] === 0 && dd[i] - t < .045) S += exp((t - dd[i]) / KG[0]); } if (S) t -= KG[0] * log(S); return min(m, t) - .010; }
export function skin(A, x, y, z, out, list = ALL) {
  const N = list.length;
  gm.fill(1e9);
  for (let j = 0; j < N; j++) {
    const i = list[j], o = i * 12, px = x - A[o], py = y - A[o + 1], pz = z - A[o + 2], bx = A[o + 4] - A[o], by = A[o + 5] - A[o + 1], bz = A[o + 6] - A[o + 2]; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12); h = h < 0 ? 0 : h > 1 ? 1 : h; let qx = px - bx * h, qy = py - by * h, qz = pz - bz * h; const w = A[o + 11], sx = A[o + 8], sy = A[o + 9], sz = A[o + 10], l = (qx * sx + qy * sy + qz * sz), k = l * (1 / w - 1); qx += sx * k; qy += sy * k; qz += sz * k; const m = sqrt(qx * qx + qy * qy + qz * qz) + 1e-9, v = w < 1 ? .5 + .5 * w : 1, d = (m - A[o + 3] - (A[o + 7] - A[o + 3]) * h) * v; dd[i] = d; hh[i] = h; const g = GROUP[i]; if (d < gm[g]) gm[g] = d;
    if (out) { const c = (qx * sx + qy * sy + qz * sz) * (1 / w - 1); gx[i] = (qx + sx * c) / m; gy[i] = (qy + sy * c) / m; gz[i] = (qz + sz * c) / m; }
  }
  gs.fill(0); for (let j = 0; j < N; j++) { const i = list[j], g = GROUP[i], e = (dd[i] - gm[g]) / KG[g]; if (e < 20) gs[g] += exp(-e); }
  let m = 1e9; for (let g = 0; g < NG; g++) if (gm[g] < 1e8) { gd[g] = gm[g] - KG[g] * log(gs[g]); if (gd[g] < m) m = gd[g]; } else gd[g] = 1e9; let S = 0; for (let g = 0; g < NG; g++) { const e = (gd[g] - m) / KU; S += e < 20 ? exp(-e) : 0; } const d = m - KU * log(S);
  if (out) { let nx = 0, ny = 0, nz = 0, s = 0, W = 0; out[4] = out[5] = out[6] = out[7] = out[8] = out[9] = 0; for (let j = 0; j < N; j++) { const i = list[j], g = GROUP[i], e = (gd[g] - m) / KU + (dd[i] - gm[g]) / KG[g]; if (e > 20) continue; const w = exp(-e) / gs[g]; nx += w * gx[i]; ny += w * gy[i]; nz += w * gz[i]; s += w * (S0[i] + (S1[i] - S0[i]) * hh[i]); W += w; out[4 + PART[i]] += w; } const l = sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; out[0] = nx / l; out[1] = ny / l; out[2] = nz / l; out[3] = s / W; for (let k = 4; k < 10; k++) out[k] /= W; out[10] = l / W; }
  return d;
}
void atan2;
// the line inside the body: middle point, direction to the tail, up. All poses.
function line(R, t, c, g, up) { let i = 0; while (i < R.na - 2 && t > AXS[i + 1]) i++; const f = min(1, max(0, (t - AXS[i]) / (AXS[i + 1] - AXS[i]))), X = R.axis, o = i * 3, ua = R.up[min(i, 9)], ub = R.up[min(i + 1, 9)]; let l = 0, d = 0; for (let k = 0; k < 3; k++) { c[k] = X[o + k] + (X[o + 3 + k] - X[o + k]) * f; g[k] = X[o + 3 + k] - X[o + k]; l += g[k] * g[k]; up[k] = ua[k] + (ub[k] - ua[k]) * f; } l = sqrt(l); for (let k = 0; k < 3; k++) { g[k] /= l; d += up[k] * g[k]; } l = 0; for (let k = 0; k < 3; k++) { up[k] -= g[k] * d; l += up[k] * up[k]; } l = sqrt(l); for (let k = 0; k < 3; k++) up[k] /= l; }
export { line };

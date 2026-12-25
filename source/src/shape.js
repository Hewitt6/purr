// shape.js - the resting body of a cat as the arm sees it, and the way of a stroke over it.
import { build, pose, rig, skin, nearby, line, NOEARS } from './body.js'; import { meshOf } from './mesh.js'; import { atan2, exp } from './num.js'; const { sqrt, min, max, abs, PI } = Math, sq = (x) => x * x;
const cache = new Map(), out = new Float64Array(12), c0 = [0, 0, 0], g0 = [0, 0, 0], u0 = [0, 0, 0];
export function shapeOf(c) { // A shapes of the skin, F: at 41 places from nose to tail the direction of the fur, up and right, V: 1500 points on the skin with their (along, around)
  const key = JSON.stringify([c.build, c.pose]); let s = cache.get(key); if (s) return s; const b = build(c.build), R = rig(b, pose(b, c.pose)), F = new Float64Array(41 * 9); for (let i = 0; i < 41; i++) { line(R, i / 40, c0, g0, u0); F.set([...g0, ...u0, u0[1] * g0[2] - u0[2] * g0[1], u0[2] * g0[0] - u0[0] * g0[2], u0[0] * g0[1] - u0[1] * g0[0]], i * 9); }
  const m = meshOf(R.A, .0105), W = []; for (let i = 0; i < m.P.length; i += 3) { const x = m.P[i], y = m.P[i + 1], z = m.P[i + 2]; skin(R.A, x, y, z, out); if (out[7] + out[8] > .35) continue; W.push([x, y, z, out[3], around(F, out)]); } W.sort((p, q) => p[3] - q[3]); // sorted from nose to tail, with an index
  const V = Float64Array.from(W.flat()), at = new Int32Array(102); for (let i = 0, k = 0; i < 102; i++) { while (k < W.length && W[k][3] < i / 100) k++; at[i] = k * 5; } s = { b, R, A: R.A, F, V, at }; cache.set(key, s); return s;
}
export function around(F, n) { const i = Math.round(min(1, max(0, n[3])) * 40) * 9; return atan2(n[0] * F[i + 6] + n[1] * F[i + 7] + n[2] * F[i + 8], n[0] * F[i + 3] + n[1] * F[i + 4] + n[2] * F[i + 5]) / PI; }
// the point of the skin at (u along, a around): the middle of the measured points near that address
export function place(s, u, a, o, k = 0) {
  const V = s.V, lo = s.at[max(0, (u - .12) * 100 | 0)], hi = s.at[min(101, Math.ceil((u + .12) * 100))]; let b = 1e9, w = lo; for (let i = lo; i < hi; i += 5) { const du = (V[i + 3] - u) / .05; let da = abs(V[i + 4] - a); if (da > 1) da = 2 - da; da /= .16; const d = du * du + da * da; if (d < b) { b = d; w = i; } }
  const x = V[w], y = V[w + 1], z = V[w + 2]; let X = 0, Y = 0, Z = 0, W = 0; for (let i = lo; i < hi; i += 5) { const dx = V[i] - x, dy = V[i + 1] - y, dz = V[i + 2] - z; if (dx * dx + dy * dy + dz * dz > .0009) continue; const du = (V[i + 3] - u) / .05; let da = abs(V[i + 4] - a); if (da > 1) da = 2 - da; da /= .16; const e = exp(-2 * (du * du + da * da - b)); X += V[i] * e; Y += V[i + 1] * e; Z += V[i + 2] * e; W += e; } o[k] = X / W; o[k + 1] = Y / W; o[k + 2] = Z / W;
}
// a stroke from one place to another: a string over the body, pulled tight. n points with their normals, and its length
const near = []; export function stroke(s, p, n) {
  const S = new Float64Array(n * 6), A = s.A; for (let i = 0; i < n; i++) { const t = i / (n - 1), o = i * 6; place(s, p.from + (p.to - p.from) * t, p.fromA + (p.toA - p.fromA) * t, S, o); near[i] = nearby(A, S[o], S[o + 1], S[o + 2], .035, NOEARS); }
  for (let it = 0; it < 7; it++) { // pull, then back to the skin
    for (let k = 0; k < 4; k++) for (let i = 1; i < n - 1; i++) { const o = i * 6; for (let c = 0; c < 3; c++) S[o + c] += ((S[o - 6 + c] + S[o + 6 + c]) / 2 - S[o + c]) * .8; }
    for (let i = 0; i < n; i++) { const o = i * 6; if (it && it < 6 && (i === 0 || i === n - 1)) continue; if (it === 3) near[i] = nearby(A, S[o], S[o + 1], S[o + 2], .035, NOEARS); for (let r = it === 6 ? 2 : 1; r--;) { const d = skin(A, S[o], S[o + 1], S[o + 2], out, near[i]); for (let c = 0; c < 3; c++) { S[o + c] -= out[c] * d; S[o + 3 + c] = out[c]; } } } }
  let L = 0; for (let i = 6; i < n * 6; i += 6) L += sqrt(sq(S[i] - S[i - 6]) + sq(S[i + 1] - S[i - 5]) + sq(S[i + 2] - S[i - 4])); S.len = L; return S;
}

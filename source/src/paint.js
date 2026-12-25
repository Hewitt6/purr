// paint.js - which place of the body every point of the fur belongs to (the same function as in the cat model, so what is painted is what the cat feels), and where a pointer touches the cat.
import { skin, line } from './body.js'; import { zones, NZ } from './cat.js'; import { shapeOf, around } from './shape.js'; const { atan2, hypot, max, PI } = Math;
const out = new Float64Array(12), W = new Float64Array(NZ), c = [0, 0, 0], g = [0, 0, 0], u = [0, 0, 0], part = new Float64Array(12);
export function places(v, cat) { // v: CatView. For every point thirteen shares
  if (v.places) return v.places; const { V, n } = v.g, s = shapeOf(cat), H = s.R.head, Z = new Float32Array(n * NZ); for (let i = 0; i < n; i++) { const q = V[i]; if (q.kind === 1 || q.kind === 3) { const [a, b, r] = q.h, p = [0, 1, 2].map((k) => H.o[k] + (H.f[k] * a + H.u[k] * b + H.r[k] * r) * H.s); skin(s.A, ...p, out); zones(out[3], around(s.F, out), out, W); } else { for (let k = 0; k < 6; k++) part[4 + k] = q.w[k]; zones(q.u, q.a, part, W); } Z.set(W, i * NZ); } return v.places = Z;
}
// val: one number for every place, -1 .. 1
export function stain(v, cat, val) { const Z = places(v, cat), n = v.g.n, T = v.stainT ??= new Float32Array(n); for (let i = 0; i < n; i++) { let t = 0; const o = i * NZ; for (let k = 0; k < NZ; k++) t += Z[o + k] * val[k]; T[i] = t; } v.coat.dye(T); }
// a line of sight, in the frame of the cat (o: from, d: direction, length 1). The fur stands about a centimetre over the skin
export function pick(v, o, d, fur = .011) {
  const A = v.R.A, at = (t) => skin(A, o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, null) - fur; let t = .2, b = 9, bt = 0; for (let i = 0; i < 90 && t < 6; i++) { const e = at(t); if (e < b) { b = e; bt = t; } if (e < .0012) break; t += max(.004, e * .8); } if (b > .010) return null;
  skin(A, o[0] + d[0] * bt, o[1] + d[1] * bt, o[2] + d[2] * bt, out); line(v.R, out[3], c, g, u); const r = [u[1] * g[2] - u[2] * g[1], u[2] * g[0] - u[0] * g[2], u[0] * g[1] - u[1] * g[0]], a = atan2(out[0] * r[0] + out[1] * r[1] + out[2] * r[2], out[0] * u[0] + out[1] * u[1] + out[2] * u[2]) / PI; zones(out[3], a, out, W); let k = 0; for (let i = 1; i < NZ; i++) if (W[i] > W[k]) k = i; return { k, t: bt };
}
void hypot;

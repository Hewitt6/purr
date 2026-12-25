// face.js - the head of a cat, finer than the body: skull, cheeks, muzzle, chin, the sockets of the eyes, nose, mouth.
// Numbers are centimetres in the frame of the head: x to the nose, y up, z to the right of the cat.
const { sqrt, exp, log, sin, cos, min, max, abs, PI, hypot } = Math;
const ell = (x, y, z, c) => { const a = (x - c[0]) / c[3], b = (y - c[1]) / c[4], d = (z - c[2]) / c[5], k = hypot(a, b, d), g = hypot(a / c[3], b / c[4], d / c[5]); return g < 1e-6 ? -min(c[3], c[4], c[5]) : k * (k - 1) / g; };
const cone = (x, y, z, a, ra, b, rb) => { const X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2], h = min(1, max(0, ((x - a[0]) * X + (y - a[1]) * Y + (z - a[2]) * Z) / (X * X + Y * Y + Z * Z))); return hypot(x - a[0] - X * h, y - a[1] - Y * h, z - a[2] - Z * h) - ra - (rb - ra) * h; };
export const EYE = (b, s) => { // middle of the eyeball, where it looks (f), up (u), outwards (o), radius
  const c = [1.50 + .16 * b.muzzle, .30, 1.76 * s * b.wide], a = .27, up = .02, sl = .19 - .08, f = [cos(a) * cos(up), sin(up), sin(a) * s * cos(up)]; let o = [-sin(a) * cos(sl), sin(sl), cos(a) * cos(sl) * s]; const d = o[0] * f[0] + o[1] * f[1] + o[2] * f[2]; o = o.map((x, i) => x - f[i] * d); const l = hypot(...o); o = o.map((x) => x / l); const u = [o[1] * f[2] - o[2] * f[1], o[2] * f[0] - o[0] * f[2], o[0] * f[1] - o[1] * f[0]].map((x) => -x * s); return { c, f, u, o, r: 1.34 * b.eye }; };
// distance to the skin of the head
export function headField(b) {
  const M = b.muzzle, W = b.wide, C = b.cheek, K = .30, E = [EYE(b, -1), EYE(b, 1)], S = [
    [-1.45, .75, 0, 3.75, 3.35, 3.60 * W], [.62, 1.28, 0, 2.50, 2.30, 2.95 * W], [2.0 + .2 * M, -.98, 0, 1.70, 1.18, 1.50], [2.05 + .80 * M, -2.22, 0, .84, .64, .84]];
  for (const s of [-1, 1]) S.push([.10, -.62, 1.98 * W * s, 2.35, 1.95 * C, 1.80 * C], [-.55, -1.70, 1.45 * W * s, 2.2, 1.52 * C, 1.66 * C], [2.46 + .86 * M, -1.22, .80 * s, .98, .80, .90], [1.35, 1.70, 1.30 * W * s, 1.20, .72, 1.15]);
  const nose = [[1.75, .98, 0], .92, [2.78 + 1.12 * M, -.20, 0], .46], jaw = [[-.7, -1.80, 0], 1.62, [2.0 + .5 * M, -2.12, 0], .82];
  return (x, y, z) => { let s = 0; for (const e of S) s += exp(-ell(x, y, z, e) / K); s += exp(-cone(x, y, z, ...nose) / K) + exp(-cone(x, y, z, ...jaw) / K); let d = -K * log(max(s, 1e-300)); const e = E[z < 0 ? 0 : 1], h = e.r + .02 - hypot(x - e.c[0], y - e.c[1], z - e.c[2]), k = .16, t = max(0, k - abs(d - h)) / k; d = max(d, h) + t * t * k * .25; return d; };
}
// how far forward the skin is at a height y and side z
export const front = (f, y, z) => { let a = 0, b = 7; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(m, y, z) < 0) a = m; else b = m; } return a; };
// the line of the mouth, right side: from under the nose to the corner. Points on the skin
export const MOUTH = (b, f = headField(b)) => { const at = (y, z) => [front(f, y, z), y, z]; return { lip: [-.62, -.9, -1.2, -1.46].map((y) => at(y, 0)), side: [[-1.46, 0], [-1.66, .15], [-1.80, .38], [-1.84, .66], [-1.78, .94], [-1.67, 1.18]].map(([y, z]) => at(y, z)) }; };
// triangles for any smooth field f (surface nets), in small steps
export function* netting(f, lo, hi, c) {
  const B = 4, [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / c / B) * B), sy = nx + 1, sz = (nx + 1) * (ny + 1), V = new Float32Array(sz * (nz + 1)).fill(9), r = c * B * .87;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { if (!i) yield; const m = f(lo[0] + (i + B / 2) * c, lo[1] + (j + B / 2) * c, lo[2] + (k + B / 2) * c), far = abs(m) > r * 1.5 + c; if (far && m > 0) continue; for (let e = 0; e <= B; e++) for (let q = 0; q <= B; q++) for (let a = 0; a <= B; a++) { const o = i + a + (j + q) * sy + (k + e) * sz; if (far) { if (V[o] === 9) V[o] = -9; } else if (V[o] === 9 || V[o] === -9) V[o] = f(lo[0] + (i + a) * c, lo[1] + (j + q) * c, lo[2] + (k + e) * c); } }
  const id = new Int32Array(V.length).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], q = new Float64Array(8);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!i && !j) yield; const o = i + j * sy + k * sz; let neg = 0; for (let m = 0; m < 8; m++) { q[m] = V[o + (m & 1) + (m >> 1 & 1) * sy + (m >> 2) * sz]; if (q[m] < 0) neg++; } if (!neg || neg === 8) continue; let x = 0, y = 0, z = 0, w = 0; for (const [a, d] of E) if (q[a] < 0 !== q[d] < 0) { const t = q[a] / (q[a] - q[d]); x += (a & 1) + ((d & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((d >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((d >> 2) - (a >> 2)) * t; w++; } id[o] = P.length / 3; P.push(lo[0] + (i + x / w) * c, lo[1] + (j + y / w) * c, lo[2] + (k + z / w) * c); }
  const quad = (a, d, e, g, flip) => { if (a < 0 || d < 0 || e < 0 || g < 0) return; flip ? I.push(a, e, d, a, g, e) : I.push(a, d, e, a, e, g); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { if (i + j === 2) yield; const o = i + j * sy + k * sz, s = V[o] < 0; if (V[o + 1] < 0 !== s) quad(id[o - sy - sz], id[o - sz], id[o], id[o - sy], !s); if (V[o + sy] < 0 !== s) quad(id[o - 1 - sz], id[o - 1], id[o], id[o - sz], !s); if (V[o + sz] < 0 !== s) quad(id[o - 1 - sy], id[o - sy], id[o], id[o - 1], !s); }
  return { P: Float32Array.from(P), I: Uint32Array.from(I) };
}
export const nets = (...a) => { const g = netting(...a); let r; do r = g.next(); while (!r.done); return r.value; };
export const grad = (f, x, y, z, h = .02) => { const a = f(x + h, y, z) - f(x - h, y, z), b = f(x, y + h, z) - f(x, y - h, z), c = f(x, y, z + h) - f(x, y, z - h), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
const HEAD = [[-5.6, -4.6, -5.2], [5.4, 5, 5.2]]; export const heading = (b, c = .24) => netting(headField(b), ...HEAD, c), headMesh = (b, c = .24) => nets(headField(b), ...HEAD, c);
// where the edge of a lid is: phi along the lid from the inner corner (-1) to the outer one (1), open in radians above or below the middle
export const lidEdge = (phi, open) => open * Math.pow(max(0, 1 - phi * phi), .62);
export const PHI = 1.16; // how far the eye goes round to its corners
export const onEye = (e, phi, th, r) => { const a = phi * PHI, x = cos(a) * cos(th), y = cos(a) * sin(th), z = sin(a); return [0, 1, 2].map((i) => e.c[i] + (e.f[i] * x + e.u[i] * y + e.o[i] * z) * r); };
// the leather of the nose with its two holes, in fine triangles
const NY = -.34; export const noseField = (b, f = headField(b)) => { const X = front(f, NY, 0) - .40; return (x, y, z) => { const az = abs(z), a = ell(x, y, z, [X, NY + .04, 0, .50, .37, .72]), side = (az - (.62 + (y - NY) * .95)) * .72, k = .10, t0 = max(0, k - abs(a - side)) / k; let d = max(a, side) + t0 * t0 * k * .25; const h = cone(x, y, az, [X + .50, NY - .10, .19], .075, [X + .26, NY + .02, .50], .10), t = max(0, .07 - abs(d + h)) / .07; d = max(d, -h) + t * t * .0175; return max(d, .03 - hypot(x - X - .50, z, max(0, y - NY + .06))); }; };
export const noseMesh = (b, c = .055) => { const f = headField(b), X = front(f, NY, 0); return nets(noseField(b, f), [X - 1.1, NY - .7, -.95], [X + .4, NY + .6, .95], c); };

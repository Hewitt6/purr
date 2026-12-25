// arm.js - the arm as a machine. Six hobby servos, four big ones and two small ones: five joints and one that opens the mitten.
// To lay a palm flat on a cat one needs five numbers: three for the place, two for the way it faces. The arm has exactly these five joints, so there is one answer
// (two, if the hand may come from above or from below), it can be written down, and there is no wrist that suddenly has to spin.
//   0 turn       the whole arm on its base
//   1 shoulder   slope of the upper arm (0 = level, 90 degrees = up)
//   2 forearm    slope of the forearm, measured from the floor: its servo sits in the shoulder and moves it through a parallel rod, so the arm stays light
//   3 wrist      bend of the hand against the forearm
//   4 roll       turns the hand around its fingers. 0 = palm down, 180 = palm up
// Frame: origin on the floor under the turning axis, x away from the arm, y up, z to its right. Metres, radians.
import { sin, cos, atan2, acos, asin, hypot } from './num.js'; const { sqrt, min, max, abs, PI } = Math, D = PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const ARM = { d: .185, l1: .24, l2: .22, l3: .115, palm: .022 }; // height of the shoulder, upper arm, forearm, wrist to the middle of the palm, axis to the skin of the palm
// a 270 degree servo with .15 s per 60 degrees; under load we ask for no more than about half of its speed
export const LO = [-132, -12, -95, -122, -88].map((x) => x * D), HI = [132, 138, 60, 98, 182].map((x) => x * D), VMAX = [190, 150, 170, 220, 240].map((x) => x * D), AMAX = [800, 700, 900, 1700, 1900].map((x) => x * D);
export const BEND = [-155 * D, -24 * D]; // forearm against upper arm: the parallel rod must not come into line
export const HOME = [0, 112, -28, 18, 0].map((x) => x * D), NAMES = ['turn', 'shoulder', 'forearm', 'wrist', 'roll', 'mitten'];
export class Arm {
  constructor(q = HOME) { this.q = Float64Array.from(q); this.v = new Float64Array(5); this.g = Float64Array.from(q); this.g0 = Float64Array.from(q); this.p = new Float64Array(3); this.f = new Float64Array(3); this.b = new Float64Array(3); this.vel = new Float64Array(3); this.far = false; this.sat = 0; this.tight = 0; this.a2 = 0; this.a3 = 0; this.fk(); }
  // the palm shall be at (x, y, z), the fingers slope by a (0 = level, away from the arm), the hand is rolled by r. Closed form.
  // If the wrist cannot bend that far, forearm and hand count as one stiff piece: the palm still goes exactly to its place, only a little tilted.
  aim(x, y, z, a, r) {
    const A = ARM, g = this.g, h = hypot(x, z), sr = sin(r) * A.palm, cr = cos(r) * A.palm, q0 = h > .03 ? atan2(z, x) + asin(clamp(sr / h, -1, 1)) : this.q[0], X = sqrt(max(0, h * h - sr * sr)), Y = y - A.d; this.two(X - A.l3 * cos(a) - sin(a) * cr, Y - A.l3 * sin(a) + cos(a) * cr, A.l2); let w = a - this.a3; this.tight = 0;
    if (w > HI[3] || w < LO[3]) { const e = w; w = clamp(w, LO[3], HI[3]); this.tight = abs(e - w); const ex = A.l2 + A.l3 * cos(w) + cr * sin(w), ey = A.l3 * sin(w) - cr * cos(w); this.two(X, Y, hypot(ex, ey)); this.a3 -= atan2(ey, ex); }
    g[0] = clamp(q0, LO[0], HI[0]); g[1] = clamp(this.a2, LO[1], HI[1]); g[2] = clamp(this.a3, max(LO[2], g[1] + BEND[0]), min(HI[2], g[1] + BEND[1])); g[3] = clamp(w, LO[3], HI[3]); g[4] = clamp(r, LO[4], HI[4]);
  }
  // two bones, elbow up
  two(x, y, l2) { const l1 = ARM.l1, R = (l1 + l2) * .985; let d = hypot(x, y); this.far = d > R; d = clamp(d, abs(l1 - l2) + .03, R); this.a2 = atan2(y, x) + acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); this.a3 = this.a2 - PI + acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1)); }
  // the motors: they follow the goal, but never faster and never harder than they can
  step(dt) { const { q, v, g, g0, p } = this; let m = 0; for (let i = 0; i < 5; i++) { const w = clamp((g[i] - g0[i]) / dt + 13 * (g[i] - q[i]), -VMAX[i], VMAX[i]), a = AMAX[i] * dt; v[i] += clamp(w - v[i], -a, a); q[i] += v[i] * dt; if (q[i] < LO[i]) { q[i] = LO[i]; v[i] = 0; } else if (q[i] > HI[i]) { q[i] = HI[i]; v[i] = 0; } g0[i] = g[i]; m = max(m, abs(v[i]) / VMAX[i]); } this.sat = m; const x = p[0], y = p[1], z = p[2]; this.fk(); this.vel[0] = (p[0] - x) / dt; this.vel[1] = (p[1] - y) / dt; this.vel[2] = (p[2] - z) / dt; }
  // where is the hand? p palm, f fingers, b back of the hand
  fk(q = this.q) { const A = ARM, c1 = cos(q[0]), s1 = sin(q[0]), a = q[2] + q[3], ca = cos(a), sa = sin(a), cr = cos(q[4]), sr = sin(q[4]), { p, f, b } = this, R = A.l1 * cos(q[1]) + A.l2 * cos(q[2]) + A.l3 * ca, H = A.d + A.l1 * sin(q[1]) + A.l2 * sin(q[2]) + A.l3 * sa; f[0] = ca * c1; f[1] = sa; f[2] = ca * s1; const bi = -sa * cr; b[0] = bi * c1 - sr * s1; b[1] = ca * cr; b[2] = bi * s1 + sr * c1; p[0] = R * c1 - A.palm * b[0]; p[1] = H - A.palm * b[1]; p[2] = R * s1 - A.palm * b[2]; return p; }
}
// how near to its own foot can the arm put a level hand at the height y? (the forearm cannot lean back further than upright)
export function nearest(y, roll) { const A = ARM, a = LO[2] + .035, s = (y - A.d + A.palm * cos(roll) - A.l2 * sin(a)) / A.l1; return max(.19, A.l3 + (s < 1 ? A.l1 * sqrt(1 - s * s) + A.l2 * cos(a) : 0)); }
export function farthest(y, roll) { const A = ARM, R = (A.l1 + A.l2) * .984, h = y - A.d + A.palm * cos(roll); return A.l3 + sqrt(max(0, R * R - h * h)); }
// how must the hand lie so that its back points along (bx, by, bz) at the place (x, z)? side 1: from above, fingers away. side -1: from below or with hanging fingers. -> [slope, roll]
export function lay(bx, by, bz, x, z, side, o = [0, 0]) { const h = hypot(x, z) + 1e-9, er = x / h, et = z / h, br = bx * er + bz * et, bt = -bx * et + bz * er, m = hypot(br, by), k = clamp((m - .12) / .35, 0, 1), d0 = side > 0 ? .82 : .35, d1 = side > 0 ? -.57 : -.94; let cr = side * by / (m + 1e-9) * k + d0 * (1 - k), cy = -side * br / (m + 1e-9) * k + d1 * (1 - k); const l = hypot(cr, cy) + 1e-9; cr /= l; cy /= l; o[0] = atan2(cy, cr); let r = atan2(bt, -br * cy + by * cr); if (r < -1.75) r += 2 * PI; o[1] = r; return o; }

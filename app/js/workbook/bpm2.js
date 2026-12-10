// Beam propagation in two transverse directions x and y. No DOM.
//
//   the equation      i ∂ψ/∂z = −(1/2k₀)·(∂²ψ/∂x² + ∂²ψ/∂y²) − (k₀/n₀)·Δn(x, y)·ψ          (z plays the role of time)
//   one step dz       the index step      ψ(x, y) → ψ(x, y)·e^{+i·k₀·Δn(x, y)·dz/n₀}
//                     then diffraction    φ(q) → φ(q)·e^{−i·(q_x² + q_y²)·dz/(2k₀)}  for the Fourier transform φ of ψ in
//                                         both directions
//   the light, the glass, the beam and the step dz = 5 μm are those of bpm.js
//   one waveguide     round, with a sharp edge: Δn = Δn₀ = 2.0·10⁻³ at the grid points with
//                     (x − c_x)² + (y − c_y)² ≤ r², r = 3 μm, and 0 at all other points
//   the grid          64 × 64 points, dx = dy = 1 μm, x_j = y_j = (j − 32)·dx; the Fourier transform makes it periodic
//   in the memory     row after row: the number at (x_ix, y_iy) has the index iy·N + ix
//
// Radius and index contrast are a choice of this workbook, as the profile of bpm.js is: round numbers with which two
// of these waveguides couple as strongly as the measured ones, J(s) = 6.672 mm⁻¹·e^{−0.2348·s/μm}: 2.5 % less at
// 16 μm, 3.4 % less at 18 μm. The paper states neither the size nor the index contrast of its waveguides.
// On this grid a step of 5 μm is small enough (2 μm and 1 μm move the coupling by 0.03 %), a step of 10 μm is not
// (6 % off). A finer grid changes the staircase that stands for the circle and with it the coupling, by up to 3 %
// at 16 μm; and with dx = 0.5 μm or less the step must be shorter than 5 μm (tools/bpm2_reference.py, LectureNotes).
import { N0, K0, W0, DZ, plan } from './bpm.js';

export const GRID2 = { N: 64, dx: 1 };
export const DN2 = 2.0e-3, R = 3, S2 = 16;

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// ---------- the Fourier transform in both directions, in place ----------
// As numpy.fft.fft2 and MATLAB fft2: φ(k_y, k_x) = Σ ψ(y, x)·e^{−2πi·(k_x·x + k_y·y)/N}; inverse: with + and divided
// by N². It is the transform of bpm.js along every row, then along every column. Along the columns each step
// combines two whole rows, so that the numbers are read in the order in which they are stored.
export function fft2(re, im, N, inverse = false) {
  const { rev, cos, sin } = plan(N), sg = inverse ? 1 : -1, M = N * N;
  for (let o = 0; o < M; o += N) {                                          // every row
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { const a = o + i, b = o + j; let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; } }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, turn = N / size;
      for (let start = o; start < o + N; start += size) for (let k = 0, t = 0; k < half; k++, t += turn) {
        const wr = cos[t], wi = sg * sin[t], a = start + k, b = a + half;
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  for (let i = 0; i < N; i++) {                                             // every column: first the order of the rows
    const j = rev[i]; if (j <= i) continue;
    for (let a = i * N, b = j * N, e = a + N; a < e; a++, b++) { let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; }
  }
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, turn = N / size;
    for (let start = 0; start < N; start += size) for (let k = 0, t = 0; k < half; k++, t += turn) {
      const wr = cos[t], wi = sg * sin[t];
      for (let a = (start + k) * N, b = a + half * N, e = a + N; a < e; a++, b++) {
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  if (inverse) for (let j = 0; j < M; j++) { re[j] /= M; im[j] /= M; }
}

// ---------- the grid, the index grid, the start ----------
export function grid2(N = GRID2.N, dx = GRID2.dx) {
  return once(`grid:${N}:${dx}`, () => {
    const x = new Float64Array(N), q = new Float64Array(N);
    for (let j = 0; j < N; j++) { x[j] = (j - N / 2) * dx; q[j] = ((2 * Math.PI) / (N * dx)) * (j < N / 2 ? j : j - N); }
    return { N, dx, x, q };                                                 // x also serves as y, q as q_x and q_y
  });
}
// Δn(x, y) of round waveguides at the places centres = [[cx, cy], …].
// Options: dn, r; strict: "<" in place of "≤"; square: |x − cx| ≤ r and |y − cy| ≤ r (two mistakes the page knows)
export function discs(g, centres, { dn = DN2, r = R, strict = false, square = false } = {}) {
  const out = new Float64Array(g.N * g.N);
  for (const [cx, cy] of centres) for (let iy = 0; iy < g.N; iy++) for (let ix = 0; ix < g.N; ix++) {
    const X = g.x[ix] - cx, Y = g.x[iy] - cy, d2 = X * X + Y * Y;
    if (square ? Math.abs(X) <= r && Math.abs(Y) <= r : strict ? d2 < r * r : d2 <= r * r) out[iy * g.N + ix] += dn;
  }
  return out;
}
export const count = (dn) => { let n = 0; for (let j = 0; j < dn.length; j++) if (dn[j] > 0) n++; return n; };
// how many grid points of the row y lie in a round waveguide at the centre of the grid
export const rowCount = (y, r = R) => { const g = grid2(), dn = discs(g, [[0, 0]], { r }), iy = Math.round(y / g.dx) + g.N / 2; let n = 0; for (let ix = 0; ix < g.N; ix++) if (dn[iy * g.N + ix] > 0) n++; return n; };
export function beam2(g, cx = 0, cy = 0, w0 = W0) {
  const re = new Float64Array(g.N * g.N), im = new Float64Array(g.N * g.N);
  for (let iy = 0; iy < g.N; iy++) for (let ix = 0; ix < g.N; ix++) re[iy * g.N + ix] = Math.exp(-((g.x[ix] - cx) ** 2 + (g.x[iy] - cy) ** 2) / w0 ** 2);
  return { re, im };
}
// the sum of |ψ|² over all points, or over the points where mask is larger than 0
export function sum2(psi, mask = null) { let s = 0; for (let j = 0; j < psi.re.length; j++) if (!mask || mask[j] > 0) s += psi.re[j] * psi.re[j] + psi.im[j] * psi.im[j]; return s; }
const lightOf = (psi) => Float32Array.from(psi.re, (r, j) => r * r + psi.im[j] * psi.im[j]);      // |ψ|² at every point, for the pictures

// ---------- the steps ----------
// Returns a function that moves psi (changed in place) by one step dz in the index grid dn (null: glass only).
// Options name the mistakes that the page recognises:
//   order 'diffraction-first'; sign −1 for the index step with e^{−i…}; noN0: k₀·Δn instead of k₀·Δn/n₀;
//   qScale: the wavenumbers multiplied by this number; half: 1/k₀ in place of 1/(2k₀) in the diffraction step;
//   oneDirection: q_x² in place of q_x² + q_y².
function stepper(psi, dn, g, { dz = DZ, order = 'index-first', sign = 1, noN0 = false, qScale = 1, half = false, k0 = K0, oneDirection = false } = {}) {
  const N = g.N, M = N * N, { re, im } = psi;
  const vc = new Float64Array(M), vs = new Float64Array(M), tc = new Float64Array(M), ts = new Float64Array(M);
  for (let iy = 0; iy < N; iy++) for (let ix = 0; ix < N; ix++) {
    const j = iy * N + ix, a = dn ? sign * (noN0 ? k0 : k0 / N0) * dn[j] * dz : 0;
    const b = (-((qScale * g.q[ix]) ** 2 + (oneDirection ? 0 : (qScale * g.q[iy]) ** 2)) * dz) / ((half ? 1 : 2) * k0);
    vc[j] = Math.cos(a); vs[j] = Math.sin(a); tc[j] = Math.cos(b); ts[j] = Math.sin(b);
  }
  const mul = (c, s) => { for (let j = 0; j < M; j++) { const r = re[j] * c[j] - im[j] * s[j]; im[j] = re[j] * s[j] + im[j] * c[j]; re[j] = r; } };
  const diffract = () => { fft2(re, im, N); mul(tc, ts); fft2(re, im, N, true); };
  return order === 'index-first' ? () => { if (dn) mul(vc, vs); diffract(); } : () => { diffract(); if (dn) mul(vc, vs); };
}
// `steps` steps; opt: the options of stepper() and each(psi, n), called after step n = 1 … steps
export function run2(psi, dn, g, steps, opt = {}) {
  const step = stepper(psi, dn, g, opt);
  for (let n = 1; n <= steps; n++) { step(); if (opt.each) opt.each(psi, n); }
  return psi;
}

// ---------- a beam in glass ----------
export const peak2Formula = (z, w0 = W0, k0 = K0) => 1 / (1 + (z / ((k0 * w0 * w0) / 2)) ** 2);      // |ψ(0, 0, z)|²: the light spreads in two directions
const centre = (g) => (g.N / 2) * g.N + g.N / 2;                         // the index of the point x = 0, y = 0
// |ψ(0, 0, z)|² from the steps; opt: the options of stepper() and w0
export function peak2After(z, opt = {}) {
  return once(`peak:${z}:${JSON.stringify(opt)}`, () => {
    const g = grid2(), psi = run2(beam2(g, 0, 0, opt.w0 ?? W0), null, g, Math.round(z / (opt.dz ?? DZ)), opt), m = centre(g);
    return psi.re[m] ** 2 + psi.im[m] ** 2;
  });
}
// |ψ(x, y)|² of the beam in glass after z micrometres, for the pictures
export const glass2Field = (z) => once(`glassfield:${z}`, () => { const g = grid2(); return lightOf(run2(beam2(g), null, g, Math.round(z / DZ))); });

// ---------- one waveguide ----------
// The beam in one round waveguide at the centre of the grid, up to zmax (μm). inside[n]: the part of the light on
// the grid points of the waveguide after n steps; re[n], im[n]: the complex number ψ(0, 0); field: |ψ(x, y)|² at
// the end. Options besides those of stepper() and discs(): noIndex leaves the index step out (the points of the
// waveguide are counted all the same).
export function guide2Run(zmax = 2000, opt = {}) {
  return once(`guide:${zmax}:${JSON.stringify(opt)}`, () => {
    const g = grid2(), dz = opt.dz ?? DZ, dn = discs(g, [[0, 0]], opt), psi = beam2(g), all = sum2(psi), m = centre(g);
    const steps = Math.round(zmax / dz), inside = new Float64Array(steps + 1), re = new Float64Array(steps + 1), im = new Float64Array(steps + 1);
    inside[0] = sum2(psi, dn) / all; re[0] = psi.re[m]; im[0] = psi.im[m];
    run2(psi, opt.noIndex ? null : dn, g, steps, { ...opt, each: (p, n) => { inside[n] = sum2(p, dn) / all; re[n] = p.re[m]; im[n] = p.im[m]; } });
    return { inside, re, im, dz, field: lightOf(psi) };
  });
}
export const inside2At = (z = 2000, opt = {}) => { const r = guide2Run(Math.max(z, 2000), opt); return r.inside[Math.round(z / r.dz)]; };
// The mode of this waveguide on this grid, from the 4096 × 4096 matrix of the equation (tools/bpm2_reference.py):
// its eigenvalue E (1/μm), κ = √(2k₀|E|) (1/μm), the part of its light on the 29 grid points of the waveguide, and
// ψ at the distance 16 μm from the centre, divided by ψ at the centre.
export const MODE2 = { E: -2.44961e-3, kappa: 0.21173, inside: 0.4977, at16: 0.0194 };

// ---------- two waveguides: the coupler ----------
// The beam starts in the left one of two round waveguides at (−s/2, 0) and (+s/2, 0). The run goes on when a
// later distance is asked for: upTo(z) makes the missing steps. It keeps
//   right[n]   the part of the light at x ≥ 0 after n steps
//   rows       the light of each column x, added over y ("seen from above"), every 100 μm
//   fields     |ψ(x, y)|² at z = 0, every 500 μm, and (key 'half') at the first step with half of the light on the right
// Options besides those of stepper() and discs(): only: 'left' or 'right' leaves the other waveguide out;
// start: the x at which the beam starts.
export const ROW = 20, FIELD = 100;                                      // in steps
export const LONG2 = 12000;                                              // the pictures of the coupler reach z = 12 mm
export function coupler2(s = S2, opt = {}) {
  return once(`coupler:${s}:${JSON.stringify(opt)}`, () => {
    const g = grid2(), N = g.N, dz = opt.dz ?? DZ, centres = opt.only === 'left' ? [[-s / 2, 0]] : opt.only === 'right' ? [[s / 2, 0]] : [[-s / 2, 0], [s / 2, 0]];
    const dn = discs(g, centres, opt), psi = beam2(g, opt.start ?? -s / 2), step = stepper(psi, dn, g, opt);
    const rightPart = () => { let a = 0, b = 0; for (let iy = 0; iy < N; iy++) for (let ix = 0; ix < N; ix++) { const j = iy * N + ix, v = psi.re[j] * psi.re[j] + psi.im[j] * psi.im[j]; a += v; if (ix >= N / 2) b += v; } return b / a; };
    const columns = () => { const out = new Float32Array(N); for (let iy = 0; iy < N; iy++) for (let ix = 0; ix < N; ix++) { const j = iy * N + ix; out[ix] += psi.re[j] * psi.re[j] + psi.im[j] * psi.im[j]; } return out; };
    const run = { s, dz, dn, n: 0, right: [rightPart()], rows: [columns()], fields: new Map([[0, lightOf(psi)]]), halfStep: null };
    run.upTo = (z) => {
      const want = Math.round(z / dz);
      while (run.n < want) {
        step(); run.n++;
        const r = rightPart(); run.right.push(r);
        if (run.n % ROW === 0) run.rows.push(columns());
        if (run.n % FIELD === 0) run.fields.set(run.n, lightOf(psi));
        if (run.halfStep === null && r >= 0.5) { run.halfStep = run.n; run.fields.set('half', lightOf(psi)); }
      }
      return run;
    };
    return run;
  });
}
export const right2At = (z, s = S2, opt = {}) => { const r = coupler2(s, opt).upTo(z); return r.right[Math.round(z / r.dz)]; };
// the run up to the first step with half of the light on the right (it gives up after 40 mm)
function toHalf(s, opt) { const r = coupler2(s, opt); for (let z = 2000; r.halfStep === null && z <= 40000; z += 1000) r.upTo(z); return r; }
// the distance z (μm) at which half of the light is on the right for the first time, between two steps
export function half2Distance(s = S2, opt = {}) { const r = toHalf(s, opt), n = r.halfStep; return r.dz * (n - 1 + (0.5 - r.right[n - 1]) / (r.right[n] - r.right[n - 1])); }
// the same as a program finds it that looks at whole steps only: the first step with half of the light on the right
export const half2Step = (s = S2, opt = {}) => { const r = toHalf(s, opt); return r.dz * r.halfStep; };
export const J2 = (s = S2, opt = {}) => (Math.PI * 1000) / (4 * half2Distance(s, opt));          // in 1/mm, from sin²(J·z) = 1/2
// the distance (μm) at which most light is on the right, up to 12 mm
export function full2Distance(s = S2) { const r = coupler2(s).upTo(LONG2); let best = 0; for (let n = 1; n <= LONG2 / r.dz; n++) if (r.right[n] > r.right[best]) best = n; return r.dz * best; }

// ---------- what the usual mistakes give ----------
// The page compares a typed number with these values and does not run the mistakes itself: each would be one more
// run in the browser. tools/test_workbook.mjs checks every one of them against this model and against the numbers
// of tools/bpm2_reference.py.
export const KNOWN2 = {
  // the number of grid points with Δn > 0
  pointsFineGrid: 113,           // dx = 0.5 μm, as in the parts with one direction
  pointsMatrixProduct: 2016,     // MATLAB without the points: X^2 + Y^2 is a sum of two matrix products
  // |ψ(0, 0)|² in glass after 200 μm
  oneDirection: 0.4964,          // q_x² only, or a Fourier transform in one direction only; also |ψ| in place of |ψ|²
  peakWithoutN0: 0.1269,         // k₀ = 2π/λ
  peakWithout2pi: 0.9980,        // q without the factor 2π
  peakWithout2: 0.0756,          // q²·dz/k₀ in place of q²·dz/(2k₀); also the value after 400 μm
  peakWide: 0.5668,              // the beam e^{−(x² + y²)/(2w₀²)}; also the value after 100 μm
  peakRisingQ: 0.6984,           // the wavenumbers in rising order, not in the order of the Fourier transform
  peak500: 0.0497,               // 100 steps, as in the part with one direction
  // the part of the light on the points of one waveguide after 2 mm
  insideWrongSign: 0.0014, insideNoIndex: 0.0, insideWithoutN0: 0.6336,
  insideStrict: 0.4373,          // "<" in place of "≤": 25 points
  insideSquare: 0.6836,          // a square of 7 × 7 points
  within10: 0.9376,              // no mistake of the program: the light within 10 μm of the centre, as the part "A waveguide" asked
  strip10: 0.9584,               // the same with |x| < 10 μm, the line of the program with one direction
  insideDeeper: 0.5418,          // Δn₀ = 2.4·10⁻³, the index contrast of the parts with one direction
  insideTenTimes: 0.7956,        // Δn₀ = 2·10⁻² (2*10e-3 in a program)
  insideNotRestarted: 0.2837,    // ψ not started again: the beam after the 200 μm of glass goes into the waveguide
  // the part of the light at x ≥ 0 after 3 mm
  rightOnlyLeft: 0.0364, rightOnlyRight: 0.5071, rightBeamAt0: 0.5116, rightBeamRight: 0.7925,
  rightTwiceAsFar: 0.0369,       // the waveguides at ±16 μm, the beam in the left one
  rightBeamBetween: 0.4300,      // the waveguides at ±16 μm, the beam at −8 μm
  rightStrict: 0.2723,           // waveguides of 25 points
  // the distance (μm) of half of the light on the right with steps of 10 μm
  halfDz10: 4839.1,
  halfStrictRight: 5217.4,       // the same with x > 0 in place of x ≥ 0 (steps of 5 μm)
  halfSteps: 1034,               // the number of the first step with half of the light on the right
  // no mistake either: the distance (μm) at which most light is on the right
  full: 9905,
};

// Beam propagation in one transverse direction x. No DOM.
//
//   the equation      i ∂ψ/∂z = −(1/2k₀)·∂²ψ/∂x² − (k₀/n₀)·Δn(x)·ψ,   k₀ = 2πn₀/λ      (z plays the role of time)
//   one step dz       the index step      ψ(x) → ψ(x)·e^{+i·k₀·Δn(x)·dz/n₀}
//                     then diffraction    φ(q) → φ(q)·e^{−i·q²·dz/(2k₀)}  for the Fourier transform φ(q) of ψ(x)
//   the light         λ = 1.03 μm as in the experiment of the workbook, glass with n₀ = 1.5
//   one waveguide     Δn(x) = Δn₀·e^{−(x − c)²/a²},  Δn₀ = 2.4·10⁻³,  a = 1.2 μm
//   the grid          N = 512 points, dx = 0.5 μm, x_j = (j − N/2)·dx; the Fourier transform makes it periodic
//   the start         ψ(x, 0) = e^{−(x − c)²/w₀²},  w₀ = 5 μm
//
// All lengths in micrometres; eigenvalues and couplings are also given per millimetre where a name says so.
// The index profile is a choice of this workbook, not a measured one: with these two numbers the model in one
// transverse direction gives the coupling that was measured in the experiment, J(s) = 6.672 mm⁻¹·e^{−0.2348·s/μm}
// (Jürgensen, Mukherjee, Jörg, Rechtsman, Nature Physics 19, 420 (2023)), within 1.2 % from 15 to 19 μm.
export const LAMBDA = 1.03, N0 = 1.5, K0 = (2 * Math.PI * N0) / LAMBDA;
export const DN = 2.4e-3, A = 1.2, W0 = 5, DZ = 5;
export const GRID = { N: 512, dx: 0.5 };
export const INDEX_RATE = (K0 * DN) / N0;                               // phase per μm in the middle of a waveguide
export const law = (s) => 6.672 * Math.exp(-0.2348 * s);                // the measured coupling in 1/mm, s in μm

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// ---------- the fast Fourier transform (N a power of two), in place ----------
// the order of the numbers and the powers of e^{2πi/N} for N points (also used by bpm2.js)
export function plan(N) {
  return once(`plan:${N}`, () => {
    const bits = Math.round(Math.log2(N)), rev = new Uint32Array(N), cos = new Float64Array(N / 2), sin = new Float64Array(N / 2);
    for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos((2 * Math.PI * i) / N); sin[i] = Math.sin((2 * Math.PI * i) / N); }
    return { rev, cos, sin };
  });
}
// forward: X_k = Σ x_n·e^{−2πi·kn/N} (as numpy.fft.fft and MATLAB fft); inverse: the same with + and divided by N
export function fft(re, im, inverse = false) {
  const N = re.length, { rev, cos, sin } = plan(N);
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, stride = N / size;
    for (let start = 0; start < N; start += size) for (let k = 0, t = 0; k < half; k++, t += stride) {
      const wr = cos[t], wi = inverse ? sin[t] : -sin[t], a = start + k, b = a + half;
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
  if (inverse) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
}

// ---------- the grid, the index profile, the start ----------
export function grid(N = GRID.N, dx = GRID.dx) {
  return once(`grid:${N}:${dx}`, () => {
    const x = new Float64Array(N), q = new Float64Array(N);
    for (let j = 0; j < N; j++) { x[j] = (j - N / 2) * dx; q[j] = ((2 * Math.PI) / (N * dx)) * (j < N / 2 ? j : j - N); }
    return { N, dx, x, q };
  });
}
// Δn(x) of waveguides at the positions centres; dn: one index contrast for all, or one for each
export function profile(g, centres, dn = DN, a = A) {
  const out = new Float64Array(g.N);
  centres.forEach((c, n) => { const d = Array.isArray(dn) ? dn[n] : dn; for (let j = 0; j < g.N; j++) out[j] += d * Math.exp(-((g.x[j] - c) ** 2) / a ** 2); });
  return out;
}
export function gauss(g, centre = 0, w0 = W0) {
  const re = new Float64Array(g.N), im = new Float64Array(g.N);
  for (let j = 0; j < g.N; j++) re[j] = Math.exp(-((g.x[j] - centre) ** 2) / w0 ** 2);
  return { re, im };
}
export const sum2 = (psi, from = 0, to = psi.re.length) => { let s = 0; for (let j = from; j < to; j++) s += psi.re[j] * psi.re[j] + psi.im[j] * psi.im[j]; return s; };

// ---------- the steps ----------
// Moves psi (changed in place) by `steps` steps of dz in the index profile dn (null: glass only).
// each(psi, n): called after step n = 1 … steps. Options name the mistakes that the page recognises:
//   order 'diffraction-first'; sign −1 for the index step with e^{−i…}; noN0: k₀·Δn instead of k₀·Δn/n₀;
//   qScale: the wavenumbers q multiplied by this number; half: 1/k₀ in place of 1/(2k₀) in the diffraction step.
export function run(psi, dn, g, steps, { dz = DZ, each = null, order = 'index-first', sign = 1, noN0 = false, qScale = 1, half = false, k0 = K0 } = {}) {
  const N = g.N, { re, im } = psi;
  const vc = new Float64Array(N), vs = new Float64Array(N), tc = new Float64Array(N), ts = new Float64Array(N);
  for (let j = 0; j < N; j++) {
    const a = dn ? sign * (noN0 ? k0 : k0 / N0) * dn[j] * dz : 0, b = -((qScale * g.q[j]) ** 2) * dz / ((half ? 1 : 2) * k0);
    vc[j] = Math.cos(a); vs[j] = Math.sin(a); tc[j] = Math.cos(b); ts[j] = Math.sin(b);
  }
  const mul = (c, s) => { for (let j = 0; j < N; j++) { const r = re[j] * c[j] - im[j] * s[j]; im[j] = re[j] * s[j] + im[j] * c[j]; re[j] = r; } };
  const diffract = () => { fft(re, im); mul(tc, ts); fft(re, im, true); };
  for (let n = 1; n <= steps; n++) {
    if (order === 'index-first') { if (dn) mul(vc, vs); diffract(); } else { diffract(); if (dn) mul(vc, vs); }
    if (each) each(psi, n);
  }
  return psi;
}

// ---------- a beam in glass ----------
export const rayleigh = (w0 = W0, k0 = K0) => (k0 * w0 * w0) / 2;       // z_R: there the beam is √2 times wider
export const widthAt = (z, w0 = W0, k0 = K0) => w0 * Math.sqrt(1 + (z / rayleigh(w0, k0)) ** 2);
export const peakFormula = (z, w0 = W0, k0 = K0) => 1 / Math.sqrt(1 + (z / rayleigh(w0, k0)) ** 2);   // |ψ(0, z)|², one transverse direction
// |ψ(0, z)|² from the steps; opt: the options of run() and w0
export function peakAfter(z, opt = {}) {
  const g = grid(), psi = run(gauss(g, 0, opt.w0 ?? W0), null, g, Math.round(z / DZ), opt), m = g.N / 2;
  return psi.re[m] ** 2 + psi.im[m] ** 2;
}
// rows[r][j] = |ψ(x_j)|² at z = r·zmax/rows, for the pictures (every `skip`-th grid point is kept)
function map(psi, dn, g, zmax, rows, opt = {}) {
  const per = Math.round(zmax / DZ / rows), out = [Float32Array.from(psi.re, (r, j) => r * r + psi.im[j] * psi.im[j])];
  run(psi, dn, g, per * rows, { ...opt, each: (p, n) => { if (n % per === 0) out.push(Float32Array.from(p.re, (r, j) => r * r + p.im[j] * p.im[j])); } });
  return out;
}
export const glassMap = (zmax = 1000, rows = 100) => once(`glass:${zmax}:${rows}`, () => { const g = grid(); return map(gauss(g), null, g, zmax, rows); });

// ---------- one waveguide ----------
const HOLD = 10;                                                         // "in the waveguide": |x| < 10 μm
// One run of the beam in one waveguide at x = 0, zmax in μm. Returns for every step the part of the light within
// |x| < 10 μm and the complex number ψ(0).
export function guideRun(zmax = 5000, opt = {}) {
  return once(`guide:${zmax}:${JSON.stringify(opt)}`, () => {
    const g = grid(), dn = opt.noIndex ? null : profile(g, [0], DN, opt.a ?? A), psi = gauss(g), all = sum2(psi), m = g.N / 2;
    const a = m - Math.round(HOLD / g.dx) + 1, b = m + Math.round(HOLD / g.dx);              // the points with |x| < 10 μm
    const steps = Math.round(zmax / DZ), held = new Float64Array(steps + 1), re = new Float64Array(steps + 1), im = new Float64Array(steps + 1);
    held[0] = sum2(psi, a, b) / all; re[0] = psi.re[m]; im[0] = psi.im[m];
    run(psi, dn, g, steps, { ...opt, each: (p, n) => { held[n] = sum2(p, a, b) / all; re[n] = p.re[m]; im[n] = p.im[m]; } });
    return { held, re, im };
  });
}
export const heldAt = (z, opt) => guideRun(5000, opt).held[Math.round(z / DZ)];
// the angle by which ψ(0) turns from z1 to z2 (μm), between −π and π
export function phaseGain(z1, z2, opt) {
  const r = guideRun(5000, opt), a = Math.round(z1 / DZ), b = Math.round(z2 / DZ);
  return Math.atan2(r.im[b] * r.re[a] - r.re[b] * r.im[a], r.re[b] * r.re[a] + r.im[b] * r.im[a]);
}
export const guideMap = (zmax = 2000, rows = 100) => once(`guidemap:${zmax}:${rows}`, () => { const g = grid(); return map(gauss(g), profile(g, [0]), g, zmax, rows); });

// The eigenvalues of the equation itself, without a grid in z: E·u = −u''/(2k₀) − (k₀/n₀)·Δn·u is integrated from
// x = 0 outward (Runge–Kutta, step 0.01 μm) and E is moved until u neither grows to +∞ nor to −∞.
// even: u'(0) = 0 (the mode of one waveguide at x = 0, or the in-phase supermode of two waveguides at ±s/2);
// odd:  u(0) = 0 (the supermode in antiphase). Returns E in 1/μm.
function shoot(centres, even, lo, hi, dn = DN) {
  const h = 0.01, X = Math.max(...centres.map(Math.abs)) + 50, rate = (K0 * dn) / N0, V = (x) => { let s = 0; for (const c of centres) s += Math.exp(-((x - c) ** 2) / A ** 2); return -rate * s; };
  const end = (E) => {
    let u = even ? 1 : 0, v = even ? 0 : 1;
    const f = (x, uu) => 2 * K0 * (V(x) - E) * uu;
    for (let x = 0; x < X; x += h) {
      const k1u = v, k1v = f(x, u), k2u = v + (h / 2) * k1v, k2v = f(x + h / 2, u + (h / 2) * k1u), k3u = v + (h / 2) * k2v, k3v = f(x + h / 2, u + (h / 2) * k2u), k4u = v + h * k3v, k4v = f(x + h, u + h * k3u);
      u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u); v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      if (Math.abs(u) > 1e12) break;
    }
    return u;
  };
  for (let n = 0; n < 60; n++) { const mid = (lo + hi) / 2; if (end(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
export const modeE = (dn = DN) => once(`modeE:${dn}`, () => shoot([0], true, (-K0 * dn) / N0, -1e-6, dn));   // of one waveguide with the index contrast dn, 1/μm
export const kappa = (E = modeE()) => Math.sqrt(2 * K0 * Math.abs(E));                               // the mode falls as e^{−κ|x|}
// coupling of two waveguides at the distance s from the two supermodes: J = (E_antiphase − E_in phase)/2, in 1/mm
export const exactJ = (s) => once(`exactJ:${s}`, () => { const E0 = modeE(), c = [-s / 2, s / 2]; return (1000 * (shoot(c, false, E0, E0 + 1e-3) - shoot(c, true, -INDEX_RATE, E0))) / 2; });

// ---------- two waveguides ----------
// The beam starts in the left one of two waveguides at −s/2 and +s/2. right[n]: the part of the light at x ≥ 0 after
// n steps. Without zmax the run ends a little after the two halves are equally bright for the first time.
// Options besides those of run(): zmax (μm); only: 'left' leaves the right waveguide out; start: where the beam starts.
export function couplerRun(s = 17.25, opt = {}) {
  return once(`coupler:${s}:${JSON.stringify(opt)}`, () => {
    const g = grid(), dz = opt.dz ?? DZ, dn = profile(g, opt.only === 'left' ? [-s / 2] : [-s / 2, s / 2]), psi = gauss(g, opt.start ?? -s / 2), m = g.N / 2;
    const steps = Math.round((opt.zmax ?? (1.25 * Math.PI * 1000) / (4 * law(s))) / dz), right = new Float64Array(steps + 1);
    right[0] = sum2(psi, m, g.N) / sum2(psi);
    run(psi, dn, g, steps, { ...opt, each: (p, n) => { right[n] = sum2(p, m, g.N) / sum2(p); } });
    return { right, steps, dz };
  });
}
export const LONG = 16000;                                               // the pictures of two waveguides reach z = 16 mm
export const rightAt = (z, s = 17.25, opt = {}) => { const r = couplerRun(s, { zmax: LONG, ...opt }); return r.right[Math.round(z / r.dz)]; };
// the distance z (μm) at which half of the light is in the right waveguide for the first time, between two steps
export function halfDistance(s = 17.25, opt = {}) {
  const { right, dz } = couplerRun(s, opt); let n = 1; while (n < right.length - 1 && right[n] < 0.5) n++;
  return dz * (n - 1 + (0.5 - right[n - 1]) / (right[n] - right[n - 1]));
}
// the same as a program finds it that looks at whole steps only: the first step with more than one half on the right
export function halfStep(s = 17.25) { const { right, dz } = couplerRun(s); let n = 1; while (n < right.length - 1 && right[n] <= 0.5) n++; return dz * n; }
// the distance (μm) at which most light is on the right, up to 16 mm
export function fullDistance(s = 17.25) { const { right, dz } = couplerRun(s, { zmax: LONG }); let best = 0; for (let n = 1; n < right.length; n++) if (right[n] > right[best]) best = n; return dz * best; }
export const couplingFrom = (zHalf) => (Math.PI * 1000) / (4 * zHalf);   // J in 1/mm from sin²(J·z) = 1/2, z in μm
export const J = (s, opt) => couplingFrom(halfDistance(s, opt));
export const couplerMap = (s = 17.25, zmax = LONG, rows = 100) => once(`couplermap:${s}:${zmax}:${rows}`, () => { const g = grid(); return map(gauss(g, -s / 2), profile(g, [-s / 2, s / 2]), g, zmax, rows); });

// ---------- two waveguides with different index contrasts ----------
// The left waveguide has the index contrast dnLeft, the right one dnRight, the beam starts left. Returns the largest part
// of the light that is ever at x ≥ 0 up to 16 mm, and where (μm).
export function detunedMax(dnLeft, dnRight, s = 17.25) {
  return once(`detuned:${dnLeft}:${dnRight}:${s}`, () => {
    const g = grid(), dn = profile(g, [-s / 2, s / 2], [dnLeft, dnRight]), psi = gauss(g, -s / 2), m = g.N / 2; let most = 0, z = 0;
    run(psi, dn, g, LONG / DZ, { each: (p, n) => { const r = sum2(p, m, g.N) / sum2(p); if (r > most) { most = r; z = n * DZ; } } });
    return { most, z };
  });
}
export const detunedCurve = (dnLeft, dnRight, s = 17.25) => once(`detunedcurve:${dnLeft}:${dnRight}:${s}`, () => {
  const g = grid(), dn = profile(g, [-s / 2, s / 2], [dnLeft, dnRight]), psi = gauss(g, -s / 2), m = g.N / 2, out = new Float64Array(LONG / DZ + 1);
  run(psi, dn, g, LONG / DZ, { each: (p, n) => { out[n] = sum2(p, m, g.N) / sum2(p); } });
  return out;
});

// ---------- an SSH chain of eleven waveguides ----------
// The distances alternate: 18 μm (weak coupling) between waveguides 1 and 2, 15 μm (strong) between 2 and 3, and so
// on. Waveguide 1 stands at −82.5 μm, waveguide 11 at +82.5 μm.
export const SSH = { n: 11, first: 18, second: 15, x1: -82.5, z: 35000, low: 2.35e-3, high: 2.45e-3 };
export function sshPositions(first = SSH.first, second = SSH.second) { const xs = [SSH.x1]; for (let n = 0; n < SSH.n - 1; n++) xs.push(xs[n] + (n % 2 === 0 ? first : second)); return xs; }
// the index contrasts with an on-site term: the odd waveguides (1, 3, …) get dnOdd, the even ones dnEven
export const onsite = (dnOdd = SSH.low, dnEven = SSH.high) => Array.from({ length: SSH.n }, (_, n) => (n % 2 === 0 ? dnOdd : dnEven));
// The part of the light in each waveguide (the points nearer to it than to any other) after the distance z.
// opt: start (waveguide 1 … 11), z, dn (index contrasts), first, second (the two distances).
export function sshRun(opt = {}) {
  return once(`ssh:${JSON.stringify(opt)}`, () => {
    const g = grid(), xs = sshPositions(opt.first, opt.second), start = opt.start ?? 1, psi = gauss(g, xs[start - 1]);
    run(psi, profile(g, xs, opt.dn ?? DN), g, Math.round((opt.z ?? SSH.z) / DZ));
    return cells(g, psi, xs);
  });
}
function cells(g, psi, xs) {
  const out = new Array(xs.length).fill(0), all = sum2(psi);
  for (let j = 0; j < g.N; j++) { let n = 0; while (n < xs.length - 1 && g.x[j] >= (xs[n] + xs[n + 1]) / 2) n++; out[n] += (psi.re[j] ** 2 + psi.im[j] ** 2) / all; }
  return out;
}
// what the questions ask: the light in the first waveguide (x < −73.5 μm) or in the last one (x > 75 μm)
export function sshLight(opt = {}) {
  return once(`sshlight:${JSON.stringify(opt)}`, () => {
    const g = grid(), xs = sshPositions(opt.first, opt.second), start = opt.start ?? 1, psi = gauss(g, xs[start - 1]);
    run(psi, profile(g, xs, opt.dn ?? DN), g, Math.round((opt.z ?? SSH.z) / DZ));
    let a = 0, b = 0; const all = sum2(psi), left = (xs[0] + xs[1]) / 2, right = (xs[xs.length - 2] + xs[xs.length - 1]) / 2;
    for (let j = 0; j < g.N; j++) { const v = psi.re[j] ** 2 + psi.im[j] ** 2; if (g.x[j] < left) a += v; if (g.x[j] > right) b += v; }
    return { first: a / all, last: b / all };
  });
}
// the light in each of the eleven waveguides along z, for the pictures: rows[r][n] at z = r·zmax/rows
export function sshMap(opt = {}, zmax = 40000, rows = 100) {
  return once(`sshmap:${JSON.stringify(opt)}:${zmax}:${rows}`, () => {
    const g = grid(), xs = sshPositions(opt.first, opt.second), psi = gauss(g, xs[(opt.start ?? 1) - 1]), per = Math.round(zmax / DZ / rows), out = [cells(g, psi, xs)];
    run(psi, profile(g, xs, opt.dn ?? DN), g, per * rows, { each: (p, n) => { if (n % per === 0) out.push(cells(g, p, xs)); } });
    return out;
  });
}
// the state with E = 0 of the chain of two couplings: on the odd waveguides, each amplitude −weak/strong times the one before
export const edgeRatio = () => -J(SSH.first) / J(SSH.second);
export const edgeWeight = () => { const r2 = edgeRatio() ** 2; let s = 0; for (let m = 0; m < (SSH.n + 1) / 2; m++) s += r2 ** m; return 1 / s; };   // its part in waveguide 1

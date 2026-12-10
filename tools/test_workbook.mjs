// Tests of the workbook without a browser. Run from the repository root:  node tools/test_workbook.mjs
// Exit code 1 if any check fails.
//   1. the models of the page (app/js/workbook/aah.js, lattice.js, bpm.js and bpm2.js) against
//      tools/workbook_numbers.json. These numbers were computed with numpy (the lattice of Exercise 4 in two
//      independent ways, see the note in the file; Exercises 1 to 3 by tools/workbook_reference.py; Exercise 5 by
//      tools/bpm_reference.py and, for the round waveguides, tools/bpm2_reference.py) and are not produced by the page.
//   2. every question of every part: the right answer in the spellings a student uses, a rounded value, every
//      known wrong value with its own hint, an empty and an unreadable field
//   3. the numbers that the texts of the page state
//   4. the reader of typed numbers (app/js/workbook/answers.js): a table of strings and 200000 random strings
import { readFileSync } from 'node:fs';
import * as A from '../app/js/workbook/aah.js';
import * as L from '../app/js/workbook/lattice.js';
import * as B from '../app/js/workbook/bpm.js';
import * as B2 from '../app/js/workbook/bpm2.js';
import { parse } from '../app/js/workbook/answers.js';
import { judge, val, neededDecimals } from '../app/js/workbook/judge.js';
import { zak } from '../app/js/workbook/zak.js';
import { pump } from '../app/js/workbook/pump.js';
import { chern } from '../app/js/workbook/chern.js';
import { glass } from '../app/js/workbook/glass.js';
import { guide } from '../app/js/workbook/guide.js';
import { coupler } from '../app/js/workbook/coupler.js';
import { CODE } from '../app/js/workbook/code.js';
import { PARTS as ALL_PARTS, GROUPS, questions, WORDS } from '../app/js/workbook/parts.js';

const R = JSON.parse(readFileSync(new URL('./workbook_numbers.json', import.meta.url), 'utf8'));
const PI = Math.PI, TAU = 2 * PI;
let passed = 0, failed = 0;
function report(ok, label, detail = '') { if (ok) passed++; else failed++; console.log(`${ok ? '  ok  ' : '  FAIL'} ${label}${detail ? '   ' + detail : ''}`); }
const close = (a, b, tol) => Math.abs(a - b) <= tol;
const num = (label, mine, ref, tol) => report(close(mine, ref, tol), label, `${mine.toPrecision(8)}  (reference ${Number(ref).toPrecision(8)}, tolerance ${tol})`);
const list = (label, mine, ref, tol) => report(mine.length === ref.length && mine.every((v, i) => close(v, ref[i], tol)), label, `${mine.map((v) => v.toFixed(5)).join(' ')}  (reference ${ref.map((v) => Number(v).toFixed(5)).join(' ')})`);

console.log('1. the model against the independent numbers');
list('positions x_1 … x_6 at z = 0 (μm)', [1, 2, 3, 4, 5, 6].map((n) => A.xPos(n, 0)), R.x_um_z0, 1e-9);
num('distance of waveguides 1 and 2 (μm)', A.xPos(2, 0) - A.xPos(1, 0), R.s12_um_z0, 1e-9);
list('couplings J_1 … J_5 at z = 0 (1/mm)', A.couplings(0), R.J_z0, 1e-9);
list('couplings J_1 … J_5 at a quarter period (1/mm)', A.couplings(PI / 2), R.J_quarter, 1e-9);
list('eigenvalues of H(k = 0) at z = 0', A.eig(0, 0).values, R.eig_k0_z0, 1e-9);
num('smallest eigenvalue without the corners J_5', A.eig(0, 0, { corners: false }).values[0], R.eig_k0_z0_no_corners_min, 1e-9);
{
  const E = A.bandEdges(200, 200), gaps = [0, 1, 2, 3].map((b) => Math.min(...E.map((e) => e.lo[b + 1] - e.hi[b])));
  list('smallest gaps between neighbouring bands (1/mm)', gaps, R.min_gaps, 2e-5);
}
list('|⟨u(0)|u(2π/50)⟩| at z = 0, bands 1 … 5', [1, 2, 3, 4, 5].map((b) => A.overlapAbs(b, 0, TAU / 50, 0)), R.abs_overlap_k0_k2pi50_phi0_bands, 1e-9);
num('γ/π of band 3, M = 50, z = 0', A.zak(3, 0, 50) / PI, R.zak3_M50_phi0_over_pi, 1e-8);
num('γ/π of band 3, M = 50, Ωz = π/2', A.zak(3, PI / 2, 50) / PI, R.zak3_M50_phiquarter_over_pi, 1e-8);
list('γ/2π gained in one period, bands 1 … 5', [1, 2, 3, 4, 5].map((b) => { const g = A.gammaCurve(b, 96, 100); return g[g.length - 1] - g[0]; }), R.zak_winding_per_period, 1e-6);
num('F/π of the first plaquette, band 3, 10 × 10', A.plaquette(3, 0, 0, TAU / 10) / PI, R.F3_first_plaquette_N10_over_pi, 1e-8);
num('sum of F over π, band 3, 10 × 10', A.chernGrid(3, 10).sum / PI, R.sumF3_N10_over_pi, 1e-8);
for (const N of [6, 10, 40]) list(`Chern numbers on a ${N} × ${N} grid`, [1, 2, 3, 4, 5].map((b) => A.chernGrid(b, N).C), R[`chern_N${N}`], 1e-8);
report([1, 2, 3, 4, 5].every((b) => close(A.chernGrid(b, 10).C, [2, -3, 2, -3, 2][b - 1], 1e-9)), 'the Chern numbers are 2, −3, 2, −3, 2, as printed in the paper');
{
  const w = A.wannier(3, 21, 9), X0 = A.position(w.re, w.im);
  num('centre of the Wannier state of band 3 at z = 0, relative to a cell', X0 - 9, R.wannier3_X0_minus_cell, 2e-4);
  num('the same from γ/2π (M = 400)', A.zak(3, 0, 400) / TAU, R.wannier3_X0_minus_cell, 2e-4);
  num('shift in one period, L = 100 mm, 21 cells', A.pumpRun().shift, R.pump3_shift_L100_21cells, 2e-3);
  num('shift in one period, L = 100 mm, long chain', A.pumpRun({ cells: 101, start: 49 }).shift, R.pump3_shift_L100_long, 2e-3);
  num('shift in one period, L = 400 mm, long chain', A.pumpRun({ L: 400, cells: 121, start: 59 }).shift, R.pump3_shift_L400_long, 2e-3);
  const rec = A.pumpRun().rec, nrm = rec[rec.length - 1].I.reduce((a, b) => a + b, 0);
  report(close(nrm, 1, 1e-6), 'the norm after the period is 1', nrm.toFixed(9));
  const edge = Math.max(...rec.map((r) => r.I[0] + r.I[1] + r.I[r.I.length - 1] + r.I[r.I.length - 2]));
  report(edge < 1e-6, 'no light reaches the ends of the chain of 21 cells', edge.toExponential(1));
}

console.log('1b. the models of Exercises 1 to 3 (app/js/workbook/lattice.js) against the independent numbers');
{
  const X = R.exercises, abs = (c) => Math.hypot(c[0], c[1]);
  // three waveguides
  list('three waveguides: E of the three supermodes', L.MODES3.map((m) => m.E), X.three_E, 1e-12);
  report(L.MODES3.every((m) => L.apply3(m.v).every((v, i) => close(v, m.E * m.v[i], 1e-12))), 'three waveguides: H·v = E·v for the three supermodes');
  list('three waveguides: weights of the supermodes in ψ = (1, 0, 0)', L.MODES3.map((m) => m.v[0] ** 2), X.three_weights_guide1, 1e-12);
  num('three waveguides: z at which all light is in waveguide 3', L.Z_CROSS, X.three_z_cross, 1e-12);
  list('three waveguides: the light at z = 1', L.coupler3(1), X.three_I_z1, 1e-12);
  list('three waveguides: the light at the crossing', L.coupler3(L.Z_CROSS), X.three_I_at_z_cross, 1e-12);
  // the chain
  const e20 = L.chainEig(20);
  num('chain of 20: lowest eigenvalue', e20.values[0], X.chain20_lowest, 1e-10);
  num('chain of 20: highest eigenvalue', e20.values[19], X.chain20_highest, 1e-10);
  num('chain of 19: lowest eigenvalue', L.chainEig(19).values[0], X.chain19_lowest, 1e-10);
  num('chain of 21: lowest eigenvalue', L.chainEig(21).values[0], X.chain21_lowest, 1e-10);
  num('ring of 20: lowest eigenvalue', L.ringLowest(20), X.ring20_lowest, 1e-10);
  list('chain of 20: the formula 2J·cos(nπ/21)', Array.from({ length: 20 }, (_, i) => L.chainExact(i + 1, 20)), X.chain20_formula, 1e-12);
  list('chain of 20: the eigenvalues are the formula', [...e20.values].reverse(), X.chain20_formula, 1e-10);
  list('chain of 20: |components| of the highest eigenvector', e20.vectors[19].map(Math.abs), X.chain20_top_abs, 1e-9);
  report(e20.vectors[19].every((v) => v * e20.vectors[19][0] > 0) && e20.vectors[0].every((v, i, a) => i === 0 || v * a[i - 1] < 0), 'chain of 20: highest eigenvector one sign, lowest eigenvector alternating signs');
  num('chain of 20: light in waveguide 10 at z = 1', L.spread(e20, 10, 1)[9], X.chain20_I10_z1, 1e-10);
  list('chain of 20: the light at z = 4', L.spread(e20, 10, 4), X.chain20_I_z4, 1e-9);
  num('two waveguides: the higher eigenvalue', L.chainEig(2).values[1], X.chain2_E[1], 1e-12);
  // one Runge–Kutta step
  const rk = L.rkStep();
  for (const k of ['k1', 'k2', 'k3', 'k4', 'sum', 'psi1', 'euler', 'exact']) list(`Runge–Kutta step: ${k}`, rk[k], X[`rk_${k}`], 1e-12);
  num('Runge–Kutta step: |ψ₁|', abs(rk.psi1), X.rk_abs_psi1, 1e-12);
  num('Runge–Kutta step: |ψ| after one Euler step', abs(rk.euler), X.rk_abs_euler, 1e-12);
  num('Runge–Kutta step with E·dz = 0.1: |ψ₁|', abs(L.rkStep(1, 0.1).psi1), X.rk_abs_step_x01, 1e-12);
  report(abs(L.rkStep(1, L.RK_LIMIT - 1e-3).psi1) < 1 && abs(L.rkStep(1, L.RK_LIMIT + 1e-3).psi1) > 1 && close(L.RK_LIMIT, X.rk_stability_limit, 1e-4), 'Runge–Kutta step: |ψ₁| ≤ 1 up to E·dz = 2√2', String(X.rk_stability_limit));
  const run = L.rkChain();
  num('41 waveguides, 20 steps of 0.1: light in waveguide 21', run.I[20], X.rk41_I21, 1e-9);
  num('41 waveguides, 20 steps of 0.1: sum of the light', run.norm, X.rk41_norm, 1e-9);
  num('the same with Euler steps: light in waveguide 21', run.euler[20], X.euler41_I21, 1e-9);
  num('the same with Euler steps: sum of the light', run.eulerNorm, X.euler41_norm, 1e-9);
  num('the exact value at z = 2', run.exact[20], X.exact41_I21_z2, 1e-9);
  num('the exact value at z = 1', L.spread(L.chainEig(41), 21, 1)[20], X.exact41_I21_z1, 1e-9);
  // a beam
  num('band: E(π/3)', L.band(Math.PI / 3), X.band_k_pi3, 1e-12);
  num('velocity at k = π/2', L.velocity(Math.PI / 2), X.velocity_k_pi2, 1e-12);
  const beam = L.beamRun(L.BEAM);
  num('beam: centre at z = 0', beam[0].x, X.beam_centre_z0, 1e-8);
  num('beam: centre at z = 5', beam[beam.length - 1].x, X.beam_centre_z5, 1e-7);
  const period = (2 * Math.PI) / L.BLOCH.F;
  num('Bloch oscillation: period 2π/F', period, X.bloch_period, 1e-12);
  num('Bloch oscillation: centre after half a period', L.beamRun({ ...L.BLOCH, zmax: period / 2, rows: 1 })[1].x, X.bloch_centre_half, 1e-7);
  num('Bloch oscillation: centre after one period', L.beamRun({ ...L.BLOCH, zmax: period, rows: 1 })[1].x, X.bloch_centre_full, 1e-7);
  num('Bloch oscillation: centre at z = 25', L.beamRun({ ...L.BLOCH, zmax: 25, rows: 1 })[1].x, X.bloch_centre_z25, 1e-7);
  report(L.BLOCH.zmax > 2 * period && L.BLOCH.zmax < 2.2 * period, 'the picture of the Bloch oscillation shows a little more than two periods', `${L.BLOCH.zmax} against ${(2 * period).toFixed(2)}`);
  // the SSH chain
  list('SSH chain, 20 waveguides, J₁ = 2, J₂ = 1: eigenvalues', L.sshEig(20, 2, 1).values, X.ssh20_21_E, 1e-9);
  num('the smallest positive one', L.smallestPositive(L.sshEig(20, 2, 1).values), X.ssh20_21_smallest_positive, 1e-9);
  list('SSH chain, 21 waveguides, J₁ = 2, J₂ = 1: eigenvalues', L.sshEig(21, 2, 1).values, X.ssh21_21_E, 1e-9);
  { const v = L.sshEig(21, 2, 1).vectors[10]; num('its eigenvector number 11: ψ₃/ψ₁', v[2] / v[0], X.ssh21_21_ratio_3_1, 1e-8); list('its absolute values', v.map(Math.abs), X.ssh21_21_zero_vector_abs, 1e-9); num('its part on waveguide 21', v[20] ** 2, X.ssh21_21_weight_guide21, 1e-9); }
  { const v = L.sshEig(21, 1, 2).vectors[10]; num('21 waveguides, J₁ = 1, J₂ = 2: ψ₃/ψ₁ of eigenvector 11', v[2] / v[0], X.ssh21_12_ratio_3_1, 1e-8); num('its part on waveguide 1', v[0] ** 2, X.ssh21_12_weight_guide1, 1e-9); }
  list('SSH chain, 20 waveguides, J₁ = 1, J₂ = 2: eigenvalues', L.sshEig(20, 1, 2).values, X.ssh20_12_E, 1e-9);
  num('the smallest positive one', L.smallestPositive(L.sshEig(20, 1, 2).values), X.ssh20_12_smallest_positive, 1e-9);
  // k-space
  list('|h(k)| at k = 0, π/2, π for J₁ = 2, J₂ = 1', [0, Math.PI / 2, Math.PI].map((k) => Math.hypot(...L.hSSH(k, 2, 1))), X.kspace_abs_h_21, 1e-12);
  num('lower eigenvalue of H(k) at k = 2π/3', -L.bandSSH((2 * Math.PI) / 3, 2, 1), X.kspace_lower_2pi3, 1e-12);
  list('edges of the upper band', [L.bandSSH(Math.PI, 2, 1), L.bandSSH(0, 2, 1)], X.kspace_band_21, 1e-12);
  // the Zak phase
  num('|⟨u(0)|u(π/2)⟩| for J₁ = 1, J₂ = 2', abs(L.overlap2(L.uLower(0, 1, 2), L.uLower(Math.PI / 2, 1, 2))), X.zak_overlap_abs_0_pi2, 1e-12);
  list('product of the four overlaps', L.zakSSH(1, 2, 0, 4).product, X.zak_product_M4, 1e-12);
  num('|γ|/π for J₁ = 1, J₂ = 2, M = 50', Math.abs(L.zakSSH(1, 2, 0, 50).gamma) / Math.PI, X.zak_gamma_over_pi_M50_12, 1e-9);
  num('γ/π for J₁ = 2, J₂ = 1, M = 50', L.zakSSH(2, 1, 0, 50).gamma / Math.PI, X.zak_gamma_over_pi_M50_21, 1e-9);
  num('three points: the product is 0', abs(L.zakSSH(1, 2, 0, 3).product), X.zak_product_M3_abs, 1e-12);
  // the on-site term
  list('21 waveguides, J₁ = 2, J₂ = 1, Δ = 0.5: eigenvalues', L.sshEig(21, 2, 1, 0.5).values, X.onsite21_E, 1e-9);
  num('its eigenvalue number 11', L.sshEig(21, 2, 1, 0.5).values[10], X.onsite21_mid, 1e-9);
  num('overlap of this eigenvector with the one at Δ = 0', L.dotAbs(L.sshEig(21, 2, 1, 0.5).vectors[10], L.sshEig(21, 2, 1).vectors[10]), X.onsite21_overlap_with_zero_state, 1e-9);
  num('upper band at k = π with Δ = 0.5', L.bandSSH(Math.PI, 2, 1, 0.5), X.onsite_band_pi, 1e-12);
  num('20 waveguides, J₁ = 1, J₂ = 2, Δ = 0.5: positive eigenvalue closest to 0', L.smallestPositive(L.sshEig(20, 1, 2, 0.5).values), X.onsite20_12_closest[1], 1e-9);
  num('γ/π with Δ = 0.5, J₁ = 1, J₂ = 2, M = 400', L.zakSSH(1, 2, 0.5, 400).gamma / Math.PI, X.onsite_gamma_over_pi_M400, 1e-9);
  num('the same with M = 50', L.zakSSH(1, 2, 0.5, 50).gamma / Math.PI, X.onsite_gamma_over_pi_M50, 1e-9);
  num('γ/π with Δ = 0.5, J₁ = 2, J₂ = 1, M = 400', L.zakSSH(2, 1, 0.5, 400).gamma / Math.PI, X.onsite_gamma_over_pi_M400_21, 1e-9);
}

console.log('1c. the model of Exercise 5 (app/js/workbook/bpm.js) against the independent numbers');
{
  const X = R.bpm;
  num('k₀ (1/μm)', B.K0, X.k0, 1e-12);
  num('Rayleigh length of the beam (μm)', B.rayleigh(), X.rayleigh_w5, 1e-10);
  num('phase per millimetre in the middle of a waveguide', 1000 * B.INDEX_RATE, X.index_rate_per_mm, 1e-10);
  { // the Fourier transform of the page against the definition of the discrete Fourier transform, and there and back
    const N = 64, re = Float64Array.from({ length: N }, (_, n) => Math.sin(0.3 * n * n) + 0.2 * n), im = Float64Array.from({ length: N }, (_, n) => Math.cos(1.7 * n)), fr = Float64Array.from(re), fi = Float64Array.from(im);
    B.fft(fr, fi); let worst = 0;
    for (let k = 0; k < N; k++) { let sr = 0, si = 0; for (let n = 0; n < N; n++) { const a = (-TAU * k * n) / N; sr += re[n] * Math.cos(a) - im[n] * Math.sin(a); si += re[n] * Math.sin(a) + im[n] * Math.cos(a); } worst = Math.max(worst, Math.hypot(fr[k] - sr, fi[k] - si)); }
    B.fft(fr, fi, true); let back = 0; for (let n = 0; n < N; n++) back = Math.max(back, Math.hypot(fr[n] - re[n], fi[n] - im[n]));
    report(worst < 1e-10 && back < 1e-12, 'the Fourier transform of the page is the discrete Fourier transform, and its inverse brings the numbers back', `${worst.toExponential(1)}, ${back.toExponential(1)}`);
  }
  num('beam in glass: |ψ(0)|² after 500 μm, from the steps', B.peakAfter(500), X.peak_500, 1e-10);
  num('the same from the formula', B.peakFormula(500), X.peak_500_formula, 1e-12);
  num('width after 1 mm from the formula (μm)', B.widthAt(1000), X.width_1000_formula, 1e-10);
  list('the usual mistakes of the diffraction step: no n₀ in k₀, no 2π in q, no 2 in 2k₀, a wider start', [B.peakAfter(500, { k0: TAU / B.LAMBDA }), B.peakAfter(500, { qScale: 1 / TAU }), B.peakAfter(500, { half: true }), B.peakAfter(500, { w0: B.W0 * Math.SQRT2 })], [X.peak_500_k0_without_n0, X.peak_500_q_without_2pi, X.peak_500_without_2, X.peak_500_w0_as_sigma], 1e-9);
  list('one waveguide: light within 10 μm at 1, 2, 3, 5 mm', [1000, 2000, 3000, 5000].map((z) => B.heldAt(z)), ['1', '2', '3', '5'].map((k) => X.held_mm[k]), 1e-9);
  list('the usual mistakes of the index step: wrong sign, no index step, k₀ in place of k₀/n₀', [B.heldAt(2000, { sign: -1 }), B.heldAt(2000, { noIndex: true }), B.heldAt(2000, { noN0: true })], [X.held_2000_wrong_sign, X.held_2000_no_index, X.held_2000_without_n0], 1e-9);
  num('one waveguide: turn of ψ(0) from 2 mm to 2.5 mm (rad)', B.phaseGain(2000, 2500), X.phase_2000_2500, 1e-9);
  num('the same from 2 mm to 3 mm', B.phaseGain(2000, 3000), X.phase_2000_3000, 1e-9);
  num('the same with k₀ in place of k₀/n₀', B.phaseGain(2000, 2500, { noN0: true }), X.phase_2000_2500_without_n0, 1e-9);
  num('eigenvalue of the mode (1/mm): integration outward against the matrix on the grid', 1000 * B.modeE(), X.mode_E_per_mm, 2e-5);
  num('κ of the mode (1/μm)', B.kappa(), X.kappa, 2e-6);
  report(X.second_E_per_mm > 0 && X.overlap2_beam_mode > 0.96 && X.overlap2_beam_mode < 0.98, 'the waveguide holds one mode only, and the beam of 5 μm puts 97 % of its light into it', `${X.second_E_per_mm}, ${X.overlap2_beam_mode}`);
  num('two waveguides, s = 17.25 μm: light on the right at 5 mm', B.rightAt(5000), X.right_5000_s1725, 1e-9);
  list('the same at 3 and 10 mm', [B.rightAt(3000), B.rightAt(10000)], [X.right_mm_s1725['3'], X.right_mm_s1725['10']], 1e-9);
  list('the usual mistakes: only the left waveguide, the beam at x = 0, waveguides at ±s', [B.rightAt(5000, 17.25, { only: 'left' }), B.rightAt(5000, 17.25, { start: 0 }), B.rightAt(5000, 34.5)], [X.right_5000_only_left_waveguide, X.right_5000_beam_at_0, X.right_5000_waveguides_at_plus_minus_s], 1e-9);
  for (const s of [15, 16.25, 17.25, 18, 18.25]) {
    num(`s = ${s} μm: distance at which half of the light is on the right (μm)`, B.halfDistance(s), X.half_distance[String(s)], 1e-6);
    num(`s = ${s} μm: J from this distance (1/mm)`, B.J(s), X.J_per_mm[String(s)], 1e-9);
    num(`s = ${s} μm: J from the two supermodes, integration outward against the matrix on the grid`, B.exactJ(s), X.exact_J_per_mm[String(s)], 2e-5);
    report(Math.abs(B.J(s) / B.exactJ(s) - 1) < 0.006 && Math.abs(B.J(s) / B.law(s) - 1) < 0.014 && close(B.law(s), X.law_per_mm[String(s)], 1e-12), `s = ${s} μm: J of the steps, J of the supermodes and the measured coupling agree`, `${B.J(s).toFixed(5)}, ${B.exactJ(s).toFixed(5)}, ${B.law(s).toFixed(5)}`);
  }
  for (const s of [15, 17.25, 18]) num(`s = ${s} μm: the first whole step with half of the light on the right (μm)`, B.halfStep(s), X.half_step[String(s)], 1e-9);
  num('decay constant from the couplings at 15 and 18 μm (1/μm)', Math.log(B.J(15) / B.J(18)) / 3, X.decay_from_15_18, 1e-9);
  num('distance of the largest transfer, s = 17.25 μm (μm)', B.fullDistance(), X.full_distance_1725, 1e-9);
  num('half distance with steps of 20 μm (μm)', B.halfDistance(17.25, { dz: 20 }), X.half_distance_1725_dz20, 1e-6);
  // two waveguides with different index contrasts, and the SSH chain of eleven waveguides
  list('eigenvalue of the mode for the index contrasts 2.35 and 2.45 · 10⁻³ (1/mm)', [B.SSH.low, B.SSH.high].map((d) => 1000 * B.modeE(d)), X.mode_E_per_mm_low_high, 2e-5);
  num('two unequal waveguides: the largest part of the light on the right', B.detunedMax(B.SSH.low, B.SSH.high).most, X.detuned_max, 1e-9);
  num('the distance at which it is reached (μm)', B.detunedMax(B.SSH.low, B.SSH.high).z, X.detuned_max_at, 1e-9);
  num('the same with the two index contrasts exchanged', B.detunedMax(B.SSH.high, B.SSH.low).most, X.detuned_max_reversed, 1e-9);
  report(Math.abs(X.detuned_two_numbers - X.detuned_max) < 0.006, 'two complex numbers with J and ±Δ give the same largest part, J²/(J² + Δ²)', `${X.detuned_two_numbers.toFixed(4)} against ${X.detuned_max.toFixed(4)}`);
  list('positions of the eleven waveguides (μm)', B.sshPositions(), X.ssh_positions, 1e-12);
  list('SSH chain, start in waveguide 1: the light in each waveguide at 35 mm', B.sshRun(), X.ssh_light_per_waveguide_35mm, 1e-9);
  num('the light in waveguide 1 as the question counts it (x < −73.5 μm)', B.sshLight().first, X.ssh_first_35mm, 1e-9);
  num('start in waveguide 11: the light in waveguide 11 (x > 75 μm)', B.sshLight({ start: 11 }).last, X.ssh_last_35mm_start11, 1e-9);
  list('the usual mistakes: equal distances, the short distance first, the beam in waveguide 2', [B.sshLight({ first: 16.5, second: 16.5 }).first, B.sshLight({ first: 15, second: 18 }).first, B.sshLight({ start: 2 }).first], [X.ssh_first_35mm_equal_distances, X.ssh_first_35mm_strong_first, X.ssh_first_35mm_start2], 1e-9);
  num('SSH chain with the on-site term: the light in waveguide 1 at 35 mm', B.sshLight({ dn: B.onsite() }).first, X.ssh_onsite_first_35mm, 1e-9);
  num('the same with the two index contrasts exchanged', B.sshLight({ dn: B.onsite(B.SSH.high, B.SSH.low) }).first, X.ssh_onsite_first_35mm_reversed, 1e-9);
  num('the state with E = 0 of the 11 × 11 matrix with the two couplings: ψ₃/ψ₁', B.edgeRatio(), X.ssh_matrix_edge_ratio, 1e-9);
  num('its part in waveguide 1', B.edgeWeight(), X.ssh_matrix_edge_weight, 1e-9);
  report(Math.abs(X.ssh_matrix_edge_E) < 1e-12 && Math.abs(X.ssh_matrix_first_35mm - X.ssh_first_35mm) < 0.02 && Math.abs(X.ssh_matrix_first_mean_20_60mm - X.ssh_matrix_edge_weight ** 2) < 0.03, 'the 11 × 11 matrix with these couplings keeps as much light in waveguide 1 as the beam propagation', `matrix ${X.ssh_matrix_first_35mm.toFixed(3)}, beam propagation ${X.ssh_first_35mm.toFixed(3)}, weight² ${(X.ssh_matrix_edge_weight ** 2).toFixed(3)}`);
  report(Math.abs(X.ssh_first_35mm_diffraction_first - X.ssh_first_35mm) < 0.004 && Math.abs(X.ssh_first_35mm_dz2 - X.ssh_first_35mm) < 0.004 && Math.abs(X.ssh_onsite_first_35mm_diffraction_first - X.ssh_onsite_first_35mm) < 0.004 && Math.abs(X.detuned_max_diffraction_first - X.detuned_max) < 0.003 && Math.abs(X.detuned_max_reversed - X.detuned_max) < 0.004, 'the chain and the unequal pair: the other order of a step, a step of 2 μm and exchanged waveguides stay inside a third of the tolerance');
  // what a student's program may do differently without being wrong: the other order of the two parts of a step, a smaller step
  report(Math.abs(X.half_distance_1725_diffraction_first - X.half_distance['17.25']) < 10 && Math.abs(X.half_distance_1725_dz2 - X.half_distance['17.25']) < 10 && Math.abs(X.held_2000_diffraction_first - X.held_2000) < 0.001 && Math.abs(X.held_2000_dz2 - X.held_2000) < 0.001 && Math.abs(X.phase_2000_2500_diffraction_first - X.phase_2000_2500) < 0.004 && Math.abs(X.phase_2000_2500_dz2 - X.phase_2000_2500) < 0.004 && Math.abs(X.right_5000_s1725_diffraction_first - X.right_5000_s1725) < 0.002, 'the other order of the two halves of a step and a step of 2 μm change the asked numbers by less than a third of their tolerance');
}

console.log('1d. the round waveguides of Exercise 5 (app/js/workbook/bpm2.js) against the independent numbers');
{
  const X = R.bpm2, K = B2.KNOWN2, g = B2.grid2(), one = B2.discs(g, [[0, 0]]), all = (o) => B2.count(B2.discs(g, [[0, 0]], o));
  { // the Fourier transform in two directions against its definition (all of a 16 × 16 grid, 200 of the 4096 numbers of the page's grid), and there and back
    let worst = 0, back = 0;
    for (const N of [16, 64]) {
      const M = N * N, re = Float64Array.from({ length: M }, (_, n) => Math.sin(0.3 * n * n) + 0.001 * n), im = Float64Array.from({ length: M }, (_, n) => Math.cos(1.7 * n)), fr = Float64Array.from(re), fi = Float64Array.from(im);
      B2.fft2(fr, fi, N);
      for (let m = 0; m < M; m += N === 16 ? 1 : 21) { const kx = m % N, ky = (m - kx) / N; let sr = 0, si = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = (-TAU * (kx * x + ky * y)) / N, j = y * N + x; sr += re[j] * Math.cos(a) - im[j] * Math.sin(a); si += re[j] * Math.sin(a) + im[j] * Math.cos(a); } worst = Math.max(worst, Math.hypot(fr[m] - sr, fi[m] - si)); }
      B2.fft2(fr, fi, N, true); for (let n = 0; n < M; n++) back = Math.max(back, Math.hypot(fr[n] - re[n], fi[n] - im[n]));
    }
    report(worst < 1e-9 && back < 1e-12, 'the Fourier transform in two directions is the discrete one (row index y, column index x), and its inverse brings the numbers back', `${worst.toExponential(1)}, ${back.toExponential(1)}`);
  }
  report(g.N === 64 && g.x[0] === -32 && g.x[63] === 31 && g.N * g.N === X.grid_points, 'the grid: 64 × 64 points, x and y from −32 μm to 31 μm');
  num('grid points of one round waveguide', B2.count(one), X.points, 0);
  list('grid points in the rows y = −3 … 4 μm', [-3, -2, -1, 0, 1, 2, 3, 4].map((y) => B2.rowCount(y)), [-3, -2, -1, 0, 1, 2, 3, 4].map((y) => X.points_per_row[String(y)]), 0);
  list('the usual mistakes of the index grid: < in place of ≤, a square, r as the diameter, two waveguides', [all({ strict: true }), all({ square: true }), all({ r: B2.R / 2 }), B2.count(B2.discs(g, [[-8, 0], [8, 0]]))], [X.points_strict, X.points_square, X.points_radius_as_diameter, X.points_two], 0);
  list('the area of the circle and the length of the row y = 2 μm inside it', [PI * B2.R ** 2, 2 * Math.sqrt(B2.R ** 2 - 4)], [X.circle_area, X.chord_y2], 1e-12);
  num('beam in glass: |ψ(0, 0)|² after 200 μm, from the steps', B2.peak2After(200), X.peak_200, 1e-10);
  num('the same from the formula', B2.peak2Formula(200), X.peak_200_formula, 1e-12);
  list('the same after 400 and 500 μm', [B2.peak2After(400), B2.peak2After(500)], [X.peak_400, X.peak_500], 1e-10);
  list('the usual mistakes of the diffraction step: one direction, no n₀ in k₀, no 2π in q, no 2 in 2k₀, a wider start', [B2.peak2After(200, { oneDirection: true }), B2.peak2After(200, { k0: TAU / B.LAMBDA }), B2.peak2After(200, { qScale: 1 / TAU }), B2.peak2After(200, { half: true }), B2.peak2After(200, { w0: B.W0 * Math.SQRT2 })], [X.peak_200_one_direction, X.peak_200_k0_without_n0, X.peak_200_q_without_2pi, X.peak_200_without_2, X.peak_200_w0_as_sigma], 1e-9);
  report(close(X.peak_200_abs_not_squared, X.peak_200_one_direction, 1e-9) && X.peak_200_fft_of_one_axis.every((v) => close(v, X.peak_200_one_direction, 1e-9)) && close(X.peak_200_without_2, X.peak_400, 1e-12), '|ψ| in place of |ψ|², and a transform along one axis only, give the value of "one direction"; no 2 in 2k₀ is the value after 400 μm');
  list('one round waveguide: the light on its 29 points at 1, 2, 3, 4, 5 mm', [1000, 2000, 3000, 4000, 5000].map((z) => B2.inside2At(z)), ['1', '2', '3', '4', '5'].map((k) => X.inside_mm[k]), 1e-9);
  list('the usual mistakes of the index step: wrong sign, no index step, k₀ in place of k₀/n₀', [B2.inside2At(2000, { sign: -1 }), B2.inside2At(2000, { noIndex: true }), B2.inside2At(2000, { noN0: true })], [X.inside_2000_wrong_sign, X.inside_2000_no_index, X.inside_2000_without_n0], 1e-9);
  list('the usual mistakes of the index grid in the run: < in place of ≤, a square, r as the diameter', [B2.inside2At(2000, { strict: true }), B2.inside2At(2000, { square: true }), B2.inside2At(2000, { r: B2.R / 2 })], [X.inside_2000_strict, X.inside_2000_square, X.inside_2000_radius_as_diameter], 1e-9);
  { const f = B2.guide2Run().field; let a = 0, b = 0; for (let iy = 0; iy < g.N; iy++) for (let ix = 0; ix < g.N; ix++) { const v = f[iy * g.N + ix]; a += v; if (g.x[ix] ** 2 + g.x[iy] ** 2 < 100) b += v; }
    num('the light within 10 μm of the centre at 2 mm, from the field that the picture shows', b / a, X.within_10_at_2000, 1e-6); }
  { const r = B2.guide2Run(2500), a = Math.round(2000 / r.dz), b = Math.round(2500 / r.dz); num('turn of ψ(0, 0) from 2 mm to 2.5 mm (rad)', Math.atan2(r.im[b] * r.re[a] - r.re[b] * r.im[a], r.re[b] * r.re[a] + r.im[b] * r.im[a]), X.phase_2000_2500, 1e-9); }
  list('the mode that the page states: eigenvalue (1/mm), κ (1/μm), its part on the 29 points', [1000 * B2.MODE2.E, B2.MODE2.kappa, B2.MODE2.inside], [X.mode_E_per_mm, X.kappa, X.mode_part_inside], 5e-5);
  report(close(Math.sqrt(2 * B.K0 * Math.abs(X.mode_E_per_mm) / 1000), X.kappa, 1e-9) && X.second_E_per_mm > 0 && X.third_E_per_mm > 0 && X.overlap2_beam_mode > 0.94 && X.overlap2_beam_mode < 0.96, 'κ = √(2k₀|E₀|); one waveguide holds one mode and the coupler two; the beam of 5 μm puts 95 % of its light into the mode', `${X.second_E_per_mm.toFixed(4)}, ${X.third_E_per_mm.toFixed(4)}, ${X.overlap2_beam_mode.toFixed(4)}`);
  list('the coupler, s = 16 μm: the light at x ≥ 0 at 1, 2, 3, 4, 5, 10 mm', [1000, 2000, 3000, 4000, 5000, 10000].map((z) => B2.right2At(z)), ['1', '2', '3', '4', '5', '10'].map((k) => X.right_mm[k]), 1e-9);
  list('the usual mistakes at 3 mm: only the left waveguide, only the right one, the beam at x = 0, the beam on the right, waveguides at ±16 μm, < in place of ≤', [B2.right2At(3000, 16, { only: 'left' }), B2.right2At(3000, 16, { only: 'right' }), B2.right2At(3000, 16, { start: 0 }), B2.right2At(3000, 16, { start: 8 }), B2.right2At(3000, 32), B2.right2At(3000, 16, { strict: true })], [X.right_3000_only_left_waveguide, X.right_3000_only_right_waveguide, X.right_3000_beam_at_0, X.right_3000_beam_right, X.right_3000_waveguides_at_plus_minus_s, X.right_3000_strict], 1e-9);
  num('distance at which half of the light is on the right (μm)', B2.half2Distance(), X.half_distance, 1e-6);
  num('the first whole step with half of the light on the right (μm)', B2.half2Step(), X.half_step, 1e-9);
  num('the light on the right at this step', B2.right2At(B2.half2Step()), X.right_at_half_step, 1e-9);
  num('J from this distance (1/mm)', B2.J2(), X.J_per_mm, 1e-9);
  num('distance of the largest transfer up to 12 mm (μm)', B2.full2Distance(), X.full_distance, 1e-9);
  num('the light on the right there', B2.right2At(B2.full2Distance()), X.right_max, 1e-9);
  num('half distance with steps of 10 μm (μm)', B2.half2Distance(16, { dz: 10 }), X.half_distance_dz10, 1e-6);
  num('half distance with the diffraction step first (μm)', B2.half2Distance(16, { order: 'diffraction-first' }), X.half_distance_diffraction_first, 1e-6);
  num('s = 18 μm: half distance (μm)', B2.half2Distance(18), X.s18.half_distance, 1e-6);
  num('s = 18 μm: J (1/mm)', B2.J2(18), X.s18.J_per_mm, 1e-9);
  report(Math.abs(X.J_per_mm / X.exact_J_per_mm - 1) < 0.003 && Math.abs(X.s18.J_per_mm / X.s18.exact_J_per_mm - 1) < 0.003 && close(B.law(16), X.law_per_mm, 1e-12) && close(B.law(18), X.s18.law_per_mm, 1e-12) && Math.abs(X.J_per_mm / X.law_per_mm - 1) < 0.03 && Math.abs(X.s18.J_per_mm / X.s18.law_per_mm - 1) < 0.04, 'J of the steps agrees with J of the two supermodes (the 4096 × 4096 matrix) within 0.3 %, and with the measured coupling within 3 % (16 μm) and 4 % (18 μm)', `${X.J_per_mm.toFixed(5)}, ${X.exact_J_per_mm.toFixed(5)}, ${X.law_per_mm.toFixed(5)}; ${X.s18.J_per_mm.toFixed(5)}, ${X.s18.exact_J_per_mm.toFixed(5)}, ${X.s18.law_per_mm.toFixed(5)}`);
  // the numbers that the page states in place of a run of each mistake: they are the reference numbers, rounded
  for (const [name, ref, tol] of [['oneDirection', X.peak_200_one_direction, 5e-5], ['peakWithoutN0', X.peak_200_k0_without_n0, 5e-5], ['peakWithout2pi', X.peak_200_q_without_2pi, 5e-5], ['peakWithout2', X.peak_200_without_2, 5e-5], ['peakWide', X.peak_200_w0_as_sigma, 5e-5], ['peak500', X.peak_500, 5e-5],
    ['insideWrongSign', X.inside_2000_wrong_sign, 5e-5], ['insideNoIndex', X.inside_2000_no_index, 5e-5], ['insideWithoutN0', X.inside_2000_without_n0, 5e-5], ['insideStrict', X.inside_2000_strict, 5e-5], ['insideSquare', X.inside_2000_square, 5e-5], ['within10', X.within_10_at_2000, 5e-5],
    ['rightOnlyLeft', X.right_3000_only_left_waveguide, 5e-5], ['rightOnlyRight', X.right_3000_only_right_waveguide, 5e-5], ['rightBeamAt0', X.right_3000_beam_at_0, 5e-5], ['rightBeamRight', X.right_3000_beam_right, 5e-5], ['rightTwiceAsFar', X.right_3000_waveguides_at_plus_minus_s, 5e-5], ['rightStrict', X.right_3000_strict, 5e-5],
    ['halfDz10', X.half_distance_dz10, 0.05], ['full', X.full_distance, 1e-9],
    ['pointsFineGrid', X.points_dx_half, 0], ['pointsMatrixProduct', X.points_matrix_product, 0], ['peakRisingQ', X.peak_200_q_in_rising_order, 5e-5], ['strip10', X.strip_10_at_2000, 5e-5], ['insideDeeper', X.inside_2000_dn0_of_the_parts_before, 5e-5], ['insideTenTimes', X.inside_2000_dn0_ten_times, 5e-5],
    ['insideNotRestarted', X.inside_2000_after_200_of_glass, 5e-5], ['rightBeamBetween', X.right_3000_waveguides_at_plus_minus_s_beam_at_minus_8, 5e-5], ['halfStrictRight', X.half_distance_x_gt_0, 0.05], ['halfSteps', X.half_steps, 0]]) num(`stated value "${name}"`, K[name], ref, tol);
  report(Object.keys(K).length === 30, 'every stated value is compared with its reference', String(Object.keys(K).length));
  // more mistakes that the page names, as far as the model of the page can make them
  list('other index contrasts at 2 mm: 2.4·10⁻³ of the parts before, 1, 2, and 2·10⁻²', [2.4e-3, 1, 2, 2e-2].map((dn) => B2.inside2At(2000, { dn })), [X.inside_2000_dn0_of_the_parts_before, X.inside_2000_dn_1, X.inside_2000_dn_2, X.inside_2000_dn0_ten_times], 1e-9);
  report(X.inside_2000_dn_1 < 0.02 && X.inside_2000_dn_2 < 0.02 && X.inside_2000_radius_as_diameter < 0.02 && X.inside_2000_wrong_sign < 0.02, 'Δn = 1, Δn₀ = 2, a wrong sign and r taken as the diameter all leave less than 0.02 of the light on the waveguide: one hint for them');
  num('waveguides at ±16 μm with the beam at −8 μm: the light at x ≥ 0 after 3 mm', B2.right2At(3000, 32, { start: -8 }), X.right_3000_waveguides_at_plus_minus_s_beam_at_minus_8, 1e-9);
  { const f = B2.guide2Run().field; let a = 0, b = 0; for (let iy = 0; iy < g.N; iy++) for (let ix = 0; ix < g.N; ix++) { const v = f[iy * g.N + ix]; a += v; if (Math.abs(g.x[ix]) < 10) b += v; }
    num('the light at |x| < 10 μm at 2 mm, from the field that the picture shows', b / a, X.strip_10_at_2000, 1e-6); }
  report(close(B2.peak2After(100), X.peak_100, 1e-10) && close(X.peak_100, X.peak_200_w0_as_sigma, 1e-9), 'the wider beam at 200 μm gives the number of the right beam at 100 μm', `${X.peak_100}`);
  report(Math.abs(X.right_3000_x_gt_0 - X.right_3000) < 0.006 && Math.abs(X.half_distance_x_gt_0 - X.half_distance) > 30 + 15 && Math.abs(X.half_step_x_gt_0 - 1000 * K.halfStrictRight / 1000) < 15 && X.column_x_0_at_half_step < 0.01 && close((X.half_distance_x_gt_0 - X.half_distance) / 1000, 0.05, 0.005), 'x > 0 in place of x ≥ 0: inside the tolerance at 3 mm, but the half distance moves by 0.05 mm, since the column x = 0 holds 0.8 % of the light', `${X.right_3000_x_gt_0.toFixed(4)}, ${X.half_distance_x_gt_0.toFixed(1)}, ${X.column_x_0_at_half_step.toFixed(4)}`);
  // the tail of the mode: the Bessel function K₀(κρ), which is e^{−κρ}/√ρ far out
  num('the mode at 16 μm against its centre, as the page states it', B2.MODE2.at16, X.mode_along_x['16'], 5e-5);
  report(close(X.mode_ratio_16_to_8, X.mode_ratio_16_to_8_bessel, 1e-3) && close(X.mode_ratio_16_to_8, X.mode_ratio_16_to_8_exp_over_root, 0.005) && X.mode_ratio_16_to_8_exp - X.mode_ratio_16_to_8 > 0.04 && X.mode_1_over_e_distances_from_rim.every((d) => d > 3 && d < 4.25) && 1 / X.kappa > 4.7, 'from 8 to 16 μm the mode falls as K₀(κρ) (e^{−κρ}/√ρ within 3 %), faster than e^{−κρ}; from the rim it falls to 1/e every 3.2 to 4.2 μm, never as slowly as 1/κ = 4.7 μm', `${X.mode_ratio_16_to_8.toFixed(4)}, ${X.mode_ratio_16_to_8_bessel.toFixed(4)}, ${X.mode_ratio_16_to_8_exp_over_root.toFixed(4)}, ${X.mode_ratio_16_to_8_exp.toFixed(4)}; ${X.mode_1_over_e_distances_from_rim.map((d) => d.toFixed(2)).join(' ')}`);
  // what a student's program may do differently without being wrong: the other order of the two parts of a step, a smaller step, whole steps only
  report([X.inside_2000_diffraction_first, X.inside_2000_dz2, X.inside_2000_dz1].every((v) => Math.abs(v - X.inside_2000) < 0.008 / 3) && [X.right_3000_diffraction_first, X.right_3000_dz2].every((v) => Math.abs(v - X.right_3000) < 0.006 / 3)
    && [X.half_distance_diffraction_first, X.half_step_diffraction_first, X.half_distance_dz2, X.half_distance_dz1, X.half_step].every((v) => Math.abs(v - X.half_distance) < 30 / 3) && [X.J_from_half_step_per_mm, (PI * 1000) / (4 * X.half_step_diffraction_first), (PI * 1000) / (4 * X.half_distance_dz2)].every((v) => Math.abs(v - X.J_per_mm) < 0.0008 / 3)
    && close(X.peak_200_four_steps_of_50, X.peak_200, 1e-12), 'the other order of a step, steps of 2 μm or 1 μm and a stop at a whole step stay inside a third of the tolerances; in glass the size of the step does not matter');
  report(Math.abs(X.half_distance_dz10 / X.half_distance - 1) > 0.05 && Math.abs(X.half_distance_dz10 - X.half_distance) > 10 * 30 && Math.abs(X.half_distance_dz20 / X.half_distance - 1) > 0.09, 'steps of 10 μm or 20 μm are too long for the round waveguides: the half distance is wrong by 6 % and by 10 %', `${X.half_distance_dz10.toFixed(1)}, ${X.half_distance_dz20.toFixed(1)}`);
  // the longest step: the phase of the diffraction step must stay below 2π for q_x = q_y = π/dx
  { const limit = (2 * B.K0 * g.dx ** 2) / PI, by = X.half_distance_by_dz, off = (dz) => Math.abs(by[dz] / X.half_distance_dz1 - 1);
    num('the longest step that the grid allows, 2k₀·dx²/π (μm)', limit, X.dz_limit, 1e-12);
    report(close(((PI / g.dx) ** 2 * 2 * limit) / (2 * B.K0), TAU, 1e-12) && B.DZ < limit && 10 > limit && close(X.dz_limit_dx_half, limit / 4, 1e-12), 'at this step the phase of the diffraction step is 2π for q_x = q_y = π/dx; 5 μm is below it and 10 μm above; half the dx allows a quarter of it');
    report([X.half_distance_dz2, X.half_distance, by['4.0'], by['5.5']].every((v) => Math.abs(v / X.half_distance_dz1 - 1) < 0.0005) && off('5.8') > 0.005 && off('6.0') > 0.05 && off('7.0') > 0.01 && Math.abs(X.half_distance_dz10 / X.half_distance_dz1 - 1) > 0.05, 'below this limit the half distance does not depend on the step (0.05 %); above it, it is wrong by up to 6 %', ['4.0', '5.5', '5.8', '6.0', '6.5', '7.0', '8.0'].map((d) => `${d}: ${(100 * (by[d] / X.half_distance_dz1 - 1)).toFixed(2)} %`).join(', '));
    const fine = X.other_grids_J16_per_mm; report(Math.abs(fine['128 points, dx 0.5, dz 1.4'] / fine['128 points, dx 0.5, dz 1'] - 1) < 0.0005 && Math.abs(fine['128 points, dx 0.5, dz 2'] / fine['128 points, dx 0.5, dz 1'] - 1) > 0.003, 'the same on the grid with dx = 0.5 μm (limit 1.46 μm): steps of 1 and 1.4 μm agree, 2 μm is off by 0.5 %'); }
  report(X.points_grid_between === 32 && X.points_linspace === 32 && X.points_dx_half === 113, 'a grid whose points lie between the whole micrometres (x = −31.5 … 31.5, or 64 values from −32 to +32) has 32 points in the circle', `${X.points_grid_between}, ${X.points_linspace}`);
}

console.log('2. every question');
const PARTS = ALL_PARTS;
const spell = (v, d) => { const s = v.toFixed(d); return [s, s.replace('-', '−'), s.replace('.', ','), ` ${s} `]; };
for (const p of PARTS) {
  let q = 0;
  for (const s of p.steps) {
    if (s.type === 'info') { report(typeof s.title === 'string' && typeof s.html === 'string' && typeof s.pic === 'function', `${p.id}: card "${s.title}"`); continue; }
    q++;
    const name = `${p.id} ${q}`;
    report(typeof s.hint === 'string' && s.hint.length > 0 && val(s.after).length > 0 && typeof s.pic === 'function' && typeof s.pic(false) === 'object' && typeof s.pic(true) === 'object', `${name}: has a hint, a line for the right answer and a picture`);
    if (s.type === 'choice') {
      report(s.options.includes(s.ref) && judge(s, [s.ref]).state === 'right' && s.options.filter((o) => o !== s.ref).every((o) => judge(s, [o]).state === 'wrong'), `${name}: only the button "${s.ref}" is right`);
    } else if (s.type === 'complex') {
      const { re, im } = s.ref;
      report(judge(s, [String(re), String(im)]).state === 'right' && judge(s, [String(re).replace('-', '−'), String(im).replace('-', '−')]).state === 'right', `${name}: ${re} + ${im}·i is right`);
      report(judge(s, [String(re + 1), String(im)]).state === 'wrong' && judge(s, ['', '']).state === 'empty' && judge(s, ['x', '1']).state === 'unreadable', `${name}: another number is wrong, an empty field and letters are told`);
      if (re !== im) report(/exchanged/.test(judge(s, [String(im), String(re)]).text || ''), `${name}: exchanged parts get their own hint`);
    } else {
      const ref = val(s.ref), d = Math.max(0, Math.ceil(-Math.log10(s.tol)) + 1);
      report(Number.isFinite(ref) && s.tol > 0, `${name}: the reference is a number`, String(ref));
      report(spell(ref, d).every((t) => judge(s, [t]).state === 'right'), `${name}: ${ref.toFixed(d)} is right, also with − (U+2212), a decimal comma, spaces`);
      const digits = Math.max(0, Math.ceil(-Math.log10(s.tol)));              // as many decimals as the tolerance asks for
      report(judge(s, [ref.toFixed(digits)]).state === 'right', `${name}: rounded to ${digits} decimals it is still right`, ref.toFixed(digits));
      if (s.ph) { const shown = (s.ph.split('.')[1] || '').length; report(judge(s, [ref.toFixed(shown)]).state === 'right', `${name}: with the ${shown} decimals that the empty field shows (${s.ph}) the answer is right`, ref.toFixed(shown)); }
      report(judge(s, [(ref + 6 * s.tol).toFixed(d + 1)]).state === 'wrong' && judge(s, [(ref - 6 * s.tol).toFixed(d + 1)]).state === 'wrong', `${name}: six tolerances away is wrong`);
      report(judge(s, ['']).state === 'empty' && judge(s, ['abc']).state === 'unreadable' && judge(s, ['1..2']).state === 'unreadable', `${name}: an empty field and letters are told`);
      {                                             // the right number with one decimal less than the field needs: right, or asked for more decimals, never a misleading hint
        const need = neededDecimals(s), isWrongRef = (v) => (s.wrongs || []).some((k) => Math.abs(v - val(k.ref)) < 1e-9);
        if (need >= 1) { const t = ref.toFixed(need - 1), r = judge(s, [t]); report(r.state === 'right' || r.state === 'short' || isWrongRef(Number(t)), `${name}: ${t} (one decimal too few) is right or is asked for ${need} decimals`, r.state); }
      }
      if (s.unit === 'π') report(judge(s, [`${ref.toFixed(d)}pi`]).state === 'right' && judge(s, [`${ref.toFixed(d)} π`]).state === 'right', `${name}: "${ref.toFixed(d)}pi" in a field with the unit π is read as ${ref.toFixed(d)}`);
      if (s.unit === '°') report(judge(s, [`${ref.toFixed(d)}°`]).state === 'right', `${name}: "${ref.toFixed(d)}°" is read`);
      if (s.mod) {
        const other = ref > 0 ? ref - s.mod : ref + s.mod;
        report(judge(s, [other.toFixed(d)]).state === 'right', `${name}: the same phase one full turn away (${other.toFixed(d)}) is right`);
        report(/between/.test(judge(s, [(Math.abs(ref) > 0.02 ? ref * 180 : 180).toFixed(1)]).text || ''), `${name}: a phase typed in degrees is told`);
      }
      for (const k of s.wrongs || []) {
        const w = val(k.ref), r = judge(s, [w.toFixed(d + 1)]);
        if (s.mod && Math.abs(w) > s.mod) { report(r.state === 'wrong', `${name}: ${w.toFixed(d)} is wrong (outside one turn)`); continue; }
        report(r.state === 'wrong' && r.text === k.text, `${name}: ${w.toFixed(d)} → "${k.text.slice(0, 60)}…"`);
        { let dist = w - ref; if (s.mod) dist -= s.mod * Math.round(dist / s.mod); report(Math.abs(dist) > s.tol + (k.tol ?? s.tol), `${name}: the wrong value ${w.toFixed(d)} is not inside the tolerance of the right one`, Math.abs(dist).toFixed(4)); }
      }
    }
  }
  report(q === questions(p) && q >= 4 && q <= 10, `${p.id}: ${q} questions`);
  report(p.steps[0].title.includes(`${WORDS[q]} small questions`), `${p.id}: the first card names the number of questions (${WORDS[q]})`, p.steps[0].title);
  report(typeof p.title === 'string' && p.title.length > 2 && typeof p.draw === 'function' && /^[a-z0-9]+$/.test(p.id), `${p.id}: has a title, an address and pictures`);
  report(p.steps[0].type === 'info' && p.steps[p.steps.length - 1].type === 'info' && p.steps[p.steps.length - 1].end === true, `${p.id}: starts and ends with a card`);
}
// what the usual mistakes of the code give, and that the page tells them apart
{
  const q = (p, n) => p.steps.filter((s) => s.type !== 'info')[n - 1];
  const E = A.eig(0, 0).values;
  report(/corners/.test(judge(q(pump, 6), [A.eig(0, 0, { corners: false }).values[0].toFixed(4)]).text), 'pump 6: matrix without the corners → hint about the corners');
  report(/−J/.test(judge(q(pump, 6), [(-E[4]).toFixed(4)]).text) && close(A.eig(Math.PI, 0).values[0], -E[4], 1e-12), 'pump 6: matrix with −J, or k = π → hint about the sign and about k');
  report(/highest/.test(judge(q(pump, 6), [E[4].toFixed(4)]).text) && /closest to zero/.test(judge(q(pump, 6), [E[2].toFixed(4)]).text), 'pump 6: the highest eigenvalue and the one closest to zero → their hints');
  const Jq = A.couplings(PI / 2), J0 = A.couplings(0), hint5 = (v) => judge(q(pump, 5), [v.toFixed(3)]).text || '';
  report(judge(q(pump, 5), [Jq[1].toFixed(3)]).state === 'right' && judge(q(pump, 5), [Jq[1].toFixed(4)]).state === 'right', 'pump 5: J₂ at a quarter period with three or four decimals is right', Jq.map((v) => v.toFixed(4)).join(' '));
  report(/z = 0/.test(hint5(J0[1])) && /J₄/.test(hint5(Jq[3])) && /−Ωz/.test(hint5(Jq[3])) && /J₃/.test(hint5(Jq[2])) && /without the cosine/.test(hint5(Jq[2])) && /J₁/.test(hint5(Jq[0])) && judge(q(pump, 5), [Jq[4].toFixed(3)]).state === 'wrong', 'pump 5: J₂ at z = 0, J₄ (= J₂ with −Ωz), J₃ (= no cosine) and J₁ get their hints; J₅ is wrong');
  {                                                 // what the two mistakes named in the hints really give
    const Jmis = (sign, amp) => { const x = [2, 3].map((n) => n * 17.25 + amp * Math.cos(sign * PI / 2 + 4 * PI * n / 5 - 0.3 * PI)); return 6.672 * Math.exp(-0.2348 * (x[1] - x[0])); };
    report(close(Jmis(-1, 1), Jq[3], 1e-12) && close(Jmis(1, 0), Jq[2], 1e-12) && close(Jmis(1, 1), Jq[1], 1e-12), 'pump 5: −Ωz in the cosine gives the value of J₄, no cosine gives the value of J₃', `${Jmis(-1, 1).toFixed(4)}, ${Jmis(1, 0).toFixed(4)}`);
  }
  const Jr = A.couplings(0).map((v) => Number(v.toFixed(3)));                // a student who types the five rounded couplings of the picture
  const re = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]), im = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
  for (let i = 0; i < 4; i++) { re[i][i + 1] = Jr[i]; re[i + 1][i] = Jr[i]; } re[4][0] = Jr[4]; re[0][4] = Jr[4];
  const { hermEig } = await import('../app/js/linalg.js');
  const Er = hermEig(re, im).values[0];
  report(judge(q(pump, 6), [Er.toFixed(4)]).state === 'right' && judge(q(pump, 6), [Er.toFixed(3)]).state === 'right', 'pump 6: with the couplings rounded to three decimals the answer is still right', Er.toFixed(5));
  report(judge(q(pump, 3), ['0.13']).state === 'short' && judge(q(pump, 3), ['0.133']).state === 'right' && judge(q(pump, 3), ['0.1334']).state === 'right' && judge(q(pump, 3), ['0.1335']).state === 'right', 'pump 3: 0.133, 0.1334 and 0.1335 (from the rounded distance) are right, 0.13 asks for more decimals');
  report(judge(q(pump, 1), ['33.9']).state === 'right' && judge(q(pump, 1), ['33.912']).state === 'right' && judge(q(pump, 1), ['34.5']).state === 'wrong', 'pump 1: 33.9 and 33.912 are right, 34.5 is not');
  report(judge(q(pump, 2), ['16.66']).state === 'right' && judge(q(pump, 2), ['16.7']).state === 'short' && judge(q(pump, 2), ['16.8']).state === 'wrong', 'pump 2: 16.66 is right, 16.7 asks for more decimals, 16.8 is wrong');
  const o3 = A.overlapAbs(3, 0, TAU / 50, 0);
  report(judge(q(chern, 1), [o3.toFixed(4)]).state === 'right' && judge(q(chern, 1), [o3.toFixed(5)]).state === 'right' && /four decimals/.test(judge(q(chern, 1), [o3.toFixed(3)]).text), 'chern 1: the overlap with four or five decimals is right, with three it asks for four', o3.toFixed(6));
  report(/band 4/.test(judge(q(chern, 1), [A.overlapAbs(4, 0, TAU / 50, 0).toFixed(4)]).text) && /band 2/.test(judge(q(chern, 1), [A.overlapAbs(2, 0, TAU / 50, 0).toFixed(4)]).text) && judge(q(chern, 1), [A.overlapAbs(1, 0, TAU / 50, 0).toFixed(4)]).state === 'wrong' && judge(q(chern, 1), [A.overlapAbs(5, 0, TAU / 50, 0).toFixed(4)]).state === 'wrong', 'chern 1: the overlap of band 4 and of band 2 get their hints, bands 1 and 5 are wrong');
  report(/imaginary/.test(judge(q(chern, 1), ['0.99999']).text) && /same/.test(judge(q(chern, 1), ['1']).text) && /imaginary/.test(judge(q(chern, 1), ['1.0000']).text) && /same/.test(judge(q(chern, 1), ['1.0000']).text), 'chern 1: 0.99999, 1.0000 and 1 name both causes: equal vectors, or a matrix without imaginary part');
  for (const [M, ok] of [[20, true], [100, true], [400, true], [10, true]]) report((judge(q(chern, 2), [(A.zak(3, 0, M) / PI).toFixed(4)]).state === 'right') === ok, `chern 2: γ with M = ${M} is accepted`, (A.zak(3, 0, M) / PI).toFixed(4));
  report([1, 2, 4, 5].every((b) => judge(q(chern, 2), [(A.zak(b, 0, 50) / PI).toFixed(4)]).state === 'wrong'), 'chern 2: γ of another band is wrong', [1, 2, 4, 5].map((b) => (A.zak(b, 0, 50) / PI).toFixed(3)).join(' '));
  report(/complex numbers are missing/.test(judge(q(chern, 2), ['0']).text) && /complex numbers are missing/.test(judge(q(chern, 3), ['0.0000']).text), 'chern 2 and 3: γ = 0 → hint about the missing complex numbers');
  report(judge(q(chern, 2), ['-0.98']).state === 'right' && judge(q(chern, 2), ['1.02']).state === 'right' && judge(q(chern, 3), ['0.18']).state === 'right' && judge(q(chern, 2), ['0.98']).state === 'wrong' && judge(q(chern, 2), ['-0.97']).state === 'wrong' && judge(q(chern, 3), ['0.17']).state === 'wrong', 'chern 2 and 3: the two decimals that the field shows are enough (−0.98, 1.02, 0.18); 0.98, −0.97 and 0.17 are wrong');
  report(/radians/.test(judge(q(chern, 6), ['12.566']).text) && /radians/.test(judge(q(chern, 6), ['12.6']).text) && /radians/.test(judge(q(chern, 5), ['0.2379']).text), 'chern 5 and 6: F and the sum in radians get their hint');
  report(/−Ωz|Ωz = π\/2/.test(judge(q(pump, 6), ['-0.211']).text) && judge(q(pump, 6), ['-0.212']).state === 'right' && judge(q(pump, 6), ['-0.213']).state === 'right' && judge(q(pump, 6), ['-0.2107']).state === 'wrong', 'pump 6: −0.212 and −0.213 are right; −0.211 is the value at Ωz = π/2 and gets its hint', A.eig(0, PI / 2).values[0].toFixed(4));
  report(/neighbouring column/.test(judge(q(chern, 2), [(A.zak(4, 0, 50) / PI).toFixed(4)]).text) && /neighbouring column/.test(judge(q(chern, 3), [(A.zak(2, PI / 2, 50) / PI).toFixed(4)]).text), 'chern 2 and 3: γ of band 2 or 4 → hint about the column');
  report(/reversed/.test(judge(q(chern, 2), [(-A.zak(3, 0, 50) / PI).toFixed(4)]).text) && /reversed/.test(judge(q(chern, 3), [(-A.zak(3, PI / 2, 50) / PI).toFixed(4)]).text), 'chern 2 and 3: −γ → hint about the sign');
  report(judge(q(chern, 5), [(A.plaquette(3, 0, 0, TAU / 20) / PI).toFixed(4)]).state === 'wrong' && judge(q(chern, 5), [(A.plaquette(1, 0, 0, TAU / 10) / PI).toFixed(4)]).state === 'wrong', 'chern 5: F on a 20 × 20 grid or of band 1 is wrong');
  report(judge(q(chern, 6), ['4']).state === 'right' && judge(q(chern, 6), ['4.0000000000000036']).state === 'right' && judge(q(chern, 6), ['3.9999999999999996']).state === 'right' && judge(q(chern, 6), ['4pi']).state === 'right', 'chern 6: 4, 4.0000000000000036 and 4pi are right');
  report(judge(q(chern, 7), ['-3']).state === 'right' && judge(q(chern, 7), ['-3.0000000000000004']).state === 'right' && judge(q(chern, 7), ['−3']).state === 'right', 'chern 7: −3 is right, also as the computer prints it');
  report(judge(q(chern, 8), ['0']).state === 'right' && judge(q(chern, 8), ['1']).state === 'wrong', 'chern 8: 0 is right');
}

report(new Set(ALL_PARTS.map((p) => p.id)).size === ALL_PARTS.length && GROUPS.every((g) => g.parts.length > 0 && g.title && g.about), 'every part has its own address and every exercise has parts');

console.log('3. the numbers in the texts');
{
  const text = (p) => p.steps.map((s) => [s.title, s.html, val(s.text), s.formula, s.extra, s.ask, s.hint, typeof s.how === 'string' ? s.how : '', s.type === 'info' ? '' : val(s.after), ...(s.wrongs || []).map((k) => k.text)].filter(Boolean).join(' ')).join(' ');
  const T = text(pump) + ' ' + text(chern), J = A.couplings(0), E = A.eig(0, 0).values, has = (s) => T.includes(s);
  const m = (v, d) => v.toFixed(d).replace('-', '−');
  report(has('d = 17.25 μm') && has('δ = 1 μm') && has('4πn/5 − 3π/10') && has('6.672 mm') && has('0.2348'), 'the numbers of the paper: d, δ, the phase 4πn/5 − 3π/10, the measured coupling');
  report(close(Math.cos((234 * PI) / 180), -0.588, 5e-4) && close((4 * PI * 2) / 5 - 0.3 * PI, (234 * PI) / 180, 1e-12) && close(4 * PI / 5 - 0.3 * PI, PI / 2, 1e-12), 'cos 234° = −0.588, the angle of waveguide 2 is 234°, of waveguide 1 is 90°');
  report(has(m(A.xPos(2, 0), 2)) && has(m(A.xPos(2, 0) - A.xPos(1, 0), 2)) && close(34.5 - A.xPos(2, 0), 0.59, 0.005), 'x₂ = 33.91 μm, s = 16.66 μm, shifted by 0.59 μm');
  { const Jq2 = A.couplings(PI / 2), big = (a) => a.indexOf(Math.max(...a)) + 1; report(big(Jq2) === 5 && big(A.couplings(0)) === 3 && has('The strongest coupling is now J₅; at z = 0 it was J₃'), 'the strongest coupling is J₃ at z = 0 and J₅ at a quarter period'); }
  { const w = A.wannier(3, 21, 9), I = Array.from(w.re, (r, i) => r * r + w.im[i] * w.im[i]), cell = (c) => I.slice(5 * c, 5 * c + 5).reduce((x, y) => x + y, 0); report(close(cell(8), 0.5, 0.01) && close(cell(9), 0.5, 0.01) && has('about half of this light is in one unit cell, half in the next'), 'at z = 0 half of the light of band 3 is in one unit cell and half in the next', `${cell(8).toFixed(3)}, ${cell(9).toFixed(3)}`); }
  report(close(0.2348 * 16.66, 3.912, 5e-4) && close(Math.exp(-3.912), 0.02, 5e-5) && close(6.672 * 0.02, 0.133, 1e-3), 'the hint of the coupling: 0.2348 · 16.66 = 3.912, e^−3.912 = 0.0200, J₁ = 0.133');
  report(has(J.map((v) => v.toFixed(3)).join(', ')) && has(A.couplings(PI / 2).map((v) => v.toFixed(3)).join(', ')), 'the five couplings at z = 0 and at a quarter period in the text', J.map((v) => v.toFixed(3)).join(', '));
  report(has(E.map((v) => m(v, 3)).join(', ')), 'the five eigenvalues in the text', E.map((v) => m(v, 3)).join(', '));
  report(has(`(${A.pumpRun().shift.toFixed(2)} here`) && Math.round(A.pumpRun().shift) === 2, 'the shift of the pump in the text', A.pumpRun().shift.toFixed(3));
  const g0 = A.zak(3, 0) / PI, g1 = A.zak(3, PI / 2) / PI;
  report(!/wiggl|coarse/.test(T), 'no word that a reader named as unknown (wiggle, coarse)');
  report(has(`γ = ${m(g0, 2)}π`) && has(`γ/2π = ${m(g0 / 2, 2)}`) && has(`to ${m(g1, 2)}π`) && has(`= ${((g1 - g0) / 2).toFixed(2)} unit cells`), 'γ at z = 0 and at a quarter period, and the distance between them', `${g0.toFixed(4)}π, ${g1.toFixed(4)}π`);
  report(has('2, −3, 2, −3, 2') && has('(2 − 3)/2 = −1/2'), 'the Chern numbers and the fraction of the paper');
  const E2 = A.bandEdges(), gap = (b) => Math.min(...E2.map((e) => e.lo[b + 1] - e.hi[b]));
  report(gap(1) > 10 * gap(0) && gap(2) > 10 * gap(3) && gap(0) > 0, 'band 3 keeps gaps more than ten times wider than the gap between bands 1 and 2', `${gap(0).toFixed(4)}, ${gap(1).toFixed(4)}, ${gap(2).toFixed(4)}, ${gap(3).toFixed(4)} per mm`);
  const g = A.gammaCurve(3);
  report(g.every((v, i) => i === 0 || v > g[i - 1]) && close(g[g.length - 1] - g[0], 2, 1e-9), 'γ of band 3 grows all the time and gains 2 · 2π in one period');
  report(Object.values(CODE).every((b) => typeof b.py === 'string' && b.py.length > 0 && typeof b.m === 'string' && b.m.length > 0), 'every code hint exists in Python and in MATLAB');
}

console.log('3b. the numbers in the texts of Exercises 1 to 3');
{
  const text = (p) => p.steps.map((s) => [s.title, s.html, val(s.text), s.formula, s.extra, s.ask, s.hint, typeof s.how === 'string' ? s.how : '', s.type === 'info' ? '' : val(s.after), ...(s.wrongs || []).map((k) => k.text)].filter(Boolean).join(' ')).join(' ');
  const T = Object.fromEntries(ALL_PARTS.map((p) => [p.id, text(p)])), X = R.exercises, has = (id, s) => T[id].includes(s);
  // three waveguides
  report(has('three', '0.8² = 0.64') && has('three', '0.6² = 0.36') && close(0.64 + 0.36, 1, 1e-12), 'three: |ψ₂|² = 0.64, |ψ₁|² = 0.36, together 1');
  report(has('three', 'z = π/√2 = 2.22') && close(L.Z_CROSS, 2.22, 0.005) && has('three', 'z = 4.44') && close(2 * L.Z_CROSS, 4.44, 0.005) && close(L.coupler3(2 * L.Z_CROSS)[0], 1, 1e-12), 'three: the light is in waveguide 3 at z = 2.22 and back in waveguide 1 at z = 4.44');
  report(has('three', 'weights 0.25, 0.5 and 0.25') && has('three', '0.707² = 0.5') && close(X.three_weights_guide1[1], 0.5, 1e-12), 'three: the weights of the three supermodes');
  report(has('three', '(0.707, 1, 0.707) = 1.414 · (0.5, 0.707, 0.5)') && close(L.R2, 1.414, 5e-4) && close(L.R2 / 2, 0.707, 5e-4), 'three: H·ψ of the first supermode');
  // the chain
  report(has('chain', '2 · cos(8.571°) = 2 · 0.98883 = 1.978') && close(180 / 21, 8.571, 5e-4) && close(Math.cos(PI / 21), 0.98883, 5e-6) && close(X.chain20_highest, 1.978, 5e-4), 'chain: E₁ = 2·cos(8.571°) = 1.978');
  report(has('chain', 'Only 0.05 is left') && close(X.chain20_I10_z1, 0.05, 0.005), 'chain: 0.05 of the light is left in waveguide 10 at z = 1');
  { const I = X.chain20_I_z4, peak = I.indexOf(Math.max(...I.slice(0, 7))) + 1; report((10 - peak === 6 || 10 - peak === 7) && I[10 - 1 - 4] < 0.5 * I[peak - 1] && has('chain', '6 to 7 waveguides at z = 4'), 'chain: at z = 4 the outer bright line is 6 to 7 waveguides from waveguide 10', `waveguide ${peak}`); }
  report(has('chain', 'proportional to sin(jπ/21)') && X.chain20_top_abs.every((v, i) => close(v / X.chain20_top_abs[0], Math.sin(((i + 1) * PI) / 21) / Math.sin(PI / 21), 1e-9)), 'chain: the highest eigenvector is sin(jπ/21)');
  // one Runge–Kutta step
  const rk = L.rkStep(), c2 = (a, re, im) => close(a[0], re, 1e-12) && close(a[1], im, 1e-12);
  report(has('rk', 'P₂ = ψ(0) + (dz/2)·k₁ = 1 − 0.5i') && c2(rk.P2, 1, -0.5) && has('rk', 'P₃ = ψ(0) + (dz/2)·k₂ = 0.75 − 0.5i') && c2(rk.P3, 0.75, -0.5) && has('rk', 'P₄ = ψ(0) + dz·k₃ = 0.5 − 0.75i') && c2(rk.P4, 0.5, -0.75), 'rk: the points P₂, P₃, P₄ of the text');
  report(has('rk', 'The sum in the bracket is −2.75 − 5i') && c2(rk.sum, -2.75, -5) && has('rk', '0.5417 − 0.8333i') && close(rk.psi1[0], 0.5417, 5e-5) && close(rk.psi1[1], -0.8333, 5e-5), 'rk: the sum of the slopes and ψ₁');
  report(has('rk', 'e<sup>−i</sup> = 0.540 − 0.841i') && close(rk.exact[0], 0.540, 5e-4) && close(rk.exact[1], -0.841, 5e-4), 'rk: the exact result e^−i');
  report(has('rk', 'loses 1.2 % of the light (|ψ(dz)|² = 0.988)') && close(X.rk_abs_psi1 ** 2, 0.988, 5e-4) && close(1 - X.rk_abs_psi1 ** 2, 0.012, 5e-4) && has('rk', 'the absolute value is 0.99999999') && X.rk_abs_step_x01.toFixed(8) === '0.99999999', 'rk: the big step loses 1.2 %; with dz = 0.1 the length is 0.99999999');
  report(has('rk', '0.1577, and the exact value is 0.1577') && has('rk', 'is 0.99999:') && has('rk', 'give 1.54.'), 'rk: the chain of 41 waveguides: 0.1577, the sum 0.99999, Euler 1.54', `${X.rk41_I21}, ${X.rk41_norm}, ${X.euler41_norm}`);
  // a beam
  report(has('beam', 'from 26 to 16.27: by 9.73 waveguides') && close(X.beam_centre_z5, 16.27, 0.005), 'beam: the centre moves from 26 to 16.27');
  report(has('beam', 'z = 2π/F = 6.283/0.5 = 12.57') && close(X.bloch_period, 12.57, 0.005) && close(X.bloch_width, 8, 1e-12) && Math.abs(X.bloch_centre_half - 24) < 0.5 && Math.abs(X.bloch_centre_full - 16) < 0.01, 'beam: the period 12.57, the distance 8, the centre goes from 16 to about 24 and back', `${X.bloch_centre_half}, ${X.bloch_centre_full}`);
  // the SSH chain
  report(has('ssh', '10 below −1.067 and 10 above +1.067') && L.sshEig(20, 2, 1).values.filter((v) => v < 0).length === 10, 'ssh: two groups of 10 eigenvalues, below −1.067 and above +1.067');
  report(X.ssh20_21_lowest_pair_product_negative && X.ssh20_21_highest_pair_product_positive && has('ssh', 'In the lower band the two waveguides of a strongly coupled pair have opposite signs'), 'ssh: lowest eigenvector antiphase in every pair, highest in phase');
  { // in every eigenvector of a band most pairs follow the rule; an exception is a pair where the eigenvector is small
    const e = L.sshEig(20, 2, 1); let worst = 0, except = 0;
    e.vectors.forEach((v, n) => { const big = Math.max(...v.map(Math.abs)); for (let m = 0; m < 10; m++) { const pr = v[2 * m] * v[2 * m + 1]; if ((n < 10 ? pr : -pr) > 1e-12) { except++; worst = Math.max(worst, Math.min(Math.abs(v[2 * m]), Math.abs(v[2 * m + 1])) / big); } } });
    report(except > 0 && except <= 8 && worst < 0.2 && has('ssh', 'Exceptions are a few pairs next to a zero of the eigenvector'), 'ssh: the few pairs against the rule lie next to a zero of the eigenvector', `${except} of 200 pairs; there the smaller component is at most ${worst.toFixed(2)} of the largest one`);
    // with J₁ = 1, J₂ = 2 the rule does not hold for the weakly coupled pairs 1–2, 3–4, …: it is a rule for the strong pairs
    const w = L.sshEig(20, 1, 2); let against = 0; w.vectors.slice(0, 9).forEach((v) => { for (let m = 0; m < 10; m++) if (v[2 * m] * v[2 * m + 1] > 1e-12) against++; });
    report(against > 20, 'ssh: for J₁ = 1, J₂ = 2 many pairs 1–2, 3–4, … of the lower band have equal signs: the rule is for the strongly coupled pairs', `${against} of 90`);
  }
  report(has('ssh', 'three quarters of it in waveguide 21') && close(X.ssh21_21_weight_guide21, 0.75, 1e-6) && X.ssh21_21_even_weight < 1e-20, 'ssh: the edge state has no light in the even waveguides and three quarters in waveguide 21');
  report(has('ssh', '+0.0015 and −0.0015') && close(X.ssh20_12_smallest_positive, 0.0015, 5e-5) && L.sshEig(20, 2, 1).values.every((v) => Math.abs(v) > 1), 'ssh: two eigenvalues ±0.0015 for J₁ = 1, J₂ = 2; none in the gap for J₁ = 2, J₂ = 1');
  // k-space
  report(has('kspace', '|h| = √(2² + 1²) = √5 = 2.236') && close(X.kspace_abs_h_21[1], 2.236, 5e-4) && has('kspace', 'E = −√3 = −1.732') && close(X.kspace_lower_2pi3, -1.732, 5e-4), 'kspace: |h(π/2)| = 2.236 and E(2π/3) = −1.732');
  report(X.kspace_task1_inside_bands === true && X.kspace_task12_in_gap === 2 && has('kspace', 'Two: the edge states with E = ±0.0015'), 'kspace: all 20 eigenvalues of task 1 inside the bands; two in the gap for J₁ = 1, J₂ = 2');
  report([0, 1, 2, 3].every((k) => close(L.bandSSH(k, 2, 1), L.bandSSH(k, 1, 2), 1e-12)) && has('kspace', '|h(k)| does not change'), 'kspace: the bands are the same when the couplings are exchanged');
  // the Zak phase with the own program
  report(has('zakcode', '0.8507 is the cosine of 31.7°, half of 63.43°') && close(Math.cos((31.7 * PI) / 180), X.zak_overlap_abs_0_pi2, 2e-4) && close(Math.atan2(2, 1) * 90 / PI, 31.7, 0.05), 'zakcode: the overlap 0.8507 is the cosine of half the step of φ (63.43°/2)');
  report(has('zakcode', 'The product is −0.2') && close(X.zak_product_M4[0], -0.2, 1e-12) && Math.abs(X.zak_product_M4[1]) < 1e-12, 'zakcode: the product of the four overlaps is −0.2');
  report(has('zakcode', 'the product is −0.891') && close(L.zakSSH(1, 2, 0, 50).product[0], -0.891, 5e-4) && X.zak_product_M3_abs < 1e-12 && has('zakcode', 'with M = 3 one overlap is exactly 0'), 'zakcode: the product for M = 50 is −0.891; for M = 3 it is 0');
  report(close(X.zak_gamma_over_pi_random_phases, 1, 1e-9), 'zakcode: random phases on the eigenvectors do not change γ (numpy)');
  // the on-site term
  report(has('onsite', '√(0.25 + 1) = √1.25 = 1.118') && close(X.onsite_band_pi, 1.118, 5e-4) && has('onsite', 'from −1.118 to 1.118'), 'onsite: the gap reaches to ±1.118');
  report(close(X.onsite21_overlap_with_zero_state, 1, 1e-9) && has('onsite', 'The edge state keeps its shape'), 'onsite: the edge state keeps its shape (overlap 1 with the state at Δ = 0)');
  report(has('onsite', 'the two eigenvalues closest to zero are ±0.5000') && close(X.onsite20_12_closest[0], -0.5, 1e-5) && close(X.onsite20_12_closest[1], 0.5, 1e-5), 'onsite: the two edge states of 20 waveguides at ±0.5');
  { const v = L.sshEig(20, 1, 2, 0.5), up = v.vectors[v.values.findIndex((e) => close(e, 0.5, 1e-4))], dn = v.vectors[v.values.findIndex((e) => close(e, -0.5, 1e-4))]; report(up[0] ** 2 > 0.7 && dn[19] ** 2 > 0.7, 'onsite: the state at +0.5 sits on waveguide 1, the one at −0.5 on waveguide 20', `${(up[0] ** 2).toFixed(3)}, ${(dn[19] ** 2).toFixed(3)}`); }
  report(has('onsite', 'γ = 0.708π: no longer π') && has('onsite', 'γ = 0.037π: no longer 0') && close(X.onsite_gamma_over_pi_M400, 0.708, 5e-4) && close(X.onsite_gamma_over_pi_M400_21, 0.037, 5e-4) && Math.abs(X.onsite_gamma_over_pi_M50 - X.onsite_gamma_over_pi_M400) < 0.003, 'onsite: γ = 0.708π and 0.037π; M = 50 gives the same within the tolerance of the field');
}

console.log('3c. usual mistakes of the new parts, and the right number with too few decimals');
{
  const q = (id, n) => ALL_PARTS.find((p) => p.id === id).steps.filter((s) => s.type !== 'info')[n - 1], X = R.exercises;
  const st = (id, n, ...t) => judge(q(id, n), t);
  report(st('chain', 2, '-1.98').state === 'short' && /four decimals/.test(st('chain', 2, '-1.98').text) && st('chain', 2, '-2').state === 'wrong' && /ring/.test(st('chain', 2, '-2').text) && st('chain', 2, '-1.9796').state === 'wrong' && /21 waveguides/.test(st('chain', 2, '-1.9796').text), 'chain 2: −1.98 asks for four decimals; −2 is the ring; −1.9796 is the chain of 21');
  report(st('three', 4, '1.41').state === 'right' && st('three', 6, '-1.41').state === 'right' && st('rk', 2, '1.41').state === 'right' && st('beam', 6, '12.6').state === 'right', 'two decimals are enough for √2 by hand, one for the period 12.57');
  report(['2.24', '2.2'].every((t) => st('kspace', 4, t).state === 'short') && st('kspace', 5, '-1.73').state === 'short' && st('zakcode', 1, '0.85').state === 'short' && st('onsite', 6, '0.04').state === 'short' && st('chain', 3, '1.98').state === 'short' && st('chain', 5, '0.17').state === 'short', 'rounded answers of the readers (2.24, −1.73, 0.85, 0.04, 1.98, 0.17) ask for more decimals and get no other hint');
  report(st('zakcode', 3, '3.14').state === 'wrong' && /units of π/.test(st('zakcode', 3, '3.14').text) && /radians/.test(st('onsite', 6, (X.onsite_gamma_over_pi_M400_21 * Math.PI).toFixed(4)).text) && st('zakcode', 4, '-6.7e-18').state === 'right', 'a phase typed in radians is told; −6.7e−18 is read as 0');
  report(st('zakcode', 2, '-0.2', '0').state === 'right' && st('zakcode', 2, '-0.2', '6.9e-17').state === 'right' && /closes the loop/.test(st('zakcode', 2, '-0.2', '0.1236').text) && /closes the loop/.test(st('zakcode', 2, '-0.2', '-0.1236').text) && /complex conjugate/.test(st('zakcode', 2, '0.2', '0').text) && /J₁ = 2/.test(st('zakcode', 2, '0.8972', '0').text), 'zakcode 2: −0.2 + 0·i is right; −0.2 ± 0.1236i is the open loop; +0.2 is the missing complex conjugate');
  { const open = L.zakSSH(1, 2, 0, 4, false).product, g = L.zakSSH(1, 2, 0, 50, false).gamma / Math.PI;
    report(close(open[0], -0.2, 1e-12) && close(Math.abs(open[1]), 0.12360679775, 1e-9) && close(Math.abs(g), 0.9866627624, 1e-9), 'an open loop: three overlaps give −0.2 ∓ 0.1236i, 49 overlaps give γ = ±0.9867π', `${open[1].toFixed(4)}, ${g.toFixed(4)}`);
    report(/closes the loop/.test(st('zakcode', 3, '-0.987').text) && /closes the loop/.test(st('zakcode', 3, '0.987').text) && st('zakcode', 3, '1').state === 'right' && st('zakcode', 3, '-1').state === 'right', 'zakcode 3: ±0.987 is the open loop, ±1 is right'); }
  report(/J₁ = 1, J₂ = 2/.test(st('zakcode', 4, '-1').text) && /without the on-site term/.test(st('onsite', 5, '-1').text), 'zakcode 4 and onsite 5: −1 gets the same hint as 1');
  { const mean = L.rkChainPlainMean()[20]; report(close(mean, 0.1581554, 1e-6) && /plain mean/.test(st('rk', 9, mean.toFixed(4)).text) && st('rk', 9, '0.1577').state === 'right' && st('rk', 9, '0.158').state === 'short', 'rk 9: the plain mean of the four slopes (0.1582) gets its hint; 0.1577 is right', mean.toFixed(6)); }
  { const e = L.chainEig(20); let a = 0; for (let n = 0; n < 20; n++) a += e.vectors[n][9] ** 2 * Math.exp(-e.values[n]);
    report(close(a * a, 5.1965, 1e-3) && /i is missing/.test(st('chain', 7, (a * a).toFixed(3)).text), 'chain 7: without the i in the exponential the result is 5.197, larger than 1', (a * a).toFixed(4)); }
  { const top = L.chainEig(20).vectors[19].map(Math.abs); report(close(top[3], X.chain20_top_abs[3], 1e-9) && !close(top[3], top[4], 0.02) && !close(top[3], top[2], 0.02) && /waveguide 5/.test(st('chain', 5, top[4].toFixed(4)).text) && /waveguide 3/.test(st('chain', 5, top[2].toFixed(4)).text), 'chain 5: waveguide 4 differs from its two neighbours, so an index that is off by one is noticed', `${top[2].toFixed(4)} ${top[3].toFixed(4)} ${top[4].toFixed(4)}`); }
  { const far = X.chain20_I_z4.reduce((s, v, i) => s + (Math.abs(i + 1 - 10) > 8 ? v : 0), 0); report(far > 0.03 && far < 0.05 && ALL_PARTS.find((p) => p.id === 'chain').steps.some((s) => s.type !== 'info' && /about 4 % of the light is ahead/.test(val(s.after))), 'chain 8: about 4 % of the light is further than 8 waveguides at z = 4', far.toFixed(4)); }
  report(/splits/.test(st('beam', 5, '25.997').text) && /other way/.test(st('beam', 5, '35.72').text), 'beam 5: a start without imaginary part (centre 25.997) and a beam that moved the other way get their hints');
}

console.log('3c. the numbers in the texts of Exercise 5');
{
  const text = (p) => p.steps.map((s) => [s.title, s.html, val(s.text), s.formula, s.extra, s.ask, s.hint, typeof s.how === 'string' ? s.how : '', s.type === 'info' ? '' : val(s.after), ...(s.options || []), ...(s.wrongs || []).map((k) => k.text)].filter(Boolean).join(' ')).join(' ');
  const T = Object.fromEntries(ALL_PARTS.map((p) => [p.id, text(p)])), X = R.bpm, has = (id, s) => T[id].includes(s), m = (v, d) => v.toFixed(d).replace('-', '−');
  // a beam in glass
  report(has('glass', 'λ = 1.03 μm') && has('glass', 'n<sub>0</sub> = 1.5') && close(B.K0, 9.15, 0.005) && has('glass', '2π · 1.5 = 9.425') && close(TAU * 1.5, 9.425, 5e-4) && has('glass', 'k₀ = 9.15 μm⁻¹'), 'glass: λ, n₀ and k₀ = 9.15 μm⁻¹');
  report(has('glass', 'turns once every 0.69 μm') && close(B.LAMBDA / B.N0, 0.69, 0.005), 'glass: the phase turns once every λ/n₀ = 0.69 μm');
  report(has('glass', '0.0546 μm⁻¹') && close(X.plane_wave_rate_q1, 0.0546, 5e-5) && has('glass', 'turns by 0.27 rad, about 16°') && close(5 * X.plane_wave_rate_q1, 0.27, 0.005) && close((5 * X.plane_wave_rate_q1 * 180) / PI, 16, 0.5), 'glass: q²/(2k₀) = 0.0546 μm⁻¹; in 5 μm the phase turns by 0.27 rad = 16°');
  report(has('glass', 'z_R = 9.15 μm⁻¹ · (5 μm)² / 2 = 114.4 μm') && close(X.rayleigh_w5, 114.4, 0.05) && has('glass', '9.15 · 25 = 228.75') && close(9.15 * 25, 228.75, 1e-9) && close(228.75 / 2, 114.4, 0.05), 'glass: the Rayleigh length 114.4 μm');
  report(has('glass', `${m(X.peak_500, 3)}, and the formula says`) && has('glass', `= ${m(X.peak_500_formula, 3)}.`) && has('glass', 'the beam is now 4.5 times wider') && close(B.widthAt(500) / B.W0, 4.5, 0.05) && X.peak_500 < 0.25 && close(X.peak_500_ten_steps_of_50, X.peak_500, 1e-12), 'glass: 0.223 after 500 μm, as the formula; 4.5 times wider; ten steps of 50 μm give the same');
  report(has('glass', '= 44 μm.') && close(X.width_1000_formula, 44, 0.5) && has('glass', 'where w = 262 μm') && has('glass', 'from −128 μm to +128 μm') && has('glass', 'twice your grid') && B.widthAt(6000) > 2 * 128 && close(B.widthAt(6000), 262, 0.5) && has('glass', 'is 76 mm long') && B.widthAt(76000) > 3000 && has('glass', 'about 9 times wider') && close(B.widthAt(1000) / B.W0, 9, 0.3), 'glass: 44 μm after 1 mm (about 9 times wider), 262 μm after 6 mm, millimetres after the 76 mm of the sample');
  report(B.widthAt(3000) > 128 && B.widthAt(2500) < 128 && has('glass', 'above z = 3 mm') && has('glass', 'in MATLAB it is index 257'), 'glass: the beam reaches the edges of the grid (±128 μm) near z = 3 mm', B.widthAt(3000).toFixed(0));
  // a waveguide
  report(has('guide', 'Δn<sub>0</sub> = 2.4 · 10<sup>−3</sup>') && has('guide', 'a = 1.2 μm') && has('guide', '6100 mm⁻¹ · 0.0024 = 14.6 mm⁻¹') && close(X.index_rate_per_mm, 14.6, 0.05) && close((1000 * TAU) / B.LAMBDA, 6100, 1), 'guide: the waveguide of the workbook; (k₀/n₀)·Δn₀ = 14.6 mm⁻¹');
  report(has('guide', 'Without a waveguide the answer is 0.18') && close(X.held_2000_no_index, 0.18, 0.005) && has('guide', `${m(X.held_2000, 2)}: the waveguide holds the light`) && has('guide', 'About 3 % of the light left to the sides') && close(100 * (1 - X.overlap2_beam_mode), 3, 0.3) && has('guide', '1 % more belongs to the light that stays') && close(100 * (1 - X.mode_part_within_10), 1, 0.3) && close(X.overlap2_beam_mode * X.mode_part_within_10, X.held_2000, 0.003), 'guide: 0.96 of the light is held, 0.18 in glass; 3 % left, 1 % of the mode lies outside 10 μm');
  report(has('guide', `${m(X.phase_2000_2500, 2)} rad in half a millimetre`) && has('guide', `E<sub>0</sub> = ${m(-X.phase_2000_2500 / 0.5, 2)} mm⁻¹`) && has('guide', `The exact eigenvalue of the mode is ${m(X.mode_E_per_mm, 2)} mm⁻¹`) && Math.abs(X.phase_2000_2500_dz2 - X.phase_2000_2500) < 0.001 && Math.abs(-X.phase_2000_3000 - X.mode_E_per_mm) < 0.02 && has('guide', 'E₀ = −1.48 / 0.5 mm = −2.96 mm⁻¹ (−2.97 with all digits of the angle)') && close(-1.48 / 0.5, -2.96, 1e-9), 'guide: 1.48 rad in 0.5 mm, E₀ = −2.97 mm⁻¹ measured and −2.95 mm⁻¹ exact');
  report(has('guide', '2 · 9.15 · 0.00295 = 0.0540') && close(2 * 9.15 * 0.00295, 0.054, 5e-5) && has('guide', `κ = ${m(X.kappa, 3)} μm⁻¹`) && has('guide', `1/κ = ${m(1 / X.kappa, 1)} μm`) && has('guide', 'e<sup>−4</sup> = 2 %') && close(X.kappa * 17.25, 4, 0.05) && close(Math.exp(-4), 0.02, 0.003), 'guide: κ = 0.232 μm⁻¹, 1/κ = 4.3 μm, the mode has fallen to e⁻⁴ = 2 % at a neighbour');
  // two waveguides
  report(has('coupler', `${m(X.right_5000_s1725, 2)}: after 5 mm almost a third`) && X.right_5000_s1725 > 0.28 && X.right_5000_s1725 < 0.34, 'coupler: 0.31 of the light is on the right after 5 mm');
  report(has('coupler', 'Where is the light at z = 13.4 mm?') && close(X.full_distance_1725 / 1000, 13.4, 0.05) && has('coupler', `on the right, ${m(X.right_at_full_distance_1725, 2)},`), 'coupler: almost all the light is on the right at 13.4 mm');
  report(has('coupler', `z = ${m(X.half_distance['17.25'] / 1000, 2)} mm`) && has('coupler', 'J = 0.7854 / 6.83 mm = 0.115 mm⁻¹') && has('coupler', 'The coupling length π/(2J) is 13.7 mm') && close(PI / (2 * X.J_per_mm['17.25']), 13.7, 0.05) && X.right_at_full_distance_1725 - B.rightAt(13700) < 0.01 && close(PI / 4, 0.7854, 5e-5) && close(0.7854 / 6.83, 0.115, 5e-4) && close(X.J_per_mm['17.25'], 0.115, 5e-4), 'coupler: half of the light at 6.83 mm, J = 0.115 mm⁻¹');
  report(has('coupler', 'wrong by 13 %') && close(100 * (1 - X.half_distance_1725_dz20 / X.half_distance['17.25']), 13, 0.5), 'coupler: with dz = 20 μm the half distance is wrong by 13 %');
  report(has('coupler', '0.2348 · 17.25 = 4.050') && close(0.2348 * 17.25, 4.05, 5e-4) && has('coupler', 'e<sup>−4.050</sup> = 0.01742') && close(Math.exp(-4.05), 0.01742, 5e-6) && has('coupler', 'J = 6.672 mm⁻¹ · 0.01742 = 0.116 mm⁻¹') && close(X.law_per_mm['17.25'], 0.116, 5e-4) && has('coupler', '1 % less') && close(100 * (1 - X.J_per_mm['17.25'] / X.law_per_mm['17.25']), 1, 0.3), 'coupler: the measured coupling 0.116 mm⁻¹; the program gives 1 % less');
  report(has('coupler', `z = ${m(X.half_distance['15'] / 1000, 2)} mm, so J = ${m(X.J_per_mm['15'], 3)} mm⁻¹`) && has('coupler', '2.25 μm closer') && has('coupler', `is ${m(X.J_per_mm['15'] / X.J_per_mm['17.25'], 1)} times as strong`), 'coupler: 15 μm: half of the light at 4.03 mm, J = 0.195 mm⁻¹, 1.7 times as strong');
  report(has('coupler', `J = ${m(X.J_per_mm['18'], 3)} mm⁻¹ at 18 μm`) && has('coupler', `a factor of ${m(X.J_per_mm['15'] / X.J_per_mm['18'], 2)} for 3 μm`), 'coupler: 18 μm: J = 0.097 mm⁻¹, a factor of 2.02 for 3 μm');
  report(has('coupler', '0.195 / 0.0966 = 2.019 and ln 2.019 = 0.7026') && close(0.195 / 0.0966, 2.019, 5e-4) && close(Math.log(2.019), 0.7026, 5e-5) && has('coupler', 'γ = 0.7026 / 3 μm = 0.234 μm⁻¹') && has('coupler', `γ = ${m(X.decay_from_15_18, 3)} μm⁻¹`) && has('coupler', 'measured 0.2348 μm⁻¹') && has('coupler', `κ = ${m(X.kappa, 3)} μm⁻¹`), 'coupler: γ = 0.234 μm⁻¹ against the measured 0.2348 μm⁻¹ and κ = 0.232 μm⁻¹');
  report([15, 16.25, 17.25, 18, 18.25].every((s) => Math.abs(X.J_per_mm[String(s)] / X.law_per_mm[String(s)] - 1) < 0.014) && has('coupler', 'to about 1 %'), 'coupler: the program gives the measured coupling to about 1 % at every distance of the test');
  // the SSH chain of waveguides
  report(has('sshbpm', '5 · 18 μm + 5 · 15 μm = 165 μm') && has('sshbpm', '45 μm of glass on each side') && close(128 - 82.5, 45.5, 1e-9) && X.ssh_positions[10] === 82.5, 'sshbpm: the chain is 165 μm long and leaves 45 μm of glass on each side');
  report(has('sshbpm', '0.0966 / 0.195 = 0.495') && close(0.0966 / 0.195, 0.495, 5e-4) && has('sshbpm', 'are 1, −0.50, 0.25, −0.12') && close(X.ssh_matrix_edge_ratio, -0.4955, 5e-4) && close(X.ssh_matrix_edge_ratio ** 2, 0.25, 0.005) && close(X.ssh_matrix_edge_ratio ** 3, -0.12, 0.005), 'sshbpm: −J₁/J₂ = −0.495; the amplitudes 1, −0.50, 0.25, −0.12');
  report(has('sshbpm', `${m(X.ssh_matrix_edge_weight, 3)}² = ${m(X.ssh_matrix_edge_weight ** 2, 2)}`) && close(X.ssh_matrix_edge_weight ** 2, 0.57, 0.005), 'sshbpm: 0.755² = 0.57 of the light should stay in waveguide 1');
  report(has('sshbpm', `${m(X.ssh_first_35mm, 2)}: after 35 mm more than half`) && has('sshbpm', 'less than 1 % would be left') && X.ssh_first_35mm_equal_distances < 0.01 && has('sshbpm', 'You expected 0.57'), 'sshbpm: 0.60 of the light is in waveguide 1 at 35 mm; less than 1 % for equal distances');
  report(has('sshbpm', `Waveguide 3 holds ${m(X.ssh_light_per_waveguide_35mm[2], 2)}, waveguide 2 only ${m(X.ssh_light_per_waveguide_35mm[1], 2)}`) && X.ssh_light_per_waveguide_35mm.slice(1).every((v, n) => v <= X.ssh_light_per_waveguide_35mm[2] + 1e-12 || n === 1), 'sshbpm: after waveguide 1, waveguide 3 holds the most light');
  report(has('sshbpm', `${m(X.ssh_last_35mm_start11, 2)}: the light has left waveguide 11`) && X.ssh_last_35mm_start11 < 0.05, 'sshbpm: 0.03 of the light is left in waveguide 11');
  report(has('sshbpm', 'the exact eigenvalue was −2.95 mm') && close(X.mode_E_per_mm, -2.95, 0.005) && has('sshbpm', `E<sub>0</sub> = ${m(X.mode_E_per_mm_low_high[0], 4)} mm`) && has('sshbpm', `E<sub>0</sub> = ${m(X.mode_E_per_mm_low_high[1], 4)} mm`) && has('sshbpm', '3.0546 − 2.8475 = 0.2071') && m(X.mode_E_per_mm_low_high[0], 4) === '−2.8475' && m(X.mode_E_per_mm_low_high[1], 4) === '−3.0546' && close(3.0546 - 2.8475, 0.2071, 1e-9) && close(2 * X.onsite_delta_per_mm, 0.2071, 5e-5) && has('sshbpm', '0.2071 mm⁻¹ / 2 = 0.104 mm⁻¹') && has('sshbpm', `Δ = ${m(X.onsite_delta_per_mm, 3)} mm⁻¹.`) && has('sshbpm', 'differs by 4 %') && close((100 * (B.SSH.high - B.SSH.low)) / B.DN, 4, 0.3) && Math.abs(2 * X.onsite_delta_per_mm / (2 * X.J_per_mm['18']) - 1) < 0.1, 'sshbpm: the two eigenvalues, Δ = 0.104 mm⁻¹; 4 % of index contrast shift them apart by about two weak couplings');
  report(has('sshbpm', `${m(X.detuned_max, 2)} in place of 0.99`) && close(detunedEqual(), 0.99, 0.005) && has('sshbpm', '= 0.115²/(0.115² + 0.104²)') && close(0.115 ** 2 / (0.115 ** 2 + 0.104 ** 2), 0.55, 0.005) && close(X.detuned_max, 0.55, 0.008), 'sshbpm: two unequal waveguides exchange at most 0.55 of the light, as J²/(J² + Δ²)');
  report(has('sshbpm', `${m(X.ssh_onsite_first_35mm, 2)}: more than half of the light is still in waveguide 1`) && X.ssh_onsite_first_35mm > 0.5, 'sshbpm: with the on-site term 0.52 of the light is in waveguide 1');
  // a coupler of round waveguides
  { const Y = R.bpm2, K0 = B.K0;
    report(has('round', 'x² ≤ 9 − 4 = 5') && has('round', '5 points: x = −2, −1, 0, 1, 2 μm') && Y.points_per_row['2'] === 5 && Y.points_per_row['0'] === 7 && has('round', '√13 μm = 3.6 μm') && close(Math.sqrt(13), 3.6, 0.05) && has('round', '2 · √5 μm') && close(Y.chord_y2, 2 * Math.sqrt(5), 1e-12), 'round: the row y = 2 μm has 5 points; (±3, 2) is 3.6 μm from the centre');
    report(has('round', '29 points, one for each μm²') && Y.points === 29 && has('round', 'π · r² = 28.3 μm²') && close(Y.circle_area, 28.3, 0.05) && has('round', '64 · 64 = 4096') && Y.grid_points === 4096 && has('round', 'and 29 of them are not zero') && has('round', 'a square of 7 × 7 points') && Y.points_square === 49 && has('round', '25 points, not 29') && Y.points_strict === 25 && has('round', '25 points each, not 29') && has('round', 'the 29 points with Δn > 0'), 'round: 29 grid points, 28.3 μm², 4096 numbers; the square has 49 points and the circle without its rim 25');
    report(has('round', 'x runs from −32 μm to 31 μm in steps of 1 μm: 64 values') && has('round', 'run from <span class="nb">−32 μm</span> to <span class="nb">31 μm.</span>') && Y.points_grid_between === 32, 'round: the grid runs from −32 μm to 31 μm; a grid between the whole micrometres gives 32 points');
    report(has('round', 'Your grid has dx = 0.5 μm, as in the parts before') && B.GRID.dx === 0.5 && Y.points_dx_half === 113 && has('round', 'In MATLAB X^2 is the matrix product X · X') && Y.points_matrix_product === 2016 && has('round', 'Without the point MATLAB takes the matrix product') && has('round', 'Is Δn₀ still 2.4 · 10⁻³ from the parts before') && B.DN === 2.4e-3 && B2.DN2 === 2e-3 && has('round', '2*10e-3 is 0.02') && close(2 * 10e-3, 0.02, 1e-15), 'round: what is carried over from the parts before (dx = 0.5 μm, Δn₀ = 2.4·10⁻³), and the MATLAB products without points');
    report(has('round', 'k<sub>0</sub> = 2π · n<sub>0</sub>/λ = 9.15 μm<sup>−1</sup>') && close(K0, 9.15, 0.005) && has('round', '2π/λ = 6.10 μm⁻¹') && close(TAU / B.LAMBDA, 6.10, 0.005) && has('round', '2π · n₀/λ = 9.15 μm⁻¹') && has('round', 'λ = 1.03 μm') && has('round', 'dz = 5 μm') && B.DZ === 5, 'round: λ, n₀, k₀ = 9.15 μm⁻¹ and the step of 5 μm');
    report(has('round', `${m(Y.peak_200, 3)}, and the formula for this beam says <span class="nb">1/(1 + (z/z<sub>R</sub>)²) = ${m(Y.peak_200_formula, 3)}</span>`) && close(Y.peak_200, 0.246, 5e-4) && has('round', 'z<sub>R</sub> = k<sub>0</sub> · w<sub>0</sub>²/2 = 114 μm') && close(Y.rayleigh_w5, 114, 0.5) && has('round', '40 steps of 5 μm') && has('round', 'the value after 100 steps, 500 μm'), 'round: 0.246 after 200 μm, as the formula with z_R = 114 μm');
    { const w = B.W0 * Math.sqrt(1 + (500 / Y.rayleigh_w5) ** 2); report(has('round', 'the grid is 64 μm wide, and after 500 μm the light has reached its edges') && Math.exp(-2 * (32 / w) ** 2) > 0.01 && Math.abs(Y.peak_500 / Y.peak_500_formula - 1) > 0.0005, 'round: after 500 μm the beam has reached the edge of the grid (more than 1 % of its largest light there)', `width ${w.toFixed(1)} μm`); }
    report(has('round', `${m(Y.inside_2000, 2)}: only half of the light travels inside the waveguide`) && close(Y.inside_2000, 0.5, 0.005) && has('round', 'this half is not on its way out') && close(Y.mode_part_inside, 0.5, 0.005) && has('round', '5 % of the light of your beam are not held') && close(1 - Y.overlap2_beam_mode, 0.05, 0.005) && has('round', 'the part moves between 0.43 and 0.53') && close(Y.inside_range_1_to_5_mm[0], 0.43, 0.005) && close(Y.inside_range_1_to_5_mm[1], 0.53, 0.005) && has('round', '400 steps of 5 μm') && has('round', 'z = 2 mm') && has('round', 'Start again with the beam of question 3'), 'round: half of the light is inside the waveguide at 2 mm (the mode has 0.50); 5 % of the beam are not held, and the part moves between 0.43 and 0.53 from 1 to 5 mm');
    report(has('round', 'E<sub>0</sub> = −2.45 mm<sup>−1</sup>') && close(Y.mode_E_per_mm, -2.45, 0.005) && has('round', 'κ = √(2k<sub>0</sub> · |E<sub>0</sub>|) = 0.21 μm<sup>−1</sup>') && close(Y.kappa, 0.21, 0.005) && has('round', 'roughly as <span class="nb">e<sup>−κ·ρ</sup>/√ρ,</span>') && has('round', 'ψ falls to 1/e every 3 to 4 μm') && Y.mode_1_over_e_distances_from_rim.every((d) => d > 3 && d < 4.25) && has('round', 'A second waveguide 16 μm away stands in this tail: there ψ is 2 % of its value at the centre') && close(Y.mode_along_x['16'], 0.02, 0.005), 'round: the mode has E₀ = −2.45 mm⁻¹ and κ = 0.21 μm⁻¹; its tail is e^{−κρ}/√ρ, 1/e every 3 to 4 μm, 2 % at 16 μm');
    report(has('round', `${m(Y.right_3000, 2)}: after 3 mm a fifth of the light is on the right`) && close(Y.right_3000, 0.2, 0.011) && has('round', '600 steps of 5 μm') && has('round', 'x = −8 μm') && has('round', 's = 16 μm') && B2.S2 === 16, 'round: a fifth of the light is on the right after 3 mm');
    report(has('round', 'It lies between 5 mm and 6 mm') && Y.half_distance > 5000 && Y.half_distance < 6000 && has('round', `z = ${m(Y.half_distance / 1000, 2)} mm. Here the two waveguides are equally bright`) && close(Y.half_distance / 1000, 5.17, 0.005) && has('round', 'with dz = 10 μm the result is wrong by 6 %') && close(100 * (1 - Y.half_distance_dz10 / Y.half_distance), 6.4, 0.05), 'round: half of the light is on the right at 5.17 mm; steps of 10 μm are wrong by 6 %');
    report(has('round', 'π/4 = 0.7854. Divide by 5.17 mm') && has('round', 'J = 0.7854 / 5.17 mm = 0.152 mm⁻¹') && close(0.7854 / 5.17, 0.152, 5e-4) && close(Y.J_per_mm, 0.152, 5e-4) && has('round', '6.672 mm<sup>−1</sup> · e<sup>−0.2348 · 16</sup>') && has('round', '= 0.156 mm<sup>−1</sup>.') && close(Y.law_per_mm, 0.156, 5e-4) && close(6.672 * Math.exp(-0.2348 * 16), Y.law_per_mm, 1e-12) && has('round', 'give 2.5 % less') && close(100 * (1 - Y.J_per_mm / Y.law_per_mm), 2.5, 0.05), 'round: J = 0.152 mm⁻¹, the measured coupling is 0.156 mm⁻¹, 2.5 % more');
    report(has('round', `${m(Y.right_mm['10'], 2)} of the light is at x ≥ 0`) && close(Y.right_mm['10'], 0.97, 0.005) && has('round', 'π/(2J) = 10.3 mm') && close(Y.coupling_length_mm, 10.3, 0.05) && has('round', 'The few per cent that are missing') && 1 - Y.right_max > 0.02 && 1 - Y.right_max < 0.05 && 1 - Y.overlap2_beam_mode > 0.04 && 1 - Y.overlap2_beam_mode < 0.06, 'round: 0.97 of the light is on the right at 10 mm, the coupling length is 10.3 mm, and 5 % of the beam is not held by the waveguides');
    report(has('round', 'J = 0.152 mm<sup>−1</sup>;</span> the experiment measured <span class="nb">0.156 mm<sup>−1</sup>.') && has('round', 'dz &lt; 2k₀ · dx²/π,') && has('round', '<span class="nb">5.8 μm</span> for <span class="nb">dx = 1 μm.</span>') && close(Y.dz_limit, 5.8, 0.05) && has('round', 'With half the dx the step must be four times shorter') && close(Y.dz_limit / Y.dz_limit_dx_half, 4, 1e-12), 'round: the last card states J, the measured coupling and the longest step, 5.8 μm');
    report(has('round', 'at 5.8 μm the result is already wrong by 1 %') && close(100 * (Y.half_distance_by_dz['5.8'] / Y.half_distance_dz1 - 1), 0.9, 0.15) && has('round', 'In the parts before, this phase passed 2π and did no harm') && ((Math.PI / B.GRID.dx) ** 2 * B.DZ) / (2 * K0) > TAU && Math.abs(X.half_distance_1725_dz2 - X.half_distance['17.25']) < 10 && has('round', 'this one is 64 μm wide') && B2.GRID2.N * B2.GRID2.dx === 64 && has('round', 'It holds less than 1 % of the light, but this moves the place by 0.05 mm') && Y.column_x_0_at_half_step < 0.01, 'round: at 5.8 μm the result is wrong by 1 %; with one direction the phase passed 2π (10.8 rad) without harm; the column x = 0 holds less than 1 % of the light');
    report(ALL_PARTS.find((p) => p.id === 'sshbpm').steps.at(-1).html.includes('The next part does this for two waveguides') && GROUPS.find((gr) => gr.parts.some((p) => p.id === 'round')).parts.map((p) => p.id).join() === 'glass,guide,coupler,sshbpm,round', 'round is the last part of Exercise 5, and the part before it leads to it'); }
  function detunedEqual() { return B.detunedMax(B.DN, B.DN).most; }
}

console.log('4. the reader of typed numbers');
{
  const rows = [['0.5', 0.5], ['.5', 0.5], ['0,5', 0.5], ['-0.2', -0.2], ['−0.2', -0.2], ['–0.2', -0.2], ['+3', 3], ['1e-3', 0.001], ['1/4', 0.25], ['0.5/2', 0.25], ['pi', PI], ['π', PI], ['0.5pi', PI / 2], ['0.5 π', PI / 2], ['2*pi', TAU], ['pi/2', PI / 2], ['3π/4', 0.75 * PI], [' 7 ', 7], ['-0', 0],
    ['', 'empty'], [' ', 'empty'], ['\t\n', 'empty'], ['abc', 'unreadable'], ['0.72+0.44i', 'unreadable'], ['1..2', 'unreadable'], ['1/0', 'unreadable'], ['--1', 'unreadable'], ['0x10', 'unreadable'], ['Infinity', 'unreadable'], ['NaN', 'unreadable'], ['1e', 'unreadable'], ['e3', 'unreadable'], ['1e999', 'unreadable'], ['1,2,3', 'unreadable'], ['1 2', 'unreadable'], ['1/2/3', 'unreadable'], ['1/-4', 'unreadable'], ['1/4pi', 'unreadable'], ['2pi3', 'unreadable'], ['pi pi', 'unreadable'], ['-', 'unreadable'], ['(1)', 'unreadable'], ['1 cell', 'unreadable'], ['5.', 5], ['-3.', -3], ['4.e0', 4], ['5,', 'unreadable'], ['63.43°', 'unreadable']];
  let bad = 0;
  for (const [text, want] of rows) { const p = parse(text); const ok = typeof want === 'string' ? p.state === want : p.state === 'ok' && close(p.value, want, 1e-12) && Object.is(p.value, p.value + 0); if (!ok) { bad++; console.log('       ', JSON.stringify(text), '→', JSON.stringify(p), ' expected', want); } }
  report(bad === 0, `${rows.length} strings are read as expected`);
  report(parse('63.43°', { unit: 'deg' }).value === 63.43 && parse('63.43 deg', { unit: 'deg' }).value === 63.43 && parse('pi/2°', { unit: 'deg' }).state === 'unreadable', 'the unit behind a number only in a field in degrees');
  let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const alphabet = ['0', '1', '2', '5', '7', '9', '.', ',', '-', '−', '+', '/', 'e', 'E', 'p', 'i', 'π', ' ', '*', '°', 'd', 'g', 'x', 'I', 'N', 'a'];
  let nOk = 0, nBad = 0, trouble = null;
  for (let n = 0; n < 200000 && !trouble; n++) {
    const text = Array.from({ length: 1 + Math.floor(7 * rnd()) }, () => alphabet[Math.floor(alphabet.length * rnd())]).join('');
    let p;
    try { p = parse(text, n % 2 ? { unit: 'deg' } : 'real'); } catch { trouble = `${JSON.stringify(text)} throws`; break; }
    if (p.state === 'ok') {
      nOk++;
      if (!Number.isFinite(p.value) || !Number.isFinite(p.number)) trouble = `${JSON.stringify(text)} gives ${p.value}`;
      const plain = text.trim().replace('−', '-').replace(',', '.');
      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain) && p.value !== Number(plain) + 0) trouble = `${JSON.stringify(text)} read as ${p.value}`;
      if (/[xNa]/.test(text) || /(^|[^pP])I/.test(text) || (/[dg]/.test(text) && p.suffix !== 'deg')) trouble = `${JSON.stringify(text)} was read`;
    } else if (p.state === 'unreadable') nBad++;
    else if (text.trim() !== '') trouble = `${JSON.stringify(text)} is called empty`;
  }
  report(trouble === null && nOk > 1000 && nBad > 1000, '200000 random strings: no error, no NaN, no text read in part', trouble ?? `${nOk} read, ${nBad} unreadable`);
}

console.log(`\n${passed + failed} checks: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

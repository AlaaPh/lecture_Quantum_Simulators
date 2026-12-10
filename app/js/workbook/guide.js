// Exercise 5, second part: one waveguide in the beam propagation. The index step, the light that the waveguide
// holds, the turn of its phase, the eigenvalue E₀ of the mode and the tail of the mode outside the waveguide.
import { arrow } from '../lecture1/panels.js';
import { TAU, tag, axes, minus, curve, dash, dot } from './draw.js';
import { K0, DN, A, DZ, INDEX_RATE, grid, gauss, profile, run, guideRun, heldAt, phaseGain, guideMap, modeE, kappa } from './bpm.js';
import { drawMap } from './glass.js';
import { CODE } from './code.js';

const pic = (o) => () => o;
// 0.975 (k₀ in place of k₀/n₀) and 0.981 (a 2 in the exponent of the profile) are both typed as 0.98: one text for both
const TOO_MUCH = 'Your waveguide holds a little too much light: it is too deep or too wide. The factor of the index step is k₀/n₀ = 2π/λ, not k₀. The profile is e<sup>−x²/a²</sup>, without a 2 in the exponent.';
const f = (v, d) => minus(v.toFixed(d));
const held = () => heldAt(2000), turn = () => phaseGain(2000, 2500);
const E0 = () => 1000 * modeE();                                          // per mm
const E_USED = 2.95;                                                      // |E₀| in 1/mm, as the last question states it
const PROFILE = '<span class="nb">Δn(x) = Δn<sub>0</sub> · e<sup>−x²/a²</sup>,</span> <span class="nb">Δn<sub>0</sub> = 2.4 · 10<sup>−3</sup>,</span> <span class="nb">a = 1.2 μm</span>';

const steps = [
  { type: 'info', title: 'A waveguide in six small questions', button: 'Start',
    html: `<p class="step-text">A waveguide is a line in the glass along which the refractive index is a little higher. In this workbook the index of one waveguide at x = 0 is raised by</p>
      <div class="step-formula">${PROFILE}</div>
      <p class="step-text">Δn<sub>0</sub> is the index contrast of the waveguide, and a sets its width. Now the second term of the wave equation counts: <span class="nb">−(k<sub>0</sub>/n<sub>0</sub>) · Δn(x) · ψ.</span> It acts like a potential in the Schrödinger equation. A higher index is a lower potential: the waveguide is a well.</p>
      <p class="step-text">The two numbers Δn<sub>0</sub> and a are chosen so that the waveguides of this workbook couple as strongly as the waveguides of the experiment. You check this in the next part.</p>`,
    pic: pic({ kind: 'index' }) },
  { type: 'number', text: 'Leave the diffraction out for a moment. Then the equation is <span class="nb">i ∂ψ/∂z = −(k<sub>0</sub>/n<sub>0</sub>) · Δn(x) · ψ</span> at each point x, and the light there only turns its phase:',
    formula: 'ψ(z) = e<sup>+i · (k₀/n₀) · Δn(x) · z</sup> · ψ(0)',
    ask: 'How fast does the phase turn in the middle of the waveguide? Calculate (k₀/n₀) · Δn₀, per millimetre.', label: '(k₀/n₀) · Δn₀ =', unit: 'mm⁻¹', ref: 1000 * INDEX_RATE, tol: 0.06, ph: '00.0',
    hint: 'k₀/n₀ = 2π/λ = 6.100 μm⁻¹ = 6100 mm⁻¹. Multiply by 0.0024.', how: '(k₀/n₀) · Δn₀ = 6100 mm⁻¹ · 0.0024 = 14.6 mm⁻¹.',
    wrongs: [{ ref: 1000 * K0 * DN, tol: 0.06, text: 'This is k₀ · Δn₀. Divide by n₀ = 1.5: the factor is k₀/n₀ = 2π/λ.' },
      { ref: INDEX_RATE, tol: 0.0006, text: 'This is per micrometre. The field asks per millimetre: multiply by 1000.' }],
    after: '14.6 mm⁻¹: in the middle of the waveguide the phase runs ahead of the glass by 14.6 rad on each millimetre. The couplings of Exercise 4 were about 0.1 mm⁻¹. The well is deep; the coupling will be a small effect at its edge.',
    pic: (ok) => ({ kind: 'index', depth: ok }) },
  { type: 'info', title: 'One step with a waveguide',
    html: `<p class="step-text">A step of the length dz now has two parts, one after the other. Each of them uses the whole dz:</p>
      <p class="step-text"><b>1.</b> the index step: multiply ψ(x) at each point by <span class="nb">e<sup>+i · (k₀/n₀) · Δn(x) · dz</sup>;</span></p>
      <p class="step-text"><b>2.</b> the diffraction step of the last part: fft, times <span class="nb">e<sup>−i · q² · dz/(2k₀)</sup>,</span> ifft.</p>
      <p class="step-text">One after the other is not exact, because in the glass both happen at the same time. The error vanishes for small steps. <span class="nb">dz = ${DZ} μm</span> is small enough for these waveguides.</p>`,
    pic: pic({ kind: 'index', depth: true }) },
  { type: 'number', text: 'Put one waveguide at x = 0 into your program and send the beam of the last part into it: <span class="nb">ψ(x) = e<sup>−x²/w₀²</sup>,</span> <span class="nb">w<sub>0</sub> = 5 μm.</span> Make 400 steps of 5 μm, up to <span class="nb">z = 2 mm.</span>',
    ask: 'Which part of the light is still within 10 μm of the waveguide? Divide the sum of |ψ|² over the points with |x| < 10 μm by the sum over all points.', label: 'part =', unit: '', ref: held, tol: 0.006, ph: '0.00',
    hint: 'Without a waveguide the answer is 0.18. If your number is close to 0, the waveguide pushes the light out: check the sign of the index step.',
    how: CODE.bpmGuide,
    wrongs: [{ ref: () => heldAt(2000, { sign: -1 }), tol: 0.004, text: 'Your waveguide pushes the light out. The index step is e<sup>+i · (k₀/n₀) · Δn · dz</sup>, with a plus: a higher index must hold the light.' },
      { ref: () => heldAt(2000, { noIndex: true }), tol: 0.006, text: 'The beam spreads as in glass. Is ψ multiplied by the phase of the index step in every step?' },
      { ref: () => heldAt(2000, { noN0: true }), tol: 0.004, text: TOO_MUCH },
      { ref: () => heldAt(2000, { a: A * Math.SQRT2 }), tol: 0.004, text: TOO_MUCH }],
    after: () => `${f(held(), 2)}: the waveguide holds the light. In glass only 0.18 would be left within 10 μm. About 3 % of the light left to the sides on the first half millimetre: the beam did not have exactly the shape that the waveguide holds. 1 % more belongs to the light that stays, but lies further out than 10 μm.`,
    pic: (ok) => ({ kind: 'map', glass: !ok }) },
  { type: 'choice', text: 'The picture shows the light in the waveguide from z = 0 to z = 2 mm.',
    ask: 'What does the light in the waveguide do after the first half millimetre?', look: true, options: ['It gets wider and wider.', 'It keeps its width.', 'It gets narrower and narrower.'], ref: 'It keeps its width.',
    hint: 'Compare the width of the bright stripe at z = 1 mm and at z = 2 mm.',
    after: 'It keeps its shape. Such light is an eigenstate of the wave equation: <span class="nb">ψ(x, z) = u(x) · e<sup>−iE₀z</sup>.</span> Only its phase turns. It is called the mode of the waveguide, and E<sub>0</sub> is its eigenvalue. The one complex number per waveguide of Exercises 1 to 4 was the amplitude of this mode.',
    pic: pic({ kind: 'map' }) },
  { type: 'number', text: 'Measure E<sub>0</sub> with your program. Look at the complex number ψ at x = 0, once at z = 2 mm and once at z = 2.5 mm.',
    ask: 'By which angle has ψ(0) turned between the two? (The angle of the quotient: ψ at 2.5 mm divided by ψ at 2 mm.)', label: 'angle =', unit: 'rad', ref: turn, tol: 0.012, ph: '0.00',
    hint: 'Store ψ at x = 0 after 400 steps and after 500 steps. numpy: angle(later/before); MATLAB: angle(later/before).',
    how: CODE.bpmPhase,
    wrongs: [{ ref: () => -turn(), tol: 0.012, text: 'The sign is reversed: divide the later number by the earlier one.' },
      { ref: () => phaseGain(2000, 3000), tol: 0.012, text: 'This is the turn over 1 mm, from z = 2 mm to z = 3 mm. The question asks for 0.5 mm.' },
      { ref: () => phaseGain(2000, 2500, { noN0: true }), tol: 0.012, text: 'Your waveguide is too deep: the factor of the index step is k₀/n₀ = 2π/λ, not k₀.' },
      { ref: () => (turn() * 180) / Math.PI, tol: 0.7, text: 'This is the angle in degrees. The field asks for radians.' }],
    after: () => `${f(turn(), 2)} rad in half a millimetre, counter-clockwise.`,
    pic: (ok) => ({ kind: 'phase', angle: ok }) },
  { type: 'number', text: () => `The mode is <span class="nb">ψ ∝ e<sup>−iE₀z</sup>:</span> over a distance Δz its phase turns by −E<sub>0</sub> · Δz. You measured +${f(turn(), 2)} rad over <span class="nb">Δz = 0.5 mm.</span>`,
    ask: 'Calculate E₀.', label: 'E₀ =', unit: 'mm⁻¹', ref: () => -turn() / 0.5, tol: 0.03, ph: '0.00',
    hint: '−E₀ · 0.5 mm = 1.48. Mind the sign.', how: 'E₀ = −1.48 / 0.5 mm = −2.96 mm⁻¹ (−2.97 with all digits of the angle).',
    wrongs: [{ ref: () => turn() / 0.5, tol: 0.03, text: 'Check the sign. The phase grows, and ψ ∝ e<sup>−iE₀z</sup>: so E₀ is negative.' },
      { ref: () => -turn() * 0.5, tol: 0.02, text: 'Divide the angle by 0.5 mm, do not multiply.' },
      { ref: () => -turn(), tol: 0.02, text: 'This is the angle itself. E₀ is the angle per millimetre, with a minus: divide by 0.5 mm.' }],
    after: () => `E<sub>0</sub> = ${f(-turn() / 0.5, 2)} mm⁻¹. (The exact eigenvalue of the mode is ${f(E0(), 2)} mm⁻¹; the few per cent of light that are not in the mode disturb the phase a little.) Negative means bound: a wave in glass has q²/(2k<sub>0</sub>) ≥ 0, the mode lies below all of them. Until now this number was left out of H: the same number on the whole diagonal changes no |ψ|². Only a difference between the waveguides counts, like the ±Δ of Exercise 3.`,
    pic: pic({ kind: 'phase', angle: true }) },
  { type: 'number', text: 'Outside the waveguide Δn = 0, and the mode obeys <span class="nb">E<sub>0</sub> · u = −u″/(2k<sub>0</sub>).</span> Because E<sub>0</sub> is negative, the solution is no wave but a tail that falls off:',
    formula: '<span class="nb">u(x) ∝ e<sup>−κ·|x|</sup>,</span> <span class="nb">κ = √(2k<sub>0</sub> · |E<sub>0</sub>|)</span>',
    ask: 'Calculate κ. Use |E₀| = 2.95 mm⁻¹ = 0.00295 μm⁻¹ and k₀ = 9.15 μm⁻¹.', label: 'κ =', unit: 'μm⁻¹', ref: () => kappa(), tol: 0.002, ph: '0.000',
    hint: '2 · 9.15 · 0.00295 = 0.0540. Take the square root.', how: 'κ = √(2 · 9.15 μm⁻¹ · 0.00295 μm⁻¹) = √0.0540 μm⁻¹ = 0.232 μm⁻¹.',
    wrongs: [{ ref: Math.sqrt(2 * K0 * E_USED), tol: 0.01, text: 'Use |E₀| in μm⁻¹, as k₀: 0.00295 μm⁻¹.' },
      { ref: Math.sqrt((K0 * E_USED) / 1000), tol: 0.002, text: 'The factor 2 is missing: κ = √(2k₀ · |E₀|).' },
      { ref: (2 * K0 * E_USED) / 1000, tol: 0.002, text: 'This is κ². Take the square root.' }],
    after: () => `κ = ${f(kappa(), 3)} μm⁻¹: outside the waveguide the mode falls to 1/e every 1/κ = ${f(1 / kappa(), 1)} μm. A neighbour at a distance of 17 μm stands in this tail, where u has fallen to e<sup>−4</sup> = 2 %. This small remainder couples the two waveguides.`,
    pic: (ok) => ({ kind: 'tail', slope: ok }) },
  { type: 'info', title: 'This part is done', end: true,
    html: `<p class="step-text">A waveguide is a well in the wave equation. It holds light of one shape, the mode, which only turns its phase: ψ(x, z) = u(x) · e<sup>−iE₀z</sup>. Outside the waveguide the mode falls off as e<sup>−κ|x|</sup>.</p>
      <p class="step-text">Next: a second waveguide stands in this tail.</p>`,
    pic: pic({ kind: 'tail', slope: true }) },
];

// ---------- pictures ----------
// the index profile Δn(x) of one waveguide
function drawIndex(ctx, w, h, c, st) {
  const { X, Y } = axes(ctx, c, w, h, { xlim: [-12, 12], ylim: [0, 2.9], xticks: [-10, -5, 0, 5, 10], yticks: [0, 1, 2], xlabel: 'position x (μm)', ylabel: 'Δn  (10⁻³)', grid: [1, 2] });
  ctx.save(); ctx.fillStyle = c.psi; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(-12), Y(0)); for (let i = 0; i <= 240; i++) { const x = -12 + i / 10; ctx.lineTo(X(x), Y(1000 * DN * Math.exp(-(x * x) / (A * A)))); } ctx.lineTo(X(12), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
  curve(ctx, X, Y, (x) => 1000 * DN * Math.exp(-(x * x) / (A * A)), -12, 12, c.psi, 2.8, 300);
  const y = Y((1000 * DN) / Math.E);
  ctx.strokeStyle = c.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(0), y); ctx.lineTo(X(A), y); ctx.moveTo(X(0), y - 5); ctx.lineTo(X(0), y + 5); ctx.moveTo(X(A), y - 5); ctx.lineTo(X(A), y + 5); ctx.stroke();
  tag(ctx, 'a = 1.2 μm', X(A) + 8, y, { color: c.fg, px: 12.5, align: 'left' });
  tag(ctx, 'Δn₀ = 2.4 · 10⁻³', X(0) + 10, Y(1000 * DN) - 4, { color: c.fg, px: 12.5, align: 'left' });
  if (st.depth) tag(ctx, 'phase: 14.6 rad per mm', X(0) + 10, Y(1000 * DN) + 16, { color: c.hpsi, px: 12.5, align: 'left' });
  return 'How much the refractive index is raised across one waveguide. Outside it the glass has n₀ = 1.5.';
}

function drawGuideMap(ctx, w, h, c, st) {
  if (st.glass) {                                    // before the answer: what the same beam does without a waveguide
    const g = grid(), rows = [], psi = gauss(g), per = 4;
    rows.push(Float32Array.from(psi.re, (r) => r * r));
    run(psi, null, g, 400, { each: (p, n) => { if (n % per === 0) rows.push(Float32Array.from(p.re, (r, j) => r * r + p.im[j] * p.im[j])); } });
    drawMap(ctx, w, h, c, rows, { zmax: 2000, xmax: 60 });
    return 'For comparison: the beam in glass without a waveguide, up to z = 2 mm. It spreads.';
  }
  const { X, Y } = drawMap(ctx, w, h, c, guideMap(2000, 100), { zmax: 2000, xmax: 60 });
  for (const sgn of [-1, 1]) dash(ctx, X(sgn * 10), Y(0), X(sgn * 10), Y(2), c['fg-2'], 1.2);
  tag(ctx, '|x| < 10 μm', X(0), Y(2) + 14, { color: c.fg, bg: c.surface, px: 12 });
  return 'The same beam with a waveguide at x = 0, up to z = 2 mm. The bright stripe is the light that the waveguide holds; the weak light left and right of it leaves.';
}

// the complex number ψ(0) at z = 2 mm and at z = 2.5 mm
function drawPhase(ctx, w, h, c, st) {
  const r = guideRun(5000), a = Math.round(2000 / DZ), b = Math.round(2500 / DZ), R = Math.min(w, h) * 0.34, cx = w / 2, cy = h / 2 + 4, len = Math.hypot(r.re[a], r.im[a]);
  ctx.strokeStyle = c.line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.moveTo(cx - R - 14, cy); ctx.lineTo(cx + R + 14, cy); ctx.moveTo(cx, cy - R - 14); ctx.lineTo(cx, cy + R + 14); ctx.stroke();
  tag(ctx, 'Re', cx + R + 16, cy - 10, { color: c['fg-2'], px: 12, wt: 500, align: 'right' }); tag(ctx, 'Im', cx + 12, cy - R - 8, { color: c['fg-2'], px: 12, wt: 500 });
  const tip = (n) => [cx + (R * r.re[n]) / len, cy - (R * r.im[n]) / len], A1 = tip(a), B1 = tip(b), a0 = Math.atan2(r.im[a], r.re[a]);
  arrow(ctx, cx, cy, A1[0], A1[1], c['fg-2'], 2.6, 9); arrow(ctx, cx, cy, B1[0], B1[1], c.psi, 2.8, 9);
  const out = (p, d) => [cx + (p[0] - cx) * d, cy + (p[1] - cy) * d];
  tag(ctx, 'z = 2 mm', ...out(A1, 1.2), { color: c['fg-2'], px: 12.5, wt: 500, bg: c.surface }); tag(ctx, 'z = 2.5 mm', ...out(B1, 1.2), { color: c.psi, px: 12.5, bg: c.surface });
  ctx.strokeStyle = c.hpsi; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.42, -a0, -(a0 + turn()), true); ctx.stroke();
  const mid = a0 + turn() / 2;
  tag(ctx, st.angle ? `${f(turn(), 2)} rad` : '?', cx + R * 0.58 * Math.cos(mid), cy - R * 0.58 * Math.sin(mid), { color: c.hpsi, px: 13.5, bg: c.surface });
  return 'The complex number ψ at x = 0 as an arrow, at z = 2 mm and at z = 2.5 mm. Between the two it turns counter-clockwise.';
}

// the light that the waveguide holds at z = 2 mm, with its tail and a neighbour 17.25 μm away
function drawTail(ctx, w, h, c, st) {
  const g = grid(), psi = run(gauss(g), profile(g, [0]), g, 400), m = g.N / 2, top = Math.hypot(psi.re[m], psi.im[m]);
  const { X, Y } = axes(ctx, c, w, h, { xlim: [-8, 26], ylim: [0, 1.12], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 0.5, 1], xlabel: 'position x (μm)', ylabel: '|ψ| at z = 2 mm', grid: [0.5, 1] });
  ctx.save(); ctx.fillStyle = c['fg-2']; ctx.globalAlpha = 0.16; for (const x0 of [0, 17.25]) { ctx.fillRect(X(x0 - A), Y(1.12), X(x0 + A) - X(x0 - A), Y(0) - Y(1.12)); } ctx.restore();
  tag(ctx, 'waveguide', X(0), Y(1.12) + 12, { color: c['fg-2'], px: 12, wt: 500 }); tag(ctx, 'a neighbour', X(17.25), Y(1.12) + 12, { color: c['fg-2'], px: 12, wt: 500 });
  ctx.strokeStyle = c.psi; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.beginPath(); let on = false;
  for (let j = 0; j < g.N; j++) { const x = g.x[j]; if (x < -8 || x > 26) continue; const v = Math.hypot(psi.re[j], psi.im[j]) / top; if (on) ctx.lineTo(X(x), Y(v)); else { ctx.moveTo(X(x), Y(v)); on = true; } }
  ctx.stroke();
  if (st.slope) {                                    // e^(−κx) through the curve at x = 6 μm
    const j6 = m + Math.round(6 / g.dx), v6 = Math.hypot(psi.re[j6], psi.im[j6]) / top, k = kappa();
    ctx.save(); ctx.strokeStyle = c.hpsi; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = 3 + (23 * i) / 100, y = v6 * Math.exp(-k * (x - 6)); if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.restore();
    tag(ctx, 'e^(−κx), κ = 0.232 μm⁻¹', X(9), Y(0.42), { color: c.hpsi, px: 12.5, align: 'left', bg: c.surface });
    dot(ctx, X(17.25), Y(v6 * Math.exp(-k * 11.25)), 5, c.hpsi);
  }
  return `The held light |ψ| across the sample, with the largest value set to 1. Grey: the waveguide and the place of a neighbour at 17.25 μm.${st.slope ? ' Dashed: the tail e^(−κx).' : ''}`;
}

function draw(panel, st, c) {
  const { ctx, w, h } = panel;
  if (st.kind === 'index') return drawIndex(ctx, w, h, c, st);
  if (st.kind === 'map') return drawGuideMap(ctx, w, h, c, st);
  if (st.kind === 'phase') return drawPhase(ctx, w, h, c, st);
  return drawTail(ctx, w, h, c, st);
}

export const guide = { id: 'guide', title: 'A waveguide', steps, draw };

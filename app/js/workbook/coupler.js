// Exercise 5, third part: two waveguides in the beam propagation (task 10a). The light passes from one to the
// other as for two complex numbers with a coupling J; the distance at which both are equally bright gives J;
// J for three distances against the coupling measured in the experiment.
import { tag, axes, minus, curve, dash, dot } from './draw.js';
import { DN, A, W0, law, rightAt, halfDistance, fullDistance, J, couplerRun, couplerMap, LONG, kappa } from './bpm.js';
import { drawMap } from './glass.js';
import { CODE } from './code.js';

const S = 17.25, NEAR = 15, FAR = 18;
const pic = (o) => () => o;
const f = (v, d) => minus(v.toFixed(d));
const at5 = () => rightAt(5000), zHalf = () => halfDistance(S) / 1000, Js = () => J(S);       // z in mm, J in 1/mm
const gamma = () => Math.log(J(NEAR) / J(FAR)) / (FAR - NEAR);
const LAW = '<span class="nb">J(s) = 6.672 mm<sup>−1</sup> ·</span> <span class="nb">e<sup>−0.2348 · s/μm</sup></span>';

const steps = [
  { type: 'info', title: 'Two waveguides in eight small questions', button: 'Start',
    html: `<p class="step-text">Now two waveguides, at x = −s/2 and at x = +s/2. Their distance is <span class="nb">s = 17.25 μm,</span> the average distance in the lattice of Exercise 4. The beam enters the left one.</p>
      <p class="step-text">Until now two neighbouring waveguides were two complex numbers, with the coupling J next to the diagonal of the matrix H. For two waveguides alone lecture 2 gave the result: the light goes over to the other waveguide and comes back. J was a number that somebody gave you.</p>
      <p class="step-text">Does the wave equation do the same? And where does J come from? This is task 10a of the task sheet: how do you change a coupling in a beam propagation?</p>`,
    pic: pic({ kind: 'two' }) },
  { type: 'number', text: 'Put the two waveguides into your program: Δn(x) is the sum of one waveguide at −s/2 and one at +s/2, with <span class="nb">s = 17.25 μm.</span> Start the beam in the left one: <span class="nb">ψ(x) = e<sup>−(x + s/2)²/w₀²</sup>.</span> Make 1000 steps of 5 μm, up to <span class="nb">z = 5 mm.</span>',
    ask: 'Which part of the light is in the right half of the grid, x ≥ 0? Divide the sum of |ψ|² over these points by the sum over all points.', label: 'part =', unit: '', ref: at5, tol: 0.008, ph: '0.00',
    hint: 'The two waveguides stand at x = −8.625 μm and x = +8.625 μm. The beam starts at −8.625 μm.',
    how: CODE.bpmCoupler,
    wrongs: [{ ref: () => 1 - at5(), tol: 0.008, text: 'This is the part on the left, or your beam started in the right waveguide. The beam starts at x = −s/2; the question asks for x ≥ 0.' },
      { ref: 0.5, tol: 0.008, text: 'Half of the light on each side from the start on: your beam starts at x = 0, between the waveguides. It starts in the left one, at x = −s/2.' },
      { ref: () => rightAt(5000, S, { only: 'left' }), tol: 0.004, text: 'Hardly any light has gone over: is the second waveguide in Δn(x)? It is the sum of two waveguides.' },
      { ref: () => rightAt(5000, 2 * S), tol: 0.004, text: 'Hardly any light has gone over: your waveguides stand at ±17.25 μm and are 34.5 μm apart. They stand at ±s/2 = ±8.625 μm.' }],
    after: () => `${f(at5(), 2)}: after 5 mm almost a third of the light is in the right waveguide. Nothing in your program says "coupling": the mode of the left waveguide has a tail at the place of the right one, and the wave equation does the rest.`,
    pic: (ok) => (ok ? { kind: 'map' } : { kind: 'two' }) },
  { type: 'choice', text: 'The picture shows the part of the light on the right while you go on to z = 16 mm.',
    ask: 'Where is the light at z = 13.4 mm?', look: true, options: ['almost all on the left', 'half on each side', 'almost all on the right'], ref: 'almost all on the right',
    hint: 'Read the curve at z = 13.4 mm: how close to 1 is it?',
    after: () => `Almost all of it is on the right, ${f(rightAt(fullDistance()), 2)}, and then it comes back. Two complex numbers with the coupling J do the same: for them <span class="nb">i dψ/dz = Hψ</span> gives the light in the second waveguide as <span class="nb">sin²(J · z).</span> All of it has gone over at <span class="nb">z = π/(2J),</span> the coupling length of lecture 2.`,
    pic: (ok) => ({ kind: 'part', sine: ok }) },
  { type: 'number', text: 'For two complex numbers with the coupling J the light on the right is <span class="nb">sin²(J · z).</span> It is one half when <span class="nb">J · z = π/4.</span> Find this place in your program.',
    ask: 'At which z is half of the light on the right for the first time?', label: 'z =', unit: 'mm', ref: zHalf, tol: 0.03, ph: '0.00',
    hint: 'Store the part on the right after every step and look for the first step with more than 0.5. It lies between 6 mm and 8 mm.',
    how: CODE.bpmHalf,
    wrongs: [{ ref: () => fullDistance() / 1000, tol: 0.5, text: 'There almost all the light is on the right. The question asks for the place where half of it is.' },
      { ref: () => halfDistance(S, { dz: 20 }) / 1000, tol: 0.03, text: 'Your step is too long. With dz = 20 μm the index step and the diffraction step no longer follow each other closely enough, and the result is wrong by 13 %. Use dz = 5 μm.' },
      { ref: () => halfDistance(S), tol: 30, text: 'This is in micrometres. The field asks for millimetres.' }],
    after: () => `z = ${f(zHalf(), 2)} mm. Here the two waveguides are equally bright.`,
    pic: (ok) => ({ kind: 'part', half: ok, sine: true }) },
  { type: 'number', text: () => `Half of the light is on the right at <span class="nb">z = ${f(zHalf(), 2)} mm,</span> and there <span class="nb">J · z = π/4.</span>`,
    ask: 'Calculate J.', label: 'J =', unit: 'mm⁻¹', ref: Js, tol: 0.0008, ph: '0.000',
    hint: 'π/4 = 0.7854. Divide by 6.83 mm.', how: 'J = 0.7854 / 6.83 mm = 0.115 mm⁻¹.',
    wrongs: [{ ref: () => 2 * Js(), tol: 0.0015, text: 'J · z = π/2 holds where all the light is on the right. Here half of it is: J · z = π/4.' },
      { ref: () => 1 / Js(), tol: 0.05, text: 'This is z divided by π/4. J is π/4 divided by z.' }],
    after: () => `J = ${f(Js(), 3)} mm⁻¹. The coupling length π/(2J) is ${f(Math.PI / (2 * Js()), 1)} mm: near it almost all the light was on the right, and the top of that curve is flat. In Exercises 1 to 4 such a number stood next to the diagonal of H. Now it follows from the refractive index of the glass.`,
    pic: pic({ kind: 'part', half: true, sine: true }) },
  { type: 'number', text: 'Compare with the experiment. There the coupling of two waveguides was measured for many distances s. You used the result in Exercise 4:',
    formula: LAW, ask: 'Calculate the measured coupling for s = 17.25 μm.', label: 'J =', unit: 'mm⁻¹', ref: law(S), tol: 0.0008, ph: '0.000',
    hint: '0.2348 · 17.25 = 4.050 and e<sup>−4.050</sup> = 0.01742.', how: 'J = 6.672 mm⁻¹ · 0.01742 = 0.116 mm⁻¹.',
    wrongs: [{ ref: Js, tol: 0.0004, text: 'This is the J of your program. The question asks for the measured one: put s = 17.25 into the formula.' }],
    after: () => `Measured: ${f(law(S), 3)} mm⁻¹. Your program: ${f(Js(), 3)} mm⁻¹, 1 % less. The index contrast Δn<sub>0</sub> and the width a of the waveguides of this workbook were chosen for this agreement: a real waveguide has two directions across the sample, your program has one.`,
    pic: (ok) => ({ kind: 'law', points: [S], measured: ok }) },
  { type: 'number', text: 'Task 10a: how do you change a coupling in a beam propagation? There is no matrix in which you could write another number. You can only change the glass. Move the waveguides closer: <span class="nb">s = 15 μm.</span>',
    ask: 'Find again the z at which half of the light is on the right, and from it J.', label: 'J =', unit: 'mm⁻¹', ref: () => J(NEAR), tol: 0.0015, ph: '0.000',
    hint: 'Change s in the index profile and in the start of the beam. The place is near z = 4 mm, and J = π/(4z).',
    how: CODE.bpmLaw,
    wrongs: [{ ref: Js, tol: 0.0008, text: 'This is the coupling for s = 17.25 μm. Put s = 15 μm into the index profile and into the start of the beam.' },
      { ref: () => halfDistance(NEAR) / 1000, tol: 0.03, text: 'This is the distance z in mm. The coupling is J = π/(4z).' }],
    after: () => `Half of the light is on the right at z = ${f(halfDistance(NEAR) / 1000, 2)} mm, so J = ${f(J(NEAR), 3)} mm⁻¹. The waveguides are 2.25 μm closer, and the coupling is ${f(J(NEAR) / Js(), 1)} times as strong.`,
    pic: (ok) => ({ kind: 'law', points: ok ? [S, NEAR] : [S], measured: true }) },
  { type: 'number', text: 'And further apart: <span class="nb">s = 18 μm.</span>',
    ask: 'Which J does your program give?', label: 'J =', unit: 'mm⁻¹', ref: () => J(FAR), tol: 0.001, ph: '0.000',
    hint: 'The place where half of the light is on the right is now near z = 8 mm.',
    how: CODE.bpmLaw,
    wrongs: [{ ref: () => J(NEAR), tol: 0.0015, text: 'This is the coupling for s = 15 μm. Now s = 18 μm.' }, { ref: Js, tol: 0.0008, text: 'This is the coupling for s = 17.25 μm. Now s = 18 μm.' },
      { ref: () => halfDistance(FAR) / 1000, tol: 0.03, text: 'This is the distance z in mm. The coupling is J = π/(4z).' }],
    after: () => `J = ${f(J(FAR), 3)} mm⁻¹ at 18 μm and ${f(J(NEAR), 3)} mm⁻¹ at 15 μm: a factor of ${f(J(NEAR) / J(FAR), 2)} for 3 μm. A chain in which these two distances alternate has a strong and a weak coupling. It is an SSH chain.`,
    pic: (ok) => ({ kind: 'law', points: ok ? [S, NEAR, FAR] : [S, NEAR], measured: true }) },
  { type: 'number', text: () => `If the coupling falls as <span class="nb">J(s) ∝ e<sup>−γ·s</sup>,</span> two couplings give the number γ: <span class="nb">γ = ln(J(15 μm) / J(18 μm)) / 3 μm.</span> Your couplings are ${f(J(NEAR), 3)} mm⁻¹ and ${f(J(FAR), 4)} mm⁻¹.`,
    ask: 'Calculate γ.', label: 'γ =', unit: 'μm⁻¹', ref: gamma, tol: 0.002, ph: '0.000',
    hint: '0.195 / 0.0966 = 2.019 and ln 2.019 = 0.7026. Divide by 3 μm.', how: 'γ = 0.7026 / 3 μm = 0.234 μm⁻¹.',
    wrongs: [{ ref: () => Math.log10(J(NEAR) / J(FAR)) / 3, tol: 0.002, text: 'This is the logarithm to the base 10. Take the natural logarithm, ln.' },
      { ref: () => Math.log(J(NEAR) / J(FAR)), tol: 0.004, text: 'This is ln(J(15 μm)/J(18 μm)). Divide it by the 3 μm between the two distances.' },
      { ref: () => -gamma(), tol: 0.002, text: 'Check the sign: divide the larger coupling by the smaller one.' }],
    after: () => `γ = ${f(gamma(), 3)} μm⁻¹. The experiment measured 0.2348 μm⁻¹. And the tail of the mode in the last part fell with κ = ${f(kappa(), 3)} μm⁻¹. The coupling is the tail of one mode at the place of the other waveguide; so it falls with the distance as the tail does.`,
    pic: pic({ kind: 'law', points: [S, NEAR, FAR], measured: true, slope: true }) },
  { type: 'info', title: 'This part is done', end: true,
    html: `<p class="step-text">Two waveguides in the wave equation behave like two complex numbers with a coupling J: the light goes over and comes back. The coupling J is no number that somebody gives you. It follows from the distance of the waveguides and falls as e<sup>−γ·s</sup>.</p>
      <p class="step-text">This answers task 10a: in a beam propagation you change a coupling by the distance between the waveguides. Your program gives the coupling measured in the experiment to about 1 %.</p>`,
    pic: pic({ kind: 'law', points: [S, NEAR, FAR], measured: true, slope: true }) },
];

// ---------- pictures ----------
// the index profile of the two waveguides and the beam at the start
function drawTwo(ctx, w, h, c) {
  const { X, Y } = axes(ctx, c, w, h, { xlim: [-26, 26], ylim: [0, 2.9], xticks: [-20, -10, 0, 10, 20], yticks: [0, 1, 2], xlabel: 'position x (μm)', ylabel: 'Δn  (10⁻³)', grid: [1, 2] });
  const dn = (x) => 1000 * DN * (Math.exp(-((x + S / 2) ** 2) / (A * A)) + Math.exp(-((x - S / 2) ** 2) / (A * A)));
  ctx.save(); ctx.fillStyle = c.psi; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(-26), Y(0)); for (let i = 0; i <= 520; i++) { const x = -26 + i / 10; ctx.lineTo(X(x), Y(dn(x))); } ctx.lineTo(X(26), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
  curve(ctx, X, Y, dn, -26, 26, c.psi, 2.6, 520);
  ctx.save(); ctx.setLineDash([6, 4]); curve(ctx, X, Y, (x) => 2.0 * Math.exp((-2 * (x + S / 2) ** 2) / (W0 * W0)), -26, 26, c.hpsi, 2, 300); ctx.restore();
  tag(ctx, 'the beam at z = 0', X(-S / 2 - 4.2), Y(0.7), { color: c.hpsi, px: 12.5, align: 'right' });
  const y = Y(2.62), a = X(-S / 2), b = X(S / 2);
  ctx.strokeStyle = c.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.moveTo(a, y - 5); ctx.lineTo(a, y + 5); ctx.moveTo(b, y - 5); ctx.lineTo(b, y + 5); ctx.stroke();
  tag(ctx, 's = 17.25 μm', X(0), y - 12, { color: c.fg, px: 12.5 });
  return 'Two waveguides at the distance s: how much the refractive index is raised across the sample. Dashed: the light |ψ|² of the beam at the start, in the left waveguide (its height is not to scale).';
}

function drawCouplerMap(ctx, w, h, c) {
  const { X, Y } = drawMap(ctx, w, h, c, couplerMap(S, 5000, 100), { zmax: 5000, xmax: 30 });
  for (const x0 of [-S / 2, S / 2]) tag(ctx, x0 < 0 ? 'left' : 'right', X(x0), Y(5) + 13, { color: c.fg, bg: c.surface, px: 12 });
  dash(ctx, X(0), Y(0), X(0), Y(5), c['fg-2'], 1.2);
  return 'The light in the two waveguides from z = 0 to z = 5 mm, seen from above. A strong colour means much light. Dashed: x = 0, the border between the left and the right half.';
}

// the part of the light on the right against z, up to 16 mm
function drawPart(ctx, w, h, c, st) {
  const r = couplerRun(S, { zmax: LONG }), { X, Y } = axes(ctx, c, w, h, { xlim: [0, 16], ylim: [0, 1.08], xticks: [0, 4, 8, 12, 16], yticks: [0, 0.5, 1], xlabel: 'z (mm)', ylabel: 'part of the light at x ≥ 0', grid: [0.5, 1] });
  if (st.sine) { ctx.save(); ctx.setLineDash([6, 4]); curve(ctx, X, Y, (z) => Math.sin(Js() * z) ** 2, 0, 16, c['fg-2'], 1.8); ctx.restore(); tag(ctx, 'sin²(J·z)', X(10.4), Y(0.98), { color: c['fg-2'], px: 12.5, wt: 500, align: 'right' }); }
  ctx.strokeStyle = c.psi; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let n = 0; n < r.right.length; n += 8) { const x = X((n * r.dz) / 1000), y = Y(r.right[n]); if (n) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  if (st.half) { const z = zHalf(); dash(ctx, X(z), Y(0), X(z), Y(0.5), c.hpsi); dot(ctx, X(z), Y(0.5), 6, c.hpsi); tag(ctx, `z = ${f(z, 2)} mm`, X(z) + 10, Y(0.5) + 14, { color: c.hpsi, px: 12.5, align: 'left', bg: c.surface }); }
  return `The part of the light in the right half of the grid along z.${st.sine ? ' Dashed: sin²(J·z), the result for two complex numbers with the coupling J of your program.' : ''}`;
}

// the coupling against the distance, on a logarithmic scale: the measured law as a line, the program as dots
function drawLaw(ctx, w, h, c, st) {
  const lo = Math.log(0.05), hi = Math.log(0.3), ticks = [0.05, 0.1, 0.2, 0.3].map((v) => [Math.log(v), String(v)]);
  const { X, Y } = axes(ctx, c, w, h, { xlim: [13.5, 20.5], ylim: [lo, hi], xticks: [14, 15, 16, 17, 18, 19, 20], yticks: ticks, xlabel: 'distance s (μm)', ylabel: 'J (mm⁻¹)', grid: ticks.map((t) => t[0]), pad: { l: 56 } });
  if (st.measured) { curve(ctx, X, Y, (s) => Math.log(law(s)), 13.5, 20.5, c['fg-2'], 2); tag(ctx, 'measured in the experiment', X(16.1), Y(Math.log(law(16.1))) - 16, { color: c['fg-2'], px: 12.5, wt: 500, align: 'left' }); }
  for (const s of st.points) { const v = J(s); dot(ctx, X(s), Y(Math.log(v)), 6.5, c.psi); tag(ctx, f(v, 3), X(s) - 9, Y(Math.log(v)) + 14, { color: c.psi, px: 12.5, align: 'right' }); }
  if (st.slope) tag(ctx, `your program: γ = ${f(gamma(), 3)} μm⁻¹`, X(13.8), Y(lo) - 14, { color: c.psi, px: 12.5, align: 'left' });
  return `The coupling J against the distance s of two waveguides; the scale of J is logarithmic, so e^(−γs) is a straight line. Dots: your program.${st.measured ? ' Line: the coupling measured in the experiment.' : ''}`;
}

function draw(panel, st, c) {
  const { ctx, w, h } = panel;
  if (st.kind === 'two') return drawTwo(ctx, w, h, c);
  if (st.kind === 'map') return drawCouplerMap(ctx, w, h, c);
  if (st.kind === 'part') return drawPart(ctx, w, h, c, st);
  return drawLaw(ctx, w, h, c, st);
}

export const coupler = { id: 'coupler', title: 'Two waveguides', steps, draw };

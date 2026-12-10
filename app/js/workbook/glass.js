// Exercise 5, first part: beam propagation in glass without waveguides. The wave equation, the wavenumber k₀, the
// phase of a tilted wave, the Rayleigh length, and the diffraction step of the student's program (a Fourier
// transform, a phase, the transform back), checked against the formula for a Gaussian beam.
import { cmapSeq, rgbToCss } from '../theme.js';
import { tag, axes, minus, curve, dash, dot } from './draw.js';
import { LAMBDA, N0, K0, W0, DZ, GRID, grid, gauss, run, rayleigh, widthAt, peakFormula, peakAfter, glassMap } from './bpm.js';
import { CODE } from './code.js';

const ZR = rayleigh(), RATE = 1 / (2 * K0);                               // q²/(2k₀) for q = 1 μm⁻¹
const pic = (o) => () => o;
const f = (v, d) => minus(v.toFixed(d));
const peak = () => peakAfter(500);
const EQUATION = '<span class="nb">i ∂ψ/∂z =</span> <span class="nb">−(1/2k<sub>0</sub>) · ∂²ψ/∂x²</span> <span class="nb">− (k<sub>0</sub>/n<sub>0</sub>) · Δn(x) · ψ</span>';

const steps = [
  { type: 'info', title: 'A beam in glass in six small questions', button: 'Start',
    html: `<p class="step-text">Until now one waveguide was one complex number, and the matrix H said how these numbers change along z. Behind this stands a wave: the light is a function ψ(x) of the position x across the sample, and it obeys the wave equation of lecture 2:</p>
      <div class="step-formula">${EQUATION}</div>
      <p class="step-text">z is the distance along the sample; it plays the role of time. The first term makes the light spread sideways: diffraction. The second term holds the light where the refractive index of the glass is raised by Δn(x): there are the waveguides.</p>
      <p class="step-text">A program that moves ψ(x) along z in small steps is called a beam propagation method, BPM. You write one. This part: glass without waveguides, Δn = 0.</p>`,
    pic: pic({ kind: 'map', zmax: 1000 }) },
  { type: 'number', text: `The light of the experiment has the wavelength <span class="nb">λ = ${LAMBDA} μm.</span> The glass has the refractive index <span class="nb">n<sub>0</sub> = ${N0}.</span> Inside the glass the wavelength is n<sub>0</sub> times shorter, so the wavenumber is`,
    formula: 'k<sub>0</sub> = 2π · n<sub>0</sub> / λ', ask: 'Calculate k₀.', label: 'k₀ =', unit: 'μm⁻¹', ref: K0, tol: 0.006, ph: '0.00',
    hint: '2π · 1.5 = 9.425. Divide by 1.03 μm.', how: 'k₀ = 9.425 / 1.03 μm = 9.15 μm⁻¹.',
    wrongs: [{ ref: (2 * Math.PI) / LAMBDA, tol: 0.006, text: 'This is 2π/λ, the wavenumber in air. In the glass the wavelength is shorter: multiply by n₀ = 1.5.' },
      { ref: N0 / LAMBDA, tol: 0.006, text: 'The factor 2π is missing: k₀ = 2π · n₀/λ.' },
      { ref: (2 * Math.PI * LAMBDA) / N0, tol: 0.006, text: 'This is 2π · λ/n₀. The wavenumber is 2π divided by the wavelength in the glass: 2π · n₀/λ.' }],
    after: 'k₀ = 9.15 μm⁻¹. Along z the phase of the light turns once every 0.69 μm. This fast turn is already taken out of ψ: the equation describes only what changes slowly.',
    pic: pic({ kind: 'profile', z: 0 }) },
  { type: 'number', text: 'Take glass only, Δn = 0, and a wave that is tilted against the z axis: <span class="nb">ψ(x) = e<sup>iqx</sup>.</span> The number q tells how fast its phase changes across the sample. Each derivative with respect to x gives a factor iq, so <span class="nb">∂²ψ/∂x² = −q² · ψ</span> and the equation becomes',
    formula: 'i ∂ψ/∂z = (q²/2k<sub>0</sub>) · ψ',
    extra: '<p class="step-text">This is the equation of one supermode with the eigenvalue q²/(2k<sub>0</sub>). The wave keeps its shape and only turns its phase: <span class="nb">ψ(z) = e<sup>−i · q² · z/(2k₀)</sup> · ψ(0).</span></p>',
    ask: 'Calculate q²/(2k₀) for q = 1 μm⁻¹.', label: 'q²/(2k₀) =', unit: 'μm⁻¹', ref: RATE, tol: 0.0006, ph: '0.000',
    hint: '2 · 9.15 = 18.3. Divide 1 by it.', how: 'q²/(2k₀) = 1 μm⁻² / (2 · 9.15 μm⁻¹) = 0.0546 μm⁻¹.',
    wrongs: [{ ref: 1 / K0, tol: 0.0006, text: 'The factor 2 is missing: the eigenvalue is q²/(2k₀).' }, { ref: 2 * K0, tol: 0.02, text: 'This is 2k₀. Divide q² = 1 μm⁻² by it.' }],
    after: '0.055 μm⁻¹: in a step of 5 μm the phase of this wave turns by 0.27 rad, about 16°. A wave with q = 0 does not turn at all, and one with q = 2 μm⁻¹ turns four times as fast.',
    pic: (ok) => ({ kind: 'parabola', at: ok ? 1 : null }) },
  { type: 'number', text: 'A beam is a sum of such waves with many values of q. They turn at different rates, so the beam changes its shape: it spreads. For a beam of the form <span class="nb">ψ(x) = e<sup>−x²/w₀²</sup></span> the result is known. Its width w grows as',
    formula: '<span class="nb">w(z) = w<sub>0</sub> · √(1 + (z/z<sub>R</sub>)²),</span> <span class="nb">z<sub>R</sub> = k<sub>0</sub> · w<sub>0</sub>² / 2</span>',
    ask: 'Calculate z<sub>R</sub> for w₀ = 5 μm.', label: 'z_R =', unit: 'μm', ref: ZR, tol: 0.3, ph: '000.0',
    hint: '9.15 · 25 = 228.75. Divide by 2.', how: 'z_R = 9.15 μm⁻¹ · (5 μm)² / 2 = 114.4 μm.',
    wrongs: [{ ref: K0 * W0 * W0, tol: 0.3, text: 'This is k₀ · w₀². Divide by 2.' }, { ref: (K0 * W0) / 2, tol: 0.3, text: 'w₀ is squared: k₀ · w₀²/2.' },
      { ref: (Math.PI / LAMBDA) * W0 * W0, tol: 0.3, text: 'You used 2π/λ. The wavenumber in the glass is k₀ = 2π · n₀/λ = 9.15 μm⁻¹.' }],
    after: 'z<sub>R</sub> = 114 μm, the Rayleigh length. After this distance the beam is √2 times wider. A beam of 5 μm keeps its width for a tenth of a millimetre only.',
    pic: (ok) => ({ kind: 'width', mark: ok }) },
  { type: 'info', title: 'One step in glass',
    html: `<p class="step-text">Each wave e<sup>iqx</sup> only turns its phase. This gives a step of the length dz that is exact:</p>
      <p class="step-text"><b>1.</b> Write ψ(x) as a sum of the waves e<sup>iqx</sup>. This is the Fourier transform φ(q) of ψ(x): <span class="nb">fft.</span></p>
      <p class="step-text"><b>2.</b> Turn each wave: multiply φ(q) by <span class="nb">e<sup>−i · q² · dz/(2k₀)</sup>.</span></p>
      <p class="step-text"><b>3.</b> Add the waves again, the transform back: <span class="nb">ifft.</span></p>
      <p class="step-text">On a grid of N points with the spacing dx the Fourier transform uses N wavenumbers, in this order: <span class="nb">q = 2π · m/(N · dx)</span> with <span class="nb">m = 0, 1, …, N/2 − 1,</span> <span class="nb">−N/2, …, −1.</span></p>`,
    pic: pic({ kind: 'parabola', at: 1, grid: true }) },
  { type: 'number', text: `Write this step in your program, in Python or MATLAB. The grid: <span class="nb">N = ${GRID.N} points,</span> <span class="nb">dx = ${GRID.dx} μm,</span> <span class="nb">x = −128 μm … 127.5 μm,</span> so that x = 0 is point number 256 (counted from 0; in MATLAB it is index 257). The start is the beam <span class="nb">ψ(x) = e<sup>−x²/w₀²</sup></span> with <span class="nb">w<sub>0</sub> = 5 μm.</span> Make 100 steps of <span class="nb">dz = ${DZ} μm.</span>`,
    ask: 'What is |ψ|² at x = 0 after these 500 μm? At the start it is 1.', label: '|ψ(0)|² =', unit: '', ref: peak, tol: 0.002, ph: '0.000',
    hint: 'The step has three lines: fft, times e<sup>−i · q² · dz/(2k₀)</sup>, ifft. Check that q contains the factor 2π and that q is in the order of the Fourier transform.',
    how: CODE.bpmGlass,
    wrongs: [{ ref: () => peakAfter(500, { k0: (2 * Math.PI) / LAMBDA }), tol: 0.002, text: 'Your k₀ is 2π/λ = 6.10 μm⁻¹. In the glass it is 2π · n₀/λ = 9.15 μm⁻¹.' },
      { ref: () => peakAfter(500, { qScale: 1 / (2 * Math.PI) }), tol: 0.004, text: 'The beam has hardly spread: your wavenumbers are too small. q = 2π · m/(N · dx): is the factor 2π there?' },
      { ref: () => peakAfter(500, { half: true }), tol: 0.002, text: 'The factor 2 is missing in the phase: q² · dz/(2k₀). (The same number also comes out after 1000 μm in place of 500 μm.)' },
      { ref: () => peakAfter(500, { w0: W0 * Math.SQRT2 }), tol: 0.002, text: 'Your beam is wider at the start. It is e<sup>−x²/w₀²</sup>, without a 2 in the exponent.' },
      { ref: () => Math.sqrt(peak()), tol: 0.002, text: 'This is |ψ(0)|. The question asks for its square.' },
      { ref: 1, tol: 0.002, text: 'Nothing has changed. Is the result of each step stored in ψ again? Is the phase complex (1j in Python, 1i in MATLAB)?' }],
    after: () => `${f(peak(), 3)}, and the formula says <span class="nb">1/√(1 + (z/z<sub>R</sub>)²) = ${f(peakFormula(500), 3)}.</span> The light at x = 0 fell to less than a quarter, because the beam is now ${f(widthAt(500) / W0, 1)} times wider. Your step is exact for any dz: ten steps of 50 μm give the same number.`,
    pic: (ok) => ({ kind: 'profile', z: 500, value: ok }) },
  { type: 'choice', text: 'The picture shows your beam from z = 0 to z = 1 mm.',
    ask: 'How wide is the light at z = 1 mm, compared with the start?', look: true, options: ['about the same', 'about 3 times wider', 'about 9 times wider'], ref: 'about 9 times wider',
    hint: 'Compare the bright stripe at the bottom of the picture with the light at the top. The scale counts in μm.',
    after: () => `<span class="nb">w(1 mm) = 5 μm ·</span> <span class="nb">√(1 + (1000/114.4)²)</span> <span class="nb">= ${f(widthAt(1000), 0)} μm.</span> The sample of the experiment is 76 mm long. Without waveguides the light would be spread over millimetres at its end.`,
    pic: pic({ kind: 'map', zmax: 1000, widths: true }) },
  { type: 'choice', text: 'The Fourier transform treats the grid as a ring: its right edge is joined to its left edge. Your grid reaches from −128 μm to +128 μm. You go on to z = 6 mm, where w = 262 μm: the light would reach from −262 μm to +262 μm, twice your grid.',
    ask: 'What does your program show?', look: true, options: ['The beam gets wider and wider.', 'Light that leaves on one side comes back in on the other side.', 'The light disappears at the edges.'], ref: 'Light that leaves on one side comes back in on the other side.',
    hint: 'Look at the picture above z = 3 mm: stripes appear. Two parts of the same light meet there.',
    after: 'The light comes back in and meets itself: the stripes are their interference. No light is lost in this program, the sum of |ψ|² stays the same for ever. So the grid must be wider than everything that happens on it. With waveguides this is easy: they hold the light.',
    pic: pic({ kind: 'map', zmax: 6000 }) },
  { type: 'info', title: 'This part is done', end: true,
    html: `<p class="step-text">In glass every wave e<sup>iqx</sup> only turns its phase, by q² · dz/(2k<sub>0</sub>) in a step dz. A Fourier transform, this phase and the transform back are one exact step of the wave equation.</p>
      <p class="step-text">A narrow beam spreads within a fraction of a millimetre. Next: a waveguide holds it.</p>`,
    pic: pic({ kind: 'map', zmax: 1000, widths: true }) },
];

// ---------- pictures ----------
// The light |ψ(x, z)|² on the plane (x, z): rows from bpm.js, x from −xmax to xmax. Each row is drawn relative to
// the brightest point of the whole picture, with a root so that weak light stays visible.
export function drawMap(ctx, w, h, c, rows, { zmax, xmax = 128, unit = 'mm', xlabel = 'position x (μm)', xticks = null, gamma = 0.5 }) {
  const g = grid(), mm = unit === 'mm', Z = mm ? zmax / 1000 : zmax;
  const zt = mm ? (Z <= 2 ? [0, 0.5, 1, 1.5, 2].filter((v) => v <= Z) : Z <= 6 ? [0, 1, 2, 3, 4, 5, 6].filter((v) => v <= Z) : [0, 4, 8, 12, 16, 20, 30, 40, 50, 60].filter((v) => v <= Z)) : [0, 250, 500, 750, 1000].filter((v) => v <= Z);
  const a = axes(ctx, c, w, h, { xlim: [-xmax, xmax], ylim: [0, Z], xticks: xticks || (xmax > 100 ? [-100, -50, 0, 50, 100] : xmax > 40 ? [-40, -20, 0, 20, 40] : [-30, -20, -10, 0, 10, 20, 30]), yticks: zt, xlabel, ylabel: `z (${mm ? 'mm' : 'μm'})`, pad: { l: 50, t: 14 } });
  const { X, Y } = a, n = rows.length - 1, dy = Math.abs(Y(Z / n) - Y(0));
  let top = 0; for (const r of rows) for (let j = 0; j < r.length; j++) if (r[j] > top) top = r[j];
  const j0 = Math.max(0, Math.round((-xmax - g.x[0]) / g.dx)), j1 = Math.min(g.N - 1, Math.round((xmax - g.x[0]) / g.dx)), per = Math.max(1, Math.floor((j1 - j0) / 260));
  const bw = (X(g.dx * per) - X(0)) + 0.6;
  for (let r = 0; r < n; r++) for (let j = j0; j < j1; j += per) {
    let v = 0; for (let k = 0; k < per; k++) v = Math.max(v, rows[r][j + k]);
    ctx.fillStyle = rgbToCss(cmapSeq(Math.pow(v / top, gamma))); ctx.fillRect(X(g.x[j] - g.dx / 2), Y(((r + 1) * Z) / n), bw, dy + 0.6);
  }
  return a;
}

function drawGlassMap(ctx, w, h, c, st) {
  const far = st.zmax > 1000, { X, Y } = drawMap(ctx, w, h, c, glassMap(st.zmax, 100), { zmax: st.zmax, xmax: far ? 128 : 60, unit: far ? 'mm' : 'μm' });
  if (st.widths) {                                    // the width w(z) to both sides, and the two widths as arrows
    for (const sgn of [-1, 1]) { ctx.strokeStyle = c.hpsi; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const z = (st.zmax * i) / 60, x = sgn * widthAt(z); if (i) ctx.lineTo(X(x), Y(z)); else ctx.moveTo(X(x), Y(z)); } ctx.stroke(); ctx.setLineDash([]); }
    tag(ctx, `w = ${f(widthAt(st.zmax), 0)} μm`, X(0), Y(st.zmax) + 16, { color: c.hpsi, bg: c.surface, px: 12.5 });
    tag(ctx, 'w₀ = 5 μm', X(0), Y(0) - 14, { color: c.hpsi, bg: c.surface, px: 12.5 });
  }
  return far ? 'The beam up to z = 6 mm on the whole grid, which is 256 μm wide. A strong colour means much light. Above z = 3 mm the light has reached the edges of the grid.'
    : `The beam in glass, seen from above: a strong colour means much light. It enters at the bottom with the width w₀ = 5 μm and runs upward.${st.widths ? ' Dashed: the width w(z) of the formula.' : ''}`;
}

// |ψ(x)|² at the start and after z micrometres
function drawProfile(ctx, w, h, c, st) {
  const g = grid(), { X, Y } = axes(ctx, c, w, h, { xlim: [-45, 45], ylim: [0, 1.12], xticks: [-40, -20, 0, 20, 40], yticks: [0, 0.5, 1], xlabel: 'position x (μm)', ylabel: '|ψ|²', grid: [0.5, 1] });
  const line = (psi, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.beginPath(); let on = false; for (let j = 0; j < g.N; j++) { if (Math.abs(g.x[j]) > 45) continue; const v = psi.re[j] ** 2 + psi.im[j] ** 2; if (on) ctx.lineTo(X(g.x[j]), Y(v)); else { ctx.moveTo(X(g.x[j]), Y(v)); on = true; } } ctx.stroke(); };
  if (!st.z) {
    line(gauss(g), c.psi, 2.6);
    const y = Y(Math.exp(-2));                         // |ψ|² = e⁻² at x = ±w₀
    ctx.strokeStyle = c.hpsi; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(0), y); ctx.lineTo(X(W0), y); ctx.moveTo(X(0), y - 5); ctx.lineTo(X(0), y + 5); ctx.moveTo(X(W0), y - 5); ctx.lineTo(X(W0), y + 5); ctx.stroke();
    tag(ctx, 'w₀ = 5 μm', X(W0) + 8, y, { color: c.hpsi, px: 12.5, align: 'left' });
    return 'The beam at z = 0: the light |ψ|² across the sample, for ψ(x) = e^(−x²/w₀²). At x = w₀ the light has fallen to e⁻² = 0.14.';
  }
  line(gauss(g), c['fg-2'], 1.8);
  const psi = run(gauss(g), null, g, Math.round(st.z / DZ)); line(psi, c.psi, 2.6);
  tag(ctx, 'z = 0', X(6), Y(0.86), { color: c['fg-2'], px: 12.5, wt: 500, align: 'left' }); tag(ctx, `z = ${st.z} μm`, X(18), Y(0.16), { color: c.psi, px: 12.5, align: 'left' });
  if (st.value) { dot(ctx, X(0), Y(peak()), 5, c.hpsi); tag(ctx, f(peak(), 3), X(0) + 9, Y(peak()) - 10, { color: c.hpsi, px: 12.5, align: 'left' }); } else tag(ctx, '?', X(0), Y(0.3), { color: c.hpsi, px: 15 });
  return `The light |ψ|² across the sample at the start (grey) and after ${st.z} μm of glass (blue).`;
}

// the eigenvalue q²/(2k₀) of the tilted waves: the band of glass
function drawParabola(ctx, w, h, c, st) {
  const E = (q) => (q * q) / (2 * K0), { X, Y } = axes(ctx, c, w, h, { xlim: [-2.6, 2.6], ylim: [0, 0.4], xticks: [-2, -1, 0, 1, 2], yticks: [0, 0.1, 0.2, 0.3, 0.4], xlabel: 'q (μm⁻¹)', ylabel: 'q²/(2k₀)  (μm⁻¹)', pad: { l: 58 } });
  curve(ctx, X, Y, E, -2.6, 2.6, c.psi, 2.8);
  if (st.grid) for (let m = -106; m <= 106; m += 2) dot(ctx, X(((2 * Math.PI) * m) / (GRID.N * GRID.dx)), Y(E(((2 * Math.PI) * m) / (GRID.N * GRID.dx))), 2.2, c.fg);
  if (st.at != null) { dash(ctx, X(st.at), Y(0), X(st.at), Y(E(st.at)), c.hpsi); dot(ctx, X(st.at), Y(E(st.at)), 6, c.hpsi); tag(ctx, f(E(st.at), 3), X(st.at) + 10, Y(E(st.at)) - 4, { color: c.hpsi, px: 12.5, align: 'left' }); }
  return st.grid ? 'The same curve with wavenumbers of your grid as dots (every second one is drawn). The Fourier transform has one number φ(q) for each of them.'
    : 'How fast the phase of the wave e^(iqx) turns along z: q²/(2k₀). This curve plays the role of the band E(k) of the chain.';
}

// the width w(z) of the beam
function drawWidth(ctx, w, h, c, st) {
  const { X, Y } = axes(ctx, c, w, h, { xlim: [0, 1000], ylim: [0, 48], xticks: [0, 250, 500, 750, 1000], yticks: [0, 10, 20, 30, 40], xlabel: 'z (μm)', ylabel: 'width w (μm)', grid: [10, 20, 30, 40] });
  curve(ctx, X, Y, (z) => widthAt(z), 0, 1000, c.psi, 2.8);
  dot(ctx, X(0), Y(W0), 5, c.fg); tag(ctx, 'w₀ = 5 μm', X(0) + 10, Y(W0) + 16, { color: c.fg, px: 12.5, align: 'left' });
  if (st.mark) { const y = Y(W0 * Math.SQRT2); dash(ctx, X(ZR), Y(0), X(ZR), y, c.hpsi); dot(ctx, X(ZR), y, 6, c.hpsi); tag(ctx, 'z_R = 114 μm: √2 · w₀', X(ZR) + 10, y - 12, { color: c.hpsi, px: 12.5, align: 'left', bg: c.surface }); }
  return 'The width w(z) of a beam that starts with w₀ = 5 μm. Far from the start it grows in proportion to z.';
}

function draw(panel, st, c) {
  const { ctx, w, h } = panel;
  if (st.kind === 'map') return drawGlassMap(ctx, w, h, c, st);
  if (st.kind === 'profile') return drawProfile(ctx, w, h, c, st);
  if (st.kind === 'parabola') return drawParabola(ctx, w, h, c, st);
  return drawWidth(ctx, w, h, c, st);
}

export const glass = { id: 'glass', title: 'A beam in glass', steps, draw };

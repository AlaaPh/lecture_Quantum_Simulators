// Exercise 5, fifth part: beam propagation with two directions x and y across the sample. The index grid Δn(x, y)
// of a round waveguide as a matrix, the step with a Fourier transform in both directions, the field that one
// waveguide holds, and a coupler of two round waveguides: its fields along z and its coupling J against the
// measured one.
import { cmapSeq, rgbToCss } from '../theme.js';
import { TAU, font, tag, axes, minus, curve, dash, dot } from './draw.js';
import { K0, W0, law } from './bpm.js';
import { GRID2, R, S2, LONG2, ROW, MODE2, KNOWN2, grid2, discs, count, rowCount, peak2After, peak2Formula, glass2Field, guide2Run, inside2At, coupler2, right2At, half2Distance, J2 } from './bpm2.js';
import { CODE } from './code.js';

const pic = (o) => () => o;
const f = (v, d) => minus(v.toFixed(d));
const points = () => count(discs(grid2(), [[0, 0]]));
const peak = () => peak2After(200), held = () => inside2At(2000), at3 = () => right2At(3000);
const zHalf = () => half2Distance() / 1000, Jr = () => J2();              // z in mm, J in 1/mm
const EQUATION = '<span class="nb">i ∂ψ/∂z =</span> <span class="nb">−(1/2k<sub>0</sub>) ·</span> <span class="nb">(∂²ψ/∂x² + ∂²ψ/∂y²)</span> <span class="nb">− (k<sub>0</sub>/n<sub>0</sub>) · Δn(x, y) · ψ</span>';
const DZ_LIMIT = (2 * K0 * GRID2.dx ** 2) / Math.PI;                       // the longest step that this grid allows, in μm
const STRETCH = 'So that weak light can be seen, the colour follows |ψ| and not |ψ|²: your own picture of |ψ|² looks narrower.';
const NO_RIM = 'compare with ≤ r², not with < r². The four points (±3 μm, 0) and (0, ±3 μm) lie exactly on the circle and belong to the waveguide.';

const steps = [
  { type: 'info', title: 'A coupler of round waveguides in nine small questions', button: 'Start',
    html: `<p class="step-text">Until now the sample had one direction across, x. A real waveguide is a thin line in the glass, and across it there are two directions, x and y. The light is a function ψ(x, y), and the wave equation has one more term:</p>
      <div class="step-formula">${EQUATION}</div>
      <p class="step-text">In your program ψ becomes a matrix: one complex number for each point of a grid in x and y. Δn(x, y) is a matrix of the same size, the index grid. It says for every point how much the refractive index is raised there.</p>
      <p class="step-text">This part: you build the index grid of two round waveguides side by side. Such a pair is called a directional coupler. Then your beam propagation calculates the field ψ(x, y) at every distance z, and you measure the coupling J.</p>
      <p class="step-text step-files">How to start is in the <a href="notes/exercise5_bpm.pdf" target="_blank" rel="noopener">notes for this part (PDF)</a>. The code to start from is printed there. Here it is as files: <a href="notes/bpm_start.py" download>bpm_start.py</a> and <a href="notes/bpm_start.m" download>bpm_start.m</a>.</p>`,
    pic: pic({ kind: 'index' }) },
  { type: 'number', text: 'The grid has 64 × 64 points with <span class="nb">dx = dy = 1 μm:</span> x and y run from <span class="nb">−32 μm</span> to <span class="nb">31 μm.</span> A round waveguide of the radius <span class="nb">r = 3 μm</span> stands at <span class="nb">x = 0, y = 0.</span> At every grid point inside the circle, <span class="nb">x² + y² ≤ r²,</span> the index is raised by <span class="nb">Δn<sub>0</sub> = 2 · 10<sup>−3</sup>.</span> At all other points Δn = 0.',
    ask: 'How many grid points of the row y = 2 μm lie inside the circle?', label: 'points =', unit: '', ref: () => rowCount(2), tol: 0.01,
    hint: 'In this row y² = 4, so x² ≤ 9 − 4 = 5. Which whole numbers x obey this?',
    how: 'x² ≤ 5 holds for x = −2, −1, 0, 1, 2 (in μm): 5 points. At x = ±3 μm the distance from the centre is √13 μm = 3.6 μm, more than r.',
    wrongs: [{ ref: () => rowCount(0), tol: 0.01, text: 'This is the row y = 0, through the centre. In the row y = 2 μm the circle is narrower: x² ≤ 9 − 4.' },
      { ref: 2 * Math.sqrt(R * R - 4), tol: 0.05, text: 'This is the length of the row inside the circle, 2 · √5 μm. The question asks for the number of grid points: the whole numbers x with x² ≤ 5.' }],
    after: '5 points: x = −2, −1, 0, 1, 2 μm. On a grid the circle becomes a figure of small squares, one square of 1 μm² around each grid point.',
    pic: (ok) => ({ kind: 'grid', row: 2, rowDone: ok }) },
  { type: 'number', text: 'Build this index grid in your program, in Python or MATLAB. Make two matrices X and Y that hold the x and the y of every grid point (<code>meshgrid</code>). Then Δn is a matrix too: Δn<sub>0</sub> where <span class="nb">X² + Y² ≤ r²,</span> and 0 at all other points.',
    ask: 'How many grid points have Δn > 0?', label: 'points =', unit: '', ref: points, tol: 0.01,
    hint: 'The comparison X² + Y² ≤ r² gives a matrix of true and false. Multiply it by Δn₀. Then count the entries that are larger than 0. In MATLAB write <code>X.^2 + Y.^2</code>, with the points, and count with <code>sum(dn(:) > 0)</code>.',
    how: CODE.roundGrid,
    wrongs: [{ ref: () => count(discs(grid2(), [[0, 0]], { strict: true })), tol: 0.01, text: `Your circle has lost its rim: ${NO_RIM}` },
      { ref: () => count(discs(grid2(), [[0, 0]], { square: true })), tol: 0.01, text: 'Your waveguide is a square of 7 × 7 points. Compare the distance from the centre with r: X² + Y² ≤ r², not |X| ≤ r and |Y| ≤ r.' },
      { ref: () => count(discs(grid2(), [[0, 0]], { r: R / 2 })), tol: 0.01, text: '3 μm is the radius of the waveguide, not its diameter.' },
      { ref: Math.PI * R * R, tol: 0.3, text: 'This is the area π · r² = 28.3 μm² of the circle. Count the entries of your matrix Δn that are larger than 0.' },
      { ref: 32, tol: 0.01, text: 'Your grid points lie between the whole micrometres, so x = 0 is not one of them. x runs from −32 μm to 31 μm in steps of 1 μm: 64 values, and the one with the index N/2 is 0 (counted from 0; in MATLAB it is number N/2 + 1).' },
      { ref: KNOWN2.pointsFineGrid, tol: 0.01, text: 'Your grid has dx = 0.5 μm, as in the parts before. In this part dx = dy = 1 μm.' },
      { ref: KNOWN2.pointsMatrixProduct, tol: 0.01, text: 'In MATLAB X^2 is the matrix product X · X. Write X.^2 + Y.^2, with the points: then each entry is squared by itself.' },
      { ref: () => 2 * points(), tol: 0.01, text: 'These are two waveguides. For now there is one, at x = 0, y = 0.' },
      { ref: GRID2.N * GRID2.N, tol: 0.01, text: 'This is the number of all grid points, 64 · 64. Count only those with Δn > 0.' }],
    after: () => `${points()} points, one for each μm²: your waveguide covers ${points()} μm², and the circle has the area <span class="nb">π · r² = 28.3 μm².</span> The index grid is a matrix of <span class="nb">64 · 64 = 4096</span> numbers, and ${points()} of them are not zero. Look at it: <code>plt.imshow(dn)</code> with matplotlib, <code>imagesc(dn)</code> in MATLAB.`,
    pic: (ok) => ({ kind: 'grid', all: ok }) },
  { type: 'info', title: 'One step in two directions',
    html: `<p class="step-text">A step of the length dz has the same two parts as with one direction. Each of them uses the whole dz:</p>
      <p class="step-text"><b>1.</b> the index step: multiply ψ at each grid point by <span class="nb">e<sup>+i · (k₀/n₀) · Δn(x, y) · dz</sup>;</span></p>
      <p class="step-text"><b>2.</b> the diffraction step: the Fourier transform in both directions (<code>fft2</code>), times <span class="nb">e<sup>−i · (q<sub>x</sub>² + q<sub>y</sub>²) · dz/(2k₀)</sup>,</span> and the transform back (<code>ifft2</code>).</p>
      <p class="step-text">q<sub>x</sub> and q<sub>y</sub> are matrices like X and Y. Build them with <code>meshgrid</code> from the wavenumbers <span class="nb">q = 2π · m/(N · dx)</span> in the order of the Fourier transform: <span class="nb">m = 0, 1, …, N/2 − 1,</span> <span class="nb">−N/2, …, −1.</span></p>
      <p class="step-text">The light and the glass are those of the experiment: <span class="nb">λ = 1.03 μm</span> and <span class="nb">n<sub>0</sub> = 1.5,</span> so <span class="nb">k<sub>0</sub> = 2π · n<sub>0</sub>/λ = 9.15 μm<sup>−1</sup>.</span> The step is <span class="nb">dz = 5 μm.</span></p>
      <p class="step-text">In MATLAB every product and every power of these matrices needs a point: <code>.*</code> and <code>.^</code>. Without the point MATLAB takes the matrix product. It gives no error, because the matrices are square, but the numbers are wrong.</p>`,
    pic: pic({ kind: 'grid', all: true }) },
  { type: 'number', text: 'First check the diffraction step alone, in glass without a waveguide: Δn = 0. Start the beam <span class="nb">ψ(x, y) = e<sup>−(x² + y²)/w₀²</sup></span> with <span class="nb">w<sub>0</sub> = 5 μm</span> and make 40 steps of 5 μm, up to <span class="nb">z = 200 μm.</span>',
    ask: 'What is |ψ|² at x = 0, y = 0 after these 200 μm? At the start it is 1.', label: '|ψ(0, 0)|² =', unit: '', ref: peak, tol: 0.002, ph: '0.000',
    hint: 'The step has three lines: fft2, times e<sup>−i · (q<sub>x</sub>² + q<sub>y</sub>²) · dz/(2k₀)</sup>, ifft2. The point x = 0, y = 0 has the index N/2 in both directions, counted from 0 (in MATLAB: N/2 + 1).',
    how: CODE.roundGlass,
    wrongs: [{ ref: 1, tol: 0.0005, text: 'Nothing has changed. Is the result of each step stored in ψ again? Is the phase complex (1j in Python, 1i in MATLAB)?' },
      { ref: KNOWN2.oneDirection, tol: 0.002, text: 'Your light spreads in one direction only. The Fourier transform must run in both directions (fft2 and ifft2, not fft and ifft), and the phase needs q<sub>x</sub>² + q<sub>y</sub>². (The same number also comes out for |ψ| in place of |ψ|².)' },
      { ref: KNOWN2.peakWithoutN0, tol: 0.002, text: 'Your k₀ is 2π/λ = 6.10 μm⁻¹. In the glass it is 2π · n₀/λ = 9.15 μm⁻¹.' },
      { ref: KNOWN2.peakWithout2pi, tol: 0.0014, text: 'The beam has hardly spread: your wavenumbers are too small. q = 2π · m/(N · dx): is the factor 2π there?' },
      { ref: KNOWN2.peakWithout2, tol: 0.002, text: 'The factor 2 is missing in the phase: (q<sub>x</sub>² + q<sub>y</sub>²) · dz/(2k₀). (The same number also comes out after 400 μm in place of 200 μm.)' },
      { ref: KNOWN2.peakWide, tol: 0.002, text: 'Your beam is wider at the start. It is e<sup>−(x² + y²)/w₀²</sup>, without a 2 in the exponent. (The same number also comes out after 100 μm in place of 200 μm.)' },
      { ref: KNOWN2.peakRisingQ, tol: 0.002, text: 'Your wavenumbers are in rising order, from m = −N/2 to N/2 − 1. The Fourier transform has another order: m = 0, 1, …, N/2 − 1, −N/2, …, −1. In Python np.fft.fftfreq gives it.' },
      { ref: KNOWN2.peak500, tol: 0.002, text: 'This is the value after 100 steps, 500 μm. The question asks for 40 steps, 200 μm.' }],
    after: () => `${f(peak(), 3)}, and the formula for this beam says <span class="nb">1/(1 + (z/z<sub>R</sub>)²) = ${f(peak2Formula(200), 3)}</span> with the Rayleigh length <span class="nb">z<sub>R</sub> = k<sub>0</sub> · w<sub>0</sub>²/2 = 114 μm.</span> With one direction across the sample this formula had a square root. Now the light spreads to all sides and gets weak faster. Go no further in glass: the grid is 64 μm wide, and after 500 μm the light has reached its edges.`,
    pic: (ok) => ({ kind: 'glass', value: ok }) },
  { type: 'number', text: 'Now with the index grid of question 2: one round waveguide at the centre. Start again with the beam of question 3, <span class="nb">ψ(x, y) = e<sup>−(x² + y²)/w₀²</sup>,</span> and make 400 steps of 5 μm, up to <span class="nb">z = 2 mm.</span>',
    ask: 'Which part of the light is inside the waveguide? Add |ψ|² over the 29 points with Δn > 0 and divide by the sum over all points.', label: 'part =', unit: '', ref: held, tol: 0.008, ph: '0.00',
    hint: 'One step: ψ times e<sup>+i · (k₀/n₀) · Δn · dz</sup> at every point, then the diffraction step of question 3. The 29 points are those where your matrix Δn is larger than 0. In MATLAB <code>sum(A(:))</code> adds all entries of a matrix A; <code>sum(A)</code> adds each column by itself.',
    how: CODE.roundGuide,
    wrongs: [{ ref: 0, tol: 0.02, text: 'Almost no light is on the waveguide. Either the index step is missing in your loop, or it has the wrong sign and pushes the light out: it is e<sup>+i · (k₀/n₀) · Δn · dz</sup>, with a plus. Or your Δn is 1 inside the circle: multiply the matrix of true and false by Δn₀ = 2 · 10⁻³.' },
      { ref: KNOWN2.insideDeeper, tol: 0.006, text: 'Your waveguide is too deep. Is Δn₀ still 2.4 · 10⁻³ from the parts before? The round waveguide has Δn₀ = 2 · 10⁻³.' },
      { ref: KNOWN2.insideTenTimes, tol: 0.006, text: 'Your Δn₀ is ten times too large. In a program 2 · 10⁻³ is 2e-3; 2*10e-3 is 0.02.' },
      { ref: KNOWN2.insideNotRestarted, tol: 0.006, text: 'Your beam had already spread: ψ still holds the result of question 3. Start again with ψ(x, y) = e<sup>−(x² + y²)/w₀²</sup>.' },
      { ref: KNOWN2.insideWithoutN0, tol: 0.006, text: 'Your waveguide is too deep: the factor of the index step is k₀/n₀ = 2π/λ, not k₀.' },
      { ref: KNOWN2.insideStrict, tol: 0.006, text: `Your waveguide has 25 points, not 29: ${NO_RIM}` },
      { ref: KNOWN2.insideSquare, tol: 0.006, text: 'Your waveguide is a square of 7 × 7 points. Compare the distance from the centre with r: X² + Y² ≤ r².' },
      { ref: KNOWN2.within10, tol: 0.008, text: 'This is the light within 10 μm of the centre. The question asks for the 29 grid points of the waveguide itself, those with Δn > 0.' },
      { ref: KNOWN2.strip10, tol: 0.006, text: 'This is the light at |x| &lt; 10 μm, a strip of the grid. The question asks for the 29 grid points of the waveguide itself, those with Δn > 0.' }],
    after: () => `${f(held(), 2)}: only half of the light travels inside the waveguide. The light that a waveguide holds is wider than the waveguide: half of it travels in the glass around the circle, and this half is not on its way out. The number is not steady, though. 5 % of the light of your beam is not held by the waveguide, and on this small grid it cannot get away: it leaves on one side, comes back in on the other and crosses the waveguide again. Between <span class="nb">z = 1 mm</span> and 5 mm the part moves between 0.43 and 0.53.`,
    pic: (ok) => (ok ? { kind: 'cross' } : { kind: 'grid', all: true, beam: true }) },
  { type: 'choice', text: 'The picture shows what your program calculated: the light <span class="nb">|ψ(x, y)|²</span> at <span class="nb">z = 2 mm.</span> The circle is the waveguide. Your program shows it with <code>plt.imshow(abs(psi)**2)</code> (matplotlib) or <code>imagesc(abs(psi).^2)</code> (MATLAB).',
    ask: 'Where is the light?', look: true, options: ['Only inside the circle.', 'Brightest inside the circle, and far out into the glass.', 'Spread evenly over the whole grid.'], ref: 'Brightest inside the circle, and far out into the glass.',
    hint: 'Compare the size of the coloured spot with the circle of the radius 3 μm.',
    after: () => `This is the mode of the round waveguide. Its eigenvalue is <span class="nb">E<sub>0</sub> = ${f(1000 * MODE2.E, 2)} mm<sup>−1</sup>.</span> Outside the circle ψ falls off with the distance ρ from the centre roughly as <span class="nb">e<sup>−κ·ρ</sup>/√ρ,</span> with <span class="nb">κ = √(2k<sub>0</sub> · |E<sub>0</sub>|) = ${f(MODE2.kappa, 2)} μm<sup>−1</sup>.</span> The 1/√ρ is new: with two directions the tail also spreads around the waveguide. ψ falls to 1/e every 3 to 4 μm. A second waveguide 16 μm away stands in this tail: there ψ is ${f(100 * MODE2.at16, 0)} % of its value at the centre.`,
    pic: pic({ kind: 'cross' }) },
  { type: 'number', text: 'Now the coupler: two round waveguides side by side, at <span class="nb">x = −8 μm</span> and at <span class="nb">x = +8 μm,</span> both at y = 0. Their distance is <span class="nb">s = 16 μm.</span> The index grid is the sum of the index grids of the two waveguides. Start the beam in the left waveguide: <span class="nb">ψ(x, y) = e<sup>−((x + 8)² + y²)/w₀²</sup>.</span> Make 600 steps of 5 μm, up to <span class="nb">z = 3 mm.</span>',
    ask: 'Which part of the light is in the right half of the grid, x ≥ 0? Divide the sum of |ψ|² over these points by the sum over all points.', label: 'part =', unit: '', ref: at3, tol: 0.006, ph: '0.00',
    hint: 'Write the index grid of one waveguide as a function of its centre and add two of them: one at (−8, 0) and one at (+8, 0). The right half are the points where your matrix X is ≥ 0.',
    how: CODE.roundCoupler,
    wrongs: [{ ref: () => 1 - at3(), tol: 0.006, text: 'This is the part on the left, or your beam started in the right waveguide. The beam starts at x = −8 μm; the question asks for x ≥ 0.' },
      { ref: (KNOWN2.rightBeamAt0 + KNOWN2.rightOnlyRight) / 2, tol: 0.006, text: 'About half of the light on each side: either your beam starts at x = 0, between the waveguides, or the left waveguide is missing in your index grid. The beam and one of the two waveguides stand at x = −8 μm.' },
      { ref: (KNOWN2.rightOnlyLeft + KNOWN2.rightTwiceAsFar) / 2, tol: 0.004, text: 'Hardly any light has gone over. Is the second waveguide in your index grid? Add the index grids of the two waveguides. And they stand at x = ±8 μm, 16 μm apart, not at ±16 μm.' },
      { ref: KNOWN2.rightBeamBetween, tol: 0.006, text: 'Your waveguides stand at x = ±16 μm, 32 μm apart, and the beam starts between them. s = 16 μm is the distance from one waveguide to the other: they stand at x = ±8 μm.' },
      { ref: KNOWN2.rightStrict, tol: 0.006, text: `Your waveguides have 25 points each, not 29: ${NO_RIM}` }],
    after: () => `${f(at3(), 2)}: after 3 mm a fifth of the light is on the right. It has gone over to the right waveguide. The picture shows the light <span class="nb">|ψ(x, y)|²</span> of your program at the start and at <span class="nb">z = 3 mm.</span>`,
    pic: (ok) => (ok ? { kind: 'fields', zs: [0, 3000] } : { kind: 'index' }) },
  { type: 'number', text: 'For two complex numbers with a coupling J, the light in the second one is <span class="nb">sin²(J · z).</span> It is one half when <span class="nb">J · z = π/4.</span> Find this place for your two round waveguides.',
    ask: 'At which z is half of the light on the right for the first time?', label: 'z =', unit: 'mm', ref: zHalf, tol: 0.03, ph: '0.00',
    hint: 'Go on step by step and calculate the part on the right after every step. Stop at the first step with 0.5 or more. It lies between 5 mm and 6 mm.',
    how: CODE.roundHalf,
    wrongs: [{ ref: KNOWN2.full / 1000, tol: 0.5, text: 'There almost all the light is on the right. The question asks for the place where half of it is.' },
      { ref: KNOWN2.halfDz10 / 1000, tol: 0.03, text: 'Your step is too long for this grid: with dz = 10 μm the result is wrong by 6 %. Use dz = 5 μm. The last card of this part says how long a step may be.' },
      { ref: KNOWN2.halfStrictRight / 1000, tol: 0.015, text: 'You count the points with x > 0. The column x = 0 belongs to the right half: x ≥ 0. It holds less than 1 % of the light, but this moves the place by 0.05 mm.' },
      { ref: KNOWN2.halfSteps, tol: 0.5, text: 'This is the number of steps. Multiply it by dz = 5 μm and give the result in millimetres.' },
      { ref: () => half2Distance(), tol: 30, text: 'This is in micrometres. The field asks for millimetres.' }],
    after: () => `z = ${f(zHalf(), 2)} mm. Here the two waveguides are equally bright.`,
    pic: (ok) => ({ kind: 'part', half: ok, sine: ok }) },
  { type: 'number', text: () => `Half of the light is on the right at <span class="nb">z = ${f(zHalf(), 2)} mm,</span> and there <span class="nb">J · z = π/4.</span>`,
    ask: 'Calculate J.', label: 'J =', unit: 'mm⁻¹', ref: Jr, tol: 0.0008, ph: '0.000',
    hint: 'π/4 = 0.7854. Divide by 5.17 mm.', how: 'J = 0.7854 / 5.17 mm = 0.152 mm⁻¹.',
    wrongs: [{ ref: () => 2 * Jr(), tol: 0.0015, text: 'J · z = π/2 holds where all the light is on the right. Here half of it is: J · z = π/4.' },
      { ref: () => 1 / Jr(), tol: 0.05, text: 'This is z divided by π/4. J is π/4 divided by z.' }],
    after: () => `J = ${f(Jr(), 3)} mm⁻¹. The experiment measured <span class="nb">J(16 μm) =</span> <span class="nb">6.672 mm<sup>−1</sup> · e<sup>−0.2348 · 16</sup></span> <span class="nb">= ${f(law(S2), 3)} mm<sup>−1</sup>.</span> Your two round waveguides give ${f(100 * (1 - Jr() / law(S2)), 1)} % less. Their radius and their index contrast are a choice of this workbook: round numbers with which the coupling comes out close to the measured one.`,
    pic: pic({ kind: 'part', half: true, sine: true }) },
  { type: 'choice', text: 'The picture shows the light <span class="nb">|ψ(x, y)|²</span> of your program in the plane of x and y, the cross-section of the sample, at three distances: at the start, at the place where the two waveguides are equally bright, and at <span class="nb">z = 10 mm.</span>',
    ask: 'Where is the light at z = 10 mm?', look: true, options: ['almost all in the left waveguide', 'half in each waveguide', 'almost all in the right waveguide'], ref: 'almost all in the right waveguide',
    hint: 'Look at the third picture: which of the two circles is bright?',
    after: () => `${f(right2At(10000), 2)} of the light is at x ≥ 0. For two complex numbers all of it has gone over at the coupling length <span class="nb">π/(2J) = ${f(Math.PI / (2 * Jr()), 1)} mm;</span> then it comes back. The few per cent that are missing are light that the waveguides do not hold: the beam at the start did not have exactly the form of the mode.`,
    pic: pic({ kind: 'fields', zs: [0, 'half', 10000] }) },
  { type: 'info', title: 'This part is done', end: true,
    html: `<p class="step-text">With two directions across the sample the refractive index is a grid of numbers, Δn(x, y), and the light is a grid of numbers, ψ(x, y). One step is the same as before: the index step at every point, then a Fourier transform in both directions, a phase, and the transform back.</p>
      <p class="step-text">Two round waveguides 16 μm apart exchange the light with <span class="nb">J = 0.152 mm<sup>−1</sup>;</span> the experiment measured <span class="nb">0.156 mm<sup>−1</sup>.</span></p>
      <p class="step-text">The index grid is yours to change: another radius, another distance, more waveguides, any figure you can write as a matrix. The steps stay the same. More waveguides need a larger grid: this one is 64 μm wide, and light that leaves on one side comes back in on the other.</p>
      <p class="step-text">One rule if you change the grid or the step: the phase of the diffraction step, <span class="nb">(q<sub>x</sub>² + q<sub>y</sub>²) · dz/(2k₀),</span> must stay below 2π for the largest wavenumbers of the grid, <span class="nb">q<sub>x</sub> = q<sub>y</sub> = π/dx.</span> A phase of 2π is the same as no phase. Then these waves keep step with the light in the waveguide, and the sharp edge of the index grid moves light into them. This happens in the program only, not in the glass.</p>
      <p class="step-text">The rule says <span class="nb">dz &lt; 2k₀ · dx²/π,</span> which is <span class="nb">${f(DZ_LIMIT, 1)} μm</span> for <span class="nb">dx = 1 μm.</span> Stay below it, as the 5 μm of this part do: at ${f(DZ_LIMIT, 1)} μm the result is already wrong by 1 %. With half the dx the step must be four times shorter. In the parts before, this phase passed 2π and did no harm: there the waveguides had a soft edge, and a soft edge puts almost no light at the largest wavenumbers.</p>`,
    pic: pic({ kind: 'top' }) },
];

// ---------- pictures ----------
const shade = (v, top) => rgbToCss(cmapSeq(Math.sqrt(Math.max(0, v) / top)));   // a root, so that weak light stays visible
const crisp = (px) => (px >= 3 ? Math.floor(px) : px);                    // whole pixels per grid point where they are large enough
// n frames of wx × wy micrometres in the panel, one below the other (down) or side by side: the pixels per
// micrometre and the corner of every frame
function place(w, h, n, wx, wy, { down = true, l = 58, r = 14, t = 12, b = 44, gap = 14 } = {}) {
  const px = crisp(Math.max(1, down ? Math.min((w - l - r) / wx, (h - t - b - gap * (n - 1)) / (wy * n)) : Math.min((w - l - r - gap * (n - 1)) / (wx * n), (h - t - b) / wy)));
  const left = Math.round(l + (w - l - r - (down ? px * wx : n * px * wx + (n - 1) * gap)) / 2), top = Math.round(t + (h - t - b - (down ? n * px * wy + (n - 1) * gap : px * wy)) / 2);
  return { px, at: Array.from({ length: n }, (_, k) => (down ? [left, top + k * (px * wy + gap)] : [left + k * (px * wx + gap), top])) };
}
// A plot with the same scale in x and y: the region xr × yr (μm) with its corner at (left, top) and px pixels per
// micrometre. paint(X, Y) draws the content; then the border and the ticks follow. Returns the maps X(x), Y(y).
function frame(ctx, c, [left, top], px, xr, yr, { xticks = [], yticks = [], xlabel = '', ylabel = '' } = {}, paint = null) {
  const X = (x) => left + (x - xr[0]) * px, Y = (y) => top + (yr[1] - y) * px, w = (xr[1] - xr[0]) * px, h = (yr[1] - yr[0]) * px;
  if (paint) { ctx.save(); ctx.beginPath(); ctx.rect(left, top, w, h); ctx.clip(); paint(X, Y); ctx.restore(); }
  ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1.2; ctx.strokeRect(left, top, w, h);
  ctx.fillStyle = c['fg-2']; ctx.font = font(12, 400); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const v of xticks) { ctx.beginPath(); ctx.moveTo(X(v), top + h); ctx.lineTo(X(v), top + h + 4); ctx.stroke(); ctx.fillText(minus(v), X(v), top + h + 7); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (const v of yticks) { ctx.beginPath(); ctx.moveTo(left - 4, Y(v)); ctx.lineTo(left, Y(v)); ctx.stroke(); ctx.fillText(minus(v), left - 7, Y(v)); }
  ctx.font = font(12.5, 500);
  if (xlabel) { ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(xlabel, left + w / 2, top + h + 24); }
  if (ylabel) { ctx.translate(left - 38, top + h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ylabel, 0, 0); }
  ctx.restore();
  return { X, Y, w, h };
}
// one coloured square around every grid point of the region: color(index of the point) → css colour or null
function cells(ctx, X, Y, px, xr, yr, color) {
  const g = grid2(), d = g.dx, side = px * d + 0.5;
  for (let iy = 0; iy < g.N; iy++) {
    const y = g.x[iy]; if (y < yr[0] || y > yr[1]) continue;
    for (let ix = 0; ix < g.N; ix++) {
      const x = g.x[ix]; if (x < xr[0] || x > xr[1]) continue;
      const col = color(iy * g.N + ix); if (!col) continue;
      ctx.fillStyle = col; ctx.fillRect(X(x - d / 2), Y(y + d / 2), side, side);
    }
  }
}
// the rim of a waveguide: dark on a light edge, so that it shows on every colour
function ring(ctx, c, X, Y, px, cx, cy = 0) {
  ctx.save(); ctx.beginPath(); ctx.arc(X(cx), Y(cy), R * px, 0, TAU);
  ctx.strokeStyle = c.surface; ctx.lineWidth = 3.6; ctx.stroke(); ctx.strokeStyle = c.fg; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
}
const largest = (...fields) => { let top = 0; for (const v of fields) if (v) for (let j = 0; j < v.length; j++) if (v[j] > top) top = v[j]; return top || 1; };

// the grid points around one waveguide, the circle, and what the question counts
function drawGrid(ctx, w, h, c, st) {
  const E = 6.5, xr = [-E, E], { px, at } = place(w, h, 1, 2 * E, 2 * E, { t: 34 }), g = grid2(), dn = discs(g, [[0, 0]]);
  const { X, Y } = frame(ctx, c, at[0], px, xr, xr, { xticks: [-6, -3, 0, 3, 6], yticks: [-6, -3, 0, 3, 6], xlabel: 'x (μm)', ylabel: 'y (μm)' }, (X, Y) => {
    if (st.all) { ctx.globalAlpha = 0.5; cells(ctx, X, Y, px, xr, xr, (j) => (dn[j] > 0 ? c.psi : null)); ctx.globalAlpha = 1; }
    if (st.row != null) { ctx.globalAlpha = 0.16; ctx.fillStyle = c.hpsi; ctx.fillRect(X(-E), Y(st.row + 0.5), 2 * E * px, px); ctx.globalAlpha = 1; }
    if (st.rowDone) { ctx.globalAlpha = 0.6; cells(ctx, X, Y, px, xr, [st.row, st.row], (j) => (dn[j] > 0 ? c.hpsi : null)); ctx.globalAlpha = 1; }
    ctx.strokeStyle = c.grid; ctx.lineWidth = 1;
    for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(Math.round(X(k - 0.5)) + 0.5, Y(E)); ctx.lineTo(Math.round(X(k - 0.5)) + 0.5, Y(-E)); ctx.moveTo(X(-E), Math.round(Y(k - 0.5)) + 0.5); ctx.lineTo(X(E), Math.round(Y(k - 0.5)) + 0.5); ctx.stroke(); }
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) dot(ctx, X(x), Y(y), px >= 20 ? 2.6 : 2, c['fg-2']);
    ctx.strokeStyle = c.fg; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(X(0), Y(0), R * px, 0, TAU); ctx.stroke();
    if (st.beam) { ctx.save(); ctx.strokeStyle = c.hpsi; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(0), Y(0), W0 * px, 0, TAU); ctx.stroke(); ctx.restore(); }
  });
  // the labels stand in a line above the frame: on the grid they would cover the dots that the questions count
  const yl = at[0][1] - 14, note = st.beam ? ['dashed: the beam, w₀ = 5 μm', c.hpsi] : st.row != null ? [`y = ${st.row} μm: ${st.rowDone ? rowCount(st.row) : '?'} points`, c.hpsi] : st.all ? [`in colour: ${count(dn)} points`, c.psi] : null;
  ctx.font = font(12.5, 600); const size = note && ctx.measureText('r = 3 μm').width + ctx.measureText(note[0]).width + 14 > 2 * E * px ? 11 : 12.5;   // both must fit side by side
  tag(ctx, 'r = 3 μm', X(-E), yl, { color: c.fg, px: size, align: 'left' });
  if (note) tag(ctx, note[0], X(E), yl, { color: note[1], px: size, align: 'right' });
  if (st.beam) return 'The index grid of one round waveguide: the grid points (dots), the circle of the radius 3 μm, and in colour the 29 points with Δn > 0. Dashed: the beam at the start; on this circle its light has fallen to e⁻² = 0.14.';
  if (st.all) return 'The index grid around the waveguide: the grid points (dots), the circle of the radius 3 μm, and in colour the square around every grid point with Δn > 0.';
  if (st.row != null) return `The grid points (dots) around the waveguide and the circle of the radius 3 μm. Marked: the row y = 2 μm${st.rowDone ? ' with its points inside the circle' : ''}.`;
  return 'The grid points (dots) around the waveguide and the circle of the radius 3 μm. Which points lie inside?';
}

// the whole index grid with the two waveguides of the coupler and the beam at the start
function drawIndex(ctx, w, h, c) {
  const g = grid2(), xr = [-32.5, 31.5], { px, at } = place(w, h, 1, 64, 64), dn = discs(g, [[-S2 / 2, 0], [S2 / 2, 0]]);
  const { X, Y } = frame(ctx, c, at[0], px, xr, xr, { xticks: [-30, -20, -10, 0, 10, 20, 30], yticks: [-30, -20, -10, 0, 10, 20, 30], xlabel: 'x (μm)', ylabel: 'y (μm)' }, (X, Y) => {
    ctx.strokeStyle = c.grid; ctx.lineWidth = 1;
    for (let k = -32; k <= 24; k += 8) { ctx.beginPath(); ctx.moveTo(Math.round(X(k - 0.5)) + 0.5, Y(31.5)); ctx.lineTo(Math.round(X(k - 0.5)) + 0.5, Y(-32.5)); ctx.moveTo(X(-32.5), Math.round(Y(k - 0.5)) + 0.5); ctx.lineTo(X(31.5), Math.round(Y(k - 0.5)) + 0.5); ctx.stroke(); }
    cells(ctx, X, Y, px, xr, xr, (j) => (dn[j] > 0 ? c.psi : null));
    dash(ctx, X(0), Y(31.5), X(0), Y(-32.5), c['fg-2'], 1.2);
    ctx.save(); ctx.strokeStyle = c.hpsi; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(X(-S2 / 2), Y(0), W0 * px, 0, TAU); ctx.stroke(); ctx.restore();
  });
  tag(ctx, 'left', X(-S2 / 2), Y(8.5), { color: c.fg, px: 12.5, bg: c.surface }); tag(ctx, 'right', X(S2 / 2), Y(8.5), { color: c.fg, px: 12.5, bg: c.surface });
  const y = Y(-9), a = X(-S2 / 2), b = X(S2 / 2);
  ctx.strokeStyle = c.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.moveTo(a, y - 4); ctx.lineTo(a, y + 4); ctx.moveTo(b, y - 4); ctx.lineTo(b, y + 4); ctx.stroke();
  tag(ctx, 's = 16 μm', X(0), y + 13, { color: c.fg, px: 12.5, bg: c.surface });
  tag(ctx, '64 × 64 points', X(-31), Y(27.5), { color: c['fg-2'], px: 12, wt: 500, align: 'left', bg: c.surface });
  return `The index grid of the coupler: all 64 × 64 grid points, with the ${count(dn)} points of the two waveguides in colour (the fine lines are 8 μm apart). Dashed circle: the beam at the start, in the left waveguide. Dashed line: x = 0.`;
}

// the beam in glass at the start and after 200 μm, on the whole grid
function drawGlass(ctx, w, h, c, st) {
  const xr = [-32.5, 31.5], { px, at } = place(w, h, 2, 64, 64, { down: false, t: 14, gap: 16 }), before = glass2Field(0), after = glass2Field(200), top = largest(before);
  [before, after].forEach((v, k) => {
    const { X, Y } = frame(ctx, c, at[k], px, xr, xr, { xticks: [-20, 0, 20], yticks: k ? [] : [-20, 0, 20], xlabel: 'x (μm)', ylabel: k ? '' : 'y (μm)' }, (X, Y) => cells(ctx, X, Y, px, xr, xr, (j) => shade(v[j], top)));
    tag(ctx, k ? 'z = 200 μm' : 'z = 0', X(-31), Y(27), { color: c.fg, px: 12, align: 'left', bg: c.surface });
    if (k) { dot(ctx, X(0), Y(0), 3.2, c.hpsi); tag(ctx, st.value ? f(peak(), 3) : '?', X(0) + 8, Y(0) - 11, { color: c.hpsi, px: 13, align: 'left', bg: c.surface }); }
  });
  return `The beam in glass on the whole grid: the light |ψ(x, y)|² at the start and after 200 μm. A strong colour means much light; both pictures use the same scale of colours. ${STRETCH} The dot marks x = 0, y = 0.`;
}

// the light around one waveguide at z = 2 mm
function drawCross(ctx, w, h, c) {
  const E = 16.5, xr = [-E, E], { px, at } = place(w, h, 1, 2 * E, 2 * E), v = guide2Run().field, top = largest(v), t = [-15, -10, -5, 0, 5, 10, 15];
  const { X, Y } = frame(ctx, c, at[0], px, xr, xr, { xticks: t, yticks: t, xlabel: 'x (μm)', ylabel: 'y (μm)' }, (X, Y) => { cells(ctx, X, Y, px, xr, xr, (j) => shade(v[j], top)); ring(ctx, c, X, Y, px, 0); });
  tag(ctx, 'z = 2 mm', X(-E) + 8, Y(E) + 14, { color: c.fg, px: 12.5, align: 'left', bg: c.surface });
  return `One round waveguide at z = 2 mm: the light |ψ(x, y)|² at every grid point. A strong colour means much light. ${STRETCH} The circle is the waveguide, r = 3 μm.`;
}

// A run of the coupler for a picture that needs it up to z (μm). A long run is made in pieces, so that the page
// does not stand still: the picture shows what is there and is drawn again when the next piece is ready.
let busy = false;
function runFor(panel, z) {
  const r = coupler2();
  if (r.n * r.dz < z && !busy) { busy = true; setTimeout(() => { busy = false; r.upTo(Math.min(z, r.n * r.dz + 1500)); if (panel.onRedraw) panel.onRedraw(); }, 0); }
  return r;
}
const zName = (z) => (z === 0 ? 'z = 0' : z === 'half' ? `z = ${f(zHalf(), 2)} mm` : `z = ${z / 1000} mm`);      // 'half' only once the run has reached it
const where = (z) => (z === 0 ? 'at the start' : z === 'half' ? 'where the two waveguides are equally bright' : `at z = ${z / 1000} mm`);

// the field of the coupler on the cross-section at the distances st.zs, one frame below the other
function drawFields(panel, c, st) {
  const { ctx, w, h } = panel, xr = [-20.5, 20.5], yr = [-8.5, 8.5], n = st.zs.length, { px, at } = place(w, h, n, 41, 17, { gap: 12 });
  const need = Math.max(...st.zs.map((z) => (z === 'half' ? 6000 : z))), r = runFor(panel, need);
  const fields = st.zs.map((z) => (z === 'half' ? r.fields.get('half') : r.fields.get(Math.round(z / r.dz)))), top = largest(r.fields.get(0));
  fields.forEach((v, k) => {
    const last = k === n - 1;
    const { X, Y } = frame(ctx, c, at[k], px, xr, yr, { xticks: last ? [-16, -8, 0, 8, 16] : [], yticks: [-5, 0, 5], xlabel: last ? 'x (μm)' : '', ylabel: n === 2 || k === 1 ? 'y (μm)' : '' }, (X, Y) => {
      if (v) cells(ctx, X, Y, px, xr, yr, (j) => shade(v[j], top));
      dash(ctx, X(0), Y(yr[1]), X(0), Y(yr[0]), c['fg-2'], 1.2);
      ring(ctx, c, X, Y, px, -S2 / 2); ring(ctx, c, X, Y, px, S2 / 2);
    });
    tag(ctx, v ? zName(st.zs[k]) : 'calculating …', X(xr[0]) + 7, Y(yr[1]) + 13, { color: c.fg, px: px < 5 ? 11 : 12, align: 'left', bg: c.surface });
  });
  return `The coupler: the light |ψ(x, y)|² in the plane of x and y, ${st.zs.map(where).join(', ').replace(/, ([^,]*)$/, ' and $1')}. A strong colour means much light; all pictures use the same scale of colours. ${STRETCH} The circles are the two waveguides, the dashed line is x = 0.`;
}

// the part of the light on the right against z, up to 12 mm
function drawPart(panel, c, st) {
  const { ctx, w, h } = panel, r = runFor(panel, LONG2), Z = LONG2 / 1000;
  const { X, Y } = axes(ctx, c, w, h, { xlim: [0, Z], ylim: [0, 1.08], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 0.5, 1], xlabel: 'z (mm)', ylabel: 'part of the light at x ≥ 0', grid: [0.5, 1] });
  if (st.sine) { ctx.save(); ctx.setLineDash([6, 4]); curve(ctx, X, Y, (z) => Math.sin(Jr() * z) ** 2, 0, Z, c['fg-2'], 1.8); ctx.restore(); tag(ctx, 'sin²(J·z)', X(7.9), Y(0.98), { color: c['fg-2'], px: 12.5, wt: 500, align: 'right' }); }
  ctx.strokeStyle = c.psi; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let n = 0; n <= Math.min(r.n, LONG2 / r.dz); n += 4) { const x = X((n * r.dz) / 1000), y = Y(r.right[n]); if (n) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  if (st.half) { const z = zHalf(); dash(ctx, X(z), Y(0), X(z), Y(0.5), c.hpsi); dot(ctx, X(z), Y(0.5), 6, c.hpsi); tag(ctx, `z = ${f(z, 2)} mm`, X(z) + 10, Y(0.5) + 14, { color: c.hpsi, px: 12.5, align: 'left', bg: c.surface }); }
  return `The part of the light in the right half of the grid along z, for the two round waveguides.${st.sine ? ' Dashed: sin²(J·z), the result for two complex numbers with the coupling J of your program.' : ''}`;
}

// the coupler seen from above: the light of every column of the grid, added over y, along z
function drawTop(panel, c) {
  const { ctx, w, h } = panel, g = grid2(), r = runFor(panel, LONG2), Z = LONG2 / 1000, E = 24.5, rows = r.rows, m = Math.min(rows.length - 1, Math.round(LONG2 / (ROW * r.dz)));
  const { X, Y } = axes(ctx, c, w, h, { xlim: [-E, E], ylim: [0, Z], xticks: [-16, -8, 0, 8, 16], yticks: [0, 2, 4, 6, 8, 10, 12], xlabel: 'x (μm)', ylabel: 'z (mm)', pad: { l: 50, t: 14 } });
  const top = largest(rows[0]), dzRow = (ROW * r.dz) / 1000, bw = X(1) - X(0) + 0.6, bh = Math.abs(Y(dzRow) - Y(0)) + 0.6;
  for (let k = 0; k < m; k++) for (let ix = 0; ix < g.N; ix++) { const x = g.x[ix]; if (Math.abs(x) > E - 0.5) continue; ctx.fillStyle = shade(rows[k][ix], top); ctx.fillRect(X(x - 0.5), Y((k + 1) * dzRow), bw, bh); }
  dash(ctx, X(0), Y(0), X(0), Y(Z), c['fg-2'], 1.2);
  for (const x0 of [-S2 / 2, S2 / 2]) tag(ctx, x0 < 0 ? 'left' : 'right', X(x0), Y(Z) + 13, { color: c.fg, bg: c.surface, px: 12 });
  return 'The coupler seen from above, from z = 0 to z = 12 mm: for every x the light |ψ|² added over y. A strong colour means much light. The light goes over to the right waveguide; after z = 10 mm it starts to come back.';
}

function draw(panel, st, c) {
  const { ctx, w, h } = panel;
  if (st.kind === 'grid') return drawGrid(ctx, w, h, c, st);
  if (st.kind === 'index') return drawIndex(ctx, w, h, c);
  if (st.kind === 'glass') return drawGlass(ctx, w, h, c, st);
  if (st.kind === 'cross') return drawCross(ctx, w, h, c);
  if (st.kind === 'fields') return drawFields(panel, c, st);
  if (st.kind === 'part') return drawPart(panel, c, st);
  return drawTop(panel, c);
}

export const round = { id: 'round', title: 'A coupler of round waveguides', steps, draw };

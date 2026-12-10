// Exercise 5, fourth part: the SSH chain by beam propagation (task 10). Eleven waveguides whose distances alternate
// between 18 μm and 15 μm; the edge state at the end with the weak coupling; the other end; and the on-site term of
// task 10b: a different index contrast for every second waveguide.
import { cmapSeq, rgbToCss } from '../theme.js';
import { tag, axes, minus, curve, dash, dot, bars, heat } from './draw.js';
import { DN, A, SSH, modeE, sshPositions, onsite, sshRun, sshLight, sshMap, detunedMax, detunedCurve, couplerRun, LONG, edgeRatio, edgeWeight } from './bpm.js';
import { CODE } from './code.js';

const pic = (o) => () => o;
const f = (v, d) => minus(v.toFixed(d));
const XS = sshPositions();
const stays = () => sshLight().first, leaves = () => sshLight({ start: 11 }).last;
const E_LOW = () => 1000 * modeE(SSH.low), E_HIGH = () => 1000 * modeE(SSH.high), DELTA = () => (E_LOW() - E_HIGH()) / 2;
const most = () => detunedMax(SSH.low, SSH.high).most, withTerm = () => sshLight({ dn: onsite() }).first;

const steps = [
  { type: 'info', title: 'An SSH chain of waveguides in eight small questions', button: 'Start',
    html: `<p class="step-text">Task 10 of the task sheet: the SSH chain again, now with your beam propagation.</p>
      <p class="step-text">The chain has 11 waveguides. Their distances alternate: <span class="nb">18 μm, 15 μm, 18 μm, 15 μm, …</span> From the last part you know the two couplings: <span class="nb">0.097 mm<sup>−1</sup></span> for 18 μm and <span class="nb">0.195 mm<sup>−1</sup></span> for 15 μm.</p>
      <p class="step-text">So this is the SSH chain of Exercise 2 with <span class="nb">J<sub>1</sub> = 0.097 mm<sup>−1</sup></span> between waveguides 1–2, 3–4, … and <span class="nb">J<sub>2</sub> = 0.195 mm<sup>−1</sup></span> between 2–3, 4–5, …: J<sub>2</sub> is twice J<sub>1</sub>. But there is no matrix. The couplings are in the distances.</p>`,
    pic: pic({ kind: 'chain' }) },
  { type: 'number', text: 'Waveguide 1 stands at <span class="nb">x<sub>1</sub> = −82.5 μm.</span> Then follow the distances 18, 15, 18, 15, … μm: up to waveguide 11 there are five of each.',
    ask: 'Where does waveguide 11 stand?', label: 'x₁₁ =', unit: 'μm', ref: XS[10], tol: 0.05, ph: '00.0',
    hint: '5 · 18 μm + 5 · 15 μm = 165 μm.', how: 'x₁₁ = −82.5 μm + 165 μm = 82.5 μm.',
    wrongs: [{ ref: SSH.x1 + 180, tol: 0.05, text: 'This is ten distances of 18 μm. Five of the ten are 15 μm.' },
      { ref: XS[9], tol: 0.05, text: 'This is waveguide 10, or ten distances of 15 μm. Up to waveguide 11 there are five distances of 18 μm and five of 15 μm.' },
      { ref: 165, tol: 0.05, text: 'This is the length of the chain. Add it to x₁ = −82.5 μm.' }],
    after: 'The chain reaches from −82.5 μm to +82.5 μm. It fits on your grid of 256 μm, with 45 μm of glass on each side.',
    pic: (ok) => ({ kind: 'chain', ends: ok }) },
  { type: 'number', text: 'In Exercise 2 you found the state with E = 0 of such a chain by hand. It has light only in the odd waveguides 1, 3, 5, … From one of them to the next its amplitude is multiplied by −J<sub>1</sub>/J<sub>2</sub>.',
    ask: 'Calculate −J₁/J₂ for J₁ = 0.0966 mm⁻¹ and J₂ = 0.195 mm⁻¹.', label: '−J₁/J₂ =', unit: '', ref: () => edgeRatio(), tol: 0.004, ph: '0.000',
    hint: '0.0966 / 0.195 = 0.495. Mind the sign.', how: '−J₁/J₂ = −0.0966 / 0.195 = −0.495.',
    wrongs: [{ ref: () => -edgeRatio(), tol: 0.004, text: 'Check the sign: the factor is −J₁/J₂.' },
      { ref: () => 1 / edgeRatio(), tol: 0.02, text: 'This is −J₂/J₁. The weak coupling J₁ stands on top: the state gets smaller from waveguide to waveguide.' }],
    after: () => `−0.495: the amplitudes in waveguides 1, 3, 5, 7 are 1, −0.50, 0.25, −0.12. The state sits at waveguide 1, the end with the weak coupling, and ${f(edgeWeight(), 3)} of its light is there. A beam into waveguide 1 gives ${f(edgeWeight(), 3)} of its light to this state, and ${f(edgeWeight(), 3)} of that is in waveguide 1: <span class="nb">${f(edgeWeight(), 3)}² = ${f(edgeWeight() ** 2, 2)}</span> of the light should stay in waveguide 1 for ever.`,
    pic: (ok) => ({ kind: 'edge', shown: ok }) },
  { type: 'number', text: 'Build Δn(x) of the 11 waveguides in your program and send the beam into waveguide 1: <span class="nb">ψ(x) = e<sup>−(x − x₁)²/w₀²</sup>.</span> Make 7000 steps of 5 μm, up to <span class="nb">z = 35 mm.</span>',
    ask: 'Which part of the light is in waveguide 1? Add |ψ|² over the points that are nearer to waveguide 1 than to waveguide 2, x < −73.5 μm, and divide by the sum over all points.', label: 'part =', unit: '', ref: stays, tol: 0.012, ph: '0.00',
    hint: 'The waveguides stand at −82.5, −64.5, −49.5, −31.5, … μm. Δn(x) is the sum of the 11 waveguides.',
    how: CODE.bpmChain,
    wrongs: [{ ref: () => sshLight({ first: 16.5, second: 16.5 }).first, tol: 0.004, text: 'Almost no light is left in waveguide 1. Do the distances alternate, 18 μm and then 15 μm? Does the beam start at x₁ = −82.5 μm?' },
      { ref: () => sshLight({ first: SSH.second, second: SSH.first }).first, tol: 0.004, text: 'The light has left waveguide 1: your chain starts with the short distance, 15 μm. It starts with 18 μm.' }],
    after: () => `${f(stays(), 2)}: after 35 mm more than half of the light is still in waveguide 1. In a chain of equal distances less than 1 % would be left. You expected 0.57; the rest of the light moves through the chain and comes back from time to time.`,
    pic: (ok) => (ok ? { kind: 'map', start: 1 } : { kind: 'chain', ends: true, beam: 1 }) },
  { type: 'choice', text: 'The picture shows how much light each waveguide holds at z = 35 mm.',
    ask: 'Apart from waveguide 1, which waveguide holds the most light?', look: true, options: ['waveguide 2', 'waveguide 3', 'waveguide 11'], ref: 'waveguide 3',
    hint: 'Compare the bars of waveguide 2 and of waveguide 3.',
    after: () => { const p = sshRun(); return `Waveguide 3 holds ${f(p[2], 2)}, waveguide 2 only ${f(p[1], 2)}. The state has light in the odd waveguides only. It is the edge state of the SSH chain, and you never wrote a matrix for it: 11 waveguides at alternating distances were enough.`; },
    pic: pic({ kind: 'bars' }) },
  { type: 'number', text: 'Now the other end. Send the beam into waveguide 11: <span class="nb">ψ(x) = e<sup>−(x − x₁₁)²/w₀²</sup></span> with <span class="nb">x<sub>11</sub> = 82.5 μm.</span> Go to z = 35 mm again.',
    ask: 'Which part of the light is in waveguide 11? Add |ψ|² over the points with x > 75 μm and divide by the sum over all points.', label: 'part =', unit: '', ref: leaves, tol: 0.006, ph: '0.00',
    hint: 'Waveguide 11 owns the points right of the middle between waveguides 10 and 11, which stand at 67.5 μm and 82.5 μm.',
    how: CODE.bpmOtherEnd,
    wrongs: [{ ref: stays, tol: 0.012, text: 'This is the start in waveguide 1. Start the beam at x₁₁ = +82.5 μm and count the points with x > 75 μm.' }],
    after: () => `${f(leaves(), 2)}: the light has left waveguide 11. This end of the chain has the strong coupling, and no state with E = 0 sits there. An edge state needs the weak coupling at its end.`,
    pic: (ok) => (ok ? { kind: 'map', start: 11 } : { kind: 'chain', ends: true, beam: 11 }) },
  { type: 'number', text: () => `Task 10b: how do you add an on-site potential? In the matrix H it was a number +Δ or −Δ on the diagonal. The diagonal of H holds the eigenvalue E<sub>0</sub> of the mode of each waveguide, and E<sub>0</sub> depends on the index contrast. For <span class="nb">Δn<sub>0</sub> = 2.4 · 10<sup>−3</sup></span> the exact eigenvalue was −2.95 mm<sup>−1</sup>. In the same way the equation gives <span class="nb">E<sub>0</sub> = ${f(E_LOW(), 4)} mm<sup>−1</sup></span> for <span class="nb">Δn<sub>0</sub> = 2.35 · 10<sup>−3</sup></span> and <span class="nb">E<sub>0</sub> = ${f(E_HIGH(), 4)} mm<sup>−1</sup></span> for <span class="nb">Δn<sub>0</sub> = 2.45 · 10<sup>−3</sup>.</span>`,
    ask: 'The two eigenvalues differ by 2Δ. Calculate Δ.', label: 'Δ =', unit: 'mm⁻¹', ref: DELTA, tol: 0.002, ph: '0.000',
    hint: '3.0546 − 2.8475 = 0.2071. Take half of it.', how: 'Δ = (3.0546 − 2.8475) mm⁻¹ / 2 = 0.2071 mm⁻¹ / 2 = 0.104 mm⁻¹.',
    wrongs: [{ ref: () => 2 * DELTA(), tol: 0.002, text: 'This is the difference of the two eigenvalues, 2Δ. Take half of it.' },
      { ref: () => -(E_LOW() + E_HIGH()) / 2, tol: 0.01, text: 'This is the mean of the two eigenvalues. Δ is half of their difference.' }],
    after: () => `Δ = ${f(DELTA(), 3)} mm⁻¹. The waveguides with the smaller index contrast lie Δ above the middle, those with the larger one Δ below. An index contrast that differs by 4 % shifts the eigenvalues apart by as much as two weak couplings. In the experiment neighbouring waveguides differed a little, because each one was written next to the one before, and this difference had to be measured.`,
    pic: (ok) => ({ kind: 'steps', delta: ok }) },
  { type: 'number', text: 'First see what an on-site term does to two waveguides. Take the two of the last part, 17.25 μm apart, but give the left one the index contrast <span class="nb">2.35 · 10<sup>−3</sup></span> and the right one <span class="nb">2.45 · 10<sup>−3</sup>.</span> The beam starts in the left one. Go to z = 16 mm.',
    ask: 'What is the largest part of the light that is ever on the right, x ≥ 0?', label: 'largest part =', unit: '', ref: most, tol: 0.008, ph: '0.00',
    hint: 'Keep the largest value of the part on the right during the 3200 steps. The index contrast of a waveguide changes if you multiply its profile by 2.35/2.4 or by 2.45/2.4.',
    how: CODE.bpmDetuned,
    wrongs: [{ ref: () => detunedMax(DN, DN).most, tol: 0.008, text: 'Almost all the light goes over: your two waveguides are still equal. Multiply the left one by 2.35/2.4 and the right one by 2.45/2.4.' }],
    after: () => `${f(most(), 2)} in place of 0.99. Two waveguides that are not equal never exchange all their light. Two complex numbers with J next to the diagonal and ±Δ on it give at most <span class="nb">J²/(J² + Δ²)</span> <span class="nb">= 0.115²/(0.115² + 0.104²)</span> <span class="nb">= 0.55.</span> This is how the on-site difference was measured in the experiment.`,
    pic: (ok) => ({ kind: 'detuned', shown: ok }) },
  { type: 'number', text: 'Now the chain. The odd waveguides 1, 3, 5, … get the index contrast <span class="nb">2.35 · 10<sup>−3</sup>,</span> the even ones <span class="nb">2.45 · 10<sup>−3</sup>.</span> This is +Δ on the odd and −Δ on the even waveguides, the on-site term of Exercise 3. Send the beam into waveguide 1 and go to z = 35 mm.',
    ask: 'Which part of the light is in waveguide 1 now (x < −73.5 μm)?', label: 'part =', unit: '', ref: withTerm, tol: 0.012, ph: '0.00',
    hint: 'In the sum over the 11 waveguides multiply every odd one by 2.35/2.4 and every even one by 2.45/2.4.',
    how: CODE.bpmOnsite,
    wrongs: [{ ref: stays, tol: 0.012, text: 'This is the chain without the on-site term: all your waveguides are equal.' },
      { ref: () => sshLight({ dn: onsite(SSH.high, SSH.low) }).first, tol: 0.012, text: 'You gave the larger index contrast to the odd waveguides. The odd ones get 2.35 · 10⁻³, the even ones 2.45 · 10⁻³.' }],
    after: () => `${f(withTerm(), 2)}: more than half of the light is still in waveguide 1. The edge state is still there. It has light in the odd waveguides only, and these are all equal among themselves, so it keeps its place and its shape. Its eigenvalue moves with theirs, from the middle to +Δ. You found the same in Exercise 3 with the matrix.`,
    pic: (ok) => (ok ? { kind: 'map', start: 1, term: true } : { kind: 'chain', ends: true, term: true }) },
  { type: 'info', title: 'This part is done', end: true,
    html: `<p class="step-text">Eleven waveguides at alternating distances are an SSH chain: the light that enters at the end with the weak coupling stays there, in the edge state. No matrix was written anywhere.</p>
      <p class="step-text">Task 10a: a coupling is set by the distance between two waveguides. Task 10b: an on-site term is set by the index contrast of a waveguide, and the edge state keeps its place when the two kinds of waveguides differ.</p>
      <p class="step-text">A beam propagation of a real sample works in the same way, with two directions across the sample in place of one. The next part does this for two waveguides.</p>`,
    pic: pic({ kind: 'map', start: 1 }) },
];

// ---------- pictures ----------
// the index profile of the eleven waveguides, with their numbers and the two distances
function drawChain(ctx, w, h, c, st) {
  const dns = st.term ? onsite() : XS.map(() => DN), { X, Y } = axes(ctx, c, w, h, { xlim: [-100, 100], ylim: [0, 3.5], xticks: [-82.5, 0, 82.5].map((v) => [v, minus(v)]), yticks: [0, 1, 2], xlabel: 'position x (μm)', ylabel: 'Δn  (10⁻³)', pad: { t: 20 } });
  const dn = (x) => { let s = 0; XS.forEach((x0, n) => { s += 1000 * dns[n] * Math.exp(-((x - x0) ** 2) / (A * A)); }); return s; };
  ctx.save(); ctx.fillStyle = c.psi; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(-100), Y(0)); for (let i = 0; i <= 1000; i++) { const x = -100 + i / 5; ctx.lineTo(X(x), Y(dn(x))); } ctx.lineTo(X(100), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
  curve(ctx, X, Y, dn, -100, 100, c.psi, 2.2, 1000);
  XS.forEach((x0, n) => tag(ctx, String(n + 1), X(x0), Y(2.75), { color: st.beam === n + 1 ? c.hpsi : c.fg, px: 12.5, wt: st.beam === n + 1 ? 700 : 500 }));
  for (let n = 0; n < 2; n++) {                       // the first two distances
    const a = X(XS[n]), b = X(XS[n + 1]), y = Y(3.2);
    ctx.strokeStyle = c['fg-2']; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a + 2, y); ctx.lineTo(b - 2, y); ctx.moveTo(a + 2, y - 4); ctx.lineTo(a + 2, y + 4); ctx.moveTo(b - 2, y - 4); ctx.lineTo(b - 2, y + 4); ctx.stroke();
    tag(ctx, n ? '15' : '18', (a + b) / 2, y - 10, { color: c['fg-2'], px: 11.5, wt: 500 });
  }
  tag(ctx, 'μm, and so on', X(XS[2]) + 6, Y(3.2) - 10, { color: c['fg-2'], px: 11.5, wt: 500, align: 'left' });
  if (st.beam) { const x0 = XS[st.beam - 1]; ctx.save(); ctx.setLineDash([5, 4]); curve(ctx, X, Y, (x) => 2.0 * Math.exp((-2 * (x - x0) ** 2) / 25), x0 - 14, x0 + 14, c.hpsi, 2, 80); ctx.restore(); }
  if (st.term) tag(ctx, 'odd: 2.35 · 10⁻³, even: 2.45 · 10⁻³', X(0), Y(0.35), { color: c.hpsi, px: 12.5, bg: c.surface });
  return `The 11 waveguides of the chain: how much the refractive index is raised across the sample.${st.beam ? ` Dashed: the beam at the start, in waveguide ${st.beam}.` : ''}${st.term ? ' The odd waveguides are a little lower than the even ones.' : ' The distances alternate between 18 μm and 15 μm.'}`;
}

// the state with E = 0 of the chain with the two couplings: its amplitudes as bars
function drawEdge(ctx, w, h, c, st) {
  const r = edgeRatio(), v = XS.map((_, n) => (n % 2 === 0 ? r ** (n / 2) : 0)), { X, Y } = axes(ctx, c, w, h, { xlim: [0.3, 11.7], ylim: [-0.75, 1.2], xticks: [1, 3, 5, 7, 9, 11], yticks: [-0.5, 0, 0.5, 1], xlabel: 'waveguide', ylabel: 'amplitude', grid: [0] });
  if (st.shown) { bars(ctx, X, Y, v, c.psi, (X(2) - X(1)) * 0.56); [0, 2, 4].forEach((n) => tag(ctx, f(v[n], 2), X(n + 1), Y(v[n]) + (v[n] > 0 ? -10 : 12), { color: c.fg, px: 12 })); } else { bars(ctx, X, Y, [1], c.psi, (X(2) - X(1)) * 0.56); tag(ctx, '1', X(1), Y(1) - 10, { color: c.fg, px: 12 }); tag(ctx, '× (−J₁/J₂) = ?', X(3), Y(0.5), { color: c.hpsi, px: 13, align: 'left' }); }
  return 'The state with E = 0 of the SSH chain with these two couplings: its amplitude in each waveguide. The even waveguides hold none of it.';
}

// the light in each of the eleven waveguides along z
function drawSshMap(ctx, w, h, c, st) {
  const rows = sshMap({ start: st.start, ...(st.term ? { dn: onsite() } : {}) }), top = 1;
  const { X, Y } = heat(ctx, c, w, h, rows.slice(0, rows.length - 1), (v) => rgbToCss(cmapSeq(Math.pow(Math.min(1, v / top), 0.6))), { xlim: [0.5, 11.5], ylim: [0, 40], xticks: [1, 3, 5, 7, 9, 11], yticks: [0, 10, 20, 30, 40], xlabel: 'waveguide', ylabel: 'z (mm)', pad: { t: 14 } });
  dash(ctx, X(0.5), Y(35), X(11.5), Y(35), c.hpsi, 1.6); tag(ctx, 'z = 35 mm', X(st.start === 1 ? 9.6 : 2.4), Y(35) - 11, { color: c.hpsi, px: 12.5, bg: c.surface });
  return `The light in each of the 11 waveguides along z; the beam enters waveguide ${st.start} at the bottom. A strong colour means much light.${st.term ? ' The odd and the even waveguides have different index contrasts.' : ''}`;
}

// the light in each waveguide at z = 35 mm, start in waveguide 1
function drawBars(ctx, w, h, c) {
  const p = sshRun(), { X, Y } = axes(ctx, c, w, h, { xlim: [0.3, 11.7], ylim: [0, 0.7], xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], yticks: [0, 0.2, 0.4, 0.6], xlabel: 'waveguide', ylabel: 'part of the light at z = 35 mm', grid: [0.2, 0.4, 0.6] });
  bars(ctx, X, Y, p, (n) => (n % 2 === 0 ? c.psi : c['fg-2']), (X(2) - X(1)) * 0.6);
  return 'How much of the light each waveguide holds at z = 35 mm, after a start in waveguide 1. Blue: the odd waveguides.';
}

// the eigenvalue of the mode for the two index contrasts of the on-site term
function drawSteps(ctx, w, h, c, st) {
  const lo = E_LOW(), hi = E_HIGH(), mid = 1000 * modeE(), { X, Y } = axes(ctx, c, w, h, { xlim: [2.28, 2.52], ylim: [-3.22, -2.68], xticks: [2.3, 2.35, 2.4, 2.45, 2.5], yticks: [-3.2, -3.1, -3, -2.9, -2.8, -2.7], xlabel: 'index contrast Δn₀  (10⁻³)', ylabel: 'E₀ (mm⁻¹)', grid: [-3.2, -3.1, -3, -2.9, -2.8, -2.7], pad: { l: 58 } });
  ctx.strokeStyle = c.psi; ctx.lineWidth = 2.6; ctx.beginPath(); [2.3, 2.35, 2.4, 2.45, 2.5].forEach((d, i) => { const x = X(d), y = Y(1000 * modeE(d / 1000)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
  dot(ctx, X(2.35), Y(lo), 6, c.hpsi); dot(ctx, X(2.45), Y(hi), 6, c.hpsi); dot(ctx, X(2.4), Y(mid), 4.5, c.fg);
  tag(ctx, f(lo, 4), X(2.35) + 9, Y(lo) - 10, { color: c.hpsi, px: 12.5, align: 'left' }); tag(ctx, f(hi, 4), X(2.45) + 9, Y(hi) - 10, { color: c.hpsi, px: 12.5, align: 'left' });
  if (st.delta) { const x = X(2.31); ctx.strokeStyle = c.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, Y(lo)); ctx.lineTo(x, Y(hi)); ctx.moveTo(x - 5, Y(lo)); ctx.lineTo(x + 5, Y(lo)); ctx.moveTo(x - 5, Y(hi)); ctx.lineTo(x + 5, Y(hi)); ctx.stroke(); tag(ctx, `2Δ = ${f(lo - hi, 4)}`, x + 8, Y((lo + hi) / 2), { color: c.fg, px: 12.5, align: 'left', bg: c.surface }); }
  return 'The eigenvalue E₀ of the mode of one waveguide against its index contrast. A larger index contrast is a deeper well: E₀ falls.';
}

// two waveguides with different index contrasts: the part of the light on the right along z
function drawDetuned(ctx, w, h, c, st) {
  const { X, Y } = axes(ctx, c, w, h, { xlim: [0, 16], ylim: [0, 1.08], xticks: [0, 4, 8, 12, 16], yticks: [0, 0.5, 1], xlabel: 'z (mm)', ylabel: 'part of the light at x ≥ 0', grid: [0.5, 1] });
  const line = (v, color, width, dashed) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; if (dashed) ctx.setLineDash([6, 4]); ctx.beginPath(); for (let n = 0; n < v.length; n += 8) { const x = X((n * 5) / 1000), y = Y(v[n]); if (n) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); };
  line(couplerRun(17.25, { zmax: LONG }).right, c['fg-2'], 1.8, true); tag(ctx, 'equal waveguides', X(9.2), Y(0.93), { color: c['fg-2'], px: 12.5, wt: 500, align: 'right' });
  if (st.shown) { const d = detunedMax(SSH.low, SSH.high); line(detunedCurve(SSH.low, SSH.high), c.psi, 2.8, false); dot(ctx, X(d.z / 1000), Y(d.most), 6, c.hpsi); tag(ctx, f(d.most, 2), X(d.z / 1000), Y(d.most) - 14, { color: c.hpsi, px: 12.5 }); }
  return `The part of the light in the right waveguide along z. Dashed: two equal waveguides.${st.shown ? ' Blue: the index contrasts 2.35 · 10⁻³ (left) and 2.45 · 10⁻³ (right).' : ''}`;
}

function draw(panel, st, c) {
  const { ctx, w, h } = panel;
  if (st.kind === 'chain') return drawChain(ctx, w, h, c, st);
  if (st.kind === 'edge') return drawEdge(ctx, w, h, c, st);
  if (st.kind === 'map') return drawSshMap(ctx, w, h, c, st);
  if (st.kind === 'bars') return drawBars(ctx, w, h, c);
  if (st.kind === 'steps') return drawSteps(ctx, w, h, c, st);
  return drawDetuned(ctx, w, h, c, st);
}

export const sshbpm = { id: 'sshbpm', title: 'SSH chain of waveguides (task 10)', steps, draw };

# Quantum Simulators — lecture material

Material for the *Quantum Simulators* lecture: the coding sessions (SSH chain, edge states, time evolution,
k-space, Zak phase, Thouless pumping, beam propagation) and an interactive web app that builds the
intuition behind them.

## Layout

| Path | What it is |
|---|---|
| `source/` | Source documents. `Coding_sessions_v1_annotated.pdf` is the task sheet with the reviewer's notes, `LectureNotes.md` the conventions of lectures VL1–VL8 that the exercises follow. |
| `app/` | **Quantum Simulators Lab**, a static web app (no build step). Open `app/index.html` through any static server. |
| `notes/` | Notes for the students as LaTeX. `exercise5_bpm.tex` is the handout of the beam propagation session; its PDF and its two code files are in `app/notes/`, where the workbook links to them. |
| `tools/` | Helper scripts (`make_artifact.py` builds the preview version of the app) and the tests of the workbook: `workbook_numbers.json` holds its reference numbers (`workbook_reference.py` computes those of Exercises 1 to 3, `bpm_reference.py` and `bpm2_reference.py` those of Exercise 5), `test_workbook.mjs` compares the page with them and tests every question, `check_workbook.cjs` drives the page in a browser, `test_code_hints.sh` runs the code shown as worked answers. |

## The app

**Exercise 1** (`app/index.html`): one instrument, six acts, meant to be narrated live. Three coupled
waveguides are shown as the real field ψ(x) in a refractive-index profile n(x) and, at the same time, as
the three numbers that replace it. Everything later in the course (SSH chains, edge states, pumping) uses
the same picture with more guides.

1. **Waveguides** — a beam enters guide 1 of a real index profile (Crank–Nicolson on a grid; z plays the
   role of time). High index contrast: the field is three amplitudes with three phases, and the 3 × 3
   coupled-mode matrix is *computed* from n(x) (Wannier projection). Low contrast: the light spills out.
2. **State** — the list (ψ₁, ψ₂, ψ₃): an intensity and a phase per guide; intensities add to 100%.
3. **Coupling** — i dψ/dt = Hψ as a table: J couples the neighbours, ε sets the phase rate. Play: the
   directional coupler. The three terms of dψ₂/dt are drawn head to tail on the phasor of guide 2.
4. **Supermodes** — the three eigenstates. For a supermode dψᵢ/dt = −iEψᵢ is perpendicular to every phasor: the
   phases advance at one rate E, the intensities never move. Anything else is a mix and moves.
5. **Hilbert space** — the same state in guide coordinates and in supermode coordinates; optional 3D arrow
   with the guide axes and the supermode axes.

   Acts 2, 4 and 6 also show the far field of the output (the array factor after a lens), where the relative
   phases and the signs of a supermode become fringes: in phase = bright centre, antiphase = dark centre.
6. **Task 0** — the chain of N guides (default 20, J = 1): the eigenvalues as dots with the closed form
   2J cos(nπ/(N+1)), the eigenstates as a colour plot, and the propagation map of one excited guide
   (discrete diffraction) or of one supermode (nothing moves). Click a dot or a row to launch that mode.

**Exercise 2** (`app/exercise2.html`): the same instrument with 41 guides, five acts.

0. **One step** — one Runge–Kutta 4 step on a single amplitude, i dψ/dz = Eψ, built piece by piece: the derivative k₁ at
   the start, the trial points P₂, P₃, P₄ and the derivatives k₂, k₃, k₄ asked there, the 1:2:2:1 average and the landing
   point against the exact circle. Every quantity is drawn and printed with its numbers; Euler (k₁ only) on request.
1. **Stepping** — i dψ/dz = Hψ integrated step by step: Euler versus Runge–Kutta 4, with the norm and the
   error against the exact solution plotted along z. Euler is unstable for every dz; RK4 is stable for
   dz < 2√2/E<sub>max</sub> and its error shrinks like dz⁴.
2. **Beam and k** — a wide beam with a phase difference k between neighbouring guides sits at one point of the
   band E(k) = 2J cos k and moves with the group velocity dE/dk. The eigenvalues of the finite chain are the dots on that band.
3. **Bloch oscillations** — a linear gradient εⱼ = F·j of the propagation constants makes k drift, k(z) = k₀ − F z; the beam moves along the
   band, turns around at the band edges, and oscillates with period 2π/F over 4J/F guides.
4. **SSH chain (tasks 1 and 2)** — alternating J₁, J₂, drawn as a chip seen from above with alternating gaps (J ∝ e^(−d/d₀)) and the light painted along z: the gap 2|J₁ − J₂|, the dimer symmetry of the two bands, and
   for 21 guides the E = 0 state on the odd guides at the end with the weak bond, decay length 1/|ln(J₁/J₂)|.

**Exercise 3** (`app/exercise3.html`): the SSH chain in k-space and its Zak phase, five acts.

0. **k-space (task 8a)** — unit cell, Bloch state, the two equations of one cell, H(k) = [[0, h*], [h, 0]] with
   h(k) = J₁ + J₂e^{ik}; bands ±|h(k)| next to the levels of the 20-guide chain.
1. **h(k)** — the circle with centre J₁ and radius J₂ in the complex plane; |h| is the band, φ = arg h the phase
   between guide A and guide B; winding number 0 or 1.
2. **Zak phase by hand** — u±(k) = (±e^{−iφ}, 1)/√2, A(k) = ½ dφ/dk, γ = ½[φ(2π) − φ(0)] = π·ν, built line by
   line; the area under A(k) grows to π or returns to 0.
3. **Zak phase numerically (task 8b)** — γ = −arg ∏⟨uₛ|uₛ₊₁⟩ on M points, unchanged by random phases of the
   eigenvectors; too few points give the wrong answer.
4. **Task 3** — on-site potential +Δ on A, −Δ on B: the edge state of 21 guides moves to exactly +Δ with unchanged
   shape, 20 guides give ±Δ at the two ends, and the Zak phase is no longer quantized.

**Workbook** (`app/workbook.html`): the student does the calculations of all exercises. One small question is on
the screen at a time, with one picture. Every answer is checked at once; a wrong answer gets a hint, and after two
wrong tries the worked answer can be shown. A right number with too few decimals is told as such and is no wrong try;
the usual mistakes (a wrong index, a missing complex conjugate, a loop that is not closed, …) get their own hint.
A question can be passed with **Skip**: it stays open, the part opens again at the card where it was left, and the
last card of the part names the questions that are still open and leads to the first of them. The first card lists
the parts, grouped by exercise, with what is done.
Sixteen parts:

*Exercise 1*
1. **Three waveguides** (nine questions, by hand) — the state as three complex numbers, |ψ|² and phase, the matrix
   H, the three supermodes with E = √2, 0, −√2, the overlap ⟨s|ψ⟩, and the light that is in waveguide 3 at z = π/√2.
2. **The chain (task 0)** (eight questions) — two waveguides by hand; then the student's program: the 20 × 20
   matrix, its lowest eigenvalue, E_n = 2J·cos(nπ/(N + 1)), the band from −2J to 2J, one component of the highest
   eigenvector, the eigenvectors as a colour plot, and the light of waveguide 10 at z = 1.

*Exercise 2*
3. **Runge–Kutta step** (nine questions) — one step by hand for i dψ/dz = Eψ with E = 1, dz = 1, ψ₀ = 1: the four
   slopes k₁ … k₄, the Euler step for comparison (length 1.414), ψ₁ = 0.5417 − 0.8333i with the length 0.994, the
   largest step for which the light does not grow (|E|·dz ≤ 2√2); then 20 steps of dz = 0.1 for 41 waveguides in
   the program.
4. **Beam and wavenumber** (eight questions) — E(k) = 2J·cos k, the group velocity −2J·sin k, a Gaussian beam with
   k = π/2 in the program (its centre moves from 26 to 16.27), and the Bloch oscillation: period 2π/F, distance 4J/F.
5. **SSH chain (tasks 1, 2)** (nine questions) — one pair; 20 waveguides with J₁ = 2, J₂ = 1: the two bands and the
   gap; how the eigenvectors of the two bands differ; 21 waveguides: the state with E = 0 by hand from
   J₁ψ₁ + J₂ψ₃ = 0; 20 waveguides with J₁ = 1, J₂ = 2: two edge states at ±0.0015.

*Exercise 3*
6. **k-space (task 8a)** (seven questions) — the unit cell, H(k) with h(k) = J₁ + J₂e^{ik}, |h| at k = 0, π/2, π,
   one eigenvalue in the program, and the eigenvalues of the chain of 20 waveguides against the two bands.
7. **Zak phase by hand** (ten questions) — h(k) at k = 0, π/2, π, 3π/2 for J₁ = 1, J₂ = 2; how often h goes around
   the origin; γ is half of the total turn of the angle of h, so γ = π; then J₁ = 2, J₂ = 1 with γ = 0.
8. **Zak phase by program (task 8b)** (five questions) — |⟨u₁|u₂⟩| = 0.8507, the product of four overlaps −0.2 + 0·i,
   γ = −arg of the closed product for M = 50 for both chains, and why random phases of the eigenvectors drop out.
9. **On-site term (task 3)** (six questions) — +Δ on A, −Δ on B, Δ = 0.5: the edge state at E = Δ by hand and in
   the program, the band edge √(Δ² + 1) = 1.118, where the two edge states of 20 waveguides go (±0.5), and
   γ = 0.708π and 0.037π.

*Exercise 4*
10. **Thouless pump** (eight questions) — the lattice of Jürgensen, Mukherjee, Jörg and Rechtsman, "Quantized
   fractional Thouless pumping of solitons", Nature Physics 19, 420 (2023): five waveguides per unit cell at
   x_n(z) = n·d + δ·cos(Ωz + 4πn/5 − 3π/10), d = 17.25 μm, δ = 1 μm, coupled by J(s) = 6.672 mm⁻¹ · e^{−0.2348 s/μm}.
   One position, one distance and one coupling by hand; then the student's own code: the five couplings for any z,
   the 5 × 5 matrix H(k) and its eigenvalues; the five bands during one period; the light of band 3, which moves by
   two unit cells in one period.
11. **Chern number** (eight questions) — in the student's code: one overlap of two eigenvectors of band 3, the Zak
   phase from the closed product of 50 overlaps at z = 0 and at a quarter period; its growth over the period gives
   C = 2; then C from the plaquettes of a 10 × 10 grid; band 2 with C = −3; the sum over all five bands,
   2 − 3 + 2 − 3 + 2 = 0.

*Exercise 5* (beam propagation, task 10)
12. **A beam in glass** (six questions) — the wave equation of lecture 2, i ∂ψ/∂z = −(1/2k₀)∂²ψ/∂x² − (k₀/n₀)Δn(x)ψ, in one
   direction x across the sample: k₀ = 2πn₀/λ = 9.15 μm⁻¹ for λ = 1.03 μm and n₀ = 1.5, the phase q²/(2k₀) of a tilted
   wave, the Rayleigh length 114 μm of a beam of 5 μm; then the student's own program: the diffraction step (fft, a
   phase, ifft) on a grid of 512 points with dx = 0.5 μm, checked against the formula for a Gaussian beam
   (|ψ(0)|² = 0.223 after 500 μm), and what the periodic grid does with light that reaches its edge.
13. **A waveguide** (six questions) — the index step; one waveguide Δn(x) = 2.4·10⁻³·e^{−x²/a²}, a = 1.2 μm, holds
   96 % of the beam; the light that stays is the mode; the turn of its phase (1.48 rad in 0.5 mm) gives its
   eigenvalue E₀ = −2.95 mm⁻¹, and outside the waveguide it falls as e^{−κ|x|} with κ = 0.232 μm⁻¹.
14. **Two waveguides (task 10a)** (eight questions) — two waveguides 17.25 μm apart: 31 % of the light is on the other
   side after 5 mm, half of it after 6.83 mm, so J = π/(4z) = 0.115 mm⁻¹; the coupling measured in the experiment of
   Exercise 4 is 0.116 mm⁻¹. Then 15 μm and 18 μm: J = 0.195 and 0.097 mm⁻¹, a decay constant of 0.234 μm⁻¹
   (measured: 0.2348 μm⁻¹). A coupling is changed by the distance between the waveguides.
15. **SSH chain of waveguides (task 10)** (eight questions) — eleven waveguides whose distances alternate between
   18 μm and 15 μm. Light sent into waveguide 1, the end with the weak coupling, stays there (0.60 after 35 mm; the
   state with E = 0 of the matrix predicts 0.57), with light in the odd waveguides only; light sent into
   waveguide 11 leaves (0.03). Task 10b: an on-site term is another index contrast Δn₀. Two waveguides with 2.35
   and 2.45·10⁻³ exchange at most 55 % of their light, J²/(J² + Δ²) with Δ = 0.104 mm⁻¹; with these two index
   contrasts on the odd and on the even waveguides of the chain the edge state keeps its place (0.52).
16. **A coupler of round waveguides** (nine questions) — beam propagation with two directions x and y across the
   sample. The student builds the index grid Δn(x, y) as a matrix: 64 × 64 points with dx = 1 μm, and a round
   waveguide of the radius 3 μm is Δn₀ = 2·10⁻³ at the 29 grid points with x² + y² ≤ r². One step is the index
   step at every point, then fft2, a phase and ifft2 (checked in glass: |ψ(0, 0)|² = 0.246 after 200 μm, as the
   formula says). One waveguide holds half of the light inside its circle; the picture shows the field |ψ(x, y)|²,
   which reaches far into the glass. Then the coupler, two round waveguides 16 μm apart: the fields at several
   distances, 21 % of the light on the other side after 3 mm, half of it after 5.17 mm, J = 0.152 mm⁻¹ (measured:
   0.156 mm⁻¹). The last card gives the rule for other grids: dz < 2k₀·dx²/π.

The three interactive pages of Exercises 1 to 3 stay as they are; the first card of the workbook links to them.

For the questions with code the worked answer is a few lines in Python and in MATLAB (the MATLAB lines were run in
GNU Octave 8 only). Only the linear lattice is used; the solitons of the paper are named on the last card.

Conventions: i dψ/dz = Hψ with +J as in the hands-on code (the lecture and the paper write −J; eigenvalues, Zak
phases and Chern numbers are the same, the signs of eigenvector components and the direction of a beam are not).
Waveguides are numbered from 1; in the SSH chain waveguide 1 is an A waveguide, J₁ couples 1–2, 3–4, … and J₂
couples 2–3, 4–5, …; H(k) = [[Δ, h*], [h, −Δ]]. In the lattice of five waveguides H(k) has
J₁ … J₄ next to the diagonal, J₅e^{ik} bottom left and J₅e^{−ik} top right. Band b is the b-th eigenvalue.
γ = −arg ∏⟨uₛ|uₛ₊₁⟩ with the loop closed. Plaquette with the same −arg, walked
(k, Ωz) → (k, Ωz + d) → (k + d, Ωz + d) → (k + d, Ωz); C = sum/2π. The position of the light counts every waveguide
with the number of its unit cell. The models are in `app/js/workbook/lattice.js` (Exercises 1 to 3) and
`app/js/workbook/aah.js` (Exercise 4); the reference numbers, computed independently with numpy, are in
`tools/workbook_numbers.json`. A part is one file in `app/js/workbook/`; `parts.js` lists them in their order.

Exercise 5 has its own model, `app/js/workbook/bpm.js`: all lengths in μm, one step dz = 5 μm is the index step
ψ → ψ·e^{+i(k₀/n₀)Δn·dz} followed by the diffraction step φ(q) → φ(q)·e^{−iq²dz/(2k₀)} of the Fourier transform, the
start is the beam e^{−(x − c)²/w₀²} with w₀ = 5 μm. The wavelength 1.03 μm is that of the experiment. The index of the
glass (1.5) and the profile of a waveguide are choices of the workbook: with Δn₀ = 2.4·10⁻³ and a = 1.2 μm the model
in one transverse direction gives the coupling measured in the experiment within 1.2 % between 15 and 19 μm. The
other order of the two parts of a step, or a step of 2 μm, change the asked numbers by less than a third of their
tolerance; a step of 20 μm does not (the half distance is then wrong by 13 %, and the page says so).

The part with two directions across the sample has the model `app/js/workbook/bpm2.js`: the same equation with
∂²ψ/∂x² + ∂²ψ/∂y², the same wavelength, glass and beam, on a grid of 64 × 64 points with dx = dy = 1 μm, x and y
from −32 to 31 μm. A waveguide is a disc with a step in the index: Δn₀ = 2.0·10⁻³ at the grid points inside the
radius 3 μm (rim included), 0 elsewhere. The paper states neither the size nor the index contrast of its
waveguides; these two round numbers are a choice of the workbook, with which the coupling comes out 2.5 % below
the measured one at 16 μm and 3.4 % below it at 18 μm. The step of 5 μm is just short enough for this grid: the
phase (q_x² + q_y²)·dz/(2k₀) of the diffraction step must stay below 2π for q_x = q_y = π/dx, so dz < 2k₀·dx²/π =
5.8 μm. Below this limit the asked numbers do not depend on the step; above it they are wrong by amounts that jump
from one step to the next (6 % for 10 μm, and the page says so). A run of the coupler to 12 mm is 2400 steps of a
64 × 64 Fourier transform, about a second in the browser, so the page makes it in pieces, and what the usual
mistakes give is stated in the model (`KNOWN2`) and checked by the tests, not run in the browser.

**Hamiltonian builder** (`app/builder.html`): a free instrument instead of a guided exercise. A tight-binding
Hamiltonian is built by plugging couplings into a matrix, and its spectrum is shown at once.

- **Palette.** Four couplings J₁ … J₄ and two on-site energies ε₁, ε₂, each with its colour and a slider. A coupling
  can be complex, J = |J|·e^(iφ); the mirror entry then holds the complex conjugate.
- **Real space.** A click on entry (row i, column j) of the N × N matrix plugs the selected coupling in, a second
  click takes it out. In the mode "every unit cell" one click sets that bond along the whole chain, so only the
  first unit cell has to be filled in. In the mode "this entry only" it changes one entry and its mirror image: a
  defect. Two clicks on sites of the chain picture do the same. Shown at once: the eigenvalues against the bands of
  the infinite chain (states outside the bands in orange), the eigenvectors as a colour plot (column n is state n,
  as `numpy.linalg.eigh` returns them), and one eigenstate as bars above the chain.
- **k-space.** The same rules as the Bloch matrix H(k), one row and one column per site of the unit cell and one term
  per bond; an entry is filled by a click with a chosen factor e^(iks). Bands with the levels of the finite chain,
  the curve h(k) (or det h(k)) in the complex plane with its winding number when the model has chiral symmetry, and
  the Zak phase of every band.
- One to four sites per unit cell, 2 to 60 sites, open ends or a ring, eight starting points (uniform chain, SSH,
  SSH with a third-neighbour coupling and winding number 2, zigzag chain, Rice–Mele, trimer, Creutz ladder with
  complex couplings, SSH with a long-long defect), undo, and the matrix as a short numpy script.

**Geometry appendix** (`app/chapters.html`): four guided chapters on the 3D picture of a three-guide Hilbert
space (guides become axes, the sphere of states, the Hamiltonian as a matrix, phase and the dark state).

Conventions follow the coding sessions: ħ = 1, i dψ/dt = Hψ, hopping H<sub>n,n+1</sub> = +J (the coupling
computed from n(x) comes out negative; the sign is a convention), site 1 is an A site.

### Run it locally

```bash
cd app
python3 -m http.server 8000      # then open http://localhost:8000
```

Everything is plain ES modules; the only dependency, three.js r160, is vendored in `app/vendor/`.
The app works offline.

### Publish with GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys `app/` on every push to the default branch (and on
demand from the Actions tab). Three one-time settings on github.com, all of which only the owner can make:

1. The repository must be public (GitHub Pages on a private repository needs a paid plan).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.** The workflow cannot switch this on
   by itself. Leave the custom-domain field empty unless you own a real domain.
3. **Settings → Environments → github-pages → Deployment branches:** allow the default branch (or choose
   "No restriction"), otherwise the job is rejected before it starts.

The app is then at <https://alaaph.github.io/lecture_Quantum_Simulators/>, Exercise 2 at `/exercise2.html`, Exercise 3 at `/exercise3.html`, the
workbook at `/workbook.html`, the Hamiltonian builder at `/builder.html`, the geometry appendix at `/chapters.html`, and a QR code to project at `/share.html`.

### Publish with GitLab Pages (university GitLab)

`.gitlab-ci.yml` does the same job on GitLab: every push to the default branch publishes `app/` as the
site root. The course copy lives at <https://gitlab.rhrk.uni-kl.de/bayazeed/quantum-simulators> (visibility
"internal": every RPTU login can open it). To update it from a clone of this repository:

```bash
git pull origin claude/pensive-hawking-o7z2u8      # fetch the latest GitHub state
git push gitlab HEAD:main                          # publish it on GitLab
```

The first push needs `git remote add gitlab https://gitlab.rhrk.uni-kl.de/bayazeed/quantum-simulators.git`
and, if the project was created with its own first commit, `--force` once (allow it under **Settings →
Repository → Protected branches → main → Allowed to force push**).

The `pages` job only produces a site if the instance has GitLab Pages switched on:
<https://gitlab.rhrk.uni-kl.de/help/instance_configuration> lists a "GitLab Pages" section with the domain
when it does, and the project then shows **Deploy → Pages** with the address. Without it the pipeline is
green but nothing is served; the GitHub address above is the fallback.

### Verify the numerics

`app/js/linalg.js` carries the eigensolvers (cyclic Jacobi, real symmetric and complex Hermitian), the SSH chain
builder and the integrators; `app/js/lecture1/continuum.js` the grid Schrödinger (paraxial Helmholtz) solver and the
Wannier projection; `app/js/builder/model.js` the model of the Hamiltonian builder (unit-cell rules, H(k), bands, Zak
phase, winding number), which has no browser code in it and runs in Node.
Quick checks from the repository root:

```bash
cd app/js && node --input-type=module -e "
import { symEig, sshChain } from './linalg.js';
console.log(symEig(sshChain(20, 1, 2)).values.filter(E => Math.abs(E) < 0.5)); // edge states ≈ ±1.5e-3
console.log(symEig(sshChain(21, 1, 2)).values.map(Math.abs).sort((a, b) => a - b)[0]); // exact zero mode
"
node --input-type=module -e "
import { preset, solve } from './builder/model.js';
const s = solve(preset('ssh3'));                      // SSH with a third-neighbour coupling
console.log(s.chiral.nu, s.inGap.filter(Boolean).length);      // winding number 2, four edge states
"
```

The workbook has its own tests. `tools/workbook_numbers.json` holds its reference numbers. They are not produced
by the page: the numbers of the five-waveguide lattice were computed with numpy in two independent ways, the numbers
of Exercises 1 to 3 (key `exercises`) by `tools/workbook_reference.py`, those of Exercise 5 (key `bpm`) by
`tools/bpm_reference.py`, which steps with numpy.fft and takes the eigenvalues from the matrix of the wave equation on
the grid, where the page has its own Fourier transform and integrates the equation outward. The numbers of the round
waveguides (key `bpm2`) come from `tools/bpm2_reference.py`: numpy.fft.fft2 for the steps, and the eigenvalues of
the 4096 × 4096 matrix of the equation on the grid for the mode and for the coupling of the two supermodes.

```bash
node tools/test_workbook.mjs       # the model against the stored numbers, every question, the reader of typed numbers
node tools/check_workbook.cjs      # the page in headless Chromium (needs Playwright): every question, hints, phone width
bash tools/test_code_hints.sh      # the code of "Show me how" as a student would run it: Python, and MATLAB lines in Octave
python3 tools/workbook_reference.py   # writes the numbers of Exercises 1 to 3 again (numpy)
python3 tools/bpm_reference.py        # writes the numbers of Exercise 5 again (numpy)
python3 tools/bpm2_reference.py       # the same for the round waveguides (numpy, about half a minute)
```

**Notes for the students.** `notes/exercise5_bpm.tex` is a four-page handout for the session on beam propagation
(part "A coupler of round waveguides"): how to start, the model and its numbers, one step of the program, the nine
tasks, code to start from in Python and MATLAB with three places left open, the usual mistakes, and further tasks.
The workbook links to the PDF from its contents and from the first card of that part, where the two listings are
also offered as files (`app/notes/bpm_start.py`, `bpm_start.m`).

```bash
python3 tools/test_notes.py           # the two listings as printed and with the open places filled in (Python, Octave)
python3 tools/test_notes.py --write   # the same, and writes the two code files and the picture of the first run
bash tools/make_notes.sh              # notes/exercise5_bpm.tex -> app/notes/exercise5_bpm.pdf (pdflatex, twice)
```

The test takes the listings out of the LaTeX source, so what is printed is what is tested: both run as they are,
and with the three marked places filled in they give the numbers of the workbook (29 points, 0.246, 0.496, 0.210,
5.17 mm, J = 0.152 mm⁻¹). It needs numpy and matplotlib; the MATLAB lines run in Octave, without their six drawing
commands where Octave has no graphics. The same source always gives the same PDF file.

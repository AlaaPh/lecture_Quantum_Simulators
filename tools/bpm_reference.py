"""Reference numbers for the parts of the workbook that belong to Exercise 5 (beam propagation).

Run from the repository root:   python3 tools/bpm_reference.py
It computes the numbers with numpy only, independently of the JavaScript of the page: the steps with numpy.fft
(the page has its own Fourier transform), the eigenvalues from the matrix of the equation on the grid (the page
integrates the equation outward and moves E until the solution stays finite). It writes them into
tools/workbook_numbers.json under the key "bpm". tools/test_workbook.mjs compares the page with them.

The model:  i dpsi/dz = -(1/2k0) d2psi/dx2 - (k0/n0) dn(x) psi,  k0 = 2 pi n0/lambda,  lambda = 1.03 um, n0 = 1.5.
One waveguide: dn(x) = 2.4e-3 exp(-(x - c)^2/a^2), a = 1.2 um.  Grid: 512 points, dx = 0.5 um, x_j = (j - 256) dx.
One step dz = 5 um: psi -> psi exp(+i k0 dn dz/n0), then the Fourier transform times exp(-i q^2 dz/(2 k0)).
Start: psi = exp(-(x - c)^2/w0^2), w0 = 5 um.  Lengths in um; names that end in _mm or _per_mm say otherwise.
"""
import json
import pathlib
import numpy as np

pi = np.pi
LAM, N0 = 1.03, 1.5
K0 = 2 * pi * N0 / LAM
DN, A, W0, DZ = 2.4e-3, 1.2, 5.0, 5.0
N, DX = 512, 0.5
x = (np.arange(N) - N // 2) * DX
q = 2 * pi * np.fft.fftfreq(N, DX)
out = {}


def law(s):
    """the coupling measured in the experiment, in 1/mm, s in um"""
    return 6.672 * np.exp(-0.2348 * s)


def profile(centres, dn=DN, a=A):
    dn = [dn] * len(centres) if np.isscalar(dn) else dn
    return sum(d * np.exp(-(x - c) ** 2 / a ** 2) for c, d in zip(centres, dn))


def beam(c=0.0, w0=W0):
    return np.exp(-(x - c) ** 2 / w0 ** 2).astype(complex)


def run(psi, dn, steps, dz=DZ, first='index', record=None, sign=1, rate=K0 / N0, qscale=1.0, two=2.0, k0=K0):
    """steps of the split-step method; first: which half of the step comes first"""
    pv = np.exp(sign * 1j * rate * dn * dz)
    pt = np.exp(-1j * (qscale * q) ** 2 * dz / (two * k0))
    rows = []
    for _ in range(steps):
        psi = np.fft.ifft(pt * np.fft.fft(pv * psi)) if first == 'index' else pv * np.fft.ifft(pt * np.fft.fft(psi))
        if record is not None:
            rows.append(record(psi))
    return psi, rows


def matrix(dn):
    """the equation on the grid as the Fourier method sees it: a Hermitian N x N matrix"""
    F = np.fft.fft(np.eye(N), axis=0)
    T = np.fft.ifft((q ** 2 / (2 * K0))[:, None] * F, axis=0)
    H = T + np.diag(-(K0 / N0) * dn)
    return (H + H.conj().T) / 2


# ---------- the numbers of the light and of the glass ----------
out['k0'] = K0
out['plane_wave_rate_q1'] = 1 / (2 * K0)                       # q^2/(2 k0) for q = 1/um
out['plane_wave_rate_q1_without_2'] = 1 / K0
out['rayleigh_w5'] = K0 * W0 ** 2 / 2
out['index_rate_per_mm'] = 1000 * K0 * DN / N0                 # = 2 pi dn/lambda

# ---------- a beam in glass ----------
zero = np.zeros(N)
mid = N // 2
psi, _ = run(beam(), zero, 100)
out['peak_500'] = float(abs(psi[mid]) ** 2)
out['peak_500_formula'] = float(1 / np.sqrt(1 + (500 / out['rayleigh_w5']) ** 2))
out['width_1000_formula'] = float(W0 * np.sqrt(1 + (1000 / out['rayleigh_w5']) ** 2))
psi, _ = run(beam(), zero, 200)
out['width_1000_steps'] = float(2 * np.sqrt(np.sum(x ** 2 * abs(psi) ** 2) / np.sum(abs(psi) ** 2)))   # w = 2 sqrt(<x^2>)
out['norm_1000'] = float(np.sum(abs(psi) ** 2) / np.sum(abs(beam()) ** 2))
# what the usual mistakes give for the peak at 500 um
out['peak_500_k0_without_n0'] = float(abs(run(beam(), zero, 100, k0=2 * pi / LAM)[0][mid]) ** 2)
out['peak_500_q_without_2pi'] = float(abs(run(beam(), zero, 100, qscale=1 / (2 * pi))[0][mid]) ** 2)
out['peak_500_without_2'] = float(abs(run(beam(), zero, 100, two=1.0)[0][mid]) ** 2)
out['peak_500_w0_as_sigma'] = float(abs(run(np.exp(-x ** 2 / (2 * W0 ** 2)).astype(complex), zero, 100)[0][mid]) ** 2)
out['peak_1000'] = float(abs(run(beam(), zero, 200)[0][mid]) ** 2)
out['peak_500_ten_steps_of_50'] = float(abs(run(beam(), zero, 10, dz=50.0)[0][mid]) ** 2)

# ---------- one waveguide ----------
one = profile([0.0])
inside = np.abs(x) < 10
total0 = np.sum(abs(beam()) ** 2)


def guide(dn, steps=1000, **kw):
    return run(beam(), dn, steps, record=lambda p: (np.sum(abs(p[inside]) ** 2) / total0, p[mid]), **kw)[1]


g = guide(one)
at = lambda z: int(round(z / DZ)) - 1
out['held_mm'] = {str(z // 1000): float(g[at(z)][0].real) for z in (1000, 2000, 3000, 5000)}
out['held_2000'] = float(g[at(2000)][0].real)
out['phase_2000_2500'] = float(np.angle(g[at(2500)][1] / g[at(2000)][1]))
out['phase_2000_3000'] = float(np.angle(g[at(3000)][1] / g[at(2000)][1]))
E, U = np.linalg.eigh(matrix(one))
out['mode_E_per_mm'] = float(1000 * E[0])
out['second_E_per_mm'] = float(1000 * E[1])                    # above 0: the waveguide holds one mode only
out['kappa'] = float(np.sqrt(2 * K0 * abs(E[0])))
u = U[:, 0].real
out['overlap2_beam_mode'] = float(np.sum(u * beam().real) ** 2 / (np.sum(u ** 2) * total0))
out['mode_part_within_10'] = float(np.sum(u[inside] ** 2) / np.sum(u ** 2))
# the usual mistakes
out['held_2000_wrong_sign'] = float(guide(one, 400, sign=-1)[-1][0].real)
out['held_2000_no_index'] = float(guide(zero, 400)[-1][0].real)
out['held_2000_without_n0'] = float(guide(one, 400, rate=K0)[-1][0].real)
out['held_2000_diffraction_first'] = float(guide(one, 400, first='diffraction')[-1][0].real)
g2 = guide(one, 1000, first='diffraction')
out['phase_2000_2500_diffraction_first'] = float(np.angle(g2[at(2500)][1] / g2[at(2000)][1]))
g3 = guide(one, 1000, rate=K0)
out['phase_2000_2500_without_n0'] = float(np.angle(g3[at(2500)][1] / g3[at(2000)][1]))
g4 = guide(one, 2500, dz=2.0)
out['held_2000_dz2'] = float(g4[int(2000 / 2) - 1][0].real)
out['phase_2000_2500_dz2'] = float(np.angle(g4[int(2500 / 2) - 1][1] / g4[int(2000 / 2) - 1][1]))

# ---------- two waveguides ----------
right = x >= 0


def coupler(s, zmax, dz=DZ, **kw):
    """the part of the light at x >= 0 after every step; the beam starts in the left waveguide"""
    c = [-s / 2, s / 2]
    rows = run(beam(c[0]), profile(c), int(round(zmax / dz)), dz=dz, record=lambda p: np.sum(abs(p[right]) ** 2) / np.sum(abs(p) ** 2), **kw)[1]
    return np.array(rows)


def half_distance(s, dz=DZ, **kw):
    """the distance at which half of the light is on the right for the first time, between two steps"""
    f = coupler(s, 1.25 * pi * 1000 / (4 * law(s)), dz, **kw)
    n = int(np.argmax(f >= 0.5))                               # f[n] is the value after n + 1 steps
    return dz * (n + (0.5 - f[n - 1]) / (f[n] - f[n - 1]))


def exact_J(s):
    Es = np.linalg.eigvalsh(matrix(profile([-s / 2, s / 2])))
    return float(1000 * (Es[1] - Es[0]) / 2)


f = coupler(17.25, 16000)
out['right_mm_s1725'] = {str(z // 1000): float(f[at(z)]) for z in (3000, 5000, 10000)}
out['right_5000_s1725'] = float(f[at(5000)])
out['right_max_s1725'] = float(f.max())
out['half_distance'] = {}
out['J_per_mm'] = {}
out['exact_J_per_mm'] = {}
out['law_per_mm'] = {}
for s in (15.0, 16.25, 17.25, 18.0, 18.25):
    key = ('%g' % s)
    out['half_distance'][key] = float(half_distance(s))
    out['J_per_mm'][key] = float(pi * 1000 / (4 * out['half_distance'][key]))
    out['exact_J_per_mm'][key] = exact_J(s)
    out['law_per_mm'][key] = float(law(s))
out['decay_from_15_18'] = float(np.log(out['J_per_mm']['15'] / out['J_per_mm']['18']) / 3)


def half_step(s):
    """what a program finds that looks at whole steps only: the first step with at least half of the light on the right"""
    f = coupler(s, 1.25 * pi * 1000 / (4 * law(s)))
    return DZ * (int(np.argmax(f >= 0.5)) + 1)


out['half_step'] = {('%g' % s): float(half_step(s)) for s in (15.0, 17.25, 18.0)}
out['J_from_half_step_per_mm'] = {k: float(pi * 1000 / (4 * v)) for k, v in out['half_step'].items()}
f16 = coupler(17.25, 16000)
out['full_distance_1725'] = float(DZ * (int(np.argmax(f16)) + 1))
out['right_at_full_distance_1725'] = float(f16.max())
out['right_5000_only_left_waveguide'] = float(run(beam(-8.625), profile([-8.625]), 1000, record=lambda p: np.sum(abs(p[right]) ** 2) / np.sum(abs(p) ** 2))[1][-1])
out['right_5000_beam_at_0'] = float(run(beam(0.0), profile([-8.625, 8.625]), 1000, record=lambda p: np.sum(abs(p[right]) ** 2) / np.sum(abs(p) ** 2))[1][-1])
out['right_5000_waveguides_at_plus_minus_s'] = float(coupler(34.5, 5000)[-1])
out['half_distance_1725_diffraction_first'] = float(half_distance(17.25, first='diffraction'))
out['half_distance_1725_dz2'] = float(half_distance(17.25, 2.0))
out['half_distance_1725_dz20'] = float(half_distance(17.25, 20.0))
out['right_5000_s1725_diffraction_first'] = float(coupler(17.25, 5000, first='diffraction')[-1])

# ---------- two waveguides with different index contrasts ----------
LOW, HIGH = 2.35e-3, 2.45e-3
out['mode_E_per_mm_low_high'] = [float(1000 * np.linalg.eigvalsh(matrix(profile([0.0], d)))[0]) for d in (LOW, HIGH)]
out['onsite_delta_per_mm'] = (out['mode_E_per_mm_low_high'][0] - out['mode_E_per_mm_low_high'][1]) / 2


def detuned(left, right_dn, **kw):
    """the largest part of the light at x >= 0 up to 16 mm, and the distance at which it is reached"""
    f = np.array(run(beam(-8.625), profile([-8.625, 8.625], [left, right_dn]), 3200, record=lambda p: np.sum(abs(p[right]) ** 2) / np.sum(abs(p) ** 2), **kw)[1])
    return float(f.max()), float(DZ * (int(np.argmax(f)) + 1))


out['detuned_max'], out['detuned_max_at'] = detuned(LOW, HIGH)
out['detuned_max_reversed'] = detuned(HIGH, LOW)[0]
out['detuned_max_diffraction_first'] = detuned(LOW, HIGH, first='diffraction')[0]
out['detuned_two_numbers'] = out['exact_J_per_mm']['17.25'] ** 2 / (out['exact_J_per_mm']['17.25'] ** 2 + out['onsite_delta_per_mm'] ** 2)

# ---------- an SSH chain of eleven waveguides ----------


def positions(first=18.0, second=15.0, n=11, x1=-82.5):
    xs = [x1]
    for m in range(n - 1):
        xs.append(xs[-1] + (first if m % 2 == 0 else second))
    return xs


def ssh(start=1, z=35000.0, dn=DN, xs=None, **kw):
    """the part of the light in every waveguide (the points nearer to it than to another one), then in the first
    (x < -73.5) and in the last (x > 75) as the questions count it"""
    xs = positions() if xs is None else xs
    psi = run(beam(xs[start - 1]), profile(xs, dn), int(round(z / kw.get('dz', DZ))), **kw)[0]
    light = abs(psi) ** 2
    edges = [-1e9] + [(a + b) / 2 for a, b in zip(xs[:-1], xs[1:])] + [1e9]
    per = [float(np.sum(light[(x >= edges[m]) & (x < edges[m + 1])]) / np.sum(light)) for m in range(len(xs))]
    return per, float(np.sum(light[x < (xs[0] + xs[1]) / 2]) / np.sum(light)), float(np.sum(light[x > (xs[-2] + xs[-1]) / 2]) / np.sum(light))


out['ssh_positions'] = positions()
per, first, _ = ssh(1)
out['ssh_light_per_waveguide_35mm'] = per
out['ssh_first_35mm'] = first
out['ssh_last_35mm_start11'] = ssh(11)[2]
out['ssh_first_35mm_diffraction_first'] = ssh(1, first='diffraction')[1]
out['ssh_first_35mm_dz2'] = ssh(1, dz=2.0)[1]
out['ssh_first_mm'] = {str(z // 1000): ssh(1, float(z))[1] for z in (10000, 20000, 30000, 40000)}
out['ssh_first_35mm_equal_distances'] = ssh(1, xs=positions(16.5, 16.5))[1]
out['ssh_first_35mm_strong_first'] = ssh(1, xs=positions(15.0, 18.0))[1]
out['ssh_first_35mm_start2'] = ssh(2)[1]
odd_low = [LOW if m % 2 == 0 else HIGH for m in range(11)]
out['ssh_onsite_first_35mm'] = ssh(1, dn=odd_low)[1]
out['ssh_onsite_first_35mm_reversed'] = ssh(1, dn=[HIGH if m % 2 == 0 else LOW for m in range(11)])[1]
out['ssh_onsite_first_35mm_diffraction_first'] = ssh(1, dn=odd_low, first='diffraction')[1]
out['ssh_onsite_light_per_waveguide_35mm'] = ssh(1, dn=odd_low)[0]
# the same chain as a matrix: the two couplings of the steps next to the diagonal
Jw, Js = out['J_per_mm']['18'], out['J_per_mm']['15']
Hm = np.zeros((11, 11))
for m in range(10):
    Hm[m, m + 1] = Hm[m + 1, m] = Jw if m % 2 == 0 else Js
Em, Vm = np.linalg.eigh(Hm)
out['ssh_matrix_edge_ratio'] = float(Vm[2, 5] / Vm[0, 5])
out['ssh_matrix_edge_weight'] = float(Vm[0, 5] ** 2)
out['ssh_matrix_edge_E'] = float(Em[5])
start = np.zeros(11); start[0] = 1
out['ssh_matrix_first_35mm'] = float(abs((Vm @ (np.exp(-1j * Em * 35.0) * (Vm.T @ start)))[0]) ** 2)
out['ssh_matrix_first_mean_20_60mm'] = float(np.mean([abs((Vm @ (np.exp(-1j * Em * z) * (Vm.T @ start)))[0]) ** 2 for z in np.arange(20.0, 60.01, 0.25)]))

path = pathlib.Path(__file__).with_name('workbook_numbers.json')
data = json.loads(path.read_text(encoding='utf-8'))
data['bpm'] = out
path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
for key, value in out.items():
    print(key, '=', json.dumps(value)[:150])

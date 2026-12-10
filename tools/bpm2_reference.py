"""Reference numbers for the part "A coupler of round waveguides" of the workbook (Exercise 5): beam propagation
with two directions x and y across the sample.

Run from the repository root:   python3 tools/bpm2_reference.py        (about half a minute)
It computes the numbers with numpy only, independently of the JavaScript of the page: the steps with numpy.fft.fft2
(the page has its own Fourier transform), the eigenvalues from the 4096 x 4096 matrix of the equation on the grid
(the page does not compute them at all, it states them). It writes them into tools/workbook_numbers.json under the
key "bpm2". tools/test_workbook.mjs compares the page with them.

The model:  i dpsi/dz = -(1/2k0) (d2psi/dx2 + d2psi/dy2) - (k0/n0) dn(x, y) psi,  k0 = 2 pi n0/lambda,
lambda = 1.03 um, n0 = 1.5.  One waveguide: dn = 2.0e-3 at the grid points with (x - cx)^2 + (y - cy)^2 <= r^2,
r = 3 um, and 0 elsewhere.  Grid: 64 x 64 points, dx = dy = 1 um, x_j = y_j = (j - 32) dx.
One step dz = 5 um: psi -> psi exp(+i k0 dn dz/n0), then fft2 times exp(-i (qx^2 + qy^2) dz/(2 k0)), ifft2.
Start: psi = exp(-((x - cx)^2 + y^2)/w0^2), w0 = 5 um.  Lengths in um; names that end in _mm or _per_mm say otherwise.
"""
import json
import pathlib
import numpy as np

pi = np.pi
LAM, N0 = 1.03, 1.5
K0 = 2 * pi * N0 / LAM
DN, R, W0, DZ = 2.0e-3, 3.0, 5.0, 5.0
out = {}


def law(s):
    """the coupling measured in the experiment, in 1/mm, s in um"""
    return 6.672 * np.exp(-0.2348 * s)


class Grid:
    """N x N points with the spacing dx; X[iy, ix] = x[ix], Y[iy, ix] = x[iy]"""

    def __init__(self, n=64, dx=1.0):
        self.n, self.dx = n, dx
        self.x = (np.arange(n) - n // 2) * dx
        self.X, self.Y = np.meshgrid(self.x, self.x)
        self.q = 2 * pi * np.fft.fftfreq(n, dx)
        self.QX, self.QY = np.meshgrid(self.q, self.q)
        self.mid = (n // 2, n // 2)

    def disc(self, cx=0.0, cy=0.0, r=R, dn=DN, strict=False, square=False):
        d2 = (self.X - cx) ** 2 + (self.Y - cy) ** 2
        if square:
            inside = (abs(self.X - cx) <= r) & (abs(self.Y - cy) <= r)
        else:
            inside = d2 < r * r if strict else d2 <= r * r
        return dn * inside

    def beam(self, cx=0.0, cy=0.0, w0=W0):
        return np.exp(-((self.X - cx) ** 2 + (self.Y - cy) ** 2) / w0 ** 2).astype(complex)

    def run(self, psi, dn, steps, dz=DZ, first='index', record=None, sign=1, rate=K0 / N0, qscale=1.0, two=2.0, k0=K0, q2=None):
        """steps of the split-step method; first: which part of the step comes first; q2: the matrix that stands for
        qx^2 + qy^2 (to try a mistake)"""
        q2 = (qscale * self.QX) ** 2 + (qscale * self.QY) ** 2 if q2 is None else q2
        pv = np.exp(sign * 1j * rate * dn * dz)
        pt = np.exp(-1j * q2 * dz / (two * k0))
        rows = []
        for _ in range(steps):
            psi = np.fft.ifft2(pt * np.fft.fft2(pv * psi)) if first == 'index' else pv * np.fft.ifft2(pt * np.fft.fft2(psi))
            if record is not None:
                rows.append(record(psi))
        return psi, rows

    def matrix(self, dn):
        """the equation on the grid as the Fourier method sees it: a real symmetric N^2 x N^2 matrix"""
        n = self.n
        F = np.fft.fft(np.eye(n), axis=0)
        T = np.fft.ifft((self.q ** 2 / (2 * K0))[:, None] * F, axis=0).real      # second derivative in one direction
        H = np.zeros((n * n, n * n))
        H4 = H.reshape(n, n, n, n)                              # H4[iy, ix, jy, jx]: the index of a point is iy * n + ix
        for m in range(n):
            H4[m, :, m, :] += T                                 # the derivative along x, in every row
            H4[:, m, :, m] += T                                 # the derivative along y, in every column
        H[np.diag_indices(n * n)] -= (K0 / N0) * dn.ravel()
        return H


G = Grid()
X, Y = G.X, G.Y
part = lambda light, mask: float(np.sum(light[mask]) / np.sum(light))

# ---------- the index grid ----------
one = G.disc()
out['points'] = int(np.sum(one > 0))
out['points_per_row'] = {str(int(y)): int(np.sum(one[G.x == y] > 0)) for y in (-3, -2, -1, 0, 1, 2, 3, 4)}
out['points_strict'] = int(np.sum(G.disc(strict=True) > 0))                 # x^2 + y^2 < r^2
out['points_square'] = int(np.sum(G.disc(square=True) > 0))                 # |x| <= r and |y| <= r
out['points_radius_as_diameter'] = int(np.sum(G.disc(r=R / 2) > 0))         # r = 1.5 um
out['points_two'] = int(np.sum((G.disc(-8.0) + G.disc(8.0)) > 0))
out['circle_area'] = float(pi * R ** 2)
out['chord_y2'] = float(2 * np.sqrt(R ** 2 - 4))
out['grid_points'] = G.n * G.n


def points_on(x):
    """grid points inside the circle for a grid with the coordinates x in both directions"""
    xx, yy = np.meshgrid(x, x)
    return int(np.sum(xx ** 2 + yy ** 2 <= R ** 2))


# grids whose points lie between the whole micrometres, so that x = 0 is not a grid point
out['points_grid_between'] = points_on(np.arange(64) - 31.5)                # x = -31.5 ... 31.5
out['points_linspace'] = points_on(np.linspace(-32, 32, 64))                # 64 values from -32 to +32: dx = 64/63
# MATLAB without the points: X^2 + Y^2 is the sum of two matrix products, and gives no error for square matrices
out['points_matrix_product'] = int(np.sum(G.X @ G.X + G.Y @ G.Y <= R ** 2))

# ---------- a beam in glass ----------
zero = np.zeros((G.n, G.n))
zr = K0 * W0 ** 2 / 2
out['rayleigh_w5'] = float(zr)
peak = lambda psi: float(abs(psi[G.mid]) ** 2)
out['peak_200'] = peak(G.run(G.beam(), zero, 40)[0])
out['peak_200_formula'] = float(1 / (1 + (200 / zr) ** 2))
out['peak_200_four_steps_of_50'] = peak(G.run(G.beam(), zero, 4, dz=50.0)[0])
out['peak_500'] = peak(G.run(G.beam(), zero, 100)[0])
out['peak_500_formula'] = float(1 / (1 + (500 / zr) ** 2))
out['peak_400'] = peak(G.run(G.beam(), zero, 80)[0])
out['width_200_formula'] = float(W0 * np.sqrt(1 + (200 / zr) ** 2))
out['norm_200'] = float(np.sum(abs(G.run(G.beam(), zero, 40)[0]) ** 2) / np.sum(abs(G.beam()) ** 2))
# what the usual mistakes give for the peak at 200 um
out['peak_200_one_direction'] = peak(G.run(G.beam(), zero, 40, q2=G.QX ** 2)[0])
out['peak_200_abs_not_squared'] = float(np.sqrt(out['peak_200']))


def one_axis(steps=40, dz=DZ, axis=1):
    """numpy.fft.fft in place of fft2 transforms one direction only (the last one); MATLAB fft the first one"""
    psi = G.beam()
    pt = np.exp(-1j * (G.QX ** 2 + G.QY ** 2) * dz / (2 * K0))
    for _ in range(steps):
        psi = np.fft.ifft(pt * np.fft.fft(psi, axis=axis), axis=axis)
    return peak(psi)


out['peak_200_fft_of_one_axis'] = [one_axis(axis=1), one_axis(axis=0)]
out['peak_200_k0_without_n0'] = peak(G.run(G.beam(), zero, 40, k0=2 * pi / LAM)[0])
out['peak_200_q_without_2pi'] = peak(G.run(G.beam(), zero, 40, qscale=1 / (2 * pi))[0])
out['peak_200_without_2'] = peak(G.run(G.beam(), zero, 40, two=1.0)[0])
out['peak_200_w0_as_sigma'] = peak(G.run(np.exp(-(X ** 2 + Y ** 2) / (2 * W0 ** 2)).astype(complex), zero, 40)[0])
out['peak_100'] = peak(G.run(G.beam(), zero, 20)[0])                        # the same number as the wider beam at 200 um
# the wavenumbers in rising order, m = -N/2 ... N/2 - 1, in place of the order of the Fourier transform
q_rising = np.fft.fftshift(G.q)
out['peak_200_q_in_rising_order'] = peak(G.run(G.beam(), zero, 40, q2=np.add.outer(q_rising ** 2, q_rising ** 2))[0])

# ---------- one waveguide ----------
inside = one > 0
within10 = X ** 2 + Y ** 2 < 100


def guide(dn=one, steps=400, mask=None, **kw):
    """after every step: the part of the light on the points of the waveguide, and psi at the centre"""
    mask = (dn > 0) if mask is None else mask
    return G.run(G.beam(), dn, steps, record=lambda p: (part(abs(p) ** 2, mask), p[G.mid]), **kw)[1]


g = guide(steps=1000)
at = lambda z, dz=DZ: int(round(z / dz)) - 1
out['inside_mm'] = {str(z // 1000): g[at(z)][0] for z in (1000, 2000, 3000, 4000, 5000)}
out['inside_2000'] = g[at(2000)][0]
out['inside_range_1_to_5_mm'] = [float(min(v[0] for v in g[at(1000):])), float(max(v[0] for v in g[at(1000):]))]
out['phase_2000_2500'] = float(np.angle(g[at(2500)][1] / g[at(2000)][1]))
psi2 = G.run(G.beam(), one, 400)[0]
out['within_10_at_2000'] = part(abs(psi2) ** 2, within10)
# the usual mistakes, and what a program may do differently without being wrong
out['inside_2000_wrong_sign'] = guide(sign=-1)[-1][0]
out['inside_2000_no_index'] = guide(zero, mask=inside)[-1][0]
out['inside_2000_without_n0'] = guide(rate=K0)[-1][0]
out['inside_2000_strict'] = guide(G.disc(strict=True))[-1][0]              # its own 25 points
out['inside_2000_square'] = guide(G.disc(square=True))[-1][0]              # its own 49 points
out['inside_2000_radius_as_diameter'] = guide(G.disc(r=R / 2))[-1][0]      # its own 9 points
out['inside_2000_diffraction_first'] = guide(first='diffraction')[-1][0]
out['inside_2000_dz2'] = guide(steps=1000, dz=2.0)[-1][0]
out['inside_2000_dz1'] = guide(steps=2000, dz=1.0)[-1][0]
# other index contrasts: that of the parts before, the matrix of true and false itself, 2 in place of 2e-3, 2*10e-3
out['inside_2000_dn0_of_the_parts_before'] = guide(G.disc(dn=2.4e-3))[-1][0]
out['inside_2000_dn_1'] = guide(G.disc(dn=1.0))[-1][0]
out['inside_2000_dn_2'] = guide(G.disc(dn=2.0))[-1][0]
out['inside_2000_dn0_ten_times'] = guide(G.disc(dn=2.0e-2))[-1][0]
# psi not started again: the beam after the 200 um of glass goes into the waveguide
out['inside_2000_after_200_of_glass'] = part(abs(G.run(G.run(G.beam(), zero, 40)[0], one, 400)[0]) ** 2, inside)
out['strip_10_at_2000'] = part(abs(psi2) ** 2, abs(X) < 10)                 # |x| < 10 um, as with one direction
# the mode of the waveguide on this grid
E, U = np.linalg.eigh(G.matrix(one))
u = U[:, 0].reshape(G.n, G.n)
out['mode_E_per_mm'] = float(1000 * E[0])
out['second_E_per_mm'] = float(1000 * E[1])                    # above 0: the waveguide holds one mode only
out['kappa'] = float(np.sqrt(2 * K0 * abs(E[0])))
out['mode_part_inside'] = part(u ** 2, inside)
out['mode_part_within_10'] = part(u ** 2, within10)
out['overlap2_beam_mode'] = float(np.sum(u * G.beam().real) ** 2 / (np.sum(u ** 2) * np.sum(G.beam().real ** 2)))
out['index_rate_per_mm'] = float(1000 * K0 * DN / N0)
# The tail of the mode along y = 0. Around a round waveguide it is the Bessel function K0(kappa rho), which is
# e^(-kappa rho)/sqrt(rho) far out, not e^(-kappa rho) as with one direction.
row = u[G.n // 2, G.n // 2:] / u[G.mid]
out['mode_along_x'] = {str(k): float(row[k]) for k in (0, 3, 4, 6, 8, 10, 12, 16)}


def bessel_k0(x):
    t = np.linspace(0.0, 12.0, 240001)
    f = np.exp(-x * np.cosh(t))
    return float(np.sum((f[1:] + f[:-1]) / 2) * (t[1] - t[0]))


ka = out['kappa']
out['mode_ratio_16_to_8'] = float(row[16] / row[8])
out['mode_ratio_16_to_8_bessel'] = bessel_k0(16 * ka) / bessel_k0(8 * ka)
out['mode_ratio_16_to_8_exp_over_root'] = float(np.exp(-8 * ka) / np.sqrt(2))
out['mode_ratio_16_to_8_exp'] = float(np.exp(-8 * ka))
# the distances over which the mode falls to 1/e, one after the other, starting at the rim (x = 3 um)
logs, places, start = np.log(row[:25]), [], 3.0
for _ in range(4):
    target = np.interp(start, np.arange(25), logs) - 1.0
    k = int(np.argmax(logs < target))
    here = k - 1 + (logs[k - 1] - target) / (logs[k - 1] - logs[k])
    places.append(float(here - start))
    start = here
out['mode_1_over_e_distances_from_rim'] = places

# ---------- two waveguides: the coupler ----------
right = X >= 0


def coupler(s, zmax, dz=DZ, start=None, centres=None, **kw):
    """the part of the light at x >= 0 after every step; the beam starts in the left waveguide"""
    centres = [-s / 2, s / 2] if centres is None else centres
    disc_kw = {k: kw.pop(k) for k in ('strict',) if k in kw}
    dn = sum(G.disc(c, **disc_kw) for c in centres)
    rows = G.run(G.beam(-s / 2 if start is None else start), dn, int(round(zmax / dz)), dz=dz, record=lambda p: part(abs(p) ** 2, right), **kw)[1]
    return np.array(rows)


def half_distance(s, dz=DZ, zmax=None, **kw):
    """the distance at which half of the light is on the right for the first time, between two steps; and the first
    whole step with at least half of the light on the right"""
    f = coupler(s, zmax or 1.4 * pi * 1000 / (4 * law(s)), dz, **kw)
    n = int(np.argmax(f >= 0.5))                               # f[n] is the value after n + 1 steps
    assert f[n] >= 0.5
    return float(dz * (n + (0.5 - f[n - 1]) / (f[n] - f[n - 1]))), float(dz * (n + 1))


def exact_J(s):
    Es = np.linalg.eigvalsh(G.matrix(G.disc(-s / 2) + G.disc(s / 2)))
    return float(1000 * (Es[1] - Es[0]) / 2), float(1000 * Es[2])


S = 16.0
f = coupler(S, 12000)
out['right_mm'] = {str(z // 1000): float(f[at(z)]) for z in (1000, 2000, 3000, 4000, 5000, 10000, 12000)}
out['right_3000'] = float(f[at(3000)])
out['right_max'] = float(f.max())
out['full_distance'] = float(DZ * (int(np.argmax(f)) + 1))
out['half_distance'], out['half_step'] = half_distance(S)
out['right_at_half_step'] = float(f[at(out['half_step'])])
out['J_per_mm'] = float(pi * 1000 / (4 * out['half_distance']))
out['J_from_half_step_per_mm'] = float(pi * 1000 / (4 * out['half_step']))
out['exact_J_per_mm'], out['third_E_per_mm'] = exact_J(S)
out['law_per_mm'] = float(law(S))
out['coupling_length_mm'] = float(pi / (2 * out['J_per_mm']))
out['right_at_coupling_length'] = float(f[at(round(1000 * out['coupling_length_mm'] / DZ) * DZ)])
# the usual mistakes at 3 mm
out['right_3000_only_left_waveguide'] = float(coupler(S, 3000, centres=[-8.0])[-1])
out['right_3000_only_right_waveguide'] = float(coupler(S, 3000, centres=[8.0])[-1])
out['right_3000_beam_at_0'] = float(coupler(S, 3000, start=0.0)[-1])
out['right_3000_waveguides_at_plus_minus_s'] = float(coupler(2 * S, 3000)[-1])
out['right_3000_strict'] = float(coupler(S, 3000, strict=True)[-1])
out['right_3000_beam_right'] = float(coupler(S, 3000, start=8.0)[-1])
# what a program may do differently without being wrong, and a step that is too long
out['right_3000_diffraction_first'] = float(coupler(S, 3000, first='diffraction')[-1])
out['right_3000_dz2'] = float(coupler(S, 3000, dz=2.0)[-1])
out['half_distance_diffraction_first'], out['half_step_diffraction_first'] = half_distance(S, first='diffraction')
out['half_distance_dz2'] = half_distance(S, 2.0)[0]
out['half_distance_dz1'] = half_distance(S, 1.0)[0]
out['half_distance_dz10'], out['half_step_dz10'] = half_distance(S, 10.0)
out['half_distance_dz20'] = half_distance(S, 20.0)[0]
# the right half counted as x > 0: the column x = 0 is left out
dn_two = G.disc(-S / 2) + G.disc(S / 2)
gt = np.array(G.run(G.beam(-S / 2), dn_two, 1400, record=lambda p: part(abs(p) ** 2, X > 0))[1])
out['right_3000_x_gt_0'] = float(gt[at(3000)])
n_gt = int(np.argmax(gt >= 0.5))
out['half_distance_x_gt_0'], out['half_step_x_gt_0'] = float(DZ * (n_gt + (0.5 - gt[n_gt - 1]) / (gt[n_gt] - gt[n_gt - 1]))), float(DZ * (n_gt + 1))
out['column_x_0_at_half_step'] = float(part(abs(G.run(G.beam(-S / 2), dn_two, int(round(out['half_step'] / DZ)))[0]) ** 2, X == 0))
# the waveguides at -16 and +16 um, but the beam at -8 um as the question writes it
out['right_3000_waveguides_at_plus_minus_s_beam_at_minus_8'] = float(coupler(2 * S, 3000, start=-S / 2)[-1])
out['half_steps'] = int(round(out['half_step'] / DZ))
# How long the step may be: the phase of the diffraction step, (qx^2 + qy^2) dz/(2 k0), must stay below 2 pi for the
# largest wavenumbers of the grid, qx = qy = pi/dx. Beyond this, the steps couple the light of the waveguides to
# these wavenumbers, and the result is wrong by an amount that jumps from one dz to the next.
out['dz_limit'] = float(2 * K0 * G.dx ** 2 / pi)
out['half_distance_by_dz'] = {str(dz): half_distance(S, dz)[0] for dz in (4.0, 5.5, 5.8, 6.0, 6.5, 7.0, 8.0)}
# another distance, for the notes
out['s18'] = {'half_distance': half_distance(18.0)[0], 'exact_J_per_mm': exact_J(18.0)[0], 'law_per_mm': float(law(18.0))}
out['s18']['J_per_mm'] = float(pi * 1000 / (4 * out['s18']['half_distance']))
out['decay_from_16_18'] = float(np.log(out['J_per_mm'] / out['s18']['J_per_mm']) / 2)

# ---------- other grids, for the notes: the same waveguides on a finer or a wider grid ----------


def other_grid(n, dx, s, dz):
    g2 = Grid(n, dx)
    dn = g2.disc(-s / 2) + g2.disc(s / 2)
    rows = np.array(g2.run(g2.beam(-s / 2), dn, int(round(1.4 * pi * 1000 / (4 * law(s)) / dz)), dz=dz, record=lambda p: part(abs(p) ** 2, g2.X >= 0))[1])
    m = int(np.argmax(rows >= 0.5))
    return float(pi * 1000 / (4 * dz * (m + (0.5 - rows[m - 1]) / (rows[m] - rows[m - 1])))), int(np.sum(g2.disc() > 0))


out['other_grids_J16_per_mm'] = {'128 points, dx 1, dz 5': other_grid(128, 1.0, S, 5.0)[0], '128 points, dx 0.5, dz 1': other_grid(128, 0.5, S, 1.0)[0], '128 points, dx 0.5, dz 5': other_grid(128, 0.5, S, 5.0)[0],
                                 '128 points, dx 0.5, dz 1.4': other_grid(128, 0.5, S, 1.4)[0], '128 points, dx 0.5, dz 2': other_grid(128, 0.5, S, 2.0)[0]}
out['dz_limit_dx_half'] = float(2 * K0 * 0.5 ** 2 / pi)
out['points_dx_half'] = int(np.sum(Grid(128, 0.5).disc() > 0))

path = pathlib.Path(__file__).with_name('workbook_numbers.json')
data = json.loads(path.read_text(encoding='utf-8'))
data['bpm2'] = out
path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
for key, value in out.items():
    print(key, '=', json.dumps(value)[:150])

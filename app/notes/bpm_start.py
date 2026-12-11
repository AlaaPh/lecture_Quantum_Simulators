# Beam propagation, the code to start from: Section 5 of the notes of Exercise 5.
import numpy as np
import matplotlib.pyplot as plt

N = 64                # points in x and in y
dx = 1.0              # spacing in um
x = (np.arange(N) - N//2)*dx    # -32 ... 31
X, Y = np.meshgrid(x, x)        # x, y of all points

lam = 1.03            # wavelength in um
n0 = 1.5              # index of the glass
k0 = 2*np.pi*n0/lam   # in 1/um

# wavenumbers, in the order of the FFT
q = 2*np.pi*np.fft.fftfreq(N, dx)
QX, QY = np.meshgrid(q, q)

dn = np.zeros((N, N)) # your index grid (task 2)

# the beam at z = 0, as complex numbers
w0 = 5.0
psi = np.exp(-(X**2 + Y**2)/w0**2) + 0j

def step(psi, dn, dz):
    psi = psi*1.0     # your index step
    phi = np.fft.fft2(psi)
    phi = phi*1.0     # your diffraction step
    return np.fft.ifft2(phi)

for n in range(40):   # 40 steps of 5 um
    psi = step(psi, dn, 5.0)

box = [-32.5, 31.5, -32.5, 31.5]
plt.imshow(abs(psi)**2, origin='lower', extent=box)
plt.xlabel('x (um)'); plt.ylabel('y (um)')
plt.colorbar(); plt.show()

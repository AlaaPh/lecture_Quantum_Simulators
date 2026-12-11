% Beam propagation, the code to start from: Section 5 of the notes of Exercise 5.
N = 64;               % points in x and in y
dx = 1;               % spacing in um
x = (-N/2 : N/2-1)*dx;          % -32 ... 31
[X, Y] = meshgrid(x, x);        % x, y of all points

lam = 1.03;           % wavelength in um
n0 = 1.5;             % index of the glass
k0 = 2*pi*n0/lam;     % in 1/um

% wavenumbers, in the order of the FFT
m = [0 : N/2-1, -N/2 : -1];
q = 2*pi*m/(N*dx);
[QX, QY] = meshgrid(q, q);

dn = zeros(N, N);     % your index grid (task 2)

% the beam at z = 0
w0 = 5;
psi = exp(-(X.^2 + Y.^2)/w0^2);

dz = 5;
for n = 1:40          % 40 steps of 5 um
    psi = psi.*1;     % your index step
    phi = fft2(psi);
    phi = phi.*1;     % your diffraction step
    psi = ifft2(phi);
end

imagesc(x, x, abs(psi).^2)
set(gca, 'YDir', 'normal'); axis image
xlabel('x (um)'); ylabel('y (um)')
colorbar

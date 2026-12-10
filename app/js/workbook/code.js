// "Show me how" for the questions that are done with code: the same few lines in Python and in MATLAB.
// Every block uses the functions of the blocks before it. In MATLAB each function is its own file: a block names
// them with lines "% file X.m" and ends with the lines for the script after "% then, in your script:". The names are long on purpose: a function H, u or F would be hidden
// by a variable of the same name in the script of a student, and "angle", "i" and "j" are not used as variables,
// because in MATLAB they are the function for arg and the imaginary unit.
// No line is longer than 46 characters, so that a phone shows every line whole.
// Tested by tools/test_code_hints.sh: Python 3 with numpy; the MATLAB lines in GNU Octave 8, not in MATLAB itself.
// PROGRAMS (at the end) lists which blocks make one program, in the order of the questions.
export const CODE = {
  // ---------- Exercise 1: the chain of 20 waveguides (task 0) ----------
  chainE: {
    py: `import numpy as np

N = 20
one = np.ones(N - 1)     # 19 times the 1
# 1 above and below the diagonal
H = np.diag(one, 1) + np.diag(one, -1)
# E: eigenvalues, lowest first
# V: eigenvectors, one in each column
E, V = np.linalg.eigh(H)
print(E[0])              # the lowest`,
    m: `N = 20;
one = ones(1, N - 1);    % 19 times the 1
% 1 above and below the diagonal
H = diag(one, 1) + diag(one, -1);
% V: eigenvectors, one in each column
[V, D] = eig(H);
% sort: lowest eigenvalue first
[E, idx] = sort(diag(D));
V = V(:, idx);
disp(E(1))               % the lowest`,
  },
  chainV: {
    py: `# uses E, V from question 2
top = V[:, -1]           # the last column
# waveguide 4 is the index 3
print(abs(top[3]))`,
    m: `% uses E, V from question 2
top = V(:, end);         % the last column
% waveguide 4 is the index 4
disp(abs(top(4)))`,
  },
  chainProp: {
    py: `# uses N, E, V from question 2
psi0 = np.zeros(N)
psi0[9] = 1              # waveguide 10
z = 1
# the 20 overlaps <v_n|psi(0)>
c = V.T @ psi0
# V @ x adds the columns of V,
# each multiplied by its number in x
psi = V @ (np.exp(-1j*E*z)*c)
print(abs(psi[9])**2)`,
    m: `% uses N, E, V from question 2
psi0 = zeros(N, 1);
psi0(10) = 1;            % waveguide 10
z = 1;
% the 20 overlaps <v_n|psi(0)>
c = V'*psi0;
% V*x adds the columns of V,
% each multiplied by its number in x
psi = V*(exp(-1i*E*z).*c);
disp(abs(psi(10))^2)`,
  },
  // ---------- Exercise 2: Runge–Kutta steps for the chain of 41 waveguides ----------
  rkChain: {
    py: `import numpy as np

N = 41
one = np.ones(N - 1)
H = np.diag(one, 1) + np.diag(one, -1)

# the slope of psi
def f(psi):
    return -1j*(H @ psi)

psi = np.zeros(N, complex)
psi[20] = 1              # waveguide 21
dz = 0.1
for n in range(20):      # 20 steps
    k1 = f(psi)
    k2 = f(psi + dz/2*k1)
    k3 = f(psi + dz/2*k2)
    k4 = f(psi + dz*k3)
    psi = psi + dz/6*(k1 + 2*k2 + 2*k3 + k4)

print(abs(psi[20])**2)`,
    m: `N = 41;
one = ones(1, N - 1);
H = diag(one, 1) + diag(one, -1);

% the slope of psi
f = @(psi) -1i*(H*psi);

psi = zeros(N, 1);
psi(21) = 1;             % waveguide 21
dz = 0.1;
for n = 1:20             % 20 steps
    k1 = f(psi);
    k2 = f(psi + dz/2*k1);
    k3 = f(psi + dz/2*k2);
    k4 = f(psi + dz*k3);
    psi = psi + dz/6*(k1 + 2*k2 + 2*k3 + k4);
end
disp(abs(psi(21))^2)`,
  },
  // ---------- Exercise 2: a beam with the wavenumber k ----------
  beam: {
    py: `import numpy as np

N = 41
one = np.ones(N - 1)
H = np.diag(one, 1) + np.diag(one, -1)
E, V = np.linalg.eigh(H)

j = np.arange(1, N + 1)  # waveguides 1 to 41
k = np.pi/2
psi0 = np.exp(-(j - 26)**2/(2*3**2))
psi0 = psi0*np.exp(1j*k*j)
# normalise: the sum of |psi|^2 is 1
psi0 = psi0/np.linalg.norm(psi0)

z = 5
c = V.T @ psi0           # the 41 overlaps
psi = V @ (np.exp(-1j*E*z)*c)
# the centre of the light
print(np.sum(j*abs(psi)**2))`,
    m: `N = 41;
one = ones(1, N - 1);
H = diag(one, 1) + diag(one, -1);
[V, D] = eig(H);
E = diag(D);

n = (1:N)';              % waveguides 1 to 41
k = pi/2;
psi0 = exp(-(n - 26).^2/(2*3^2));
psi0 = psi0.*exp(1i*k*n);
% normalise: the sum of |psi|^2 is 1
psi0 = psi0/norm(psi0);

z = 5;
c = V'*psi0;             % the 41 overlaps
psi = V*(exp(-1i*E*z).*c);
% the centre of the light
disp(sum(n.*abs(psi).^2))`,
  },
  // ---------- Exercise 2: the SSH chain (tasks 1 and 2) ----------
  sshE: {
    py: `import numpy as np

def ssh_chain(N, J1, J2):
    hop = np.ones(N - 1) # N - 1 couplings
    hop[0::2] = J1       # 1-2, 3-4, ...
    hop[1::2] = J2       # 2-3, 4-5, ...
    return np.diag(hop, 1) + np.diag(hop, -1)

H = ssh_chain(20, 2, 1)
# eigenvalues, lowest first
E, V = np.linalg.eigh(H)
print(E[E > 0].min())    # smallest positive`,
    m: `% file ssh_chain.m, next to your script
function H = ssh_chain(N, J1, J2)
    hop = ones(1, N - 1); % N - 1 couplings
    hop(1:2:end) = J1;    % 1-2, 3-4, ...
    hop(2:2:end) = J2;    % 2-3, 4-5, ...
    H = diag(hop, 1) + diag(hop, -1);
end

% then, in your script:
H = ssh_chain(20, 2, 1);
[V, D] = eig(H);
% sort: lowest eigenvalue first
[E, idx] = sort(diag(D));
V = V(:, idx);
disp(min(E(E > 0)))      % smallest positive`,
  },
  sshOdd: {
    py: `# uses ssh_chain from question 2
H = ssh_chain(21, 2, 1)
E, V = np.linalg.eigh(H)
print(E[10])             # number 11`,
    m: `% uses ssh_chain.m from question 2
H = ssh_chain(21, 2, 1);
[V, D] = eig(H);
[E, idx] = sort(diag(D));
V = V(:, idx);
disp(E(11))              % number 11`,
  },
  sshEdge: {
    py: `# uses ssh_chain from question 2
H = ssh_chain(20, 1, 2)
E, V = np.linalg.eigh(H)
# with four decimals
print(round(E[E > 0].min(), 4))`,
    m: `% uses ssh_chain.m from question 2
H = ssh_chain(20, 1, 2);
[V, D] = eig(H);
E = sort(diag(D));
% with four decimals
fprintf('%.4f\\n', min(E(E > 0)))`,
  },
  // ---------- Exercise 3: the SSH chain in k-space (task 8a) ----------
  kspaceE: {
    py: `import numpy as np

def Hk(k, J1, J2):
    h = J1 + J2*np.exp(1j*k)
    return np.array([[0, np.conj(h)],
                     [h, 0]])

k = 2*np.pi/3
# the two eigenvalues, lowest first
E = np.linalg.eigvalsh(Hk(k, 2, 1))
print(E[0])              # the lower one`,
    m: `% file Hk.m, next to your script
function Hm = Hk(k, J1, J2)
    h = J1 + J2*exp(1i*k);
    Hm = [0, conj(h); h, 0];
end

% then, in your script:
k = 2*pi/3;
% the two eigenvalues, lowest first
E = sort(real(eig(Hk(k, 2, 1))));
disp(E(1))               % the lower one`,
  },
  // ---------- Exercise 3: the Zak phase with the own program (task 8b) ----------
  zakOverlap: {
    py: `import numpy as np

def Hk(k, J1, J2):
    h = J1 + J2*np.exp(1j*k)
    return np.array([[0, np.conj(h)],
                     [h, 0]])

# the eigenvector of the lower band
def u_lower(k, J1, J2):
    E, V = np.linalg.eigh(Hk(k, J1, J2))
    return V[:, 0]       # the first column

u1 = u_lower(0, 1, 2)
u2 = u_lower(np.pi/2, 1, 2)
# vdot takes the complex conjugate of u1
print(abs(np.vdot(u1, u2)))`,
    m: `% file Hk.m, next to your script
function Hm = Hk(k, J1, J2)
    h = J1 + J2*exp(1i*k);
    Hm = [0, conj(h); h, 0];
end

% file u_lower.m: the lower band
function v = u_lower(k, J1, J2)
    [V, E] = eig(Hk(k, J1, J2));
    [~, idx] = sort(real(diag(E)));
    v = V(:, idx(1));    % lower eigenvalue
end

% then, in your script:
u1 = u_lower(0, 1, 2);
u2 = u_lower(pi/2, 1, 2);
% u1' is the conjugate transpose of u1
disp(abs(u1'*u2))`,
  },
  zakFour: {
    py: `# uses u_lower from question 1
ks = [0, np.pi/2, np.pi, 3*np.pi/2]
us = [u_lower(k, 1, 2) for k in ks]
p = 1
for s in range(4):
    # the last overlap closes the loop
    p = p*np.vdot(us[s], us[(s + 1) % 4])
print(p.real, p.imag)`,
    m: `% uses u_lower.m from question 1
ks = [0, pi/2, pi, 3*pi/2];
U = zeros(2, 4);         % the 4 eigenvectors
for s = 1:4
    U(:, s) = u_lower(ks(s), 1, 2);
end
p = 1;
for s = 1:4
    t = mod(s, 4) + 1;   % after the last: 1
    p = p*(U(:, s)'*U(:, t));
end
disp([real(p), imag(p)])`,
  },
  zakLoop: {
    py: `# uses u_lower from question 1
def zak(J1, J2, M=50):
    ks = 2*np.pi*np.arange(M)/M
    us = [u_lower(k, J1, J2) for k in ks]
    p = 1
    for s in range(M):
        # the last overlap closes the loop
        p = p*np.vdot(us[s], us[(s + 1) % M])
    return -np.angle(p)

print(zak(1, 2)/np.pi)`,
    m: `% file zak.m; uses u_lower.m
function g = zak(J1, J2, M)
    U = zeros(2, M);     % the M eigenvectors
    for s = 1:M
        k = 2*pi*(s - 1)/M;
        U(:, s) = u_lower(k, J1, J2);
    end
    p = 1;
    for s = 1:M
        t = mod(s, M) + 1; % after the last: 1
        p = p*(U(:, s)'*U(:, t));
    end
    g = -angle(p);
end

% then, in your script:
disp(zak(1, 2, 50)/pi)`,
  },
  zakSwap: {
    py: `# the function zak from question 3,
# with the two couplings exchanged
print(zak(2, 1)/np.pi)`,
    m: `% the function zak from question 3,
% with the two couplings exchanged
disp(zak(2, 1, 50)/pi)`,
  },
  // ---------- Exercise 3: the on-site term (task 3) ----------
  onsiteE: {
    py: `import numpy as np

# D is the on-site term Delta
def ssh_chain(N, J1, J2, D):
    hop = np.ones(N - 1)
    hop[0::2] = J1       # 1-2, 3-4, ...
    hop[1::2] = J2       # 2-3, 4-5, ...
    H = np.diag(hop, 1) + np.diag(hop, -1)
    d = np.ones(N)       # the diagonal
    d[0::2] = D          # 1, 3, 5, ...
    d[1::2] = -D         # 2, 4, 6, ...
    return H + np.diag(d)

H = ssh_chain(21, 2, 1, 0.5)
E, V = np.linalg.eigh(H)
print(E[10])             # number 11`,
    m: `% file ssh_chain.m; D is the on-site term
function H = ssh_chain(N, J1, J2, D)
    hop = ones(1, N - 1);
    hop(1:2:end) = J1;    % 1-2, 3-4, ...
    hop(2:2:end) = J2;    % 2-3, 4-5, ...
    H = diag(hop, 1) + diag(hop, -1);
    d = ones(1, N);       % the diagonal
    d(1:2:end) = D;       % 1, 3, 5, ...
    d(2:2:end) = -D;      % 2, 4, 6, ...
    H = H + diag(d);
end

% then, in your script:
H = ssh_chain(21, 2, 1, 0.5);
E = sort(eig(H));        % lowest first
disp(E(11))              % number 11`,
  },
  onsiteZak: {
    py: `# H(k) with the on-site term D
def Hk(k, J1, J2, D):
    h = J1 + J2*np.exp(1j*k)
    return np.array([[D, np.conj(h)],
                     [h, -D]])

def u_lower(k, J1, J2, D):
    E, V = np.linalg.eigh(Hk(k, J1, J2, D))
    return V[:, 0]       # lower eigenvalue

def zak(J1, J2, D, M):
    ks = 2*np.pi*np.arange(M)/M
    us = [u_lower(k, J1, J2, D) for k in ks]
    p = 1
    for s in range(M):
        p = p*np.vdot(us[s], us[(s + 1) % M])
    return -np.angle(p)

print(zak(1, 2, 0.5, 400)/np.pi)`,
    m: `% file Hk.m: with the on-site term D
function Hm = Hk(k, J1, J2, D)
    h = J1 + J2*exp(1i*k);
    Hm = [D, conj(h); h, -D];
end

% file u_lower.m: the lower band
function v = u_lower(k, J1, J2, D)
    [V, E] = eig(Hk(k, J1, J2, D));
    [~, idx] = sort(real(diag(E)));
    v = V(:, idx(1));    % lower eigenvalue
end

% file zak.m
function g = zak(J1, J2, D, M)
    U = zeros(2, M);     % the M eigenvectors
    for s = 1:M
        k = 2*pi*(s - 1)/M;
        U(:, s) = u_lower(k, J1, J2, D);
    end
    p = 1;
    for s = 1:M
        t = mod(s, M) + 1; % after the last: 1
        p = p*(U(:, s)'*U(:, t));
    end
    g = -angle(p);
end

% then, in your script:
disp(zak(1, 2, 0.5, 400)/pi)`,
  },
  onsiteZak2: {
    py: `# the function zak from question 5,
# with the two couplings exchanged
print(zak(2, 1, 0.5, 400)/np.pi)`,
    m: `% the function zak from question 5,
% with the two couplings exchanged
disp(zak(2, 1, 0.5, 400)/pi)`,
  },
  // ---------- Exercise 4: the lattice of five waveguides ----------
  couplings: {
    py: `import numpy as np

# phase = Omega*z
def couplings(phase):
    n = np.arange(1, 7)    # waveguides 1 to 6
    theta = phase + 4*np.pi*n/5 - 3*np.pi/10
    # positions in um: n*d + delta*cos(theta)
    x = n*17.25 + 1.0*np.cos(theta)
    s = np.diff(x)         # distances in um
    # J1 ... J5 in 1/mm
    return 6.672*np.exp(-0.2348*s)

print(couplings(0))          # the picture
print(couplings(np.pi/2))    # the second: J2`,
    m: `% file couplings.m, next to your script
function J = couplings(phase)
    % phase = Omega*z
    n = 1:6;               % waveguides 1 to 6
    theta = phase + 4*pi*n/5 - 3*pi/10;
    % positions in um: n*d + delta*cos(theta)
    x = n*17.25 + 1.0*cos(theta);
    s = diff(x);           % distances in um
    J = 6.672*exp(-0.2348*s);    % in 1/mm
end

% then, in your script:
disp(couplings(0))           % the picture
disp(couplings(pi/2))        % the second: J2`,
  },
  matrix: {
    py: `# uses couplings(phase) from question 5
def Hk(k, phase):
    J = couplings(phase)
    # the matrix must be complex
    Hm = np.zeros((5, 5), complex)
    for i in range(4):
        Hm[i, i+1] = Hm[i+1, i] = J[i]
    # the two corners; J[4] is J5
    Hm[4, 0] = J[4]*np.exp(1j*k)
    Hm[0, 4] = J[4]*np.exp(-1j*k)
    return Hm

# the eigenvalues, lowest first
print(np.linalg.eigvalsh(Hk(0, 0)))`,
    m: `% file Hk.m; uses couplings.m
function Hm = Hk(k, phase)
    J = couplings(phase);
    % J1 ... J4 next to the diagonal
    Hm = diag(J(1:4), 1) + diag(J(1:4), -1);
    Hm(5, 1) = J(5)*exp(1i*k);   % bottom left
    Hm(1, 5) = J(5)*exp(-1i*k);  % top right
end

% then, in your script:
% the eigenvalues, lowest first
disp(sort(real(eig(Hk(0, 0)))))`,
  },
  overlap: {
    py: `# uses Hk(k, phase) from the part before

# the eigenvector of one band
def u_band(band, k, phase):
    E, V = np.linalg.eigh(Hk(k, phase))
    return V[:, band - 1]    # band 3: V[:, 2]

u1 = u_band(3, 0, 0)
u2 = u_band(3, 2*np.pi/50, 0)
# vdot takes the complex conjugate of u1
print(abs(np.vdot(u1, u2)))`,
    m: `% file u_band.m: the eigenvector of one band
function v = u_band(band, k, phase)
    [V, E] = eig(Hk(k, phase));
    [~, idx] = sort(real(diag(E)));
    v = V(:, idx(band));   % band 3: column 3
end

% then, in your script:
u1 = u_band(3, 0, 0);
u2 = u_band(3, 2*pi/50, 0);
% u1' is the conjugate transpose of u1
disp(abs(u1'*u2))`,
  },
  zak: {
    py: `# uses u_band(band, k, phase) from question 1
def zak(band, phase, M=50):
    ks = 2*np.pi*np.arange(M)/M
    us = [u_band(band, k, phase) for k in ks]
    p = 1
    for s in range(M):
        # the last overlap closes the loop
        p = p*np.vdot(us[s], us[(s + 1) % M])
    return -np.angle(p)

print(zak(3, 0)/np.pi)`,
    m: `% file zak.m; uses u_band.m from question 1
function g = zak(band, phase, M)
    U = zeros(5, M);     % the M eigenvectors
    for s = 1:M
        k = 2*pi*(s - 1)/M;
        U(:, s) = u_band(band, k, phase);
    end
    p = 1;
    for s = 1:M
        t = mod(s, M) + 1; % after the last: 1
        p = p*(U(:, s)'*U(:, t));
    end
    g = -angle(p);
end

% then, in your script:
disp(zak(3, 0, 50)/pi)`,
  },
  zak2: {
    py: `# the function zak from question 2,
# with Omega*z = pi/2
print(zak(3, np.pi/2)/np.pi)`,
    m: `% the function zak from question 2,
% with Omega*z = pi/2
disp(zak(3, pi/2, 50)/pi)`,
  },
  plaquette: {
    py: `# uses u_band(band, k, phase) from question 1
def F_square(band, k, phase, step):
    a = u_band(band, k, phase)
    b = u_band(band, k, phase + step)
    c = u_band(band, k + step, phase + step)
    d = u_band(band, k + step, phase)
    p = np.vdot(a, b)*np.vdot(b, c)
    p = p*np.vdot(c, d)*np.vdot(d, a)
    return -np.angle(p)

step = 2*np.pi/10
print(F_square(3, 0, 0, step)/np.pi)`,
    m: `% file F_square.m; uses u_band.m
function f = F_square(band, k, phase, step)
    a = u_band(band, k, phase);
    b = u_band(band, k, phase + step);
    c = u_band(band, k + step, phase + step);
    d = u_band(band, k + step, phase);
    f = -angle((a'*b)*(b'*c)*(c'*d)*(d'*a));
end

% then, in your script:
step = 2*pi/10;
disp(F_square(3, 0, 0, step)/pi)`,
  },
  sum: {
    py: `# uses F_square and step from question 5
values = step*np.arange(10)  # 0, 2*pi/10, ...
total = 0
for k in values:
    for phase in values:
        f = F_square(3, k, phase, step)
        total = total + f

print(total/np.pi)`,
    m: `% uses F_square.m and step from question 5
values = (0:9)*step;         % 0, 2*pi/10, ...
total = 0;
for k = values
    for phase = values
        f = F_square(3, k, phase, step);
        total = total + f;
    end
end
disp(total/pi)`,
  },
  band2: {
    py: `total = 0
for k in values:
    for phase in values:
        f = F_square(2, k, phase, step)
        total = total + f

print(total/(2*np.pi))`,
    m: `total = 0;
for k = values
    for phase = values
        f = F_square(2, k, phase, step);
        total = total + f;
    end
end
disp(total/(2*pi))`,
  },
  // ---------- Exercise 5: beam propagation ----------
  bpmGlass: {
    py: `import numpy as np

lam = 1.03            # wavelength in um
n0 = 1.5              # index of the glass
k0 = 2*np.pi*n0/lam

N = 512
dx = 0.5              # um
x = (np.arange(N) - N//2)*dx
# the wavenumbers of the Fourier transform
q = 2*np.pi*np.fft.fftfreq(N, dx)

# one step dz in glass
def diffract(psi, dz):
    phi = np.fft.fft(psi)
    phi = phi*np.exp(-1j*q**2*dz/(2*k0))
    return np.fft.ifft(phi)

w0 = 5.0
psi = np.exp(-x**2/w0**2)
for n in range(100):  # 100 steps of 5 um
    psi = diffract(psi, 5.0)

# x = 0 is the index N//2
print(abs(psi[N//2])**2)`,
    m: `% file diffract.m: one step dz in glass
function psi = diffract(psi, dz, q, k0)
    phi = fft(psi);
    phi = phi.*exp(-1i*q.^2*dz/(2*k0));
    psi = ifft(phi);
end

% then, in your script:
lam = 1.03;           % wavelength in um
n0 = 1.5;             % index of the glass
k0 = 2*pi*n0/lam;

N = 512;
dx = 0.5;             % um
x = (-N/2 : N/2 - 1)*dx;
% the wavenumbers of the Fourier transform
m = [0 : N/2 - 1, -N/2 : -1];
q = 2*pi*m/(N*dx);

w0 = 5;
psi = exp(-x.^2/w0^2);
for n = 1:100         % 100 steps of 5 um
    psi = diffract(psi, 5, q, k0);
end
% x = 0 is the index N/2 + 1
disp(abs(psi(N/2 + 1))^2)`,
  },
  bpmGuide: {
    py: `# uses x, q, k0, n0, w0, diffract
# from the part before
dn0 = 2.4e-3          # index contrast
a = 1.2               # um

# the index profile of a waveguide at c
def waveguide(c):
    return dn0*np.exp(-(x - c)**2/a**2)

# one step: index, then diffraction
def bpmstep(psi, dn, dz):
    psi = psi*np.exp(1j*k0*dn/n0*dz)
    return diffract(psi, dz)

dn = waveguide(0.0)
psi = np.exp(-x**2/w0**2)
total = np.sum(abs(psi)**2)
for n in range(400):  # up to z = 2 mm
    psi = bpmstep(psi, dn, 5.0)

near = abs(x) < 10
print(np.sum(abs(psi[near])**2)/total)`,
    m: `% file waveguide.m: the index profile at c
function dn = waveguide(c, x)
    dn0 = 2.4e-3;     % index contrast
    a = 1.2;          % um
    dn = dn0*exp(-(x - c).^2/a^2);
end

% file bpmstep.m: index, then diffraction
function psi = bpmstep(psi, dn, dz, q, k0, n0)
    psi = psi.*exp(1i*k0*dn/n0*dz);
    psi = diffract(psi, dz, q, k0);
end

% then, in your script:
% uses x, q, k0, n0, w0 from the part before
dn = waveguide(0, x);
psi = exp(-x.^2/w0^2);
total = sum(abs(psi).^2);
for n = 1:400         % up to z = 2 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
near = abs(x) < 10;
disp(sum(abs(psi(near)).^2)/total)`,
  },
  bpmPhase: {
    py: `# uses dn, bpmstep from question 2
psi = np.exp(-x**2/w0**2)
for n in range(400):  # up to z = 2 mm
    psi = bpmstep(psi, dn, 5.0)
before = psi[N//2]    # psi at x = 0
for n in range(100):  # 0.5 mm more
    psi = bpmstep(psi, dn, 5.0)
later = psi[N//2]
print(np.angle(later/before))`,
    m: `% uses dn, bpmstep.m from question 2
psi = exp(-x.^2/w0^2);
for n = 1:400         % up to z = 2 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
before = psi(N/2 + 1);    % psi at x = 0
for n = 1:100         % 0.5 mm more
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
later = psi(N/2 + 1);
disp(angle(later/before))`,
  },
  bpmCoupler: {
    py: `# uses waveguide, bpmstep from before
s = 17.25             # distance in um
dn = waveguide(-s/2) + waveguide(s/2)

# the part of the light at x >= 0
def on_right(psi):
    light = abs(psi)**2
    return np.sum(light[x >= 0])/np.sum(light)

# the beam starts in the left waveguide
psi = np.exp(-(x + s/2)**2/w0**2)
for n in range(1000): # up to z = 5 mm
    psi = bpmstep(psi, dn, 5.0)

print(on_right(psi))`,
    m: `% file on_right.m: part of the light at x >= 0
function p = on_right(psi, x)
    light = abs(psi).^2;
    p = sum(light(x >= 0))/sum(light);
end

% then, in your script:
% uses waveguide.m, bpmstep.m from before
s = 17.25;            % distance in um
dn = waveguide(-s/2, x);
dn = dn + waveguide(s/2, x);
% the beam starts in the left waveguide
psi = exp(-(x + s/2).^2/w0^2);
for n = 1:1000        % up to z = 5 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
disp(on_right(psi, x))`,
  },
  bpmHalf: {
    py: `# uses s, dn, on_right from question 1
psi = np.exp(-(x + s/2)**2/w0**2)
z = 0.0               # in um
while on_right(psi) < 0.5:
    psi = bpmstep(psi, dn, 5.0)
    z = z + 5.0

# the first step with half of the light
print(z/1000)         # in mm`,
    m: `% uses s, dn, on_right.m from question 1
psi = exp(-(x + s/2).^2/w0^2);
z = 0;                % in um
while on_right(psi, x) < 0.5
    psi = bpmstep(psi, dn, 5, q, k0, n0);
    z = z + 5;
end
% the first step with half of the light
disp(z/1000)          % in mm`,
  },
  bpmLaw: {
    py: `# the same for two other distances
for s in [15.0, 18.0]:
    dn = waveguide(-s/2) + waveguide(s/2)
    psi = np.exp(-(x + s/2)**2/w0**2)
    z = 0.0
    while on_right(psi) < 0.5:
        psi = bpmstep(psi, dn, 5.0)
        z = z + 5.0
    # J in 1/mm from J*z = pi/4
    print(np.pi/(4*z/1000))`,
    m: `% the same for two other distances
for s = [15, 18]
    dn = waveguide(-s/2, x);
    dn = dn + waveguide(s/2, x);
    psi = exp(-(x + s/2).^2/w0^2);
    z = 0;
    while on_right(psi, x) < 0.5
        psi = bpmstep(psi, dn, 5, q, k0, n0);
        z = z + 5;
    end
    % J in 1/mm from J*z = pi/4
    disp(pi/(4*z/1000))
end`,
  },
  bpmChain: {
    py: `# uses waveguide, bpmstep from before
# 11 waveguides: distances 18, 15, 18, ...
xs = [-82.5]
for n in range(10):
    gap = 18.0 if n % 2 == 0 else 15.0
    xs.append(xs[-1] + gap)

dn = 0*x
for c in xs:
    dn = dn + waveguide(c)

# the beam starts in waveguide 1
psi = np.exp(-(x - xs[0])**2/w0**2)
for n in range(7000): # up to z = 35 mm
    psi = bpmstep(psi, dn, 5.0)

light = abs(psi)**2
first = x < -73.5     # nearer to 1 than to 2
print(np.sum(light[first])/np.sum(light))`,
    m: `% uses waveguide.m, bpmstep.m from before
% 11 waveguides: distances 18, 15, 18, ...
xs = -82.5;
for n = 1:10
    if mod(n, 2) == 1
        gap = 18;
    else
        gap = 15;
    end
    xs(end + 1) = xs(end) + gap;
end

dn = zeros(size(x));
for c = xs
    dn = dn + waveguide(c, x);
end

% the beam starts in waveguide 1
psi = exp(-(x - xs(1)).^2/w0^2);
for n = 1:7000        % up to z = 35 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
light = abs(psi).^2;
first = x < -73.5;    % nearer to 1 than to 2
disp(sum(light(first))/sum(light))`,
  },
  bpmOtherEnd: {
    py: `# uses xs, dn from question 3
# the beam starts in waveguide 11
psi = np.exp(-(x - xs[10])**2/w0**2)
for n in range(7000): # up to z = 35 mm
    psi = bpmstep(psi, dn, 5.0)

light = abs(psi)**2
last = x > 75.0       # nearer to 11 than 10
print(np.sum(light[last])/np.sum(light))`,
    m: `% uses xs, dn from question 3
% the beam starts in waveguide 11
psi = exp(-(x - xs(11)).^2/w0^2);
for n = 1:7000        % up to z = 35 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
light = abs(psi).^2;
last = x > 75;        % nearer to 11 than 10
disp(sum(light(last))/sum(light))`,
  },
  bpmDetuned: {
    py: `# uses on_right from the part before
s = 17.25
# waveguide(c) has the contrast 2.4e-3:
# 2.35e-3 on the left, 2.45e-3 on the right
dn2 = waveguide(-s/2)*2.35/2.4
dn2 = dn2 + waveguide(s/2)*2.45/2.4

psi = np.exp(-(x + s/2)**2/w0**2)
most = 0.0
for n in range(3200): # up to z = 16 mm
    psi = bpmstep(psi, dn2, 5.0)
    most = max(most, on_right(psi))

print(most)`,
    m: `% uses on_right.m from the part before
s = 17.25;
% waveguide(c, x) has the contrast 2.4e-3:
% 2.35e-3 on the left, 2.45e-3 on the right
dn2 = waveguide(-s/2, x)*2.35/2.4;
dn2 = dn2 + waveguide(s/2, x)*2.45/2.4;

psi = exp(-(x + s/2).^2/w0^2);
most = 0;
for n = 1:3200        % up to z = 16 mm
    psi = bpmstep(psi, dn2, 5, q, k0, n0);
    most = max(most, on_right(psi, x));
end
disp(most)`,
  },
  bpmOnsite: {
    py: `# uses xs, first from question 3
dn = 0*x
for n in range(11):   # xs[0] is waveguide 1
    if n % 2 == 0:    # 1, 3, 5, ...
        f = 2.35/2.4
    else:             # 2, 4, 6, ...
        f = 2.45/2.4
    dn = dn + f*waveguide(xs[n])

psi = np.exp(-(x - xs[0])**2/w0**2)
for n in range(7000): # up to z = 35 mm
    psi = bpmstep(psi, dn, 5.0)

light = abs(psi)**2
print(np.sum(light[first])/np.sum(light))`,
    m: `% uses xs, first from question 3
dn = zeros(size(x));
for n = 1:11          % xs(1) is waveguide 1
    if mod(n, 2) == 1 % 1, 3, 5, ...
        f = 2.35/2.4;
    else              % 2, 4, 6, ...
        f = 2.45/2.4;
    end
    dn = dn + f*waveguide(xs(n), x);
end

psi = exp(-(x - xs(1)).^2/w0^2);
for n = 1:7000        % up to z = 35 mm
    psi = bpmstep(psi, dn, 5, q, k0, n0);
end
light = abs(psi).^2;
disp(sum(light(first))/sum(light))`,
  },
  // ---------- Exercise 5: two directions across the sample, round waveguides ----------
  // A program of its own: it uses nothing from the blocks before, and its functions have other names.
  roundGrid: {
    py: `import numpy as np

N = 64
dx = 1.0              # um, in x and in y
x = (np.arange(N) - N//2)*dx
# X, Y: the x and the y of every point
X, Y = np.meshgrid(x, x)

dn0 = 2.0e-3          # index contrast
r = 3.0               # radius in um

# index grid: a round waveguide at cx, cy
def disc(cx, cy):
    d2 = (X - cx)**2 + (Y - cy)**2
    return dn0*(d2 <= r**2)

dn = disc(0.0, 0.0)
print(np.sum(dn > 0)) # the points inside`,
    m: `% file disc.m: index grid of a round waveguide
function dn = disc(cx, cy, X, Y)
    dn0 = 2.0e-3;     % index contrast
    r = 3;            % radius in um
    d2 = (X - cx).^2 + (Y - cy).^2;
    dn = dn0*(d2 <= r^2);
end

% then, in your script:
N = 64;
dx = 1;               % um, in x and in y
x = (-N/2 : N/2 - 1)*dx;
% X, Y: the x and the y of every point
[X, Y] = meshgrid(x, x);

dn = disc(0, 0, X, Y);
disp(sum(dn(:) > 0))  % the points inside`,
  },
  roundGlass: {
    py: `# uses N, dx, X, Y from question 2
lam = 1.03            # wavelength in um
n0 = 1.5              # index of the glass
k0 = 2*np.pi*n0/lam

# the wavenumbers, as matrices like X, Y
q = 2*np.pi*np.fft.fftfreq(N, dx)
QX, QY = np.meshgrid(q, q)
Q2 = QX**2 + QY**2

# one step dz in glass, in x and y
def diffract2(psi, dz):
    phi = np.fft.fft2(psi)
    phi = phi*np.exp(-1j*Q2*dz/(2*k0))
    return np.fft.ifft2(phi)

w0 = 5.0
psi = np.exp(-(X**2 + Y**2)/w0**2)
for n in range(40):   # up to z = 200 um
    psi = diffract2(psi, 5.0)

# x = 0, y = 0 is the index [N//2, N//2]
print(abs(psi[N//2, N//2])**2)`,
    m: `% file diffract2.m: one step dz in glass
function psi = diffract2(psi, dz, Q2, k0)
    phi = fft2(psi);
    phi = phi.*exp(-1i*Q2*dz/(2*k0));
    psi = ifft2(phi);
end

% then, in your script:
% uses N, dx, X, Y from question 2
lam = 1.03;           % wavelength in um
n0 = 1.5;             % index of the glass
k0 = 2*pi*n0/lam;

% the wavenumbers, as matrices like X, Y
m = [0 : N/2 - 1, -N/2 : -1];
q = 2*pi*m/(N*dx);
[QX, QY] = meshgrid(q, q);
Q2 = QX.^2 + QY.^2;

w0 = 5;
psi = exp(-(X.^2 + Y.^2)/w0^2);
for n = 1:40          % up to z = 200 um
    psi = diffract2(psi, 5, Q2, k0);
end
% x = 0, y = 0 is the index N/2 + 1, twice
disp(abs(psi(N/2 + 1, N/2 + 1))^2)`,
  },
  roundGuide: {
    py: `# uses dn, diffract2 from before
# one step: index, then diffraction
def bpmstep2(psi, dn, dz):
    psi = psi*np.exp(1j*k0*dn/n0*dz)
    return diffract2(psi, dz)

psi = np.exp(-(X**2 + Y**2)/w0**2)
for n in range(400):  # up to z = 2 mm
    psi = bpmstep2(psi, dn, 5.0)

light = abs(psi)**2
inside = dn > 0       # the 29 points
print(np.sum(light[inside])/np.sum(light))`,
    m: `% file bpmstep2.m: index, then diffraction
function psi = bpmstep2(psi, dn, dz, ...
                        Q2, k0, n0)
    psi = psi.*exp(1i*k0*dn/n0*dz);
    psi = diffract2(psi, dz, Q2, k0);
end

% then, in your script:
% uses dn, diffract2.m from before
psi = exp(-(X.^2 + Y.^2)/w0^2);
for n = 1:400         % up to z = 2 mm
    psi = bpmstep2(psi, dn, 5, Q2, k0, n0);
end
light = abs(psi).^2;
inside = dn > 0;      % the 29 points
disp(sum(light(inside))/sum(light(:)))`,
  },
  roundCoupler: {
    py: `# uses disc, bpmstep2 from before
s = 16.0              # distance in um
dn = disc(-s/2, 0.0) + disc(s/2, 0.0)

# the part of the light at x >= 0
def on_right2(psi):
    light = abs(psi)**2
    return np.sum(light[X >= 0])/np.sum(light)

# the beam starts in the left waveguide
psi = np.exp(-((X + s/2)**2 + Y**2)/w0**2)
for n in range(600):  # up to z = 3 mm
    psi = bpmstep2(psi, dn, 5.0)

print(on_right2(psi))`,
    m: `% file on_right2.m: the light at x >= 0
function p = on_right2(psi, X)
    light = abs(psi).^2;
    p = sum(light(X >= 0))/sum(light(:));
end

% then, in your script:
% uses disc.m, bpmstep2.m from before
s = 16;               % distance in um
dn = disc(-s/2, 0, X, Y);
dn = dn + disc(s/2, 0, X, Y);
% the beam starts in the left waveguide
psi = exp(-((X + s/2).^2 + Y.^2)/w0^2);
for n = 1:600         % up to z = 3 mm
    psi = bpmstep2(psi, dn, 5, Q2, k0, n0);
end
disp(on_right2(psi, X))`,
  },
  roundHalf: {
    py: `# uses s, dn, on_right2 from question 6
psi = np.exp(-((X + s/2)**2 + Y**2)/w0**2)
z = 0.0               # in um
while on_right2(psi) < 0.5:
    psi = bpmstep2(psi, dn, 5.0)
    z = z + 5.0

# the first step with half of the light
print(z/1000)         # in mm`,
    m: `% uses s, dn, on_right2.m from question 6
psi = exp(-((X + s/2).^2 + Y.^2)/w0^2);
z = 0;                % in um
while on_right2(psi, X) < 0.5
    psi = bpmstep2(psi, dn, 5, Q2, k0, n0);
    z = z + 5;
end
% the first step with half of the light
disp(z/1000)          % in mm`,
  },
};

// One program is the blocks of one part, in the order of its questions. numbers: what the program prints, as keys of
// tools/workbook_numbers.json (a key of "exercises" for the parts of Exercises 1 to 3).
export const PROGRAMS = [
  { id: 'chain', blocks: ['chainE', 'chainV', 'chainProp'] },
  { id: 'rk', blocks: ['rkChain'] },
  { id: 'beam', blocks: ['beam'] },
  { id: 'ssh', blocks: ['sshE', 'sshOdd', 'sshEdge'] },
  { id: 'kspace', blocks: ['kspaceE'] },
  { id: 'zakcode', blocks: ['zakOverlap', 'zakFour', 'zakLoop', 'zakSwap'] },
  { id: 'onsite', blocks: ['onsiteE', 'onsiteZak', 'onsiteZak2'] },
  { id: 'aah', blocks: ['couplings', 'matrix', 'overlap', 'zak', 'zak2', 'plaquette', 'sum', 'band2'] },
  { id: 'bpm', blocks: ['bpmGlass', 'bpmGuide', 'bpmPhase', 'bpmCoupler', 'bpmHalf', 'bpmLaw', 'bpmChain', 'bpmOtherEnd', 'bpmDetuned', 'bpmOnsite'] },
  { id: 'bpm2', blocks: ['roundGrid', 'roundGlass', 'roundGuide', 'roundCoupler', 'roundHalf'] },
];

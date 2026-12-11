#!/usr/bin/env python3
"""Tests the code that is printed in the students' notes (notes/exercise5_bpm.tex, Section "Code to start from").

1. The two listings run exactly as printed: the Python one with numpy and matplotlib, the MATLAB one in GNU Octave.
   They show the beam at the start and change nothing else.
2. With the three marked places filled in, and with the lines of the table "Lines that you will need", both give the
   numbers of the workbook's part "A coupler of round waveguides" (tools/workbook_numbers.json).
3. The files that the workbook offers, app/notes/bpm_start.py and bpm_start.m, are the listings, and
   notes/start_beam.png is the picture of the Python listing.

Run from the repository root:   python3 tools/test_notes.py           (checks)
                                python3 tools/test_notes.py --write   (also writes the two files and the picture)
Needs python3 with numpy and matplotlib, and octave (without octave the MATLAB half is skipped and reported).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX = os.path.join(ROOT, 'notes', 'exercise5_bpm.tex')
PICTURE = os.path.join(ROOT, 'notes', 'start_beam.png')
FILES = {'py': os.path.join(ROOT, 'app', 'notes', 'bpm_start.py'), 'm': os.path.join(ROOT, 'app', 'notes', 'bpm_start.m')}
HEAD = {'py': '# Beam propagation, the code to start from: Section 5 of the notes of Exercise 5.\n',
        'm': '% Beam propagation, the code to start from: Section 5 of the notes of Exercise 5.\n'}
WIDTH = 52                       # characters that fit into one column of the notes
WRITE = '--write' in sys.argv

# the three marked places, and what a student puts there (the lines of the table "Lines that you will need")
FILL = {
    'py': [('dn = np.zeros((N, N)) # your index grid (task 2)', 'r = 3.0\ndn = 2.0e-3*(X**2 + Y**2 <= r**2)'),
           ('    psi = psi*1.0     # your index step', '    a = k0/n0*dn*dz\n    psi = psi*np.exp(1j*a)'),
           ('    phi = phi*1.0     # your diffraction step', '    a = -(QX**2 + QY**2)*dz/(2*k0)\n    phi = phi*np.exp(1j*a)')],
    'm': [('dn = zeros(N, N);     % your index grid (task 2)', 'r = 3;\ndn = 2.0e-3*(X.^2 + Y.^2 <= r^2);'),
          ('    psi = psi.*1;     % your index step', '    a = k0/n0*dn*dz;\n    psi = psi.*exp(1i*a);'),
          ('    phi = phi.*1;     % your diffraction step', '    a = -(QX.^2 + QY.^2)*dz/(2*k0);\n    phi = phi.*exp(1i*a);')],
}
# the table "Lines that you will need": each of these must stand in the notes, and the programs below use them
TABLE = {
    'py': ['X**2 + Y**2 <= r**2', 'np.sum(dn > 0)', 'I = abs(psi)**2', 'I[N//2, N//2]', 'np.sum(I[dn > 0])', 'np.sum(I)', 'np.exp(1j*a)'],
    'm': ['X.^2 + Y.^2 <= r^2', 'sum(dn(:) > 0)', 'I = abs(psi).^2', 'I(N/2+1, N/2+1)', 'sum(I(dn > 0))', 'sum(I(:))', 'exp(1i*a)'],
}

# the tasks 2, 3, 4, 6, 7 and 8, written after the filled-in program
TASKS_PY = '''
print(np.sum(dn > 0))
beam = psi.copy(); guide = dn.copy()
total = np.sum(abs(beam)**2)

dn = np.zeros((N, N)); psi = beam.copy()
for n in range(40):
    psi = step(psi, dn, 5.0)
I = abs(psi)**2
print(I[N//2, N//2])
assert abs(np.sum(I)/total - 1) < 1e-12

dn = guide; psi = beam.copy()
for n in range(400):
    psi = step(psi, dn, 5.0)
    assert abs(np.sum(abs(psi)**2)/total - 1) < 1e-10
I = abs(psi)**2
print(np.sum(I[dn > 0])/np.sum(I))

s = 16.0
dn = 2.0e-3*((X + s/2)**2 + Y**2 <= r**2) + 2.0e-3*((X - s/2)**2 + Y**2 <= r**2)
start = np.exp(-((X + s/2)**2 + Y**2)/w0**2) + 0j
psi = start.copy()
for n in range(600):
    psi = step(psi, dn, 5.0)
I = abs(psi)**2
print(np.sum(I[X >= 0])/np.sum(I))

psi = start.copy(); z = 0.0; I = abs(psi)**2
while np.sum(I[X >= 0])/np.sum(I) < 0.5:
    psi = step(psi, dn, 5.0)
    z = z + 5.0
    I = abs(psi)**2
print(z/1000)
print(np.pi/4/(z/1000))
'''
TASKS_M = '''
disp(sum(dn(:) > 0))
beam = psi; guide = dn;

dn = zeros(N, N); psi = beam;
dz = 5;
for n = 1:40
BODY
end
I = abs(psi).^2;
disp(I(N/2+1, N/2+1))

dn = guide; psi = beam;
for n = 1:400
BODY
end
I = abs(psi).^2;
disp(sum(I(dn > 0))/sum(I(:)))

s = 16;
dn = 2.0e-3*((X + s/2).^2 + Y.^2 <= r^2) + 2.0e-3*((X - s/2).^2 + Y.^2 <= r^2);
start = exp(-((X + s/2).^2 + Y.^2)/w0^2);
psi = start;
for n = 1:600
BODY
end
I = abs(psi).^2;
disp(sum(I(X >= 0))/sum(I(:)))

psi = start; z = 0; I = abs(psi).^2;
while sum(I(X >= 0))/sum(I(:)) < 0.5
BODY
    z = z + dz;
    I = abs(psi).^2;
end
disp(z/1000)
disp(pi/4/(z/1000))
'''
# runs the Python listing as it is printed; plt.show is the only thing that is replaced, by a function that keeps the figure
RUN_PRINTED_PY = '''
import runpy, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
plt.rcParams.update({'figure.figsize': (2.9, 2.3), 'font.size': 8, 'axes.linewidth': 0.6, 'xtick.major.width': 0.6, 'ytick.major.width': 0.6})
shown = []
def show(*a, **k):
    shown.append(plt.gcf())
    if len(sys.argv) > 2: plt.gcf().savefig(sys.argv[2], dpi=300, bbox_inches='tight', pad_inches=0.02)
plt.show = show
g = runpy.run_path(sys.argv[1])
assert len(shown) == 1, 'the program shows one figure'
x = np.arange(64) - 32.0
X, Y = np.meshgrid(x, x)
beam = np.exp(-(X**2 + Y**2)/25.0)
assert g['psi'].shape == (64, 64) and np.max(abs(g['psi'] - beam)) < 1e-14, 'as printed, the steps leave the beam as it is'
assert np.all(g['dn'] == 0) and np.max(abs(g['X'] - X)) == 0 and np.max(abs(g['Y'] - Y)) == 0
im = shown[0].axes[0].images[0]
assert np.max(abs(im.get_array() - beam**2)) < 1e-14 and im.origin == 'lower' and list(im.get_extent()) == [-32.5, 31.5, -32.5, 31.5]
assert shown[0].axes[0].get_xlabel() == 'x (um)' and shown[0].axes[0].get_ylabel() == 'y (um)' and len(shown[0].axes) == 2
print('printed ok')
'''
# without a graphics toolkit Octave cannot draw: these stand in for the six drawing commands of the listing
STUBS = {'imagesc': 'function imagesc(varargin)\n  global DRAWN; DRAWN = varargin;\nend\n', 'colorbar': 'function colorbar(varargin)\nend\n',
         'xlabel': 'function xlabel(varargin)\nend\n', 'ylabel': 'function ylabel(varargin)\nend\n', 'axis': 'function axis(varargin)\nend\n',
         'set': 'function set(varargin)\nend\n', 'gca': 'function h = gca()\n  h = 0;\nend\n'}
CHECK_PRINTED_M = '''
x0 = (-32:31); [X0, Y0] = meshgrid(x0, x0); beam0 = exp(-(X0.^2 + Y0.^2)/25);
assert(isequal(size(psi), [64 64]) && max(abs(psi(:) - beam0(:))) < 1e-14)
assert(all(dn(:) == 0) && isequal(X, X0) && isequal(Y, Y0))
assert(max(abs(q(:) - 2*pi*[0:31, -32:-1]'/64)) < 1e-15)
disp('printed ok')
'''

ok = True
def check(cond, text):
    global ok
    print(('  ok   ' if cond else '  FAIL ') + text)
    ok = ok and bool(cond)

def numbers(text):               # every number on the lines that hold nothing but numbers
    out = []
    for line in text.split('\n'):
        if line.strip() and re.fullmatch(r'[\s\d.eE+-]+', line): out += [float(v) for v in line.split()]
    return out

def filled(lang, code):
    for old, new in FILL[lang]:
        if code.count(old) != 1: check(False, f'the marked line stands once in the {lang} listing: {old.strip()}'); return None
        code = code.replace(old, new)
    return code

tex = open(TEX, encoding='utf-8').read()
listing = {}
for lang in ('py', 'm'):
    m = re.findall(r'\\begin\{lstlisting\}\[style=' + lang + r'\]\n(.*?)\\end\{lstlisting\}', tex, re.S)
    check(len(m) == 1, f'the notes hold one {lang} listing')
    listing[lang] = m[0] if m else ''
    long = [l for l in listing[lang].split('\n') if len(l) > WIDTH]
    check(not long, f'no line of the {lang} listing is longer than {WIDTH} characters' + (': ' + long[0] if long else ''))
    check(all(ord(c) < 127 for c in listing[lang]) and '\t' not in listing[lang], f'the {lang} listing is plain ASCII without tabs')
    missing = [t for t in TABLE[lang] if ('\\cc|' + t + '|') not in tex]
    check(not missing, f'the table of the notes holds the {lang} lines that this test uses' + (': missing ' + missing[0] if missing else ''))
    want = HEAD[lang] + listing[lang]
    if WRITE:
        os.makedirs(os.path.dirname(FILES[lang]), exist_ok=True)
        open(FILES[lang], 'w', encoding='utf-8', newline='\n').write(want)
    have = open(FILES[lang], encoding='utf-8').read() if os.path.exists(FILES[lang]) else None
    check(have == want, f'app/notes/{os.path.basename(FILES[lang])} is the listing of the notes (write it with --write)')
check(not re.search(r'^\s*(angle|i|j)\s*=|for\s+(i|j)\s*=', listing['m'], re.M), 'no variable named angle, i or j in the MATLAB listing')

R = json.load(open(os.path.join(ROOT, 'tools', 'workbook_numbers.json')))['bpm2']
half_mm = R['half_step'] / 1000
WANT = [R['points'], R['peak_200'], R['inside_2000'], R['right_3000'], half_mm, 3.141592653589793 / 4 / half_mm]
NAMES = ['task 2, points with a raised index', 'task 3, the centre after 200 um', 'task 4, inside the waveguide at 2 mm', 'task 6, right half at 3 mm', 'task 7, z of half the light in mm', 'task 8, J in 1/mm']

tmp = tempfile.mkdtemp()
try:
    env = dict(os.environ, OPENBLAS_NUM_THREADS='1', MPLBACKEND='Agg')
    # ---- Python, as printed
    open(os.path.join(tmp, 'printed.py'), 'w').write(listing['py'])
    open(os.path.join(tmp, 'run_printed.py'), 'w').write(RUN_PRINTED_PY)
    pic = os.path.join(tmp, 'start_beam.png')
    p = subprocess.run([sys.executable, os.path.join(tmp, 'run_printed.py'), os.path.join(tmp, 'printed.py'), pic], capture_output=True, text=True, env=env)
    check(p.returncode == 0 and 'printed ok' in p.stdout, 'Python, as printed: runs, shows the beam at the start with x to the right and y upwards' + ('' if p.returncode == 0 else '\n' + p.stderr[-800:]))
    if WRITE and os.path.exists(pic): shutil.copyfile(pic, PICTURE)
    check(os.path.exists(PICTURE), 'notes/start_beam.png is there (write it with --write)')
    # ---- Python, filled in
    code = filled('py', listing['py'])
    if code:
        head = code.split('for n in range(40):')[0]
        check(code.count('for n in range(40):') == 1, 'the Python listing has its loop of 40 steps')
        open(os.path.join(tmp, 'filled.py'), 'w').write(head + TASKS_PY)
        p = subprocess.run([sys.executable, os.path.join(tmp, 'filled.py')], capture_output=True, text=True, env=env)
        got = numbers(p.stdout)
        check(p.returncode == 0 and len(got) == len(WANT), 'Python, filled in: runs, and the light is conserved in every step' + ('' if p.returncode == 0 else '\n' + p.stderr[-800:]))
        for name, g, w in zip(NAMES, got, WANT): check(abs(g - w) < 1e-7 * max(1, abs(w)), f'Python, {name}: {g:.6g}')
    # ---- MATLAB lines in Octave
    if shutil.which('octave'):
        d = os.path.join(tmp, 'm'); os.makedirs(d)
        toolkits = subprocess.run(['octave', '--no-gui', '--quiet', '--eval', 'disp(numel(available_graphics_toolkits()))'], capture_output=True, text=True).stdout.strip()
        draws = toolkits not in ('', '0')
        if not draws:
            for name, body in STUBS.items(): open(os.path.join(d, name + '.m'), 'w').write(body)
        pre = "set(0, 'defaultfigurevisible', 'off');\n" if draws else ''
        post = ("print('-dpng', 'm.png');\n" if draws else "global DRAWN; assert(numel(DRAWN) == 3 && isequal(DRAWN{1}, x) && isequal(DRAWN{2}, x) && isequal(size(DRAWN{3}), [64 64]))\n")
        open(os.path.join(d, 'printed_run.m'), 'w').write(pre + listing['m'] + post + CHECK_PRINTED_M)
        p = subprocess.run(['octave', '--no-gui', '--quiet', 'printed_run.m'], capture_output=True, text=True, cwd=d)
        check(p.returncode == 0 and 'printed ok' in p.stdout, 'MATLAB lines in Octave, as printed: run' + (', with the figure drawn' if draws else ' (this Octave has no graphics: the six drawing commands are not drawn)') + ('' if p.returncode == 0 else '\n' + (p.stdout + p.stderr)[-800:]))
        code = filled('m', listing['m'])
        if code:
            head, rest = code.split('dz = 5;\n', 1) if code.count('dz = 5;\n') == 1 else (None, None)
            loop = re.match(r'for n = 1:40 [^\n]*\n(.*?)\nend\n', rest or '', re.S)
            check(bool(head and loop), 'the MATLAB listing has its loop of 40 steps')
            if head and loop:
                open(os.path.join(d, 'filled_run.m'), 'w').write(head + TASKS_M.replace('BODY', loop.group(1)))
                p = subprocess.run(['octave', '--no-gui', '--quiet', 'filled_run.m'], capture_output=True, text=True, cwd=d)
                got = numbers(p.stdout)
                check(p.returncode == 0 and len(got) == len(WANT), 'MATLAB lines in Octave, filled in: run' + ('' if p.returncode == 0 else '\n' + (p.stdout + p.stderr)[-800:]))
                for name, g, w in zip(NAMES, got, WANT): check(abs(g - w) < 1e-4 * max(1, abs(w)), f'MATLAB lines in Octave, {name}: {g:.6g}')   # Octave shows 5 significant digits
    else:
        print('  skip the MATLAB half: octave is not installed')
finally:
    shutil.rmtree(tmp, ignore_errors=True)

print('all checks passed' if ok else 'THERE ARE FAILURES')
sys.exit(0 if ok else 1)

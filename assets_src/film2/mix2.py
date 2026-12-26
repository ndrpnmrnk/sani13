# звук второго трейлера: своя аранжировка Грига (song.py) + удары и голоса движком игры
import json, numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
sys.path.insert(0, '/tmp/f2'); from tl import AT, TOTAL; from tempo import T, END, LG
SR = 48000; LEN = TOTAL / 30; N = int(LEN * SR); t = np.arange(N) / SR; rng = np.random.default_rng(13)
QUIET = {'depo': .35, 'poezd': .7, 'final': .7}
ev = []; miss = []
for k, (f0, n, b) in AT.items():
    p = f'v/{k}.json'
    if os.path.exists(p): ev += [[f0 / 30 + e[0], e[1], e[2] * QUIET.get(k, 1)] for e in json.load(open(p)) if e[0] < n / 30]
    else: miss.append(k)
print('нет журналов:', miss)
at = lambda k, *L: ev.extend([[max(0, AT[k][0] / 30 + q[0]), q[1], q[2]] for q in L])
for k in 'most ryn metel kukl clock stag rival gus ryb vagon'.split(): at(k, (-.12, 'kwhoo', .6))
for k, L in {'abor': (1.62, 3.55), 'vor': (.95, 2.85, 4.1), 'belt': (1.35, 2.95), 'cart': (1.3,), 'most': (.85,), 'ryn': (1.0,)}.items(): at(k, *[(q, 'kwhoo', .5) for q in L])
def chug(a, b, v0, v1, g):
    x, i = a, 0
    while x < b: ev.append([x, 'chug', i % 4, g]); i += 1; x += max(.11, .95 / (v0 + (v1 - v0) * (x - a) / (b - a)))
chug(T(12) + .1, T(32), 6, 8, 2.2); chug(T(32), T(64), 8, 9, 1.3); chug(T(84), T(90), 9, 9, 1.3); chug(T(111), T(118), 9, 9, 1.4); chug(T(124), T(136), 9, 9, 1.2); chug(END + 3, LEN - 1.2, 8, 7, 1.5)
at('depo', (.7, 'sleigh', .3), (4.9, 'bell', .35)); at('poezd', (-.2, 'whistle', .9), (.1, 'steam', .6), (6.7, 'howl', .5), (8.7, 'sleigh', .7), (9.3, 'growl', .4))
at('abor', (.05, 'sleigh', .6), (.55, 'swing', .6), (.95, 'wood', .9), (1.0, 'chain', .6), (4.2, 'chop', .6)); at('vor', (.05, 'chirp8', .5), (.87, 'jump', .7), (4.75, 'sleigh', .7))
at('belt', (.0, 'clang', .5), (.6, 'chain', .4), (2.0, 'squeak', .5)); at('cart', (.0, 'rozo', .5), (.4, 'swing', .6), (1.6, 'clang', .5)); at('most', (.05, 'crack', .8), (.5, 'wood', .8), (1.2, 'crack', .6)); at('ryn', (.05, 'growl', .8), (.35, 'wood', .7), (.55, 'crack', .6))
at('don', *[(q, 'shot', .7) for q in (.25, .35, .45, .55, .65)]); at('metel', (.0, 'abl_sneg', .7), (.3, 'snow8', .8), (.35, 'howl', .5)); at('kukl', (.05, 'abl_kramp', .5), (.7, 'thud', .8)); at('clock', (.05, 'gong', .9), (.6, 'fire', .6)); at('stag', (.05, 'growl', .9), (.5, 'boom', .4)); at('rival', (.0, 'whistle', .7), (.3, 'steam', .6)); at('gus', (.1, 'vroar', .5), (.5, 'swing', .8)); at('ryb', (.12, 'swing', .8), (.4, 'chain', .7)); at('vagon', (.0, 'growl', .9), (.4, 'vchew', .9), (.9, 'crack', .8))
VO = [[T(13), 'sneg', 'ride', 0, 1.9], [T(18.3), 'klaus', 'ride', 1, 1.8], [T(28.6), 'sneg', 'task', 0, 2.0], [T(42), 'klaus', 'ult', 1, 1.9], [T(49.4), 'klaus', 'tree', 1, 2.0], [T(96.6), 'klaus', 'boss', 0, 2.2], [T(104.4), 'sneg', 'boss', 1, 2.3], [T(118.2), 'klaus', 'boss', 1, 2.3], [T(128.8), 'klaus', 'ult', 0, 2.2], [LG + 3.9, 'sneg', 'win', 0, 3.0]]
ev += [[v[0], 'vo', *v[1:]] for v in VO]; json.dump(ev, open('au/ev.json', 'w')); subprocess.run(['python3', 'au/run.py', 'au/ev.json', str(LEN), '/tmp/f2/au/m'], check=True)
R = lambda p: (lambda a: np.pad(a, ((0, max(0, N - len(a))), (0, 0)))[:N])(np.fromfile(f'au/m_{p}.f32', np.float32).reshape(-1, 2)); sfx, vo = R('sfx'), R('vo')
M0 = np.load('au/mus.npy'); M0 = resample_poly(M0, 160, 147, axis=0).astype(np.float32); M0 = np.pad(M0, ((0, max(0, N - len(M0))), (0, 0)))[:N]
env = lambda *P: np.interp(t, [a for a, _ in P], [v for _, v in P]).astype(np.float32)[:, None]
# трейлерные удары и нарастания
def add(o, at_, x, g): i = int(at_ * SR); j = max(0, i); x = x[j - i:][:N - j]; o[j:j + len(x)] += x * g
def boom(d=1.6):
    u = np.arange(int(d * SR)) / SR; f = 34 + 70 * np.exp(-u * 9); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 2.6); nz = sosfilt(butter(2, 900, fs=SR, output='sos'), rng.standard_normal(len(u))) * np.exp(-u * 11) * .9; return np.repeat(np.tanh((s * 1.2 + nz) * 1.3)[:, None], 2, 1).astype(np.float32)
def rise(d):
    n = int(d * SR); u = np.arange(n) / n; z = rng.standard_normal((n, 2)); o = np.zeros((n, 2)); fs_ = np.geomspace(400, 7000, 9)
    for i, f in enumerate(fs_): o += sosfilt(butter(2, [f * .8, min(f * 1.25, 22000)], 'band', fs=SR, output='sos'), z, axis=0) * np.exp(-((u * 8 - i) / 1.1) ** 2)[:, None]
    return (o * (u ** 2.2)[:, None] * 1.1).astype(np.float32)
fx = np.zeros((N, 2), np.float32)
for q, g in [(T(12), .35), (T(32), .45), (T(48), .5), (T(64), .8), (T(96), .85), (T(128), .7), (T(132), .6), (T(136), .55), (T(138), .55), (T(140), .4), (T(141), .4), (T(142), .4), (T(143), .4), (END, 1.0), (LG, .8)]: add(fx, q, boom(), g * .6)
for q, d, g in [(T(32), 1.2, .25), (T(64), 1.5, .4), (T(96), 1.3, .4), (T(128), 1.2, .4), (END, 1.0, .3), (LG, .8, .2)]: add(fx, q - d, rise(d), g * .5)
def duck(x, th, amt, rl):
    k = 480; e = np.abs(x).max(1); e = np.pad(e, (0, -len(e) % k)).reshape(-1, k).max(1); o = np.zeros(len(e)); c = 0.
    for i, v in enumerate(e): z = min(1., v / th); c = max(z, c - k / SR / rl); o[i] = c
    o = np.convolve(np.pad(o, 3, 'edge'), np.ones(7) / 7, 'valid'); return (1 - amt * np.interp(t, np.arange(len(o)) * k / SR, o)).astype(np.float32)[:, None]
rm_ = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6); P_, G_ = [], []
TG = {'depo': -31, 'poezd': -25, 'abor': -21, 'vor': -21, 'final': -26}
for k, (f0, n, b) in AT.items():
    i, j = int(f0 / 30 * SR), int((f0 + n) / 30 * SR); g = float(np.clip(10 ** ((TG.get(k, -19) - rm_(sfx[i:j])) / 20), .5, 3.6)); P_ += [f0 / 30 + .02, (f0 + n) / 30 - .02]; G_ += [g, g]
sfx = sfx * np.interp(t, P_, G_).astype(np.float32)[:, None]; sfx = np.tanh(sfx * 1.15) / 1.05
dv = duck(np.where(np.abs(vo) > .03, vo, 0), .12, .6, .35); ds = duck(np.where(np.abs(sfx) > .2, sfx, 0), .7, .2, .25)
M, X, V = M0 * .92 * env((0, .5), (T(12), .6), (T(32) - .1, .7), (T(32), .78), (T(64) - .1, .88), (T(64), 1), (END, 1.04), (LG - .1, .8), (LG, .95), (LEN, .85)) * dv * ds, sfx * .85 * (1 - (1 - dv) * .8), vo * 1.15
o = (M + X + V + fx) * env((0, 0), (.25, 1), (LEN - 1.6, 1), (LEN - .05, 0)); rms = lambda x, i, j: 20 * np.log10(np.sqrt((x[int(i * SR):int(j * SR)] ** 2).mean()) + 1e-9)
bp = lambda x: sosfilt(butter(2, [350, 3500], 'band', fs=SR, output='sos'), x, axis=0); Mb, Xb, Vb = bp(M + fx), bp(X), bp(V)
for v in VO: i = v[0]; print(v[1], v[2], 'голос над остальным, дБ', round(rms(Vb, i, i + 1.2) - rms(Mb + Xb, i, i + 1.2), 1))
for k, (f0, n, _) in AT.items(): print(k.ljust(6), 'муз %5.1f эф %5.1f' % (rms(M, f0 / 30, (f0 + n) / 30), rms(X, f0 / 30, (f0 + n) / 30)), end=' | ')
o = np.tanh(o * 1.0) if np.abs(o).max() > 1.5 else o; pk = np.abs(o).max(); print('\nпик', pk); (o / max(1, pk / .98)).astype(np.float32).tofile('au/mix.f32')
I = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'au/mix.f32']; q = subprocess.run(['ffmpeg', '-hide_banner', *I, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(q[q.rindex('{'):]); print(j['input_i'], j['input_tp'], j['input_lra'])
g = -14 - float(j['input_i']); subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-af', f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=0", '-ar', str(SR), '-c:a', 'aac', '-b:a', '256k', 'mix.m4a'], check=True)
print([l.strip() for l in subprocess.run(['ffmpeg', '-hide_banner', '-i', 'mix.m4a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines()[-14:] if 'I:' in l or 'Peak:' in l or 'LRA:' in l])

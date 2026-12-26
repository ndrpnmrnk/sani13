import json, numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt, sosfiltfilt
sys.path.insert(0, '/tmp/film'); from tl import AT, BAR, TOTAL
SR = 48000; LEN = TOTAL / 30; N = int(LEN * SR); B = lambda b: b * BAR; t = np.arange(N) / SR; rng = np.random.default_rng(13)
QUIET = {'star': .5, 'hub': .4, 'gorod': .8, 'outro': .5, 'eyes': .8, 'baron': .8, 'nut': .85}
ev = []
for k, (f0, n, b) in AT.items():
    p = f'v/{k}.json'
    if os.path.exists(p): ev += [[f0 / 30 + e[0], e[1], e[2] * QUIET.get(k, 1)] for e in json.load(open(p)) if e[0] < n / 30]
    if b >= 16.5 and b < 60: ev.append([max(0, f0 / 30 - .07), 'kwhoo', .3])
def chug(b0, b1, v, g):
    x, i = B(b0), 0
    while x < B(b1): ev.append([x, 'chug', i % 4, g]); i += 1; x += max(.11, .95 / v)
chug(8, 10, 5, 2.6); chug(10, 13, 8, 2.2); chug(30, 36, 8, 1.2); chug(44, 47.5, 9, 1.4); chug(48, 56, 9, 1.2); chug(64.3, 71, 8, 1.6)
ev += [[B(8) - .25, 'whistle', .9], [B(4) + .5, 'sleigh', .35], [B(8) + .1, 'steam', .5], [B(33) + .05, 'growl', .5], [B(51), 'howl', .5], [B(60) + .1, 'bell', .8], [B(60) + .9, 'bell', .55], [B(64) + 1.0, 'sleigh', .5], [B(13) + .87, 'glass9', .7], [B(13) + 1.0, 'howl', .55]]
def at(k, *L): ev.extend([[AT[k][0] / 30 + q[0], q[1], q[2]] for q in L])
at('nut', (.05, 'dock8', .8), (.4, 'wood', .6), (.55, 'dock8', .8), (.6, 'boom', .5), (.85, 'vchew', .7), (1.05, 'dock8', .8), (1.1, 'boom', .5), (1.45, 'vchew', .8), (1.55, 'splat', .6))
at('luch', (.0, 'ray', .7), (.08, 'abl_luch', .6)); at('abor', (.0, 'sleigh', .6), (.35, 'brake', .4), (.9, 'swing', .6), (1.2, 'chain', .6)); at('most', (.1, 'crack', .8), (.5, 'wood', .8), (.75, 'crack', .7), (1.1, 'steam', .5), (1.3, 'brake', .5)); at('elka', (.15, 'chop', .7), (.4, 'bell', .3), (.55, 'chop', .7)); at('cart', (.0, 'rozo', .5), (.5, 'clang', .5), (.9, 'swing', .7), (1.3, 'chop', .6), (1.5, 'clang', .5))
at('don', (.05, 'shot', .7), (.17, 'shot', .7), (.29, 'shot', .7), (.41, 'shot', .7)); at('stag', (.3, 'growl', .9), (.75, 'boom', .5), (.8, 'snow8', .8)); at('clock', (.05, 'gong', .9), (.55, 'gong', .7)); at('table', (.1, 'vroar', .9), (.55, 'clang', .6), (.95, 'vroar', .6)); at('pups', (.05, 'waa', .9)); at('kukl', (.1, 'abl_kramp', .6), (.6, 'kwhoo', .7)); at('rival', (.05, 'whistle', .7), (.3, 'steam', .6), (.8, 'whistle', .5)); at('vagon', (.1, 'growl', .9), (.8, 'vchew', .9), (1.1, 'crack', .8), (1.4, 'wood', .8)); at('hlop', (.05, 'mortar', .8), (.3, 'boom', .6))
at('arson', (.1, 'fire', .8), (.5, 'fire', .7), (1.0, 'fire', .8), (1.5, 'fire', .7), (2.0, 'crack', .6), (2.2, 'fire', .7)); at('lavina', (.0, 'boom', .6), (.2, 'snow8', .9), (.6, 'howl', .6), (.8, 'boom', .5), (1.0, 'snow8', .9), (1.35, 'boom', .6)); at('metel', (.0, 'abl_sneg', .7)); at('pes', (.0, 'snow8', .8), (.15, 'dash', .8)); at('piro', (.0, 'mortar', .8), (.2, 'boom', .7)); at('mihal', (.0, 'burp', .9)); at('sharm', (.0, 'abl_sharm', .7)); at('matr', (.0, 'abl_matr', .8)); at('murka', (.05, 'claw', .8), (.2, 'meow', .6)); at('princ', (.2, 'boom', .7))
at('gorod', (.25, 'mortar', .35), (.75, 'boom', .3), (1.4, 'mortar', .3), (1.9, 'boom', .28), (2.6, 'mortar', .3), (3.0, 'boom', .25)); at('outro', (.0, 'whistle', .5), (2.2, 'sleigh', .4), (4.2, 'sleigh', .3))
VO = [[8.25, 'sneg', 'ride', 0, 1.5], [10.7, 'klaus', 'tree', 0, 1.6], [16.25, 'klaus', 'ult', 1, 1.9], [18.05, 'sneg', 'ult', 0, 2.2], [19.55, 'nut', 'ult', 0, 2.0], [36.1, 'klaus', 'boss', 0, 2.0], [45.6, 'sneg', 'boss', 1, 2.2], [53.4, 'klaus', 'ult', 0, 1.8], [60.7, 'klaus', 'win', 0, 2.5]]
ev += [[B(v[0]), 'vo', *v[1:]] for v in VO]; json.dump(ev, open('au/ev.json', 'w')); subprocess.run(['python3', 'au/run.py', 'au/ev.json', str(LEN), '/tmp/film/au/m'], check=True)
R = lambda p: (lambda a: np.pad(a, ((0, max(0, N - len(a))), (0, 0)))[:N])(np.fromfile(f'au/m_{p}.f32', np.float32).reshape(-1, 2)); sfx, vo = R('sfx'), R('vo')
def mus(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'/home/claude/sani13/public/assets/m_{n}.mp3', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(raw, np.float32).reshape(-1, 2)[int(.25 * SR):]
fit = lambda a, at=0: (lambda o: (o.__setitem__(slice(int(at * SR), min(N, int(at * SR) + len(a))), a[:max(0, N - int(at * SR))]), o)[1])(np.zeros((N, 2), np.float32))
lp = lambda a, f: sosfiltfilt(butter(2, f, fs=SR, output='sos'), a, axis=0).astype(np.float32)
env = lambda *P: np.interp(t, [B(b) for b, _ in P], [v for _, v in P]).astype(np.float32)[:, None]
a, b, w = fit(mus('ice')), fit(mus('ice_b')), fit(mus('win'), B(60)); al, bl = lp(a, 620), lp(b, 480)
wet = env((0, 1), (3, .85), (8, 0), (12.9, 0), (13.1, 1), (15.5, 1), (15.99, 1), (16, 0), (53, 0), (53.25, .9), (55.2, .8), (56, 0))
ga = env((0, .5), (4, .7), (10, .95), (13, .95), (13.2, .8), (15.45, .75), (15.5, 0), (15.98, 0), (16, .9), (59.93, .9), (60, 0)); gb = env((0, 0), (15.98, 0), (16, .95), (48, .95), (48.1, .8), (52, .95), (59.93, 1), (60, 0))
m = (a * (1 - wet) + al * wet * 1.25) * ga + (b * (1 - wet) + bl * wet * 1.2) * gb + w * env((59.99, 0), (60, 1.25), (69.5, 1.15), (71.9, 0))
# трейлерные удары и нарастания
def add(o, at, x, g): i = int(at * SR); j = max(0, i); x = x[j - i:][:N - j]; o[j:j + len(x)] += x * g
def boom(d=1.6):
    u = np.arange(int(d * SR)) / SR; f = 34 + 70 * np.exp(-u * 9); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 2.6); nz = sosfilt(butter(2, 900, fs=SR, output='sos'), rng.standard_normal(len(u))) * np.exp(-u * 11) * .9; return np.repeat(np.tanh((s * 1.2 + nz) * 1.3)[:, None], 2, 1).astype(np.float32)
def rise(d):
    n = int(d * SR); u = np.arange(n) / n; z = rng.standard_normal((n, 2)); o = np.zeros((n, 2)); fs_ = np.geomspace(400, 7000, 9)
    for i, f in enumerate(fs_): bp = sosfilt(butter(2, [f * .8, min(f * 1.25, 22000)], 'band', fs=SR, output='sos'), z, axis=0); o += bp * np.exp(-((u * 8 - i) / 1.1) ** 2)[:, None]
    return (o * (u ** 2.2)[:, None] * 1.1).astype(np.float32)
fx = np.zeros((N, 2), np.float32)
for q, g in [(4, .3), (8, .45), (16, .85), (28, .6), (36, .8), (48, .75), (56, .85), (60, .6), (64, .7)]: add(fx, B(q), boom(), g * .6)
for q, d, g in [(8, 1.2, .25), (13, 1.0, .2), (28, .85, .3), (36, 1.3, .4), (48, 1.3, .4), (56, 1.9, .5), (60, .85, .3)]: add(fx, B(q) - d, rise(d), g * .5)
# приглушение под реплики и удары
def follow(x, at, rl): e = np.abs(x).max(1); k = 480; e = e[:len(e) // k * k].reshape(-1, k).max(1); o = np.zeros_like(e); c = 0
def duck(x, th, amt, rl):
    k = 480; e = np.abs(x).max(1); e = np.pad(e, (0, -len(e) % k)).reshape(-1, k).max(1); o = np.zeros(len(e)); c = 0.
    for i, v in enumerate(e): z = min(1., v / th); c = max(z, c - k / SR / rl); o[i] = c
    o = np.convolve(np.pad(o, 3, 'edge'), np.ones(7) / 7, 'valid'); return (1 - amt * np.interp(t, np.arange(len(o)) * k / SR, o)).astype(np.float32)[:, None]
vv = vo - vo.mean(0); vv[np.abs(vv).max(1) < .012] *= 1; rm_ = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
P_, G_ = [], []
for k, (f0, n, bb) in AT.items():
    i, j = int(f0 / 30 * SR), int((f0 + n) / 30 * SR); tg = -27 if bb < 16 else -25 if k in ('gorod', 'outro') else -18.5; g = float(np.clip(10 ** ((tg - rm_(sfx[i:j])) / 20), .7, 3.6)); P_ += [f0 / 30 + .02, (f0 + n) / 30 - .02]; G_ += [g, g]
sfx = sfx * np.interp(t, P_, G_).astype(np.float32)[:, None]; sfx = np.tanh(sfx * 1.15) / 1.05
dv = duck(np.where(np.abs(vo) > .03, vo, 0), .12, .58, .35); ds = duck(np.where(np.abs(sfx) > .2, sfx, 0), .7, .22, .25)
M, X, V, F = m * .66 * dv * ds, sfx * .9 * (1 - (1 - dv) * .8), vo * 1.15, fx
o = M + X + V + F; o *= env((0, 0), (.35, 1), (70.4, 1), (71.95, 0)); rms = lambda x, i, j: 20 * np.log10(np.sqrt((x[int(i * SR):int(j * SR)] ** 2).mean()) + 1e-9)
bp = lambda x: sosfilt(butter(2, [350, 3500], 'band', fs=SR, output='sos'), x, axis=0)
Mb, Xb, Vb = bp(M + F), bp(X), bp(V)
for v in VO: i = B(v[0]); print(v[1], v[2], 'голос над остальным, дБ', round(rms(Vb, i, i + 1.2) - rms(Mb + Xb, i, i + 1.2), 1))
for k, (f0, n, _) in AT.items(): print(k.ljust(7), 'музыка %5.1f эффекты %5.1f' % (rms(M, f0 / 30, (f0 + n) / 30), rms(X, f0 / 30, (f0 + n) / 30)), end=' | ')
o = np.tanh(o * 1.05) if np.abs(o).max() > 1.6 else o; pk = np.abs(o).max(); print('\nпик', pk)
(o / max(1, pk / .98)).astype(np.float32).tofile('au/mix.f32')
I = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'au/mix.f32']; q = subprocess.run(['ffmpeg', '-hide_banner', *I, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(q[q.rindex('{'):]); print(j['input_i'], j['input_tp'], j['input_lra'])
g = -14 - float(j['input_i']); subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-af', f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=0", '-ar', str(SR), '-c:a', 'aac', '-b:a', '256k', 'mix.m4a'], check=True)
print([l.strip() for l in subprocess.run(['ffmpeg', '-hide_banner', '-i', 'mix.m4a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines()[-14:] if 'I:' in l or 'Peak:' in l or 'LRA:' in l])

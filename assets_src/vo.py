"""Режет записи пачек (у каждой две версии: klaus_1.mp3 и klaus_1b.mp3) на реплики и собирает по одному файлу на героя. python3 vo.py <папка с klaus_1.mp3 ...> <пачки.json> <куда>"""
import sys, json, subprocess, os, hashlib, numpy as np
src, bj, out = sys.argv[1:4]; SR = 44100; B = json.load(open(bj)); os.makedirs(out, exist_ok=True)
FX = {'klaus': 'highpass=f=60,equalizer=f=120:t=q:w=1:g=2',
      'sneg': 'highpass=f=150,chorus=0.7:0.6:11|17:0.28|0.22:0.5|0.8:1.2|1.7,equalizer=f=3200:t=q:w=1:g=2.5',   # лёгкий механический призвук
      'nut': 'highpass=f=110,aecho=0.8:0.5:7|13:0.32|0.2,equalizer=f=900:t=q:w=1.2:g=3'}                          # пустая деревянная коробка
def dec(f, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def cuts(a, L):
    H = SR // 100; e = np.sqrt(np.convolve(np.add.reduceat(a * a, range(0, len(a), H)) / H, np.ones(3) / 3, 'same')); th = max(e.max() * .025, 1e-4); on = e > th; g = []; i = 0; n = len(on)
    while i < n:
        if on[i]: i += 1; continue
        j = i
        while j < n and not on[j]: j += 1
        g.append((i, j)); i = j
    s = g.pop(0)[1] if g and g[0][0] == 0 else 0; t = g.pop()[0] if g and g[-1][1] == n else n; g = [q for q in g if q[1] - q[0] >= 12]
    W = np.array([len(x[2]) + 5 for x in L], float); sp = (t - s - sum(sorted((b - a_ for a_, b in g), reverse=True)[:len(L) - 1])) / W.sum(); m = len(L); G = [(s, s)] + g + [(t, t)]; N = len(G)
    if len(g) < m - 1: raise SystemExit(f'мало пауз: {len(g)} на {m}')
    C = np.full((m + 1, N), 1e9); P = np.zeros((m + 1, N), int); C[0][0] = 0
    for k in range(1, m + 1):
        for j in range(k, N):
            if (j == N - 1) != (k == m): continue
            for q in range(k - 1, j):
                if C[k - 1][q] > 1e8: continue
                d = G[j][0] - G[q][1]; c = C[k - 1][q] + 1.1 * np.log(max(d, 5) / (W[k - 1] * sp)) ** 2 - (0 if j == N - 1 else 1.4 * np.log((G[j][1] - G[j][0]) / 30))
                if c < C[k][j]: C[k][j] = c; P[k][j] = q
    R = []; j = N - 1
    for k in range(m, 0, -1): q = P[k][j]; R.append((max(0, G[q][1] - 3), min(n, G[j][0] + 9), round(float(np.log((G[j][0] - G[q][1]) / (W[k - 1] * sp))), 2))); j = q
    return [(x * H, y * H, z) for x, y, z in R[::-1]]
ix = {}
for h in dict.fromkeys(b['h'] for b in B):
    pos = .08; parts = [np.zeros(int(.08 * SR), np.float32)]; o = {'s': {}, 'talk': {}}
    for b in (b for b in B if b['h'] == h):
      F = [f'{src}/{b["id"]}{x}.mp3' for x in ('', 'b') if os.path.exists(f'{src}/{b["id"]}{x}.mp3')]
      if not F: print('нет', b['id'])
      for f in F:
        raw = dec(f)
        for (k, i, t), (x, y, z) in zip(b['L'], cuts(raw, b['L'])):
            c = raw[x:y]; c.tofile('/tmp/vo_c.f32'); p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/vo_c.f32', '-af', FX[h], '-f', 'f32le', '-'], capture_output=True, check=True); c = np.frombuffer(p.stdout, np.float32).copy()
            hot = np.abs(c) > .02 * np.abs(c).max(); rms = np.sqrt((c[hot] ** 2).mean()); c *= .16 / rms; c = np.tanh(c * 1.05) * .95; f0 = min(len(c) // 3, SR // 100); c[:f0 // 3] *= np.linspace(0, 1, f0 // 3); c[-f0 * 3:] *= np.linspace(1, 0, len(c[-f0 * 3:])); d = len(c) / SR
            (o['talk'].setdefault(i, []).append([round(pos, 3), round(d, 3)]) if k == 'talk' else o['s'].setdefault(k, []).append([round(pos, 3), round(d, 3)])); parts += [c.astype(np.float32), np.zeros(int(.12 * SR), np.float32)]; pos += d + int(.12 * SR) / SR
            if abs(z) > .75: print('? длина', os.path.basename(f), k, i, t, round(d, 2))
    a = np.concatenate(parts); a.tofile('/tmp/vo_a.f32'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/vo_a.f32', '-ar', '24000', '-b:a', '56k', f'{out}/{h}.mp3'], check=True)
    o['v'] = hashlib.md5(open(f'{out}/{h}.mp3', 'rb').read()).hexdigest()[:6]; ix[h] = o; print(h, round(pos, 1), 'с', os.path.getsize(f'{out}/{h}.mp3') // 1024, 'КБ', sum(map(len, o['s'].values())), len(o['talk']))
json.dump(ix, open(f'{out}/vo.json', 'w'), separators=(',', ':'))

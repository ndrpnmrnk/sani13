# Громкость реплик: меряет каждую фразу по-слуховому (фильтр K, тихие паузы не считаются) и пишет в vo.json третьим числом, во сколько раз её усилить
import json, subprocess, sys, numpy as np
from scipy.signal import lfilter
D = 'public/assets/vo/'; J = json.load(open(D + 'vo.json')); SR = 48000
B1, A1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; B2, A2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
def loud(x):
    y = lfilter(B2, A2, lfilter(B1, A1, x)); n = 1200; k = max(1, len(y) // n); p = np.array([np.mean(y[i * n:(i + 1) * n] ** 2) for i in range(k)]) + 1e-12; p = p[p > p.max() * .02]; return 10 * np.log10(np.mean(p)) - .691
rows = []
for h in J:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', D + h + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; x = np.frombuffer(raw, np.float32)
    for grp in ('s', 'talk'):
        for k, L in (J[h].get(grp) or {}).items():
            for q in L: c = x[int(q[0] * SR):int((q[0] + q[1]) * SR)]; rows.append((h, grp, k, q, loud(c), float(np.abs(c).max())))
T = -19.
for h, grp, k, q, l, pk in rows: g = 10 ** ((T - l) / 20); q[2:] = [round(float(np.clip(min(g, 1.35 / max(pk, .01)), .25, 5)), 2)]
json.dump(J, open(D + 'vo.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for h in J: a = [r[4] for r in rows if r[0] == h and r[1] == 's' and r[2] not in ('swing', 'hurt')]; b = [r[4] for r in rows if r[0] == h and r[1] == 'talk']; g = [r[4] + 20 * np.log10(r[3][2]) for r in rows if r[0] == h]; print(h.ljust(7), 'реплики %.1f' % np.mean(a), 'разговор %.1f' % (np.mean(b) if b else 0), 'разброс %.1f..%.1f' % (min(a), max(a)), '→ %.1f..%.1f' % (min(g), max(g)))

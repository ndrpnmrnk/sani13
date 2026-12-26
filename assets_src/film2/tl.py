# монтажный лист второго трейлера: сцена -> доли «В пещере горного короля»
import sys; sys.path.insert(0,'/tmp/f2'); from tempo import T, END, LG, LEN
FPS = 30
CUT = [('depo',0,12),('poezd',12,32),('abor',32,48),('vor',48,64),('belt',64,76),('cart',76,84),('most',84,90),('ryn',90,96),
 ('don',96,100),('metel',100,104),('kukl',104,108),('clock',108,111),('stag',111,114),('rival',114,118),('gus',118,121),('ryb',121,124),('vagon',124,128),
 ('posl',128,136),('kl',136,138),('ba',138,140),('lu',140,141),('kr',141,142),('gl',142,143),('mu',143,144),('final',144,None)]
AT = {}
for k, a, b in CUT: f0 = round(T(a)*FPS); f1 = round(T(b)*FPS) if b else round(LEN*FPS); AT[k] = (f0, f1-f0, a)
TOTAL = f1
if __name__ == '__main__': print(TOTAL, TOTAL/FPS); print({k: (v[1], round(v[1]/30,2)) for k, v in AT.items()})

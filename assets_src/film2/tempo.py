# темп трейлера: доли -> секунды. Как у Грига, всё время разгоняется
import numpy as np
SEC = [(0,32,112,122),(32,64,128,142),(64,96,148,158),(96,128,162,174),(128,146,170,170)]
STAR, LOGO, TAIL = 2.35, 7.4, 0   # сцена со звездой и заставка, секунды
def bpm(b):
    for a,c,x,y in SEC:
        if b < c: return x+(y-x)*(b-a)/(c-a)
    return 170
_g = np.arange(0,400,.01); _t = np.concatenate([[0],np.cumsum([60/bpm(b)*.01 for b in _g])])
def T(b): return float(np.interp(b,np.arange(len(_t))*.01,_t))
END = T(144)            # последний удар
LG = END + STAR + .55   # заставка
LEN = LG + LOGO
if __name__=='__main__': print([round(T(b),2) for b in (0,32,64,96,128,144)], round(LG,2), round(LEN,2))

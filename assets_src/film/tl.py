# монтажный лист: сцена и длина в тактах «Щедрика» (такт = 3 доли при 208 в минуту)
BAR = 3 * 60 / 208; FPS = 30
CUT = [('star',4),('hub',4),('loco',2),('ride',3),('eyes',3),
 ('klaus',2),('sneg',1),('nut',2),('luch',1),('glob',1),('samo',1),('kramp',1),('baron',2),('topt',1),
 ('cart',2),('sled',1),('abor',2),('elka',1),('most',2),
 ('don',1),('stag',1.5),('clock',1),('table',1.5),('pups',1.5),('kukl',1.5),('rival',1.5),('vagon',2),('hlop',.5),
 ('arson',3),('lavina',2),('last',3),
 ('princ',.5),('murka',.5),('piro',.5),('metel',.5),('matr',.5),('pes',.5),('sharm',.5),('mihal',.5),
 ('gorod',4),('outro',8)]
AT, b = {}, 0
for k, n in CUT: f0, f1 = round(b * BAR * FPS), round((b + n) * BAR * FPS); AT[k] = (f0, f1 - f0, b); b += n
TOTAL = f1
if __name__ == '__main__': print(b, TOTAL, TOTAL / FPS); print({k: v[:2] for k, v in AT.items()})

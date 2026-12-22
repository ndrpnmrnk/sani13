import sys,cv2,numpy as np,os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'preview'); r=[]
for n in sys.argv[2:]: r.append(np.vstack([cv2.imread(f'{d}/{n}_{i}.png') for i in (0,1)]))
c=int(sys.argv[1]); rows=[r[i:i+c] for i in range(0,len(r),c)]
rows=[np.hstack(x+[np.zeros_like(r[0])]*(c-len(x))) for x in rows]; cv2.imwrite('/tmp/sheet.jpg',np.vstack(rows))

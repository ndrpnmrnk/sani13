import sys, os
from PIL import Image
# имена кадров; ?z — вырезать центр крупно
f = sys.argv[1:]; z = '-z' in f; f = [x for x in f if x != '-z']; c = 3 if z else 2; r = (len(f) + c - 1) // c; w, h = (640, 460) if z else (960, 540); W = Image.new('RGB', (w * c, h * r))
for i, n in enumerate(f):
    m = Image.open(f'/tmp/s/{n}.jpg'); m = m.crop((400, 170, 880, 515)).resize((w, h), Image.LANCZOS) if z else m.resize((w, h), Image.LANCZOS); W.paste(m, (i % c * w, i // c * h))
W.save('/tmp/s/sheet.jpg', quality=88)

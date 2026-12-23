import sys
from PIL import Image
out, a, b, c, d = sys.argv[1:6]
W, H, dx, dy = 1536, 1024, 114, 411
im = Image.new('RGB', (W, H))
for f, x, y in ((a, 0, 0), (b, dx, 0), (c, 0, dy), (d, dx, dy)):
    t = Image.open(f).convert('RGB'); assert t.size == (1422, 613), t.size
    im.paste(t, (x, y))
im.save(out)

# Arma assets/ui/pildora_anuncio.png (botón verde cosido de «Duplica») estirando el botón «Siguiente» (assets/ui/res_siguiente.png) sin el triángulo.
# Uso: python3 pildora_anuncio.py assets/ui/res_siguiente.png /tmp/p860.png 860   (luego se achica a 660×102)
import sys
from PIL import Image
src, out, W = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('RGBA'); H = im.height
L = im.crop((0, 0, 62, H)); R = im.crop((im.width - 62, 0, im.width, H))
strip = im.crop((62, 0, 188, H)); sw = strip.width; ov = 16
c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
mid_w = W - 124
x = 62
mask = Image.linear_gradient('L').rotate(90).resize((ov, H))  # left->right 0..255 ?
first = True
while x < 62 + mid_w:
    t = strip
    if first:
        c.paste(t, (x, 0)); first = False
    else:
        # crossfade first ov pixels
        base = c.crop((x, 0, x + ov, H))
        blend = Image.composite(t.crop((0, 0, ov, H)), base, mask)
        c.paste(t, (x, 0)); c.paste(blend, (x, 0))
    x += sw - ov
c = c.crop((0, 0, W, H)) if False else c
cc = Image.new('RGBA', (W, H), (0, 0, 0, 0))
cc.paste(c.crop((0, 0, W - 62, H)), (0, 0))
cc.paste(L, (0, 0)); cc.paste(R, (W - 62, 0))
cc.save(out)

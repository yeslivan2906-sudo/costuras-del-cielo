# Mapa del Capítulo III «taller de costura» de Yesli (15 dic 2026): fondo 720×1280 y centros de sus 12 parches.
# Uso: python3 herramientas/mapa_capitulo/preparar_mapa3_costura.py
import sys, numpy as np
from PIL import Image
from scipy import ndimage
R = 'herramientas/mapa_capitulo/fuentes/mapa_capitulo3_costura.png'
im = Image.open(R).convert('RGB'); W0, H0 = im.size
im.resize((720, 1280), Image.LANCZOS).save('assets/menus/mapa_capitulo3_costura.jpg', quality=88, optimize=True)
a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = (r > 225) & (g > 195) & (b > 140) & (b < 215) & (r - b > 30)
m = ndimage.binary_opening(m, iterations=2)
lab, n = ndimage.label(m)
out = []
for i, sl in enumerate(ndimage.find_objects(lab)):
    ys, xs = sl; h = ys.stop - ys.start; w = xs.stop - xs.start
    area = (lab[sl] == i + 1).sum()
    if 80 < w < 170 and 80 < h < 170 and 0.7 < w / h < 1.4 and area > 0.6 * w * h * 0.785:
        cy, cx = ndimage.center_of_mass(lab == i + 1)
        out.append((cx * 360 / W0, cy * 640 / H0, w * 360 / W0))
for o in sorted(out, key=lambda o: -o[1]): print('%.0f %.0f d=%.0f' % o)
print(len(out))

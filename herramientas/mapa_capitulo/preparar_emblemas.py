"""Emblemas bordados de Yesli para las paradas de los mapas de los capítulos II (bosque) y III (ruinas), sobre magenta.
Uso: python3 -I herramientas/mapa_capitulo/preparar_emblemas.py"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets', 'interfaz2')
src = np.array(Image.open(os.path.join(D, 'fuentes', 'emblemas_cap2_cap3.png')).convert('RGB')).astype(float); W = src.shape[1]
for nom, (x0, x1) in {'emblema_2': (0, W // 2), 'emblema_3': (W // 2, W)}.items():
    a = src[:, x0:x1].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    lab, n = ndimage.label(al < 0.5); borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    con = ndimage.binary_dilation(np.isin(lab, list(borde)), iterations=2); al = np.where(con, al, 1.0)
    spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
    o = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA'); o = o.crop(o.getbbox()); o.thumbnail((360, 360), Image.LANCZOS)
    o.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, nom + '.png'), optimize=True); print(nom, o.size)

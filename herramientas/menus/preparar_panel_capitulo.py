"""Panel de Yesli para ABRIR UN CAPÍTULO (fuentes/panel_capitulo.png, fondo morado oscuro de nubes) → assets/menus/panel_capitulo.png
Quita el fondo oscuro que rodea el marco (lo que es oscuro y toca el borde de la imagen) y suaviza el canto.
Uso: python3 -I herramientas/menus/preparar_panel_capitulo.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__))
a = np.array(Image.open(os.path.join(R, 'fuentes', 'panel_capitulo.png')).convert('RGB')).astype(float)
lum = a.mean(-1); oscuro = (lum < 92) & (a[..., 2] > a[..., 1])          # morado-azul oscuro del fondo
lab, _ = ndimage.label(oscuro)
borde = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
fondo = ndimage.binary_opening(np.isin(lab, list(borde)), iterations=1)
fondo = ndimage.binary_fill_holes(fondo) & ~ndimage.binary_fill_holes(~fondo)  # sin huecos sueltos
al = 1 - ndimage.gaussian_filter(fondo.astype(float), 1.2)
al = np.where(fondo, 0, al)
out = np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)
im = Image.fromarray(out, 'RGBA'); im = im.crop(im.getbbox())
im.save(os.path.join(R, '..', '..', 'assets', 'menus', 'panel_capitulo.png'), optimize=True); print(im.size)

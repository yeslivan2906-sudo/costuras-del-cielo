"""Botones del mapa del Capítulo I de Yesli (flecha, Recompensas, Apariencias, Misiones y Mapa del Mundo) recortados como
piezas sueltas, para usarlos iguales en los mapas de los capítulos II y III.  Uso: python3 -I herramientas/mapa_capitulo/preparar_botones_capitulo.py"""
import os
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets')
im = Image.open(os.path.join(A, 'menus', 'mapa_capitulo1.jpg')).convert('RGBA')
def pieza(box, formas, nombre):
    c = im.crop(box); m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m)
    for f in formas: (d.ellipse if f[0] == 'c' else d.rounded_rectangle)(f[1], fill=255, **({} if f[0] == 'c' else {'radius': f[2]}))
    import numpy as np
    from scipy import ndimage
    a = np.array(c).astype(int); cielo = (a[..., 2] > a[..., 1] + 25) & (a[..., 2] >= a[..., 0] - 10)   # cielo morado
    lab, n = ndimage.label(cielo | (np.array(m) == 0)); borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fuera = ndimage.binary_dilation(np.isin(lab, list(borde)), iterations=1)
    m = Image.fromarray(np.where(fuera, 0, 255).astype(np.uint8))
    c.putalpha(m.filter(ImageFilter.GaussianBlur(0.8))); c.save(os.path.join(A, 'interfaz2', nombre + '.png')); print(nombre, c.size)
pieza((12, 12, 102, 100), [('r', (3, 3, 87, 85), 18)], 'cap_volver')
for nom, y0 in [('cap_recompensas', 128), ('cap_apariencias', 256), ('cap_misiones', 384)]:
    pieza((6, y0, 146, y0 + 122), [('c', (14, 2, 126, 112)), ('r', (2, 74, 138, 120), 18)], nom)
pieza((548, 1086, 718, 1272), [('c', (4, 4, 166, 180))], 'cap_mapa_mundo')

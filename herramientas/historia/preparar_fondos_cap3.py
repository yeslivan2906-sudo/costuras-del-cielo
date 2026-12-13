"""Fondos de la historia del Capítulo III (dibujo de Yesli hecho con ChatGPT, 13 dic 2026) → assets/historia, sin redibujar:
  cap3_ruinas      ← fuentes/cap3/ruinas_fondo.png (1024 × 1536) → 853 × 1280 (las ruinas cosidas, con color; la cámara se mueve de lado)
  cap3_ruinas_gris ← la misma imagen, sin color y más oscura, con los faroles apagados (las ruinas antes de coserlas).
                     En la escena del final se ve encima y se desvanece: de gris a color (campo «antes»).
Las otras 3 piezas de la historia (mapa, puerta, encapuchado en la torre) se recortan con recortar_verde.py; ver LEEME.md.
Uso: python3 -I herramientas/historia/preparar_fondos_cap3.py"""
import os
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, 'fuentes', 'cap3'); OUT = os.path.join(D, '..', '..', 'assets', 'historia')
def guardar(im, nombre):
    dst = os.path.join(OUT, nombre + '.jpg'); im.convert('RGB').save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
    print(nombre, im.size, os.path.getsize(dst) // 1024, 'KB')
im = Image.open(os.path.join(F, 'ruinas_fondo.png')).convert('RGB')
im = im.resize((round(im.width * 1280 / im.height), 1280), Image.LANCZOS)
guardar(im, 'cap3_ruinas')
a = np.asarray(im).astype(float)
lum = a @ [0.299, 0.587, 0.114]
g = a * .2 + lum[..., None] * .8                       # casi sin color
g = g * .74 + np.array([4, 6, 16])                     # más oscura y un poco azulada (piedra fría)
FAROLES = [(158, 380, 80), (700, 575, 62), (781, 140, 40), (800, 196, 40)]   # faroles y ventanas que brillan (px de 853 × 1280)
yy, xx = np.mgrid[0:g.shape[0], 0:g.shape[1]]
for x, y, r in FAROLES:                                # se apagan: lo que brilla dentro del círculo baja mucho
    k = np.clip(1 - np.hypot(xx - x, yy - y) / r, 0, 1) ** .7
    g *= (1 - .6 * k * (lum / 255) ** 2)[..., None]
guardar(Image.fromarray(g.clip(0, 255).astype(np.uint8)), 'cap3_ruinas_gris')

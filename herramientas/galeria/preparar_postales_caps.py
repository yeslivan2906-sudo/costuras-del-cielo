"""POSTALES de los capítulos II a V (dibujadas en el ChatGPT de Yesli, sobre magenta, con el marco de las del Capítulo I).
Quita el magenta, separa cada postal (manchas grandes, en orden de lectura) y la guarda en WebP (calidad 90) a su tamaño (unos 490-580 px: nítida al verla en grande).
Uso: python3 -I herramientas/galeria/preparar_postales_caps.py <hoja.png> <nombre1> <nombre2> …
     (los nombres van en orden de lectura: fila por fila, de izquierda a derecha; p. ej. recuerdo_2-1 recuerdo_2-2 …)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', '..', 'assets', 'galeria')
ANCHO = int(__import__("os").environ.get("ANCHO", "0"))   # 0 = tamaño original (nítidas en grande); antes 232 como las del Cap. I
hoja, nombres = sys.argv[1], sys.argv[2:]
a = np.array(Image.open(hoja).convert('RGB')).astype(float)
d = np.sqrt((a[..., 0] - 255) ** 2 + a[..., 1] ** 2 + (a[..., 2] - 255) ** 2); al = ((d - 70) / 70).clip(0, 1)
c = a.copy(); m = al > 0
for ch in (0, 2): c[..., ch] = np.where(m, (a[..., ch] - 255 * (1 - al)) / np.maximum(al, 1e-3), a[..., ch])
c[..., 1] = np.where(m, a[..., 1] / np.maximum(al, 1e-3), a[..., 1])
rgba = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8)
lab, k = ndimage.label(ndimage.binary_opening(al > 0.5, iterations=2))
tam = ndimage.sum(np.ones_like(al), lab, range(1, k + 1)); grandes = [i + 1 for i in np.argsort(-tam)[:len(nombres)]]
cajas = []
for g in grandes:
    ys, xs = np.where(lab == g); cajas.append((ys.min(), xs.min(), ys.max() + 1, xs.max() + 1))
fila = np.median([b[2] - b[0] for b in cajas]) / 2
cajas.sort(key=lambda b: (round(b[0] / fila), b[1]))
for n, (y0, x0, y1, x1) in zip(nombres, cajas):
    # dentro de la postal todo queda opaco (La Fisura tiene brillos casi magenta que se volvían transparentes);
    # el magenta solo se quita en el borde de afuera
    lleno = ndimage.binary_fill_holes(lab[y0:y1, x0:x1] > 0); dentro = ndimage.binary_erosion(lleno, iterations=3)
    a_borde = np.where(ndimage.binary_dilation(lleno, iterations=3), al[y0:y1, x0:x1], 0)
    alfa = np.where(dentro, 1.0, a_borde)
    col = np.where(dentro[..., None], a[y0:y1, x0:x1], c[y0:y1, x0:x1]).clip(0, 255)
    im = Image.fromarray(np.dstack([col, alfa * 255]).astype(np.uint8))
    if ANCHO: im = im.resize((ANCHO, round(im.height * ANCHO / im.width)), Image.LANCZOS)
    salida = os.path.join(OUT, n + '.webp'); im.save(salida, 'WEBP', quality=90, method=6); print(n, (x0, y0, x1 - x0, y1 - y0), im.size)

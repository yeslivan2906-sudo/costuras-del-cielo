"""Quita de una hoja de sprites de Yesli las etiquetas («Quieto (6)», «Caminar (8)»…) y la tarjeta del retrato, para que
preparar_personaje.py solo vea los cuadros. Las etiquetas se encuentran solas: la mancha que pasa por x_etiqueta en cada fila.
Uso: python3 -I herramientas/personajes/limpiar_hoja.py <hoja.png> <salida.png> <x_etiqueta> <x_fin_retrato> <y1,y2,…>"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
src, dst, XE, XR, YS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
a = np.array(Image.open(src).convert('RGB')).astype(int)
mag = (a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70)
lab, _ = ndimage.label(~mag)
for y in map(int, YS.split(',')):
    k = lab[y, XE]; assert k, y
    ys, xs = np.nonzero(lab == k)
    a[ys.min() - 8:ys.max() + 9, xs.min() - 8:xs.max() + 4] = [255, 0, 255]
a[:, :XR] = [255, 0, 255]
Image.fromarray(a.astype(np.uint8)).save(dst)

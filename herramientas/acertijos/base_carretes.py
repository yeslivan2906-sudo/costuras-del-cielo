#!/usr/bin/env python3
"""Recorta la base de Los Carretes que dibujó Yesli (tres agujas sobre verde puro) y la deja lista para el juego.
Uso: python3 -I base_carretes.py <original.png> <salida.png>
Quita el verde (también el de los ojos de las agujas), sin tocar las hojas verde oliva, y alarga el cuerpo de las agujas
para que quepan 5 carretes. Medidas de la salida en la última línea (las usa miniCarretes)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); r, g, b = im[..., 0], im[..., 1], im[..., 2]
exc = g - np.maximum(r, b); puro = (exc > 150)
banda = nd.binary_dilation(puro, iterations=4)
a = np.where(banda, 1 - np.clip((exc - 12) / 215, 0, 1), 1.0); a[puro & (exc > 200)] = 0
F = im.copy(); q = np.maximum(a, .02)[..., None]; verde = np.array([0, 250, 0.])
F = np.where(banda[..., None], np.clip((im - (1 - a[..., None]) * verde) / q, 0, 255), im)
F[..., 1] = np.where(banda, np.minimum(F[..., 1], np.maximum(F[..., 0], F[..., 2])), F[..., 1])
lab, n = nd.label(a > .3); tam = nd.sum(a > .3, lab, range(1, n + 1)); a[(lab > 0) & ~np.isin(lab, 1 + np.flatnonzero(tam > 4000))] = 0
out = np.dstack([F, a * 255]).astype(np.uint8); H, W = a.shape; e = W / 1100
EXTRA = int(150 * e); y0, y1 = int(150 * e), int(436 * e)          # tramo liso de la aguja que se alarga
lienzo = Image.new('RGBA', (W, H + EXTRA)); I = Image.fromarray(out, 'RGBA')
cols = [(int(268 * e), int(368 * e)), (int(500 * e), int(600 * e)), (int(734 * e), int(834 * e))]
base = I.copy()
for x0, x1 in cols: base.paste((0, 0, 0, 0), (x0, 0, x1, y1))
lienzo.paste(base, (0, EXTRA))
for x0, x1 in cols:
    lienzo.paste(I.crop((x0, 0, x1, y0)), (x0, 0)); lienzo.paste(I.crop((x0, y0, x1, y1)).resize((x1 - x0, y1 - y0 + EXTRA), Image.LANCZOS), (x0, y0))
bb = lienzo.getbbox(); lienzo = lienzo.crop(bb); k = 720 / lienzo.width; fin = lienzo.resize((720, round(lienzo.height * k)), Image.LANCZOS); fin.save(sys.argv[2], optimize=True)
f = lambda x, y: (round((x * e - bb[0]) * k, 1), round((y * e - bb[1]) * k, 1))
print(fin.size, 'agujas x', [f(c, 0)[0] for c in (317, 550, 782)], 'cojín y', round((462 * e + EXTRA - bb[1]) * k, 1), 'ojo abajo y', f(0, 134)[1], 'ojo centro y', f(0, 90)[1])

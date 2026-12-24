"""Limpia los dibujos de las agujas (assets/taller/aguja_*.png): quita la raya blanca de abajo y la sombra morada que quedó del
fondo magenta al recortarlas (24 dic 2026). Solo borra lo que toca el borde transparente; el dibujo queda igual.
Uso: python3 -I herramientas/taller/limpiar_agujas.py"""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'taller')
for f in sorted(glob.glob(os.path.join(D, 'aguja_*.png'))):
    n = os.path.basename(f)[6:-4]
    if n not in 'agua estelar flor fuego hielo luna rayo sol sombra viento'.split(): continue
    a = np.array(Image.open(f).convert('RGBA')).astype(int); R, G, B, A = [a[..., k] for k in range(4)]; H = a.shape[0]
    blanca = (A > 0) & (np.arange(H)[:, None] >= H - 5) & (np.minimum(np.minimum(R, G), B) > 150)     # raya blanca
    if n == 'fuego': blanca |= (A > 0) & (np.arange(H)[:, None] < 4)
    a[blanca, 3] = 0; A = a[..., 3]
    # sombra: morado magenta sin verde, conectado con lo transparente
    s = (A > 0) & (G < 62) & (R > 60) & (B > 60) & (np.abs(R - B) < 75) & (np.minimum(R, B) - G > 45)
    if n == 'sombra': s &= (np.minimum(R, B) > 95)
    fuera = ndimage.binary_dilation(A < 30, iterations=1); lab, k = ndimage.label(s | (A < 30)); ok = np.unique(lab[(A < 30)]); m = s & np.isin(lab, ok)
    if n in ('luna', 'estelar'): m &= ndimage.binary_dilation(A < 30, iterations=4 if n == 'luna' else 7)
    a[m, 3] = 0
    lab, k = ndimage.label(a[..., 3] > 30); t = ndimage.sum(a[..., 3] > 30, lab, range(1, k + 1))
    ob = ndimage.find_objects(lab)
    for i in range(k):
        if t[i] < 7 or (ob[i][0].start >= H - 7 and ob[i][1].stop - ob[i][1].start > 6 and ob[i][1].start > 12): a[lab == i + 1, 3] = 0   # puntitos y restos de la raya
    Image.fromarray(a.astype(np.uint8)).save(f); print(n, int(blanca.sum()), int(m.sum()))

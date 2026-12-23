"""Corta N agujas de una hoja con fondo verde #00FF00 → PNG transparentes (alto máx 220, como assets/taller/aguja_*.png).
Fondo = el verde conectado al borde (así el verde de un lazo, encerrado por su contorno, se queda).
Agujas pegadas se separan con semillas (la figura encogida) y cada píxel va a la semilla más cercana.
Uso: python3 -I cortar_agujas.py hoja.png dir_salida id1 id2 ... (de izquierda a derecha)"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
hoja, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
a = np.array(Image.open(hoja).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
verde = g - np.maximum(r, b)
cand = verde > 50
lb, nb = ndimage.label(cand)
borde = set(np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])) - {0}
# bolsillos de fondo encerrados (entre antenas, dentro de lazos): verde casi puro
mv = ndimage.mean(verde, lb, range(1, nb + 1)); mg = ndimage.mean(g, lb, range(1, nb + 1))
cnt = ndimage.sum(cand, lb, range(1, nb + 1))
borde |= {j + 1 for j in range(nb) if (mv[j] > 130 and mg[j] > 205) or (cnt[j] < 1500 and mv[j] > 90)}
fondo = np.isin(lb, list(borde))
fondo = ndimage.binary_dilation(fondo, iterations=1) & (verde > 25)      # el halo del borde también
al = np.where(fondo, np.clip(1 - (verde - 25) / 90, 0, 1), 1.0)
c = a.copy(); m = fondo & (al > 0); c[..., 1] = np.where(m, np.minimum(g, np.maximum(r, b) + 10), g)
fig = al > 0.5
sem = ndimage.binary_erosion(fig, iterations=8)
ls, ns = ndimage.label(sem); ts = ndimage.sum(sem, ls, range(1, ns + 1))
top = list(np.argsort(ts)[::-1][:len(ids)] + 1)
cxs = ndimage.center_of_mass(sem, ls, top); top = [t for _, t in sorted(zip([p[1] for p in cxs], top))]
seeds = np.isin(ls, top)
_, (iy, ix) = ndimage.distance_transform_edt(~seeds, return_indices=True)
owner = ls[iy, ix]
dist = ndimage.distance_transform_edt(~seeds)
os.makedirs(out, exist_ok=True)
for k, pid in zip(top, ids):
    msk = (owner == k) & (dist < 90) & (al > 0)
    rgba = np.dstack([c.clip(0, 255), np.where(msk, al, 0) * 255]).astype(np.uint8)
    im = Image.fromarray(rgba); im = im.crop(im.getbbox()); im.thumbnail((220, 220), Image.LANCZOS)
    im.save(os.path.join(out, f'aguja_{pid}.png')); print(pid, im.size)

"""Recorta los dibujos de Yesli para la historia (fondo magenta) y los deja en assets/historia como .webp de 520 px de alto,
igual que los demás personajes de la historia. Sin redibujar nada: solo quita el magenta y su reflejo en los bordes.
  · Fondo seguro = color a menos de 22 del magenta medido en las esquinas (nada del dibujo se acerca tanto).
  · Borde = una franja de 4 px pegada al fondo: ahí el alfa sale de la distancia al magenta y el color se «desmezcla»
    (se le resta la parte de magenta), para que la capa morada o roja y el brillo amarillo no queden con aura rosada.
  · Dentro del dibujo todo queda opaco, aunque la capa morada se parezca al fondo.
Uso: python3 -I herramientas/historia/recortar_personajes.py <hoja.png> nombre1 [nombre2 …]
     (una hoja con varias poses en fila, de izquierda a derecha → una imagen por nombre)"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
HOJA, NOMBRES = sys.argv[1], sys.argv[2:]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'historia')
ALTO, FRANJA, CERCA, LEJOS = 520, 4, 22, 170
a = np.array(Image.open(HOJA).convert('RGB')).astype(float)
borde = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
M = np.median(borde, 0)                                   # el magenta real de esta hoja
d = np.sqrt(((a - M) ** 2).sum(-1))
fondo = d < CERCA
# los brillos rosados de la capucha se parecen al magenta: un charquito de «fondo» de menos de 150 px que no llega al
# borde de la hoja es parte del fieltro, no un agujero
lab0, k0 = ndimage.label(fondo); tam0 = ndimage.sum(fondo, lab0, range(1, k0 + 1))
toca = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]])))
media0 = ndimage.mean(d, lab0, range(1, k0 + 1))   # un hueco de verdad (entre carretes) es magenta puro: media < 10
fondo &= np.isin(lab0, [i + 1 for i in range(k0) if tam0[i] >= 150 or (i + 1) in toca or media0[i] < 10])
cerca = ndimage.binary_dilation(fondo, iterations=FRANJA) & ~fondo
al = np.where(fondo, 0.0, np.where(cerca, ((d - CERCA) / (LEJOS - CERCA)).clip(0, 1), 1.0))
c = a.copy()
m = cerca & (al > 0)
c[m] = ((a[m] - (1 - al[m, None]) * M) / al[m, None]).clip(0, 255)     # desmezclar el magenta del borde
# reflejo magenta que queda en el borde: rojo y azul a la vez muy por encima del verde → bajarlo al nivel del vecino
ex = np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 45
sp = cerca & (ex > 0)
c[sp, 0] -= ex[sp] * .8; c[sp, 2] -= ex[sp] * .8
# brillo dorado (el hilo de la pose que corta, sus chispas, los carretes): su halo se mezcla con el magenta y queda rosado.
# Ahí el color se toma del dorado de al lado y el alfa sale solo del verde (el magenta casi no tiene verde, el dorado sí).
dentro = (al >= 1) & ~cerca
w = ndimage.gaussian_filter(dentro.astype(float), 4) + 1e-6
vec = np.dstack([ndimage.gaussian_filter(a[..., i] * dentro, 4) / w for i in range(3)])
dorado = (vec[..., 1] - vec[..., 2] > 60) & (w > .05)
halo = ndimage.binary_dilation(fondo, iterations=10) & ~fondo & dorado & (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 30)
ag = ((a[..., 1] - M[1]) / np.maximum(vec[..., 1] - M[1], 1)).clip(0, 1)
al = np.where(halo, np.minimum(al, ag), al)
c[halo] = vec[halo]
print('halo dorado arreglado en', int(halo.sum()), 'px')
RGBA = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8)

# poses: columnas separadas por fondo
fig = al > .5
lab, k = ndimage.label(ndimage.binary_closing(fig, iterations=6))
tam = ndimage.sum(fig, lab, range(1, k + 1)); objs = ndimage.find_objects(lab)
grandes = sorted([i for i in range(k) if tam[i] > fig.sum() * .08], key=lambda i: objs[i][1].start)
assert len(grandes) == len(NOMBRES), f'hay {len(grandes)} poses y {len(NOMBRES)} nombres'
for nombre, i in zip(NOMBRES, grandes):
    sl = objs[i]; x0, x1 = sl[1].start, sl[1].stop
    # se quedan la pose y los trocitos que están dentro de su columna (chispas, hilo suelto)
    col = np.zeros_like(fig); col[:, x0:x1] = True
    piezas = [j for j in range(k) if (lab[objs[j]] == j + 1).any() and objs[j][1].start >= x0 - 40 and objs[j][1].stop <= x1 + 40 and tam[j] > 30]
    mask = np.isin(lab, [j + 1 for j in piezas])
    ys, xs = np.nonzero(mask); y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    im = RGBA[y0:y1, xa:xb].copy(); im[~mask[y0:y1, xa:xb], 3] = 0
    pad = 6; out = Image.new('RGBA', (im.shape[1] + 2 * pad, im.shape[0] + 2 * pad), (0, 0, 0, 0)); out.paste(Image.fromarray(im), (pad, pad))
    out = out.resize((round(out.width * ALTO / out.height), ALTO), Image.LANCZOS)
    dst = os.path.join(OUT, nombre + '.webp'); out.save(dst, 'WEBP', quality=88, method=6)
    print(nombre, out.size, os.path.getsize(dst) // 1024, 'KB')

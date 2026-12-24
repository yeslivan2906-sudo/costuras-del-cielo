#!/usr/bin/env python3
"""Recorta los cuatro dibujos de Yesli del 24 dic 2026 (sobre verde puro) para el reloj, el Telar, el patrón y los espejitos.
Uso: python3 -I dibujos_24dic.py <espejo.png> <aro.png> <simbolos.png> <reloj.png> <carpeta assets/acertijos>
Quita el verde (también el de los huecos de las manecillas) sin tocar las hojas, y corta cada pieza por separado."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
def quitar(ruta):
    im = np.asarray(Image.open(ruta).convert('RGB')).astype(float); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    exc = g - np.maximum(r, b); puro = exc > 150; banda = nd.binary_dilation(puro, iterations=4)
    a = np.where(banda, 1 - np.clip((exc - 12) / 215, 0, 1), 1.0); a[puro & (exc > 200)] = 0
    q = np.maximum(a, .02)[..., None]; F = np.where(banda[..., None], np.clip((im - (1 - a[..., None]) * np.array([0, 250, 0.])) / q, 0, 255), im)
    F[..., 1] = np.where(banda, np.minimum(F[..., 1], np.maximum(F[..., 0], F[..., 2])), F[..., 1])
    return np.dstack([F, a * 255]).astype(np.uint8)
def piezas(o, minimo=3000):
    lab, n = nd.label(o[..., 3] > 110); out = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        m = lab == i
        if m.sum() < minimo: continue
        z = nd.binary_dilation(m, iterations=2); p = o.copy(); p[..., 3] = np.where(z, p[..., 3], 0); im = Image.fromarray(p, 'RGBA'); bb = im.getbbox(); out.append((bb, im.crop(bb)))
    return out
def guarda(im, nom, lado): k = lado / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); im.save(f'{D}/{nom}.png', optimize=True); print(nom, im.size); return im
E_, A_, S_, R_, D = sys.argv[1:6]
# espejito: enderezado para que el mango quede justo en diagonal (el juego lo voltea para la otra diagonal)
e = piezas(quitar(E_))[0][1]; a = np.asarray(e)[..., 3] > 128; ys, xs = np.nonzero(a); w, v = np.linalg.eigh(np.cov(np.vstack([xs, -ys]))); ax = v[:, 1]; ang = np.degrees(np.arctan2(ax[1], ax[0])) % 180; print('ángulo', ang)
e = e.rotate(45 - ang, expand=True, resample=Image.BICUBIC); guarda(e.crop(e.getbbox()), 'espejo_deflector', 160)
guarda(piezas(quitar(A_))[0][1], 'patron_aro', 640)
P = sorted(piezas(quitar(S_)), key=lambda q: (q[0][1] > 300, q[0][0])); assert len(P) == 5, len(P)
for (bb, im), n in zip(P, ['luna', 'sol', 'nube', 'hoja', 'carrete']): guarda(im, 'telar_' + n, 190)
P = sorted(piezas(quitar(R_)), key=lambda q: q[0][0]); assert len(P) == 3, len(P)
guarda(P[0][1], 'reloj_fieltro', 480)
for (bb, im), n in zip(P[1:], ['corta', 'larga']):
    im = im.rotate(-90, expand=True)                       # acostada, punta a la derecha
    al = np.asarray(im)[..., 3] < 60; lab, k = nd.label(al); c = [(m := lab == i).sum() for i in range(1, k + 1)]
    borde = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); hue = [i for i in range(1, k + 1) if i not in borde and c[i - 1] > 60]; cy, cx = nd.center_of_mass(lab == hue[0]); print(n, 'hueco', len(hue), round(cx / im.width, 4), round(cy / im.height, 4), 'diámetro/ancho', round(2 * (c[hue[0] - 1] / 3.1416) ** .5 / im.width, 3)); guarda(im, 'manecilla_fieltro_' + n, 360)
# el botón del centro de la esfera, aparte: va encima de las manecillas
f = Image.open(f'{D}/reloj_fieltro.png'); c = np.asarray(f)[205:270, 205:275].astype(int); m = (c[..., 0] - c[..., 2] > 90); ys, xs = np.nonzero(m); cx, cy, r = 205 + (xs.min() + xs.max()) / 2, 205 + (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2 + 1
yy, xx = np.mgrid[0:480, 0:480]; al = np.clip(r + .5 - np.hypot(xx - cx, yy - cy), 0, 1); q = np.asarray(f).copy(); q[..., 3] = (q[..., 3] * al).astype(np.uint8); b = Image.fromarray(q, 'RGBA'); b.crop(b.getbbox()).save(f'{D}/reloj_boton.png'); print('botón', cx, cy, r)

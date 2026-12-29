"""Retos del Bosque de Papel (Cap. II, 29 dic 2026): recorta la hoja que Yesli hizo en su ChatGPT sobre verde
(herramientas/cap2/fuentes/retos_bosque_chatgpt.png) y deja en assets/bosque2: raiz_cabeza, raiz_tallo, arbol_camina1..4,
refugio, luciernaga1..2, gota, liana (tramo que se repite) y liana_hoja. Solo quita el verde (mismo método que
herramientas/historia/recortar_verde.py); no redibuja nada. Escribe en index.html RAIZ_ARTE y ARBOL_ARTE (dónde está el
techo de la raíz y dónde termina la copa en sus dibujos).
Uso: python3 -I herramientas/cap2/retos_bosque.py"""
import os, re, json
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
HOJA = os.path.join(R, 'herramientas', 'cap2', 'fuentes', 'retos_bosque_chatgpt.png')
OUT = os.path.join(R, 'assets', 'bosque2')
FRANJA, CERCA, LEJOS = 4, 60, 200
a = np.array(Image.open(HOJA).convert('RGB')).astype(float)
borde = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
M = np.median(borde[(borde[:, 1] > 150) & (borde[:, 0] < 90) & (borde[:, 2] < 90)], 0)
d = np.sqrt(((a - M) ** 2).sum(-1)); gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
fondo = (d < CERCA) | ((gx > 150) & (a[..., 1] > 170))
lab0, k0 = ndimage.label(fondo)
toca = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))) - {0}
tam0 = ndimage.sum(fondo, lab0, range(1, k0 + 1)); media0 = ndimage.mean(d, lab0, range(1, k0 + 1))
fondo = np.isin(lab0, [i + 1 for i in range(k0) if (i + 1) in toca or tam0[i] > 400 or media0[i] < 35])
cerca = ndimage.binary_dilation(fondo, iterations=FRANJA) & ~fondo
al = np.where(fondo, 0.0, np.where(cerca, ((d - CERCA) / (LEJOS - CERCA)).clip(0, 1), 1.0))
c = a.copy(); m = cerca & (al > 0)
c[m] = ((a[m] - (1 - al[m, None]) * M) / al[m, None]).clip(0, 255)
ex = c[..., 1] - np.maximum(c[..., 0], c[..., 2]) - 20; sp = cerca & (ex > 0); c[sp, 1] -= ex[sp]
RGBA = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8)
fig = al > .5
lab, k = ndimage.label(ndimage.binary_dilation(fig, iterations=8))   # las alas y el tallo pegados a su pieza
cajas = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 1500]
arriba = sorted([s for s in cajas if (s[0].start + s[0].stop) / 2 < 512], key=lambda s: s[1].start)
abajo = sorted([s for s in cajas if (s[0].start + s[0].stop) / 2 >= 512], key=lambda s: s[1].start)
print('piezas arriba', len(arriba), 'abajo', len(abajo))
assert len(arriba) == 5 and len(abajo) == 6, (len(arriba), len(abajo))
def pieza(sl):
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    im = RGBA[y0:y1, x0:x1].copy(); f = fig[y0:y1, x0:x1]; ys, xs = np.nonzero(f)
    im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return Image.fromarray(im)
def guardar(im, nombre, ancho):
    im = im.resize((ancho, max(1, round(im.height * ancho / im.width))), Image.LANCZOS); im.save(os.path.join(OUT, nombre + '.png')); return im
# raíz: cabeza = la copa de hojas plana; tallo = el tronco con sus raíces de pie (se estira hasta el suelo)
raiz = pieza(arriba[0]); A = np.array(raiz)[..., 3] > 128
anchos = A.sum(1); w0 = anchos.max(); corte = next(y for y in range(int(len(anchos) * 0.15), len(anchos)) if anchos[y] < w0 * 0.42)
cab = raiz.crop((0, 0, raiz.width, corte + 6)); tallo = raiz.crop((0, corte - 4, raiz.width, raiz.height))
ac = np.array(cab)[..., 3] > 128; techo = next(y for y in range(ac.shape[0]) if ac[y].sum() > ac.shape[1] * 0.55) / ac.shape[0]
cab = guardar(cab, 'raiz_cabeza', 220)
at = np.array(tallo)[..., 3] > 128; xs = np.nonzero(at[: at.shape[0] // 2].any(0))[0]   # el tallo, centrado en su tronco
tallo = guardar(tallo, 'raiz_tallo', 200)
# árbol caminante: 4 cuadros del mismo tamaño (alineados por los pies y centrados en el tronco)
cuadros = [pieza(s) for s in arriba[1:]]
Wc, Hc = max(q.width for q in cuadros), max(q.height for q in cuadros)
copa = []
for i, q in enumerate(cuadros):
    lienzo = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); lienzo.paste(q, ((Wc - q.width) // 2, Hc - q.height), q)
    ac = np.array(lienzo)[..., 3] > 128; copa.append(next(y for y in range(Hc) if ac[y].sum() > Wc * 0.5) / Hc)
    guardar(lienzo, 'arbol_camina%d' % (i + 1), 240)
guardar(pieza(abajo[0]), 'refugio', 360)
guardar(pieza(abajo[1]), 'luciernaga1', 90); guardar(pieza(abajo[2]), 'luciernaga2', 90)
guardar(pieza(abajo[3]), 'gota', 40)
# liana: el tramo central del tallo con sus hojitas (se repite hacia abajo)
li = pieza(abajo[4]); h = li.height; tramo = li.crop((0, int(h * 0.18), li.width, int(h * 0.18) + int(h * 0.42)))
guardar(tramo, 'liana', 96)
guardar(pieza(abajo[5]), 'liana_hoja', 120)
datos = {'techo': round(techo, 3), 'copa': round(float(np.median(copa)), 3)}
print('arte', datos)
P = os.path.join(R, 'index.html'); s = open(P, encoding='utf-8').read()
s2 = re.sub(r"const RAIZ_ARTE = \{[^}]*\}, ARBOL_ARTE = \{[^}]*\};", "const RAIZ_ARTE = { techo: %s }, ARBOL_ARTE = { copa: %s };" % (datos['techo'], datos['copa']), s, count=1)
assert s2 != s or 'techo: %s' % datos['techo'] in s; open(P, 'w', encoding='utf-8').write(s2)

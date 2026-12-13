"""Recorta las piezas de la historia que Yesli hizo sobre fondo VERDE (#00FF00) y las deja en assets/historia como .webp
(520 px de alto, como los demás personajes). Sin redibujar nada: solo quita el verde y su reflejo en los bordes.
Mismo método que recortar_personajes.py (que es para fondo magenta):
  · Fondo = color a menos de CERCA del verde medido en las esquinas Y conectado con el borde del recuadro
    (así las hojas verde-amarillas DENTRO del dibujo no se borran).
  · Borde = franja de 4 px pegada al fondo: el alfa sale de la distancia al verde y se le resta el verde («desmezclar»);
    el reflejo verde que queda (verde muy por encima de rojo y azul) se baja.
  · desvanecer: «izq», «der», «abajo» o varios con coma (izq,der); «sinverde» = la pieza no tiene nada verde: se quita todo reflejo verde → la rama que la hoja corta en seco en el borde del recuadro se apaga en degradé.
Uso: python3 -I herramientas/historia/recortar_verde.py <imagen.png> x0 y0 x1 y1 nombre [desvanecer]
     (x0 y0 x1 y1 = recuadro de la pieza dentro de la hoja, sin las líneas blancas que separan los recuadros)"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
HOJA, X0, Y0, X1, Y1, NOMBRE = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
DESV = sys.argv[7] if len(sys.argv) > 7 else ''
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'historia')
ALTO, FRANJA, CERCA, LEJOS = int(os.environ.get('ALTO', 520)), 4, 60, 200   # ALTO=… para piezas grandes (el mapa del Cap. III)
a = np.array(Image.open(HOJA).convert('RGB')).astype(float)[Y0:Y1, X0:X1]
borde = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
verdes = borde[(borde[:, 1] > 200) & (borde[:, 0] < 80) & (borde[:, 2] < 80)]
M = np.median(verdes, 0)                                  # el verde real de esta hoja
d = np.sqrt(((a - M) ** 2).sum(-1))
gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])        # cuánto domina el verde
fondo = (d < CERCA) | ((gx > 170) & (a[..., 1] > 200))
lab0, k0 = ndimage.label(fondo)
toca = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))) - {0}
tam0 = ndimage.sum(fondo, lab0, range(1, k0 + 1))
# fondo = lo conectado con el borde, o huecos grandes de verde puro (entre la capa y el palo, por ejemplo)
# o huecos chiquitos de verde PURO (entre mechones de pelo): las hojas verde-amarillas tienen la media lejos del verde
media0 = ndimage.mean(d, lab0, range(1, k0 + 1))
fondo = np.isin(lab0, [i + 1 for i in range(k0) if (i + 1) in toca or tam0[i] > 400 or media0[i] < 35])
cerca = ndimage.binary_dilation(fondo, iterations=FRANJA) & ~fondo
al = np.where(fondo, 0.0, np.where(cerca, ((d - CERCA) / (LEJOS - CERCA)).clip(0, 1), 1.0))
c = a.copy()
m = cerca & (al > 0)
c[m] = ((a[m] - (1 - al[m, None]) * M) / al[m, None]).clip(0, 255)     # desmezclar el verde del borde
ex = c[..., 1] - np.maximum(c[..., 0], c[..., 2]) - 20                  # reflejo verde que queda en el borde
sp = cerca & (ex > 0); c[sp, 1] -= ex[sp]
# mechones finos (pelo, plumas) mezclados con el verde, más adentro que la franja: verde muy por encima de rojo y azul
# → se baja el verde y se vuelven medio transparentes. Las hojas verde-amarillas del dibujo no llegan a tanto (gx < 70).
# «sinverde» (piezas sin nada verde en el dibujo, como Lumi en la grulla): se busca en toda la pieza y desde menos verde.
SV = 'sinverde' in DESV.split(','); UM = 35 if SV else 70
cerca2 = (~fondo) if SV else ndimage.binary_dilation(fondo, iterations=25) & ~fondo
gx2 = c[..., 1] - np.maximum(c[..., 0], c[..., 2])
pel = cerca2 & (gx2 > UM)
al[pel] *= (1 - ((gx2[pel] - UM) / 120)).clip(0, 1); c[pel, 1] = np.maximum(c[pel, 0], c[pel, 2])
print('mechones con verde arreglados:', int(pel.sum()), 'px')
RGBA = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8)
# la pieza: el trozo más grande y lo que flota cerca (la nubecita, las gotas de tinta, una hoja suelta)
fig = al > .5
lab, k = ndimage.label(fig); tam = ndimage.sum(fig, lab, range(1, k + 1))
mask = np.isin(lab, [i + 1 for i in range(k) if tam[i] > 120])
ys, xs = np.nonzero(mask); y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
im = RGBA[y0:y1, xa:xb].copy(); im[~mask[y0:y1, xa:xb], 3] = 0
if DESV.replace('sinverde', '').strip(','):   # la rama cortada en el borde del recuadro se apaga en degradé (18 % del ancho / 14 % del alto)
    D = DESV.split(','); w, h = im.shape[1], im.shape[0]; f = np.ones(w); n = int(w * .18); r = np.linspace(0, 1, n) ** 1.5
    if 'izq' in D: f[:n] = r
    if 'der' in D: f[-n:] = r[::-1]
    fy = np.ones(h); ny = int(h * .14)
    if 'abajo' in D: fy[-ny:] = np.linspace(0, 1, ny)[::-1] ** 1.5
    im[..., 3] = (im[..., 3] * f[None, :] * fy[:, None]).astype(np.uint8)
pad = 6; out = Image.new('RGBA', (im.shape[1] + 2 * pad, im.shape[0] + 2 * pad), (0, 0, 0, 0)); out.paste(Image.fromarray(im), (pad, pad))
out = out.resize((round(out.width * ALTO / out.height), ALTO), Image.LANCZOS)
dst = os.path.join(OUT, NOMBRE + '.webp'); out.save(dst, 'WEBP', quality=88, method=6)
print(NOMBRE, out.size, os.path.getsize(dst) // 1024, 'KB', 'verde', M)

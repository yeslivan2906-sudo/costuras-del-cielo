"""MURCIÉLAGO COSIDO, HOJA NUEVA DE YESLI EN GRANDE (fondo verde #00FF00, 15 dic 2026) → cuadros del juego, sin redibujar.
Yesli: «areglemos el personje se ve muy pexelado que se vea mucho mejor». Los cuadros de antes medían 170×130 (se habían
achicado mucho de la hoja vieja); estos miden el DOBLE (340×260) y el juego los dibuja a la mitad (setScale), así que el
murciélago queda del mismo tamaño en pantalla pero con el doble de detalle.
15 cuadros por filas: volar 4, aviso 2, picada 3, golpe 2, remendarse 4 (mismos nombres que antes). Se quita el verde
(bordes sin halo verde), se conservan los trazos de efecto (líneas de velocidad, el hilo dorado) y todos salen a la misma
escala, con el CUERPO centrado en el lienzo (no tiembla al cambiar de cuadro). Mira a la derecha.
La escala se elige para que el primer cuadro de vuelo mida el doble de ancho que el de antes (113 px → 226 px).
Uso: python3 -I preparar_murcielago_verde.py <hoja.png> <assets/criaturas>
"""
import os, sys
import numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]
a = np.array(Image.open(SRC).convert('RGB')).astype(np.float32)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
dom = G - np.maximum(R, B)                      # cuánto domina el verde
al = 1 - np.clip((dom - 30) / 120, 0, 1)        # verde puro → transparente; morado/rosado/dorado → opaco
al = np.where(al < 0.06, 0, al)
fig = (al > 0.5).astype(np.uint8)
k = cv2.dilate(cv2.morphologyEx(fig, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(k)
cajas = [tuple(int(v) for v in st[i, :4]) for i in range(1, n) if st[i, 4] > 6000]
assert len(cajas) == 15, (len(cajas), cajas)
# filas por la altura del centro (5 filas), y en cada fila de izquierda a derecha
cajas.sort(key=lambda b: b[1] + b[3] / 2)
filas, fila = [], [cajas[0]]
for b in cajas[1:]:
    if abs((b[1] + b[3] / 2) - (fila[-1][1] + fila[-1][3] / 2)) < 90: fila.append(b)
    else: filas.append(fila); fila = [b]
filas.append(fila)
assert [len(f) for f in filas] == [4, 2, 3, 2, 4], [len(f) for f in filas]
cajas = [b for f in filas for b in sorted(f)]
orden = [f'{nm}{i}' for nm, c in [('volar', 4), ('aviso', 2), ('picada', 3), ('golpe', 2), ('remendarse', 4)] for i in range(1, c + 1)]
# color sin el verde del borde: se le quita el verde que sobra (despill)
M = np.array([0, 255, 0], np.float32)
col = np.clip((a - (1 - al[..., None]) * M) / np.maximum(al[..., None], 0.05), 0, 255)   # borde medio transparente: sin el verde mezclado
col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]))             # y nada de verde de sobra (líneas de velocidad, bordes)
# trazos verdosos u oliva que el verde del fondo dejó (líneas de velocidad, rebordes): pasan a ciruela oscuro del murciélago
verdoso = (a[..., 1] >= a[..., 0] - 5) & (a[..., 1] > a[..., 2] + 15) & (al > 0)
luz = np.clip(col.max(-1, keepdims=True) / 255, 0.35, 1)
col = np.where(verdoso[..., None], np.array([118, 48, 92], np.float32) * luz, col)
W, H = 340, 260
x0, y0, w0, h0 = cajas[0]
sl0 = (slice(y0, y0 + h0), slice(x0, x0 + w0))
ys, xs = np.nonzero((al[sl0] > 0.5) & (k[sl0] > 0))
ESC = 226 / (xs.max() - xs.min() + 1)
print('escala', round(ESC, 3))
for nombre, (x, y, w, h) in zip(orden, cajas):
    sl = (slice(y, y + h), slice(x, x + w))
    alfa = np.where(k[sl] > 0, al[sl], 0)
    nn, ll, ss, cc = cv2.connectedComponentsWithStats((alfa > 0.5).astype(np.uint8))
    g = 1 + int(np.argmax(ss[1:, 4])); cx, cy = cc[g]
    im = Image.fromarray(np.dstack([col[sl], alfa * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    im = im.resize((round(im.width * ESC), round(im.height * ESC)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c.alpha_composite(im, (int(round(W / 2 - cx * ESC)), int(round(H / 2 - cy * ESC))))
    bb = c.getbbox(); assert bb[0] > 0 and bb[1] > 0 and bb[2] < W and bb[3] < H, (nombre, bb)
    c.save(os.path.join(OUT, f'murcielago_{nombre}.png'), optimize=True)
print('15 cuadros', W, 'x', H)

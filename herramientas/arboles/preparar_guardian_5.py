"""CAPÍTULO V: el carrete del rayo (trampa) y su rayo de hilo, hoja de Yesli hecha con ChatGPT sobre verde #00FF00 (12 dic 2026).
- fuentes/tejido_guardian.png → arriba, el mismo carrete 3 veces (apagado, avisando, disparando); abajo, el rayo 3 veces (vibra).
Salida en assets/tejido/: estatua (apagado), estatua_aviso, estatua_rayo, rayo, rayo_1, rayo_2.
Los 3 carretes salen del mismo tamaño y alineados por su borde izquierdo, para cambiar de cuadro sin que salte.
Reemplaza la «estatua» y el «rayo» que preparar_kit_5.py sacaba de tejido_trampas.png (eran muy pequeños y salían borrosos).
Imprime la boquilla (de dónde sale el rayo) en fracción del cuadro, para el código.
Uso: python3 -I herramientas/arboles/preparar_guardian_5.py"""
import os, json
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
a = np.array(Image.open(os.path.join(F, 'tejido_guardian.png')).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], tope), col[..., 1])
# el verde que queda dentro del halo rosa (chispas y brillos semitransparentes): el verde no pasa del rojo ni del azul
col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]) * 0.92 + 8)
def corte(box):
    x0, y0, x1, y1 = box
    return Image.fromarray(np.dstack([col[y0:y1, x0:x1], al[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA')
def q(im, nombre):
    os.makedirs(os.path.join(A, 'tejido'), exist_ok=True)
    im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, 'tejido', nombre + '.png'), optimize=True)
m = (al > 0.5).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
grandes = sorted([tuple(st[i]) for i in range(1, k) if st[i][4] > 20000], key=lambda r: (r[1] > 500, r[0]))
carretes, rayos = grandes[:3], sorted(grandes[3:], key=lambda r: r[1])
# carretes: misma caja para los 3, desde el borde izquierdo de cada uno (el 3.º es más ancho por las chispas)
W = max(r[2] for r in carretes) + 8; y0 = min(r[1] for r in carretes) - 4; y1 = max(r[1] + r[3] for r in carretes) + 4
CUERPO = 210 / carretes[0][2]   # el cuerpo del carrete queda de 210 px de ancho
nombres = ['estatua', 'estatua_aviso', 'estatua_rayo']
for (x, y, w, h, ar), n in zip(carretes, nombres):
    im = corte((x - 4, y0, x - 4 + W, y1)); im = im.resize((round(im.width * CUERPO), round(im.height * CUERPO)), Image.LANCZOS); q(im, n)
# la boquilla: el aro dorado del lado derecho del carrete apagado (la columna más a la derecha del cuerpo, a media altura)
x, y, w, h, _ = carretes[0]; caja = al[y0:y1, x - 4:x - 4 + W] > 0.5
filas = [r for r in range(caja.shape[0]) if caja[r].any()]; der = [np.where(caja[r])[0].max() for r in filas]
r_max = filas[int(np.argmax(der))]; zona = [r for r, d in zip(filas, der) if d >= max(der) - 6]
boca = {'x': round((max(der) + 1) / W, 3), 'y': round((sum(zona) / len(zona)) / (y1 - y0), 3),
        'cuerpo': round(carretes[0][2] / W, 3), 'ancho': round(W * CUERPO), 'alto': round((y1 - y0) * CUERPO)}
# rayos: misma caja para los 3, centrada en cada tira
X0 = min(r[0] for r in rayos) - 6; X1 = max(r[0] + r[2] for r in rayos) + 6; ALTO = max(r[3] for r in rayos) + 30
for (x, y, w, h, ar), n in zip(rayos, ['rayo', 'rayo_1', 'rayo_2']):
    c = y + h // 2; im = corte((X0, c - ALTO // 2, X1, c + ALTO // 2)); f = 700 / im.width
    q(im.resize((700, round(im.height * f)), Image.LANCZOS), n)
print(json.dumps(boca))

"""CAPÍTULO III «Ruinas del Cielo»: fondo y plataformas NUEVOS, en alta resolución (hojas de Yesli hechas con ChatGPT, 12 dic 2026).
Las de preparar_kit_3.py salían de una hoja con todo junto y quedaban muy pequeñas (plataformas de 211 px, fondo de 286 px de
ancho agrandado 2,5 veces): en el teléfono se veían pixeladas. Este script reemplaza solo esas piezas; lo demás del kit sigue igual.
- fuentes/ruinas_fondo.png       (1024 × 1536)        → assets/arboles/kit_3_1_fondo.jpg (720 × 1226, recorte al centro)
- fuentes/ruinas_plataformas.png (1536 × 1024, verde) → larga / mediana / corta (y su espejo), repisa y puente
Uso: python3 -I herramientas/arboles/preparar_kit_3_hd.py  (imprime las medidas para KITS.kit_3_1)"""
import os, json
import numpy as np, cv2
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
P = 'ruinas_plataformas.png'
a = np.array(Image.open(os.path.join(F, P)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
k, lab, st, _ = cv2.connectedComponentsWithStats((al > 0.5).astype(np.uint8), connectivity=8)
def pieza(box):
    """las manchas que caen ENTERAS dentro de la caja"""
    x0, y0, x1, y1 = box; keep = np.zeros(k, bool)
    for i in range(1, k):
        x, y, w, h, ar = st[i]
        if ar >= 40 and x >= x0 and y >= y0 and x + w <= x1 and y + h <= y1: keep[i] = True
    m = cv2.dilate(keep[lab].astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    im = Image.fromarray(np.dstack([col[y0:y1, x0:x1], np.where(m, al, 0)[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
def ancho(im, w): return im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
def q(im, nombre): im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, 'arboles', 'kit_3_1_' + nombre + '.png'), optimize=True)
def pasto(im):
    """fila (0 a 1) donde empieza la parte de arriba, la que se pisa"""
    m = np.array(im)[..., 3] > 90; w = m.shape[1]
    for y in range(m.shape[0]):
        if m[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / m.shape[0], 3)
    return 0.15
# fondo: la hoja es 2:3; se recorta al centro a la forma de los otros fondos (720 × 1226)
f = Image.open(os.path.join(F, 'ruinas_fondo.png')).convert('RGB'); wq = round(f.height * 720 / 1226); x0 = (f.width - wq) // 2
f.crop((x0, 0, x0 + wq, f.height)).resize((720, 1226), Image.LANCZOS).save(os.path.join(A, 'arboles', 'kit_3_1_fondo.jpg'), quality=88)
d = {}
# plataformas: se dibujan al ancho de cada isla; con estos anchos casi no se agrandan en pantalla (antes, 3 veces)
for nom, box, wpx in [('larga_i', (20, 30, 1515, 330), 720), ('mediana_i', (20, 340, 830, 625), 440), ('corta_i', (900, 340, 1480, 600), 300)]:
    im = ancho(pieza(box), wpx); q(im, nom); d[nom] = [im.width, im.height, pasto(im)]
    o = ImageOps.mirror(im); n2 = nom[:-2] + '_d'; q(o, n2); d[n2] = [o.width, o.height, pasto(o)]
for nom, box, wpx in [('repisa', (40, 650, 430, 1000), 200), ('puente', (430, 600, 1525, 1000), 400)]:
    im = ancho(pieza(box), wpx); q(im, nom); d[nom] = [im.width, im.height] + ([pasto(im)] if nom == 'repisa' else [])
print(json.dumps(d))

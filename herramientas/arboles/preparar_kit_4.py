"""CAPÍTULO IV «La Fisura» (hojas de Yesli hechas con ChatGPT, fondo verde #00FF00, 11 dic 2026).
- fuentes/fisura_fondo.png              → assets/arboles/kit_4_1_fondo.jpg (720 × 1226, recorte al centro)
- fuentes/fisura_mapa.png               → assets/menus/mapa_capitulo4.jpg (720 × 1280)
- fuentes/fisura_piezas.png             → raíces, tronco, copa (árbol rosa), hongo, farol, antorcha, espinas, columna rota
                                          y las trampas: bloque, bloque con grieta, polvo, guardián (estatua) y su rayo
- fuentes/fisura_plataformas.png        → plataformas corta / mediana / larga (y su espejo)
- fuentes/fisura_plataformas_puente.png → repisa y puente
Uso: python3 -I herramientas/arboles/preparar_kit_4.py  (imprime la entrada de KITS)"""
import os, json
import numpy as np, cv2
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
_cache = {}
def hoja(n):
    """color sin el verde y alfa por distancia al verde puro; en los bordes se quita el reflejo verde"""
    if n not in _cache:
        a = np.array(Image.open(os.path.join(F, n)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
        al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
        col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
        borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2])
        col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
        lab = cv2.connectedComponentsWithStats((al > 0.5).astype(np.uint8), connectivity=8)
        _cache[n] = (col, al, lab)
    return _cache[n]
def pieza(n, box):
    """las manchas que caen ENTERAS dentro de la caja (deja fuera lo que asoma de las piezas vecinas)"""
    col, al, (k, lab, st, _) = hoja(n); x0, y0, x1, y1 = box
    keep = np.zeros(k, bool)
    for i in range(1, k):
        x, y, w, h, ar = st[i]
        if ar >= 40 and x >= x0 and y >= y0 and x + w <= x1 and y + h <= y1: keep[i] = True
    m = keep[lab]; m = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    a = np.where(m, al, 0)[y0:y1, x0:x1]; c = col[y0:y1, x0:x1]
    im = Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
def esc(im, f): return im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
def ancho(im, w): return esc(im, w / im.width)
def q(im, carpeta, nombre):
    os.makedirs(os.path.join(A, carpeta), exist_ok=True)
    im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, nombre + '.png'), optimize=True)
def pasto(im):
    """fila (0 a 1) donde empieza la parte de arriba, la que se pisa"""
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15

# fondo del nivel: la hoja es 3:4; se recorta al centro a la forma de los otros fondos (720 × 1226)
f = Image.open(os.path.join(F, 'fisura_fondo.png')).convert('RGB'); wq = round(f.height * 720 / 1226); x0 = (f.width - wq) // 2
f.crop((x0, 0, x0 + wq, f.height)).resize((720, 1226), Image.LANCZOS).save(os.path.join(A, 'arboles', 'kit_4_1_fondo.jpg'), quality=88)
# mapa del capítulo (ya viene en 9:16)
Image.open(os.path.join(F, 'fisura_mapa.png')).convert('RGB').resize((720, 1280), Image.LANCZOS).save(os.path.join(A, 'menus', 'mapa_capitulo4.jpg'), quality=90)

d = {}
# piezas del árbol: todas con la misma escala, la copa queda de 430 px de ancho como la del Capítulo III
P = 'fisura_piezas.png'; FK = 430 / pieza(P, (490, 90, 834, 398)).width
for nom, box in {'raices': (0, 105, 346, 400), 'copa': (490, 90, 834, 398), 'hongo': (815, 165, 1024, 395), 'farol': (1012, 105, 1212, 400),
                 'antorcha': (1210, 105, 1324, 400), 'espinas': (1320, 160, 1552, 392), 'columna_rota': (1532, 100, 1774, 405)}.items():
    im = esc(pieza(P, box), FK); q(im, 'arboles', 'kit_4_1_' + nom); d[nom] = [im.width, im.height]
# tronco que se repite: el fuste del tronco de Yesli (sin el borde de arriba) fundido consigo mismo para que no se vea la unión
t0 = esc(pieza(P, (344, 108, 492, 402)), FK); t = np.array(t0).astype(np.float32)[int(t0.height * 0.14):int(t0.height * 0.96)]; h = t.shape[0]; R = int(h * 0.2)
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)
def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:4] / 255; return b
mez = pm(t[h - R:]) * (1 - w) + pm(t[:R]) * w; al = mez[..., 3:4]; mez[..., :3] = np.where(al > 0, mez[..., :3] * 255 / np.maximum(al, 1), 0)
rep = Image.fromarray(np.clip(np.concatenate([mez, t[R:h - R]], 0), 0, 255).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_4_1_tronco_rep'); q(rep, 'arboles', 'kit_4_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
# plataformas (se dibujan al ancho de cada isla; aquí solo se deja buena resolución)
for nom, box, wpx in [('corta_i', (495, 18, 1030, 310), 260), ('mediana_i', (285, 315, 1245, 612), 420), ('larga_i', (8, 622, 1530, 985), 560)]:
    im = ancho(pieza('fisura_plataformas.png', box), wpx); q(im, 'arboles', 'kit_4_1_' + nom); d[nom] = [im.width, im.height, pasto(im)]
    o = ImageOps.mirror(im); n2 = nom[:-2] + '_d'; q(o, 'arboles', 'kit_4_1_' + n2); d[n2] = [o.width, o.height, pasto(o)]
for nom, box, wpx in [('repisa', (128, 712, 410, 995), 200), ('puente', (535, 680, 1390, 1000), 330)]:
    im = ancho(pieza('fisura_plataformas_puente.png', box), wpx); q(im, 'arboles', 'kit_4_1_' + nom); d[nom] = [im.width, im.height] + ([pasto(im)] if nom == 'repisa' else [])
# la puerta del nivel va delante del pie del árbol rosa (centro de la copa, casi abajo); 150 = ancho de referencia como en el III
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.95), 150]
# trampas del capítulo (misma escala entre ellas; el bloque queda de 170 px como el del III)
FT = 170 / pieza(P, (0, 535, 250, 795)).width
for nom, box in [('bloque', (0, 535, 250, 795)), ('bloque_grieta', (252, 535, 502, 795)), ('polvo', (500, 520, 810, 795)),
                 ('estatua', (795, 455, 1160, 850)), ('rayo', (1155, 548, 1774, 732))]:
    q(esc(pieza(P, box), FT), 'fisura', nom)
print(json.dumps({'kit_4_1': d}))

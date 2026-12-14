"""CAPÍTULO VI «Jardines bordados» (Tierra del Tapiz). Hoja única de Yesli hecha con ChatGPT (14 dic 2026, 1536 × 1024):
- fuentes/tapiz_hoja6.png, sobre verde #00FF00:
    plataforma larga, mediana y corta · capullo cerrado y flor abierta (la flor-trampolín que Lumi cose)
    abeja-botón (2 cuadros, plataforma que vuela) · oruga gris (2 cuadros, enemigo del capítulo)
    enredadera vertical (se trepa; también es el «tronco» que se repite en el kit) · puesto de La Mercería de Nube
    pieza de tapiz (lo que devuelve cada nivel)
- la misma hoja trae (sin verde) el fondo del capítulo, el mapa del Cap. VI y el fondo de minijuegos. Salen muy angostos
  en la hoja: se usan PROVISIONALES hasta que Yesli mande cada uno aparte en vertical 9:16:
    fuentes/tapiz_fondo6.png, fuentes/tapiz_mapa6.png, fuentes/tapiz_minijuego.png (si existen, se usan esas).
Uso: python3 -I herramientas/arboles/preparar_kit_6.py  (imprime la entrada de KITS)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
import cv2
H6 = 'tapiz_hoja6.png'
_cache = {}
def hoja(n):
    """color sin el verde y alfa por distancia al verde puro (igual que preparar_kit_5.py)"""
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
    """las manchas que caen ENTERAS dentro de la caja (las líneas blancas que separan los cuadros quedan fuera)"""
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
def alto(im, h): return esc(im, h / im.height)
def q(im, carpeta, nombre):
    os.makedirs(os.path.join(A, carpeta), exist_ok=True)
    im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, nombre + '.png'), optimize=True)
def pasto(im):
    """fila (0 a 1) donde empieza la parte de arriba, la que se pisa"""
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
def igualar(ims, abajo=False):
    """mismo lienzo para todos los cuadros (si no, al cambiar de cuadro el bicho crece o se encoge)"""
    W_, H_ = max(i.width for i in ims), max(i.height for i in ims); out = []
    for i in ims:
        c = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); c.paste(i, ((W_ - i.width) // 2, H_ - i.height if abajo else (H_ - i.height) // 2)); out.append(c)
    return out
def vertical(nombre_propio, caja, w, h):
    """imagen grande: la de Yesli aparte si existe; si no, el trozo de la hoja recortado al centro a la forma pedida"""
    p = os.path.join(F, nombre_propio)
    f = Image.open(p).convert('RGB') if os.path.exists(p) else Image.open(os.path.join(F, H6)).convert('RGB').crop(caja)
    wq = round(f.height * w / h)
    if wq <= f.width: x0 = (f.width - wq) // 2; f = f.crop((x0, 0, x0 + wq, f.height))
    else: hq = round(f.width * h / w); y0 = (f.height - hq) // 2; f = f.crop((0, y0, f.width, y0 + hq))
    return f.resize((w, h), Image.LANCZOS)

d = {}
# fondo del nivel (provisional: el trozo de la hoja, 390 × 1010, recortado al centro a 720 × 1226)
vertical('tapiz_fondo6.png', (4, 4, 392, 1020), 720, 1226).save(os.path.join(A, 'arboles', 'kit_6_1_fondo.jpg'), quality=88)
# fondo de minijuegos de la Tierra del Tapiz: solo si Yesli lo manda aparte (el de la hoja es una tira de 250 px y se
# deformaría; mientras tanto el juego pinta su colcha rosada y turquesa por código)
if os.path.exists(os.path.join(F, 'tapiz_minijuego.png')):
    vertical('tapiz_minijuego.png', None, 720, 1280).save(os.path.join(A, 'menus', 'minijuego_fondo_tapiz.jpg'), quality=88)
# mapa del Capítulo VI: solo el de Yesli aparte (el de la hoja trae 13 círculos y es muy angosto)
if os.path.exists(os.path.join(F, 'tapiz_mapa6.png')):
    vertical('tapiz_mapa6.png', None, 720, 1280).save(os.path.join(A, 'menus', 'mapa_capitulo6.jpg'), quality=90)

# plataformas: a su resolución de la hoja, un poco agrandadas (se dibujan al ancho de cada isla)
for nom, box, wpx in [('larga_i', (400, 6, 808, 128), 480), ('mediana_i', (400, 126, 664, 254), 330), ('corta_i', (664, 140, 808, 254), 200)]:
    im = ancho(pieza(H6, box), wpx); q(im, 'arboles', 'kit_6_1_' + nom); d[nom] = [im.width, im.height, pasto(im)]
    o = ImageOps.mirror(im); n2 = nom[:-2] + '_d'; q(o, 'arboles', 'kit_6_1_' + n2); d[n2] = [o.width, o.height, pasto(o)]
# repisa = la plataforma corta un poco más chica
rp = ancho(pieza(H6, (664, 140, 808, 254)), 160); q(rp, 'arboles', 'kit_6_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
# flor-trampolín: capullo cerrado (antes de coserla) y flor abierta (el «hongo» del kit, salta)
FL = 200 / pieza(H6, (578, 262, 808, 424)).width
for nom, box in [('hongo', (578, 262, 808, 424)), ('flor_cerrada', (400, 262, 578, 424))]:
    im = esc(pieza(H6, box), FL); q(im, 'arboles', 'kit_6_1_' + nom); d[nom] = [im.width, im.height]
# enredadera: se trepa (tapiz/enredadera) y es el tronco que se repite al medio del nivel (kit_6_1_tronco)
en = pieza(H6, (810, 6, 916, 700)); q(alto(en, 700), 'tapiz', 'enredadera')
e = np.array(ancho(en, 150)).astype(np.float32); h = e.shape[0]; R = 10; t = e[: h - h % 2]
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w); t[:R] = t[len(t) - R:] * (1 - w) + t[:R] * w   # funde la unión
rep = Image.fromarray(np.clip(t[:len(t) - R], 0, 255).astype(np.uint8), 'RGBA')
# la del medio es solo de adorno (detrás de las islas): más tenue y oscura, para que no parezca una que se trepa
rep = Image.fromarray(np.dstack([np.array(rep)[..., :3] * 0.72, np.array(rep)[..., 3] * 0.45]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_6_1_tronco_rep'); q(rep, 'arboles', 'kit_6_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
# copa y raíces PROVISIONALES (la hoja no las trae): arriba la flor abierta grande, abajo la plataforma larga
co = ancho(pieza(H6, (578, 262, 808, 424)), 300); q(co, 'arboles', 'kit_6_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(pieza(H6, (400, 6, 808, 128)), 430); q(ra, 'arboles', 'kit_6_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.62), 150]
# abeja-botón (vuela y se pisa): 6 cuadros como las grullas (1-2-1-2…), mira a la derecha en la hoja, como las grullas
ab = igualar([pieza(H6, (400, 428, 604, 560)), pieza(H6, (604, 428, 808, 560))]); FA = 170 / ab[0].width
for i in range(6): q(esc(ab[i % 2], FA), 'tapiz', 'abeja' + str(i + 1))
# oruga gris (enemigo, como la ardilla del II, el ratón del V): quieta 1-4 y corre 1-4 con sus 2 cuadros
og = igualar([pieza(H6, (400, 562, 612, 702)), pieza(H6, (612, 562, 808, 702))], abajo=True); FO = 190 / og[0].width
for i in range(4):
    q(esc(og[i % 2], FO), 'tapiz', 'oruga_quieta' + str(i + 1)); q(esc(og[(i + 1) % 2], FO), 'tapiz', 'oruga_corre' + str(i + 1))
# La Mercería de Nube y la pieza de tapiz
q(ancho(pieza(H6, (398, 708, 682, 1020)), 320), 'tapiz', 'merceria')
q(ancho(pieza(H6, (682, 708, 918, 1020)), 200), 'tapiz', 'pieza_tapiz')
print(json.dumps({'kit_6_1': d}))

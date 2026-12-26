"""CAPÍTULO VII «Ríos de cinta» (Tierra del Tapiz). Arte hecho en el ChatGPT de Yesli el 26 dic 2026 («Pídelo a ChatGPT»,
«Me gustan, ármalo»), siguiendo su hoja del Cap. VI y su mapa de 8 islas:
- fuentes/rio_hoja7.png (1536 × 1024, verde #00FF00, cuadros separados por líneas blancas):
    plataforma larga, mediana y corta (orillas con lavanda y una cinta de río) · nenúfar · flor de loto abierta
    pez de fieltro (2 cuadros, plataforma que nada) · cangrejo gris (2 cuadros, enemigo) · cinta vertical (se trepa)
    molino de viento de tela · pieza de tapiz (río y loto)
- fuentes/rio_fondo7.png (941 × 1672): fondo de los niveles · fuentes/rio_mapa7.png (941 × 1671): mapa con 12 círculos.
Uso: python3 -I herramientas/arboles/preparar_kit_7.py  (imprime la entrada de KITS)"""
import os, sys, json
import numpy as np
from PIL import Image, ImageOps, ImageEnhance
import cv2
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
H7 = 'rio_hoja7.png'
_cache = {}
def hoja(n):
    """color sin el verde y alfa por distancia al verde puro (igual que preparar_kit_6.py); las líneas blancas no cuentan"""
    if n not in _cache:
        a = np.array(Image.open(os.path.join(F, n)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
        al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
        col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
        borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2])
        col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
        blanco = a.min(-1) > 225
        lab = cv2.connectedComponentsWithStats(((al > 0.5) & ~blanco).astype(np.uint8), connectivity=8)
        _cache[n] = (col, al, lab)
    return _cache[n]
def pieza(n, box):
    """las manchas que caen ENTERAS dentro de la caja"""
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
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
def igualar(ims, abajo=False):
    W_, H_ = max(i.width for i in ims), max(i.height for i in ims); out = []
    for i in ims:
        c = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); c.paste(i, ((W_ - i.width) // 2, H_ - i.height if abajo else (H_ - i.height) // 2)); out.append(c)
    return out
def vertical(nombre, w, h):
    f = Image.open(os.path.join(F, nombre)).convert('RGB')
    wq = round(f.height * w / h)
    if wq <= f.width: x0 = (f.width - wq) // 2; f = f.crop((x0, 0, x0 + wq, f.height))
    else: hq = round(f.width * h / w); y0 = (f.height - hq) // 2; f = f.crop((0, y0, f.width, y0 + hq))
    return f.resize((w, h), Image.LANCZOS)

# cajas de la hoja (medidas con las líneas blancas: columnas en x 843 y 1048; filas izq. en y 382, 593, 769; der. en y 500)
LARGA, MEDIANA, CORTA = (8, 8, 838, 198), (8, 190, 540, 380), (540, 200, 840, 380)
NENUFAR, LOTO = (8, 388, 460, 591), (460, 388, 840, 591)
PEZ = [(8, 598, 420, 767), (420, 598, 840, 767)]
CANGREJO = [(8, 774, 420, 1018), (420, 774, 840, 1018)]
CINTA, MOLINO, TAPIZ = (848, 8, 1046, 1018), (1053, 8, 1531, 498), (1053, 506, 1531, 1018)

d = {}
vertical('rio_fondo7.png', 720, 1226).save(os.path.join(A, 'arboles', 'kit_7_1_fondo.jpg'), quality=88)
vertical('rio_mapa7.png', 720, 1280).save(os.path.join(A, 'menus', 'mapa_capitulo7.jpg'), quality=90)
# plataformas (la cinta de río va hacia la derecha en la hoja: el lado «_i» es la de la hoja y el «_d» su espejo)
for nom, box, wpx in [('larga_i', LARGA, 480), ('mediana_i', MEDIANA, 330), ('corta_i', CORTA, 200)]:
    im = ancho(pieza(H7, box), wpx); q(im, 'arboles', 'kit_7_1_' + nom); d[nom] = [im.width, im.height, pasto(im)]
    o = ImageOps.mirror(im); n2 = nom[:-2] + '_d'; q(o, 'arboles', 'kit_7_1_' + n2); d[n2] = [o.width, o.height, pasto(o)]
rp = ancho(pieza(H7, CORTA), 160); q(rp, 'arboles', 'kit_7_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
# loto-trampolín: abierto (el «hongo» del kit, salta) y dormido (antes de coserlo: el mismo loto gris y apagado, más bajito)
lo = ancho(pieza(H7, LOTO), 200); q(lo, 'arboles', 'kit_7_1_hongo'); d['hongo'] = [lo.width, lo.height]
rgb = ImageEnhance.Brightness(ImageEnhance.Color(lo.convert('RGB')).enhance(0.18)).enhance(0.72)
dormido = Image.merge('RGBA', (*rgb.split(), lo.split()[3])); dormido = dormido.resize((round(lo.width * 0.78), round(lo.height * 0.7)), Image.LANCZOS)
q(dormido, 'arboles', 'kit_7_1_flor_cerrada'); d['flor_cerrada'] = [dormido.width, dormido.height]
# cinta: se trepa (tapiz/rio_cinta) y, tenue, es el «tronco» que se repite al medio del nivel
en = pieza(H7, CINTA); q(alto(en, 700), 'tapiz', 'rio_cinta')
e = np.array(ancho(en, 150)).astype(np.float32); R = 10; t = e[: e.shape[0] - e.shape[0] % 2]
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w); t[:R] = t[len(t) - R:] * (1 - w) + t[:R] * w
rep = Image.fromarray(np.clip(t[:len(t) - R], 0, 255).astype(np.uint8), 'RGBA')
rep = Image.fromarray(np.dstack([np.array(rep)[..., :3] * 0.72, np.array(rep)[..., 3] * 0.45]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_7_1_tronco_rep'); q(rep, 'arboles', 'kit_7_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
# copa = el molino de viento sobre la puerta; raíces = la orilla larga
co = ancho(pieza(H7, MOLINO), 300); q(co, 'arboles', 'kit_7_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(pieza(H7, LARGA), 430); q(ra, 'arboles', 'kit_7_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.62), 150]
# pez de fieltro (nada y se pisa): 6 cuadros (1-2-1-2…); en la hoja mira a la izquierda: se voltea para que mire a la derecha
pz = igualar([ImageOps.mirror(pieza(H7, b)) for b in PEZ]); FP = 170 / pz[0].width
for i in range(6): q(esc(pz[i % 2], FP), 'tapiz', 'rio_pez' + str(i + 1))
# cangrejo gris (enemigo, como la oruga del VI): quieto 1-4 y corre 1-4 con sus 2 cuadros
cg = igualar([pieza(H7, b) for b in CANGREJO], abajo=True); FC = 150 / cg[0].width
for i in range(4):
    q(esc(cg[i % 2], FC), 'tapiz', 'rio_cangrejo_quieta' + str(i + 1)); q(esc(cg[(i + 1) % 2], FC), 'tapiz', 'rio_cangrejo_corre' + str(i + 1))
# adornos sobre las orillas y la pieza de tapiz
q(ancho(pieza(H7, LOTO), 90), 'tapiz', 'rio_loto'); q(ancho(pieza(H7, NENUFAR), 110), 'tapiz', 'rio_nenufar')
q(ancho(pieza(H7, MOLINO), 120), 'tapiz', 'rio_molino'); q(ancho(pieza(H7, TAPIZ), 200), 'tapiz', 'rio_pieza_tapiz')
print(json.dumps({'kit_7_1': d}))

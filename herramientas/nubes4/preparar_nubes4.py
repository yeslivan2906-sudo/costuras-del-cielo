"""TIERRA DEL TAPIZ, CAPÍTULO 4 «Puerta de Nubes» (29 dic 2026). Arte hecho en el ChatGPT de Yesli.
Fuentes en herramientas/nubes4/fuentes/ (verde #00FF00, cuadros separados por líneas blancas):
- nubes_hoja.png (1536 × 1024): plataformas larga/mediana/corta de nube con cinta dorada, cuerda dorada con nudos, columna de nube
  trenzada, la Puerta de Nubes, puente de arcoíris, nube rosada (trampolín), nube gris aplastada (dormida), ovillo de nube (rueda),
  estrella, lunita, cuadro con el emblema de la puerta y botón celeste.
- nubes_fondo.png (1024 × 1536): fondo de los niveles.  nubes_mapa: mapa del capítulo (va a assets/menus aparte).
- nubes_enemigos.png y nubes_enemigos_2.png: globo de fieltro, molinillo de viento y nube de tormenta (jefe del 4-12).
Salida: assets/arboles/kit_12_1_* (copa = la Puerta de Nubes, tronco = columna de nube) y assets/cielo4/*.
Uso: python3 -I herramientas/nubes4/preparar_nubes4.py   (imprime la entrada de KITS)"""


import os, sys, json
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from blobs import piezas
R = os.path.join(D, '..', '..'); A = os.path.join(R, 'assets'); F = os.path.join(D, 'fuentes')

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
def vertical(ruta, w, h):
    f = Image.open(ruta).convert('RGB'); wq = round(f.height * w / h)
    if wq <= f.width: x0 = (f.width - wq) // 2; f = f.crop((x0, 0, x0 + wq, f.height))
    else: hq = round(f.width * h / w); y0 = (f.height - hq) // 2; f = f.crop((0, y0, f.width, y0 + hq))
    return f.resize((w, h), Image.LANCZOS)
def cerca(lista, x, y):
    return min(lista, key=lambda t: (t[0][0] - x) ** 2 + (t[0][1] - y) ** 2)[1]
def repetible(im, borde=12):
    e = np.array(im).astype(np.float32); e = e[: e.shape[0] - e.shape[0] % 2]; Rr = borde
    w = np.linspace(0, 1, Rr)[:, None, None]; w = w * w * (3 - 2 * w); e[:Rr] = e[len(e) - Rr:] * (1 - w) + e[:Rr] * w
    return Image.fromarray(np.clip(e[:len(e) - Rr], 0, 255).astype(np.uint8), 'RGBA')

def tapar(im):
    """cierra las rendijas verdes entre la cinta dorada y la nube (quedaban huecos transparentes de 2 o 3 px)"""
    import cv2
    a = np.array(im); al = a[..., 3]; m = (al > 128).astype(np.uint8)
    c = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 7), np.uint8)); nuevo = (c > 0) & (m == 0)
    rgb = cv2.inpaint(np.ascontiguousarray(a[..., :3]), nuevo.astype(np.uint8), 3, cv2.INPAINT_TELEA)
    a[..., :3] = np.where(nuevo[..., None], rgb, a[..., :3]); a[..., 3] = np.where(nuevo, 255, al)
    return Image.fromarray(a, 'RGBA')
d = {}
P = piezas(os.path.join(F, 'nubes_hoja.png'))
LARGA, MEDIANA, CORTA = tapar(cerca(P, 19, 61)), tapar(cerca(P, 26, 293)), tapar(cerca(P, 573, 294))
CUERDA, COLUMNA, PUERTA, PUENTE = cerca(P, 950, 9), cerca(P, 1065, 13), cerca(P, 1199, 19), cerca(P, 21, 498)
BOTON, CUADRO, ROSA, GRIS, OVILLO, ESTRELLA, LUNA = cerca(P, 928, 490), cerca(P, 1074, 461), cerca(P, 10, 764), cerca(P, 335, 828), cerca(P, 684, 750), cerca(P, 914, 670), cerca(P, 929, 838)
if os.path.exists(os.path.join(F, 'nubes_fondo.png')):
    vertical(os.path.join(F, 'nubes_fondo.png'), 720, 1226).save(os.path.join(A, 'arboles', 'kit_12_1_fondo.jpg'), quality=88)
for nom, im0, wpx in [('larga', LARGA, 480), ('mediana', MEDIANA, 330), ('corta', CORTA, 200)]:
    im = ancho(im0, wpx)
    for lado, o in (('_i', im), ('_d', ImageOps.mirror(im))): q(o, 'arboles', 'kit_12_1_' + nom + lado); d[nom + lado] = [o.width, o.height, pasto(o)]
rp = ancho(CORTA, 160); q(rp, 'arboles', 'kit_12_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
# nube rosada: el «hongo» del kit (rebota); dormida es la nube gris aplastada de su dibujo (Lumi la cose)
ho = ancho(ROSA, 120); q(ho, 'arboles', 'kit_12_1_hongo'); d['hongo'] = [ho.width, ho.height]
gr = ancho(GRIS, 120); q(gr, 'arboles', 'kit_12_1_flor_cerrada'); d['flor_cerrada'] = [gr.width, gr.height]
# columna de nube trenzada: el «tronco» que baja detrás del nivel (tenue, se repite): el medio, sin las puntas
aw, ah = COLUMNA.size; palo = COLUMNA.crop((0, int(ah * 0.15), aw, int(ah * 0.85))); palo = palo.crop(palo.getbbox())
palo = palo.resize((60, round(palo.height * 60 / palo.width)), Image.LANCZOS)
palo = Image.fromarray(np.vstack([np.array(palo)] * max(1, 640 // palo.height + 1)))
e = np.array(repetible(palo)).astype(np.float32); rep = Image.fromarray(np.dstack([e[..., :3] * 0.85, e[..., 3] * 0.5]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_12_1_tronco_rep'); q(rep, 'arboles', 'kit_12_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
co = ancho(PUERTA, 230); q(co, 'arboles', 'kit_12_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(LARGA, 430); q(ra, 'arboles', 'kit_12_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.66), 150]
# piezas propias del capítulo
q(ancho(PUENTE, 300), 'cielo4', 'puente_arcoiris')                       # puente de arcoíris: se suelta al pisarlo
bw, bh = CUERDA.size; mid = CUERDA.crop((0, int(bh * 0.05), bw, int(bh * 0.95))); mid = mid.crop(mid.getbbox())
buf = ancho(mid, 40); buf = Image.fromarray(np.vstack([np.array(buf)] * max(1, 720 // buf.height + 1)))
q(repetible(buf, 10).crop((0, 0, 40, 700)), 'cielo4', 'cuerda_dorada') # cuerda dorada para trepar (escaleras del nivel)
q(ancho(OVILLO, 110), 'cielo4', 'nube_pelota1')                            # ovillo de nube que rueda (nombre con «pelota»: así el juego lo hace girar)
q(ancho(BOTON, 60), 'cielo4', 'boton'); q(ancho(BOTON, 26), 'cielo4', 'boton_chico'); q(ancho(ESTRELLA, 34), 'cielo4', 'estrella')
q(ancho(LUNA, 34), 'cielo4', 'luna'); q(ancho(PUERTA, 90), 'cielo4', 'puertita'); q(ancho(CUADRO, 200), 'cielo4', 'pieza_tapiz'); q(ancho(ROSA, 70), 'cielo4', 'nube_chica')
if os.path.exists(os.path.join(F, 'nubes_enemigos_2.png')):
    exec(open(os.path.join(D, 'enemigos_nubes4.py')).read())
print(json.dumps({'kit_12_1': d}))

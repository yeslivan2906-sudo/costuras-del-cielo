"""TIERRA DEL TAPIZ, CAPÍTULO 3 «Taller de Costura» (29 dic 2026). Arte hecho en el ChatGPT de Yesli (ella: «Visto bueno»).
Fuentes en herramientas/taller3/fuentes/ (verde #00FF00, cuadros separados por líneas blancas):
- taller_hoja.png (1536 × 1024): plataformas larga/mediana/corta de fieltro con encaje, aguja plateada, cinta métrica, máquina de coser,
  puente de cinta entre carretes, botón turquesa, cuadro con bastidor, alfiletero rosado (trampolín), alfiletero gris aplastado
  (dormido), carrete turquesa (rueda) y dedal.
- taller_fondo.png (1024 × 1536): fondo de los niveles.  El mapa del capítulo es el suyo de costura (assets/menus/mapa_capitulo3_costura).
- taller_enemigos.png y taller_enemigos_2.png: carrete de hilo, cinta métrica serpiente y maniquí lila (jefe del 3-12).
Salida: assets/arboles/kit_11_1_* (copa = máquina de coser, tronco = aguja plateada) y assets/costura/*.
Uso: python3 -I herramientas/taller3/preparar_taller3.py   (imprime la entrada de KITS)"""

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

d = {}
P = piezas(os.path.join(F, 'taller_hoja.png'))
LARGA, MEDIANA, CORTA = cerca(P, 27, 58), cerca(P, 33, 294), cerca(P, 578, 295)
AGUJA, CINTA, MAQUINA, PUENTE = cerca(P, 961, 17), cerca(P, 1076, 16), cerca(P, 1200, 34), cerca(P, 29, 492)
BOTON, TAPIZ, ROSA, GRIS, CARRETE, DEDAL = cerca(P, 925, 534), cerca(P, 1069, 458), cerca(P, 12, 720), cerca(P, 332, 828), cerca(P, 682, 777), cerca(P, 927, 806)
vertical(os.path.join(F, 'taller_fondo.png'), 720, 1226).save(os.path.join(A, 'arboles', 'kit_11_1_fondo.jpg'), quality=88)
for nom, im0, wpx in [('larga', LARGA, 480), ('mediana', MEDIANA, 330), ('corta', CORTA, 200)]:
    im = ancho(im0, wpx)
    for lado, o in (('_i', im), ('_d', ImageOps.mirror(im))): q(o, 'arboles', 'kit_11_1_' + nom + lado); d[nom + lado] = [o.width, o.height, pasto(o)]
rp = ancho(CORTA, 160); q(rp, 'arboles', 'kit_11_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
# alfiletero rosado: el «hongo» del kit (rebota); dormido es el alfiletero gris aplastado de su dibujo (Lumi lo cose)
ho = ancho(ROSA, 120); q(ho, 'arboles', 'kit_11_1_hongo'); d['hongo'] = [ho.width, ho.height]
gr = ancho(GRIS, 120); q(gr, 'arboles', 'kit_11_1_flor_cerrada'); d['flor_cerrada'] = [gr.width, gr.height]
# aguja plateada: el «tronco» que baja detrás del nivel (tenue, se repite): el cuerpo, sin el ojo ni la punta
aw, ah = AGUJA.size; palo = AGUJA.crop((0, int(ah * 0.3), aw, int(ah * 0.8))); palo = palo.crop(palo.getbbox())
palo = palo.resize((40, round(palo.height * 40 / palo.width)), Image.LANCZOS)
palo = Image.fromarray(np.vstack([np.array(palo)] * max(1, 640 // palo.height + 1)))
e = np.array(repetible(palo)).astype(np.float32); rep = Image.fromarray(np.dstack([e[..., :3] * 0.85, e[..., 3] * 0.5]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_11_1_tronco_rep'); q(rep, 'arboles', 'kit_11_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
co = ancho(MAQUINA, 250); q(co, 'arboles', 'kit_11_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(LARGA, 430); q(ra, 'arboles', 'kit_11_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.66), 150]
# piezas propias del capítulo
q(ancho(PUENTE, 300), 'costura', 'puente_cinta')                          # puente de cinta: se suelta al pisarlo
bw, bh = CINTA.size; mid = CINTA.crop((0, int(bh * 0.12), bw, int(bh * 0.88))); mid = mid.crop(mid.getbbox())
buf = ancho(mid, 40); buf = Image.fromarray(np.vstack([np.array(buf)] * max(1, 720 // buf.height + 1)))
q(repetible(buf, 10).crop((0, 0, 40, 700)), 'costura', 'cinta_trepar')    # cinta métrica para trepar (escaleras del nivel)
q(ancho(CARRETE, 110), 'costura', 'carrete_pelota1')                         # carrete turquesa que rueda: plataforma que va y viene
q(ancho(BOTON, 60), 'costura', 'boton'); q(ancho(BOTON, 26), 'costura', 'boton_chico'); q(ancho(DEDAL, 34), 'costura', 'dedal')
q(ancho(MAQUINA, 90), 'costura', 'maquina'); q(ancho(TAPIZ, 200), 'costura', 'pieza_tapiz'); q(ancho(ROSA, 70), 'costura', 'alfiletero_chico')
q(alto(AGUJA, 120), 'costura', 'aguja')
if os.path.exists(os.path.join(F, 'taller_enemigos_2.png')):
    exec(open(os.path.join(D, 'enemigos_taller3.py')).read())
print(json.dumps({'kit_11_1': d}))

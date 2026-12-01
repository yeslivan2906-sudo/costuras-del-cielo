"""CAPÍTULO III «Ruinas del Cielo» (hoja «Ruinas del Cielo: Mapa Bordado y Props» de Yesli).
- mapa del capítulo (720 × 1280) → assets/menus/mapa_capitulo3.jpg
- kit_3_1: columna (hace de tronco), arco con la puerta (copa), base de ruinas (raíces), plataformas de piedra (ramas),
  puente, repisa, farol, antorchas, espinas, cristal y fondo del nivel
- trampas: bloque que cae (entero / agrietado / polvo) y estatua búho con su rayo
Uso: python3 -I herramientas/arboles/preparar_kit_3.py  (imprime la entrada de KITS)"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cortar import pieza
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); N = 'ruinas_cap3.png'
hoja = Image.open(os.path.join(D, 'fuentes', N)).convert('RGB')
def q(im, carpeta, nombre): os.makedirs(os.path.join(A, carpeta), exist_ok=True); im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, nombre + '.png'), optimize=True)
def pasto(im):
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
# mapa: se recorta a 9:16 y se agranda
m = hoja.crop((21, 2, 459, 781)); m.resize((720, 1280), Image.LANCZOS).save(os.path.join(A, 'menus', 'mapa_capitulo3.jpg'), quality=90)
# fondo del nivel
f = hoja.crop((1242, 6, 1528, 493)); f.resize((720, round(f.height * 720 / f.width)), Image.LANCZOS).save(os.path.join(A, 'arboles', 'kit_3_1_fondo.jpg'), quality=88)
CAJAS = {'tronco': (481, 3, 600, 338), 'columna_rota': (602, 3, 735, 338), 'copa': (705, 3, 1135, 341), 'raices': (486, 344, 857, 441),
         'corta_i': (505, 447, 634, 519), 'mediana_i': (648, 445, 856, 524), 'larga_i': (865, 452, 1076, 524), 'repisa': (747, 525, 892, 611),
         'puente': (488, 505, 737, 618), 'farol': (901, 509, 1011, 628), 'antorcha': (1034, 513, 1091, 622), 'espinas': (1158, 543, 1301, 615),
         'hongo': (1419, 507, 1530, 619)}
d = {}
for p, box in CAJAS.items():
    im = pieza(N, box); q(im, 'arboles', 'kit_3_1_' + p); d[p] = [im.width, im.height]
    if p.startswith(('corta', 'mediana', 'larga', 'repisa')): d[p].append(pasto(im))
    if p.endswith('_i'):
        o = ImageOps.mirror(im); n2 = p[:-2] + '_d'; q(o, 'arboles', 'kit_3_1_' + n2); d[n2] = [o.width, o.height, pasto(o)]
# tronco que se repite: el fuste de la columna (sin capitel ni base) fundido consigo mismo
t = np.array(pieza(N, (481, 60, 600, 290), todo=True)).astype(np.float32); h = t.shape[0]; R = int(h * 0.2)
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)
def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:4] / 255; return b
mez = pm(t[h - R:]) * (1 - w) + pm(t[:R]) * w; al = mez[..., 3:4]; mez[..., :3] = np.where(al > 0, mez[..., :3] * 255 / np.maximum(al, 1), 0)
out = np.concatenate([mez, t[R:h - R]], 0); q(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA'), 'arboles', 'kit_3_1_tronco_rep'); d['tronco_rep'] = [out.shape[1], out.shape[0]]
d['puerta'] = [266, 252, 150]   # puerta pintada del arco: centro x, escalón y, ancho (px de la pieza)
# trampas
for nom, box, todo in [('bloque', (68, 818, 237, 992), False), ('bloque_grieta', (289, 818, 460, 993), False), ('polvo', (489, 818, 708, 993), True),
                       ('estatua', (770, 795, 1050, 1008), False), ('rayo', (1065, 865, 1504, 949), False)]:
    q(pieza(N, box, todo=todo), 'ruinas', nom)
print(json.dumps({'kit_3_1': d}))

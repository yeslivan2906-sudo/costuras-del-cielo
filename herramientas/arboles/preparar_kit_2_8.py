"""KIT DEL 2-8 (hoja «Sprite Sheet Bosque Encantado 2-8» de Yesli, otra distribución que las de 2-1…2-5).
Además de las piezas del árbol trae la RAMA QUE SE QUIEBRA: entera, agrietada, los dos trozos y el brote que vuelve a crecer.
Escribe assets/arboles/kit_2_8_*.png y imprime la entrada de KITS.  Uso: python3 -I herramientas/arboles/preparar_kit_2_8.py"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cortar import pieza, guardar
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', '..', 'assets', 'arboles'); N = 'kit_2_8.png'
CAJAS = {'tronco': (13, 254, 282, 732), 'copa': (415, 218, 900, 589), 'raices': (434, 603, 929, 798),
         'corta_i': (840, 12, 1017, 104), 'mediana_i': (1262, 136, 1520, 280), 'larga_i': (1138, 22, 1480, 138),
         'puente': (880, 527, 1234, 675), 'repisa': (562, 824, 674, 896), 'farol': (1388, 422, 1459, 565), 'espinas': (1246, 611, 1503, 690),
         'hongo': (1056, 791, 1209, 949), 'flor': (606, 906, 760, 994),
         'rama_entera': (14, 12, 373, 124), 'rama_agrietada': (395, 12, 756, 123), 'rama_trozo_i': (32, 139, 200, 224), 'rama_trozo_d': (215, 143, 380, 222),
         'rama_brote': (482, 126, 617, 219)}
def pasto(im):
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
def q(im, nombre): im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT, f'kit_2_8_{nombre}.png'), optimize=True)
d = {}
for p, box in CAJAS.items():
    im = pieza(N, box); q(im, p); d[p] = [im.width, im.height]
    if p.startswith(('corta', 'mediana', 'larga', 'repisa', 'rama_entera')): d[p].append(pasto(im))
    if p.endswith('_i') and p.startswith(('corta', 'mediana', 'larga')):   # la del otro lado: la misma rama en espejo
        o = ImageOps.mirror(im); n2 = p[:-2] + '_d'; q(o, n2); d[n2] = [o.width, o.height, pasto(o)]
# puerta pintada de la copa (morada con marco de piedra): centro de la puerta y su escalón, medido en la hoja
cx0, cy0 = 415, 218; full = pieza(N, CAJAS['copa'], todo=True)
d['puerta'] = [657 - cx0 - 0, 540 - cy0]
# fondo: el cuadro de abajo a la izquierda (sin magenta)
f = Image.open(os.path.join(D, 'fuentes', N)).convert('RGB').crop((31, 772, 386, 993))
f.resize((720, round(f.height * 720 / f.width)), Image.LANCZOS).save(os.path.join(OUT, 'kit_2_8_fondo.jpg'), quality=88)
# tronco sin costuras al repetirse (igual que los otros kits)
im = np.array(Image.open(os.path.join(OUT, 'kit_2_8_tronco.png')).convert('RGBA')).astype(np.float32)
h = im.shape[0]; R = int(h * 0.22); top, bot = im[:R], im[h - R:]
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)
def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:4] / 255; return b
mez = pm(bot) * (1 - w) + pm(top) * w; al = mez[..., 3:4]; mez[..., :3] = np.where(al > 0, mez[..., :3] * 255 / np.maximum(al, 1), 0)
out = np.concatenate([mez, im[R:h - R]], 0)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT, 'kit_2_8_tronco_rep.png'), optimize=True)
d['tronco_rep'] = [out.shape[1], out.shape[0]]
print(json.dumps({'kit_2_8': d}))

# TRONCOS NUEVOS SIN HUECO (Yesli, dic 2026): se usa la parte recta de arriba (sin la base ensanchada) y se alternan los dos
# para que no se note la repetición. Mismo ancho que el tronco del kit y bordes fundidos para que no se vea la costura.
def crudo(fuente, box):
    t = pieza(fuente, box, todo=True); t = t.resize((d['tronco'][0], round(t.height * d['tronco'][0] / t.width)), Image.LANCZOS)
    return np.array(t).astype(np.float32)
A_, B_ = crudo('tronco_2_8_a.png', (150, 140, 920, 1010)), crudo('tronco_2_8_b.png', (200, 110, 900, 940))
R = 60; w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)
def mezcla(abajo, arriba):
    m = pm(abajo) * (1 - w) + pm(arriba) * w; al = m[..., 3:4]; m[..., :3] = np.where(al > 0, m[..., :3] * 255 / np.maximum(al, 1), 0); return m
# A, fundido A→B, B, fundido B→A: al repetirse, el final empalma con el principio sin costura
out = np.concatenate([A_[R:-R], mezcla(A_[-R:], B_[:R]), B_[R:-R], mezcla(B_[-R:], A_[:R])], 0)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT, 'kit_2_8_tronco_rep.png'), optimize=True)
d['tronco_rep'] = [out.shape[1], out.shape[0]]
print(json.dumps({'kit_2_8': d}))

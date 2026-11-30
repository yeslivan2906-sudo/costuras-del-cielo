"""KITS DE ÁRBOL DEL CAPÍTULO II (hojas de Yesli «Árbol de …», fondo magenta): tronco que se repite, copa con puerta,
raíces, ramas-plataforma (corta / mediana / larga, izquierda y derecha), puente colgante, repisa pequeña, farol, molinete,
flor, hongo y el fondo del bosque. Sin redibujar: solo se recorta.
Escribe assets/arboles/kit_2_N_*.png y assets/arboles/kit_2_N_fondo.jpg, e imprime KITS (medidas, fila del pasto de cada
rama y dónde está la puerta pintada en la copa) para index.html.  Uso: python3 -I herramientas/arboles/preparar_kits.py"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cortar import pieza, guardar, hoja
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', '..', 'assets', 'arboles')
CAJAS = {'tronco': (0, 180, 262, 995), 'copa': (258, 176, 668, 512), 'raices': (255, 525, 668, 762),
         'corta_i': (700, 186, 910, 284), 'corta_d': (950, 186, 1165, 284), 'mediana_i': (665, 282, 932, 398), 'mediana_d': (936, 282, 1205, 398),
         'larga_i': (600, 395, 934, 518), 'larga_d': (934, 395, 1240, 518), 'puente': (662, 545, 1002, 708), 'repisa': (1012, 585, 1218, 702)}
def pasto(im):   # fila (0-1) donde empieza la superficie para caminar: la primera fila cubierta en más del 55 % del ancho
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
def objetos(n):   # farol, molinete, …, flor, hongo: piezas de la fila de abajo, de izquierda a derecha
    col, al = hoja(n); m = cv2.dilate((al[780:962, 290:1530] > 0.35).astype(np.uint8), np.ones((5, 5), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    cs = sorted([s for s in st[1:].tolist() if s[4] > 3000 and s[3] > 90], key=lambda r: r[0])
    return [(290 + x, 780 + y, 290 + x + w, 780 + y + h) for x, y, w, h, _ in cs]
def limpia_borde(im):   # quita las columnas del borde que se llevaron un trocito del fondo del bosque (franja verde azulada)
    a = np.array(im.convert('RGBA')); r, g, b, al = [a[..., i].astype(int) for i in range(4)]
    teal = (al > 128) & (g > r + 15) & (b > r + 15) & (r + g + b < 300); h, w = al.shape
    x1 = w
    while x1 > w - 16 and teal[:, x1 - 1].mean() > 0.3: x1 -= 1
    x0 = 0
    while x0 < 16 and teal[:, x0].mean() > 0.3: x0 += 1
    if x0 == 0 and x1 == w: return im
    a[:, :x0, 3] = 0; a[:, x1:, 3] = 0
    return Image.fromarray(a, 'RGBA').crop((x0, 0, x1, h))
KITS = {}
for nv in ('2_1', '2_2', '2_3', '2_4', '2_5'):
    n = f'kit_{nv}.png'; d = {}
    for p, box in CAJAS.items():
        im = limpia_borde(pieza(n, box)); guardar(im, 'arboles', f'kit_{nv}_{p}'); d[p] = [im.width, im.height]
        if p.startswith(('corta', 'mediana', 'larga', 'repisa')): d[p].append(pasto(im))
    obs = objetos(n)
    for nombre, box in zip(('farol', 'molinete'), obs[:2]): guardar(pieza(n, box), 'arboles', f'kit_{nv}_{nombre}')
    for nombre, box in zip(('flor', 'hongo'), obs[-2:]): guardar(pieza(n, box), 'arboles', f'kit_{nv}_{nombre}')
    # tronco colgante (con sus cuerdas) y enredadera con espinas: van juntos en la fila; se cortan por caja fija
    tc = pieza(n, (585, 801, 772, 962)); guardar(tc, 'arboles', f'kit_{nv}_tronco_colgante'); d['tronco_colgante'] = [tc.width, tc.height]
    if len(obs) >= 7:   # hojas con espiral de aire: … espiral, enredadera, flor, hongo
        en = pieza(n, obs[-3]); guardar(en, 'arboles', f'kit_{nv}_espinas'); d['espinas'] = [en.width, en.height]
        es = pieza(n, obs[-4]); guardar(es, 'arboles', f'kit_{nv}_espiral')
    else:
        en = pieza(n, obs[-3]); guardar(en, 'arboles', f'kit_{nv}_espinas'); d['espinas'] = [en.width, en.height]
    # puerta pintada de la copa: la zona más clara y dorada del centro
    c = np.array(Image.open(os.path.join(OUT, f'kit_{nv}_copa.png')).convert('RGBA')).astype(int)
    h, w = c.shape[:2]; r, g, b, a = [c[..., i] for i in range(4)]
    m = (r > 200) & (g > 140) & (b < 140) & (a > 200); m[:, :int(w * .3)] = False; m[:, int(w * .7):] = False
    ys, xs = np.where(m); d['puerta'] = [int(np.median(xs)), int(np.percentile(ys, 92))] if len(xs) else [w // 2, int(h * .7)]
    # fondo del bosque (sin magenta): el rectángulo de la derecha
    rgb = np.array(Image.open(os.path.join(D, 'fuentes', n)).convert('RGB')).astype(int)
    mag = (np.abs(rgb[..., 0] - 255) < 60) & (rgb[..., 1] < 90) & (np.abs(rgb[..., 2] - 255) < 60)
    sub = ~mag[180:770, 1200:1536]; cols = np.where(sub.mean(0) > 0.85)[0]; rows = np.where(sub[:, cols.min() + 5:cols.max() - 5].mean(1) > 0.97)[0]
    x0, x1, y0, y1 = 1200 + cols.min() + 3, 1200 + cols.max() - 3, 180 + rows.min() + 3, 180 + rows.max() - 3
    f = Image.open(os.path.join(D, 'fuentes', n)).convert('RGB').crop((x0, y0, x1, y1))
    f.resize((720, round(f.height * 720 / f.width)), Image.LANCZOS).save(os.path.join(OUT, f'kit_{nv}_fondo.jpg'), quality=88)
    KITS['kit_' + nv] = d
# TRONCO SIN COSTURAS AL REPETIRSE: las últimas filas se funden con las primeras (fundido suave de color y de contorno),
# así al apilar el tronco no se ve la línea entre una pieza y la siguiente
for nv in ('2_1', '2_2', '2_3', '2_4', '2_5'):
    im = np.array(Image.open(os.path.join(OUT, f'kit_{nv}_tronco.png')).convert('RGBA')).astype(np.float32)
    h = im.shape[0]; R = int(h * 0.22)
    top, bot = im[:R], im[h - R:]
    w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)   # suave
    # premultiplica para fundir bien los bordes transparentes
    def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:4] / 255; return b
    mez = pm(bot) * (1 - w) + pm(top) * w
    al = mez[..., 3:4]; mez[..., :3] = np.where(al > 0, mez[..., :3] * 255 / np.maximum(al, 1), 0)
    out = np.concatenate([mez, im[R:h - R]], 0)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT, f'kit_{nv}_tronco_rep.png'), optimize=True)
    KITS['kit_' + nv]['tronco_rep'] = [out.shape[1], out.shape[0]]
print('const KITS = ' + json.dumps(KITS) + ';')

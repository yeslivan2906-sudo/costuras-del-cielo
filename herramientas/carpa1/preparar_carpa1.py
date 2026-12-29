"""TIERRA DEL TAPIZ, CAPÍTULO 1 «La Gran Carpa» (29 dic 2026). Arte hecho en el ChatGPT de Yesli (ella: «Así está bien»).
Fuentes en herramientas/carpa1/fuentes/ (verde #00FF00, cuadros separados por líneas blancas):
- carpa_hoja.png (1536 × 1024): plataformas larga/mediana/corta (pasto + franjas + banderines), cuerda floja dorada con postes,
  tambor-trampolín, aro, pelota, estrella, carpita y cuadro de tapiz.
- carpa_fondo.png (1024 × 1536): fondo de los niveles.
- carpa_enemigos.png y carpa_enemigos_2.png: foca malabarista, mono de calcetín y león de peluche (jefe del 1-12).
Salida: assets/arboles/kit_9_1_* (el «árbol» del kit es la carpa: copa = carpita, tronco = palo de rayas) y assets/carpa/*.
Uso: python3 -I herramientas/carpa1/preparar_carpa1.py   (imprime la entrada de KITS)"""
import os, sys, json
import numpy as np
from PIL import Image, ImageOps, ImageEnhance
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
def cerca(lista, x, y):   # la pieza cuya esquina está más cerca de (x, y)
    return min(lista, key=lambda t: (t[0][0] - x) ** 2 + (t[0][1] - y) ** 2)[1]
def repetible(im, borde=12):   # funde el borde de abajo con el de arriba para que se repita sin costura
    e = np.array(im).astype(np.float32); e = e[: e.shape[0] - e.shape[0] % 2]; Rr = borde
    w = np.linspace(0, 1, Rr)[:, None, None]; w = w * w * (3 - 2 * w); e[:Rr] = e[len(e) - Rr:] * (1 - w) + e[:Rr] * w
    return Image.fromarray(np.clip(e[:len(e) - Rr], 0, 255).astype(np.uint8), 'RGBA')

d = {}
P = piezas(os.path.join(F, 'carpa_hoja.png'))
LARGA, MEDIANA, CORTA = cerca(P, 32, 22), cerca(P, 33, 269), cerca(P, 577, 273)
ESTRELLA, CARPITA, TAPIZ = cerca(P, 935, 80), cerca(P, 1186, 24), cerca(P, 950, 397)
CUERDA, TAMBOR, ARO, PELOTA = cerca(P, 36, 489), cerca(P, 17, 734), cerca(P, 340, 709), cerca(P, 651, 721)
vertical(os.path.join(F, 'carpa_fondo.png'), 720, 1226).save(os.path.join(A, 'arboles', 'kit_9_1_fondo.jpg'), quality=88)
for nom, im0, wpx in [('larga', LARGA, 480), ('mediana', MEDIANA, 330), ('corta', CORTA, 200)]:
    im = ancho(im0, wpx)
    for lado, o in (('_i', im), ('_d', ImageOps.mirror(im))): q(o, 'arboles', 'kit_9_1_' + nom + lado); d[nom + lado] = [o.width, o.height, pasto(o)]
rp = ancho(CORTA, 160); q(rp, 'arboles', 'kit_9_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
# tambor de circo: el «hongo» del kit (rebota) y, dormido, el mismo tambor gris y aplastado (Lumi lo cose)
ta = ancho(TAMBOR, 120); q(ta, 'arboles', 'kit_9_1_hongo'); d['hongo'] = [ta.width, ta.height]
rgb = ImageEnhance.Brightness(ImageEnhance.Color(ta.convert('RGB')).enhance(0.15)).enhance(0.7)
dor = Image.merge('RGBA', (*rgb.split(), ta.split()[3])).resize((round(ta.width * 0.9), round(ta.height * 0.6)), Image.LANCZOS)
q(dor, 'arboles', 'kit_9_1_flor_cerrada'); d['flor_cerrada'] = [dor.width, dor.height]
# palo de rayas de la cuerda floja: el «tronco» de la carpa que baja detrás del nivel (tenue, se repite)
cw, ch = CUERDA.size; post = CUERDA.crop((0, 0, int(cw * 0.085), ch)); post = post.crop(post.getbbox())
pw, ph = post.size; palo = post.crop((int(pw * 0.22), int(ph * 0.22), int(pw * 0.78), int(ph * 0.68)))
palo = palo.resize((60, round(palo.height * 60 / palo.width)), Image.LANCZOS)
palo = Image.fromarray(np.vstack([np.array(palo)] * max(1, 600 // palo.height + 1)))
e = np.array(repetible(palo)).astype(np.float32); rep = Image.fromarray(np.dstack([e[..., :3] * 0.8, e[..., 3] * 0.55]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_9_1_tronco_rep'); q(rep, 'arboles', 'kit_9_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
co = ancho(CARPITA, 260); q(co, 'arboles', 'kit_9_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(LARGA, 430); q(ra, 'arboles', 'kit_9_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.62), 150]
# piezas propias del capítulo
q(ancho(CUERDA, 300), 'carpa', 'cuerda_floja')                       # cruce sobre un hueco
mid = CUERDA.crop((int(cw * 0.36), 0, int(cw * 0.64), ch)); mid = mid.crop(mid.getbbox())   # tramo del medio, casi recto
cuerda_v = mid.rotate(90, expand=True); cuerda_v = ancho(cuerda_v, 34)
cuerda_v = Image.fromarray(np.vstack([np.array(cuerda_v)] * max(1, 720 // cuerda_v.height + 1)))
q(repetible(cuerda_v, 8).crop((0, 0, 34, 700)), 'carpa', 'cuerda_trepar')   # cuerda para trepar (escaleras del nivel)
q(ancho(PELOTA, 110), 'carpa', 'pelota1')                              # pelota que rueda: plataforma que va y viene
q(ancho(ESTRELLA, 70), 'carpa', 'estrella'); q(ancho(ESTRELLA, 26), 'carpa', 'estrella_chica')
q(ancho(ARO, 90), 'carpa', 'aro'); q(ancho(CARPITA, 90), 'carpa', 'carpita'); q(ancho(TAPIZ, 200), 'carpa', 'pieza_tapiz')
q(ancho(TAMBOR, 70), 'carpa', 'tambor_chico')

# ---------------- enemigos ----------------
# hoja 1 (carpa_enemigos.png): foca quieta, foca lanzando, pelota · mono colgado, mono saltando, platillo · león rugiendo, león por el aro
# hoja 2 (carpa_enemigos_2.png), 3 filas × 5: foca (aviso, mareada, remendándose, remendada, quieta con la pelota) ·
# mono (agachado, cayendo, mareado, remendándose, remendado) · león (corre, corre, mareado, remendándose, remendado)
E1 = piezas(os.path.join(F, 'carpa_enemigos.png'))
def celdas(ruta, filas=(0, 340, 660, 1024), cols=(0, 307, 612, 918, 1224, 1536)):
    """las piezas de cada cuadro de la hoja 2 juntas (el «!» de la foca va con su cuadro)"""
    ps = piezas(ruta, minimo=200); out = {}
    for f in range(3):
        for c in range(5):
            dentro = [(xy, im) for xy, im in ps if filas[f] <= xy[1] + im.height / 2 < filas[f + 1] and cols[c] <= xy[0] + im.width / 2 < cols[c + 1]]
            x0 = min(xy[0] for xy, _ in dentro); y0 = min(xy[1] for xy, _ in dentro)
            x1 = max(xy[0] + im.width for xy, im in dentro); y1 = max(xy[1] + im.height for xy, im in dentro)
            L = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
            for xy, im in dentro: L.alpha_composite(im, (xy[0] - x0, xy[1] - y0))
            out[(f, c)] = L
    return out
E2 = celdas(os.path.join(F, 'carpa_enemigos_2.png'))
def guardar(nombre, cuadros, alto_px):
    """mismo lienzo para todos los cuadros (pies abajo, centrados) y mirando a la derecha, como los quiere el juego"""
    ims = [ImageOps.mirror(im) for _, im in cuadros]; Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); f = alto_px / Hc
    for (ks, _), im in zip(cuadros, ims):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im); L = esc(L, f)
        for k in ks.split(','): q(L, 'carpa', nombre + '_' + k)
guardar('foca', [('quieto1', cerca(E1, 116, 19)), ('lanzar1', cerca(E1, 648, 19)), ('aviso1', E2[(0, 0)]), ('golpe1,golpe2', E2[(0, 1)]),
                 ('remendarse1,remendarse2', E2[(0, 2)]), ('remendarse3,remendarse4', E2[(0, 3)]), ('quieto2', E2[(0, 4)])], 190)
q(alto(cerca(E1, 1236, 104), 26), 'carpa', 'foca_pelota1')
guardar('mono', [('quieta1,quieta2,aviso1', E2[(1, 0)]), ('saltar1', cerca(E1, 598, 376)), ('caer1', E2[(1, 1)]), ('mareada1,golpe1,golpe2', E2[(1, 2)]),
                 ('remendarse1,remendarse2', E2[(1, 3)]), ('remendarse3,remendarse4', E2[(1, 4)])], 190)
guardar('leon', [('correr1,correr3,ataque2', E2[(2, 0)]), ('correr2,correr4', E2[(2, 1)]), ('ataque1', cerca(E1, 857, 681)), ('girar1,girar2', cerca(E1, 185, 681)),
                 ('mareada1,mareada2,golpe1,golpe2', E2[(2, 2)]), ('remendarse1,remendarse2', E2[(2, 3)]), ('remendarse3,remendarse4', E2[(2, 4)])], 260)
# ---------------- hoja 2 (carpa_hoja_2.png): telón cerrado y abierto, foco, aro de tiro · galeras morada, azul, rosada, tapa de tambor ·
# banderines rosado, turquesa, amarillo, morado (para los telones secretos, el tambor al ritmo y los minijuegos del circo)
P2 = piezas(os.path.join(F, 'carpa_hoja_2.png'))
TEL, TELA, FOCO, AROT = cerca(P2, 16, 21), cerca(P2, 400, 22), cerca(P2, 805, 34), cerca(P2, 1174, 22)
q(alto(TEL, 220), 'carpa', 'telon'); q(alto(TELA, 220), 'carpa', 'telon_abierto'); q(alto(FOCO, 120), 'carpa', 'foco'); q(alto(AROT, 160), 'carpa', 'aro_tiro')
for nom, xy in (('morada', (24, 489)), ('azul', (408, 489)), ('rosada', (792, 489))): q(alto(cerca(P2, *xy), 170), 'carpa', 'galera_' + nom)
q(ancho(cerca(P2, 1169, 506), 140), 'carpa', 'tapa_tambor')
for nom, xy in (('rosado', (55, 765)), ('turquesa', (439, 766)), ('amarillo', (823, 765)), ('morado', (1207, 765))): q(alto(cerca(P2, *xy), 150), 'carpa', 'banderin_' + nom)
print(json.dumps({'kit_9_1': d}))

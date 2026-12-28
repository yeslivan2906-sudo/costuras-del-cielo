"""CAPÍTULO VIII «Nieve de algodón» (Tierra del Tapiz). Arte hecho en el ChatGPT de Yesli el 26-27 dic 2026 (ella: «Me gustan,
ármalo»; enemigos nuevos porque «Los enemigos deben de ser diferente y no quiero que los repitas»).
Fuentes (verde #00FF00, cuadros separados por líneas blancas):
- herramientas/arboles/fuentes/nieve_hoja8.png (1536 × 1024): islas de nieve larga/mediana/corta, hielo resbaloso, nube de
  algodón (rebota), carámbano, cinta de aurora (se trepa), copo dorado, pinito, pieza de tapiz. (La bolita de lana gris de la
  hoja NO se usa: ella pidió enemigos que no se repitan.)
- herramientas/arboles/fuentes/nieve_fondo8.png (941 × 1672) y nieve_mapa8.png (942 × 1670, 12 círculos).
- herramientas/criaturas/fuentes/nieve8_enemigos_1.png / _2.png: muñeco de nieve, pingüino y búho de escarcha.
- herramientas/criaturas/fuentes/nieve8_dragon_1.png / _2.png: el dragón de escarcha del 8-12.
Salida: assets/arboles/kit_8_1_*, assets/menus/mapa_capitulo8.jpg, assets/nieve/*.
Uso: python3 -I herramientas/nieve8/preparar_nieve8.py   (imprime la entrada de KITS)"""
import os, json
import numpy as np
from PIL import Image, ImageOps, ImageEnhance
import cv2
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); A = os.path.join(R, 'assets')
FA = os.path.join(R, 'herramientas', 'arboles', 'fuentes'); FC = os.path.join(R, 'herramientas', 'criaturas', 'fuentes')

def cargar(ruta, lineas):
    """color sin el verde y alfa por distancia al verde puro. La nieve es blanca, así que las líneas blancas que separan los
    cuadros se borran por su sitio (lineas = rectángulos x0, y0, x1, y1) y no por su color."""
    a = np.array(Image.open(ruta).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
    al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
    col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
    borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
    H, W = al.shape
    for x0, y0, x1, y1 in lineas + [(0, 0, W, 6), (0, H - 8, W, H), (0, 0, 6, H), (W - 6, 0, W, H)]: al[y0:y1, x0:x1] = 0
    return col, al

def recorte(col, al, box, todo=False, minimo=400):
    """las manchas que caen ENTERAS dentro de la caja (todo=False: solo la mancha más grande y lo que está pegado a ella)"""
    x0, y0, x1, y1 = box[0] + 7, box[1] + 7, box[2] - 7, box[3] - 7   # 7 px adentro: fuera los bordes de las líneas blancas
    a = al[y0:y1, x0:x1].copy(); c = col[y0:y1, x0:x1]
    m = (a > 0.5).astype(np.uint8); m2 = cv2.dilate(m, np.ones((9, 9), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m2, connectivity=8)
    keep = np.zeros(k, bool)
    if k > 1:
        if todo: keep[1:] = st[1:, 4] >= minimo
        else: keep[1 + int(np.argmax(st[1:, 4]))] = True
    a = np.where(keep[lab], a, 0)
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
def vertical(ruta, w, h):
    f = Image.open(ruta).convert('RGB'); wq = round(f.height * w / h)
    if wq <= f.width: x0 = (f.width - wq) // 2; f = f.crop((x0, 0, x0 + wq, f.height))
    else: hq = round(f.width * h / w); y0 = (f.height - hq) // 2; f = f.crop((0, y0, f.width, y0 + hq))
    return f.resize((w, h), Image.LANCZOS)
def lienzo(ims, abajo=True):
    W_, H_ = max(i.width for i in ims), max(i.height for i in ims); out = []
    for i in ims:
        c = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); c.paste(i, ((W_ - i.width) // 2, H_ - i.height if abajo else (H_ - i.height) // 2)); out.append(c)
    return out

d = {}
# ---------------- hoja de piezas ----------------
col, al = cargar(os.path.join(FA, 'nieve_hoja8.png'), [(880, 0, 890, 600), (1091, 0, 1100, 600), (0, 415, 882, 424), (0, 596, 1536, 605),
                                                         (0, 800, 882, 809), (1096, 313, 1536, 322), (513, 420, 521, 600), (880, 600, 890, 1024)])
LARGA, MEDIANA, CORTA = (6, 6, 882, 226), (6, 226, 545, 417), (545, 226, 882, 417)
HIELO, NUBE, CINTA = (6, 423, 515, 598), (520, 423, 882, 598), (6, 808, 882, 1016)
CARAMBANO, COPO, PINO, TAPIZ = (888, 6, 1093, 598), (1098, 6, 1530, 315), (1098, 320, 1530, 598), (888, 604, 1530, 1016)
vertical(os.path.join(FA, 'nieve_fondo8.png'), 720, 1226).save(os.path.join(A, 'arboles', 'kit_8_1_fondo.jpg'), quality=88)
vertical(os.path.join(FA, 'nieve_mapa8.png'), 720, 1280).save(os.path.join(A, 'menus', 'mapa_capitulo8.jpg'), quality=90)
for nom, box, wpx in [('larga', LARGA, 480), ('mediana', MEDIANA, 330), ('corta', CORTA, 200)]:
    im = ancho(recorte(col, al, box, todo=True), wpx)
    for lado, o in (('_i', im), ('_d', ImageOps.mirror(im))): q(o, 'arboles', 'kit_8_1_' + nom + lado); d[nom + lado] = [o.width, o.height, pasto(o)]
rp = ancho(recorte(col, al, CORTA, todo=True), 160); q(rp, 'arboles', 'kit_8_1_repisa'); d['repisa'] = [rp.width, rp.height, pasto(rp)]
hi = ancho(recorte(col, al, HIELO), 330); q(hi, 'arboles', 'kit_8_1_hielo'); d['hielo'] = [hi.width, hi.height, pasto(hi)]
# nube de algodón: el «hongo» del kit (rebota) y, dormida, la misma nube gris y desinflada (Lumi la cose)
nu = ancho(recorte(col, al, NUBE), 200); q(nu, 'arboles', 'kit_8_1_hongo'); d['hongo'] = [nu.width, nu.height]
rgb = ImageEnhance.Brightness(ImageEnhance.Color(nu.convert('RGB')).enhance(0.15)).enhance(0.7)
dor = Image.merge('RGBA', (*rgb.split(), nu.split()[3])).resize((round(nu.width * 0.8), round(nu.height * 0.66)), Image.LANCZOS)
q(dor, 'arboles', 'kit_8_1_flor_cerrada'); d['flor_cerrada'] = [dor.width, dor.height]
# cinta de aurora: de lado en la hoja; parada para trepar, y tenue como «tronco» que se repite detrás del nivel
ci = recorte(col, al, CINTA).rotate(90, expand=True); q(alto(ci, 700), 'nieve', 'cinta_aurora')
e = np.array(ancho(ci, 150)).astype(np.float32); Rr = 10; t = e[: e.shape[0] - e.shape[0] % 2]
w = np.linspace(0, 1, Rr)[:, None, None]; w = w * w * (3 - 2 * w); t[:Rr] = t[len(t) - Rr:] * (1 - w) + t[:Rr] * w
rep = np.clip(t[:len(t) - Rr], 0, 255); rep = Image.fromarray(np.dstack([rep[..., :3] * 0.72, rep[..., 3] * 0.4]).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_8_1_tronco_rep'); q(rep, 'arboles', 'kit_8_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
co = ancho(recorte(col, al, PINO), 260); q(co, 'arboles', 'kit_8_1_copa'); d['copa'] = [co.width, co.height]
ra = ancho(recorte(col, al, LARGA, todo=True), 430); q(ra, 'arboles', 'kit_8_1_raices'); d['raices'] = [ra.width, ra.height]
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.62), 150]
car = recorte(col, al, CARAMBANO); q(alto(car, 150), 'nieve', 'carambano')
q(ancho(recorte(col, al, COPO), 70), 'nieve', 'copo'); q(ancho(recorte(col, al, COPO), 22), 'nieve', 'copo_chico')
q(ancho(recorte(col, al, PINO), 80), 'nieve', 'pino'); q(ancho(recorte(col, al, TAPIZ), 200), 'nieve', 'pieza_tapiz')

# ---------------- enemigos ----------------
def frames(ruta, lineas, cajas):
    c, a = cargar(ruta, lineas); return [ImageOps.mirror(recorte(c, a, b)) for b in cajas]   # en la hoja miran a la izquierda; el juego los quiere a la derecha
# hoja 1: 3 filas (muñeco, pingüino, búho) · hoja 2: 3 filas × 4 (aviso, golpe, remendándose, remendado)
L1 = [(0, 364, 1536, 373), (0, 669, 1536, 680), (545, 0, 555, 370), (1142, 0, 1151, 370), (492, 370, 501, 678), (982, 370, 991, 678),
      (546, 678, 555, 1024), (1105, 678, 1114, 1024)]
F1 = frames(os.path.join(FC, 'nieve8_enemigos_1.png'), L1, [(9, 9, 547, 366), (552, 9, 1144, 366), (1148, 9, 1527, 366),
                                                          (9, 371, 494, 671), (498, 371, 984, 671), (988, 371, 1527, 671),
                                                          (9, 678, 548, 1012), (552, 678, 1107, 1012), (1111, 678, 1527, 1012)])
L2 = [(0, 337, 1536, 348), (0, 653, 1536, 663)] + [(x - 2, 0, x + 8, 1024) for x in (382, 763, 1146)]
F2 = frames(os.path.join(FC, 'nieve8_enemigos_2.png'), L2, [(x0, y0, x1, y1) for (y0, y1) in ((9, 339), (346, 655), (661, 1013))
                                                           for (x0, x1) in ((9, 384), (389, 765), (770, 1148), (1153, 1526))])
def guardar(nombre, cuadros, alto_px):
    lz = lienzo([im for _, im in cuadros]); f = alto_px / lz[0].height
    for (k, _), im in zip(cuadros, lz): q(esc(im, f), 'nieve', nombre + '_' + k)
av, go, rd, rm = 0, 1, 2, 3
for i, (nom, base) in enumerate([('muneco', [('quieto1', F1[0]), ('lanzar1', F1[1])]),
                                 ('pinguino', [('caminar1', F1[3]), ('caminar2', F1[4]), ('panza1', F1[5])]),
                                 ('buho', [('volar1', F1[6]), ('volar2', F1[7])])]):
    fila = F2[i * 4:(i + 1) * 4]
    guardar(nom, base + [('aviso1', fila[av]), ('golpe1', fila[go]), ('golpe2', fila[go]), ('remendarse1', fila[rd]), ('remendarse2', fila[rd]),
                         ('remendarse3', fila[rm]), ('remendarse4', fila[rm])], 180)
q(alto(F1[2], 26), 'nieve', 'muneco_bola1'); q(alto(F1[8], 26), 'nieve', 'buho_copo1')
# dragón de escarcha (el grande del 8-12)
LD1 = [(0, 517, 1536, 528), (660, 0, 671, 520), (1261, 0, 1271, 520), (1262, 263, 1536, 272), (919, 520, 930, 1024)]
D1 = frames(os.path.join(FC, 'nieve8_dragon_1.png'), LD1, [(5, 5, 662, 519), (669, 5, 1263, 519), (1269, 5, 1531, 265), (1269, 270, 1531, 519),
                                                          (5, 526, 921, 1017), (927, 526, 1531, 1017)])
LD2 = [(0, 486, 1536, 497), (763, 0, 773, 1024)]
D2 = frames(os.path.join(FC, 'nieve8_dragon_2.png'), LD2, [(7, 6, 765, 488), (771, 6, 1530, 488), (7, 495, 765, 1012), (771, 495, 1530, 1012)])
lz = lienzo([D1[0], D1[1], D1[4], D1[5], D2[0], D2[1], D2[2], D2[3]], abajo=False); f = 300 / lz[0].height
for k, im in zip(['volar1', 'volar2', 'soplar1', 'aturdido1', 'aviso1', 'golpe1', 'remendarse1', 'remendarse3'], lz): q(esc(im, f), 'nieve', 'dragon_' + k)
for a_, b_ in (('golpe1', 'golpe2'), ('remendarse1', 'remendarse2'), ('remendarse3', 'remendarse4')):
    Image.open(os.path.join(A, 'nieve', 'dragon_' + a_ + '.png')).save(os.path.join(A, 'nieve', 'dragon_' + b_ + '.png'))
q(alto(D1[2], 60), 'nieve', 'dragon_rafaga1'); q(alto(D1[3], 60), 'nieve', 'dragon_carambano1')
print(json.dumps({'kit_8_1': d}))

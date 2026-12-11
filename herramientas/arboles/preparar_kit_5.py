"""CAPÍTULO V «El Gran Tejido» (hojas de Yesli hechas con ChatGPT, fondo verde #00FF00, 11 dic 2026).
- fuentes/tejido_telar.png        → copa (el gran telar; la puerta del nivel va delante de su base)
- fuentes/tejido_arco.png         → raíces (el carrete sobre nubes)
- fuentes/tejido_piezas.png       → tronco que se repite (la escalera de hilo), antorcha (farolito), columna rota (carrete)
- fuentes/tejido_plataformas.png  → plataforma corta, mediana, repisa y puente de carretes
- fuentes/tejido_larga_flores.png → plataforma larga
- fuentes/tejido_trampas.png      → hongo resorte, farol, espinas (las tijeras abiertas) y las trampas del capítulo:
                                    bloque, bloque con grieta, polvo, guardián (carrete del rayo) y su rayo
- fuentes/tejido_mapa.png         → assets/menus/mapa_capitulo5.jpg (720 × 1280)
- fuentes/tejido_fondo.png        → assets/arboles/kit_5_1_fondo.jpg (720 × 1226). MIENTRAS Yesli no lo mande, se pinta
                                    un cielo de noche provisional (degradado, nubes de fieltro y estrellas) para que el
                                    nivel no use el fondo de otro capítulo.
Uso: python3 -I herramientas/arboles/preparar_kit_5.py  (imprime la entrada de KITS)"""
import os, json
import numpy as np, cv2
from PIL import Image, ImageOps, ImageDraw, ImageFilter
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
def recorte(n, box):
    """recorte tal cual (para piezas pegadas a otras, como el rayo que sale de los carretes)"""
    col, al, _ = hoja(n); x0, y0, x1, y1 = box
    im = Image.fromarray(np.dstack([col[y0:y1, x0:x1], al[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
def sin_blanco(im):
    """quita las manchas casi blancas (la línea de «corte» punteada junto a las tijeras)"""
    a = np.array(im); m = (a[..., 3] > 128).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    for i in range(1, k):
        if a[lab == i][:, :3].mean(0).min() > 200: a[cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0, 3] = 0
    im = Image.fromarray(a, 'RGBA'); return im.crop(im.getbbox())
def apretar(im, px):
    """recoge el halo de luz que quedó teñido de verde (el borde de alfa baja)"""
    a = np.array(im).astype(np.float32); m = cv2.erode((a[..., 3] > 200).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1)
    m = cv2.GaussianBlur(m.astype(np.float32), (2 * px + 1, 2 * px + 1), 0); a[..., 3] = np.minimum(a[..., 3], m * 255)
    im = Image.fromarray(a.astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
def rayo_rosa(im):
    """el rayo de hilo rosa: el halo sobre verde quedó gris verdoso; se vuelve a teñir de rosa por su brillo"""
    a = np.array(im).astype(np.float32); l = a[..., :3].mean(-1, keepdims=True) / 255
    rosa = np.array([255, 110, 225], np.float32); a[..., :3] = rosa * (1 - l ** 2) + 255 * l ** 2
    a[..., 3] *= np.clip(l[..., 0] * 1.6, 0, 1); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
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

def fondo_provisional():
    """cielo de noche de fieltro: degradado azul-morado, nubes lilas cosidas y estrellas doradas (se reemplaza con la de Yesli)"""
    W_, H_ = 720, 1226; r = np.random.default_rng(5)
    y = np.linspace(0, 1, H_)[:, None]; arriba = np.array([22, 18, 58]); abajo = np.array([74, 44, 112])
    g = (arriba * (1 - y[..., None]) + abajo * y[..., None]) * np.ones((1, W_, 1))
    g += r.normal(0, 4, g.shape)                                                       # grano de fieltro
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), 'RGB'); d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(14):                                                                # nubes lejanas
        cx, cy, R = r.integers(-60, W_ + 60), r.integers(80, H_ - 40), r.integers(40, 90)
        for k in range(5):
            ox, oy, rr = cx + (k - 2) * R * 0.7, cy + r.integers(-12, 12), R * r.uniform(.55, .9)
            d.ellipse([ox - rr, oy - rr * .7, ox + rr, oy + rr * .7], fill=(150, 120, 200, 70))
    im = im.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(90):                                                                # estrellas
        x, y0, t = r.integers(0, W_), r.integers(0, H_), r.uniform(1.2, 3.2)
        d.ellipse([x - t * 2.2, y0 - t * 2.2, x + t * 2.2, y0 + t * 2.2], fill=(255, 220, 140, 40))
        d.ellipse([x - t, y0 - t, x + t, y0 + t], fill=(255, 236, 170, 230))
    return im

os.makedirs(os.path.join(A, 'arboles'), exist_ok=True)
ff = os.path.join(F, 'tejido_fondo.png')
if os.path.exists(ff):    # el de Yesli: se recorta al centro a la forma de los otros fondos (720 × 1226)
    f = Image.open(ff).convert('RGB'); wq = round(f.height * 720 / 1226)
    if wq <= f.width: x0 = (f.width - wq) // 2; f = f.crop((x0, 0, x0 + wq, f.height))
    else: hq = round(f.width * 1226 / 720); y0 = (f.height - hq) // 2; f = f.crop((0, y0, f.width, y0 + hq))
    f = f.resize((720, 1226), Image.LANCZOS)
else: f = fondo_provisional()
f.save(os.path.join(A, 'arboles', 'kit_5_1_fondo.jpg'), quality=88)
Image.open(os.path.join(F, 'tejido_mapa.png')).convert('RGB').resize((720, 1280), Image.LANCZOS).save(os.path.join(A, 'menus', 'mapa_capitulo5.jpg'), quality=90)

d = {}
# el árbol del capítulo: el gran telar arriba (430 px de ancho, como las copas del III y el IV), el carrete sobre nubes abajo
copa = ancho(pieza('tejido_telar.png', (0, 0, 1536, 1024)), 430); q(copa, 'arboles', 'kit_5_1_copa'); d['copa'] = [copa.width, copa.height]
rai = ancho(pieza('tejido_arco.png', (1300, 110, 1774, 540)), 430); q(rai, 'arboles', 'kit_5_1_raices'); d['raices'] = [rai.width, rai.height]
# el «tronco» es la escalera de hilo: se corta por la mitad de dos huecos con tres peldaños entre ellos, así se repite sin costura
esca = ancho(pieza('tejido_piezas.png', (1370, 656, 1515, 990)), 150); e = np.array(esca).astype(np.float32)
fila = (e[:, int(e.shape[1] * .3):int(e.shape[1] * .7), 3] > 128).mean(1) > 0.5
sube = [y for y in range(1, len(fila)) if fila[y] and not fila[y - 1]]; baja = [y for y in range(1, len(fila)) if not fila[y] and fila[y - 1]]
hueco = [(b + s_) // 2 for b in baja for s_ in sube if s_ > b and not any(b < s2 < s_ for s2 in sube if s2 != s_)]
a0, a1 = hueco[0], hueco[3]; t = e[a0:a1]; h = t.shape[0]; R = 6
w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w); t[:R] = t[h - R:] * (1 - w) + t[:R] * w   # funde la unión
rep = Image.fromarray(np.clip(t[:h - R], 0, 255).astype(np.uint8), 'RGBA')
q(rep, 'arboles', 'kit_5_1_tronco_rep'); q(rep, 'arboles', 'kit_5_1_tronco'); d['tronco_rep'] = d['tronco'] = [rep.width, rep.height]
# adornos del nivel
for nom, hj, box, wpx, crudo in [('hongo', 'tejido_trampas.png', (5, 780, 180, 1012), 200, False),
                                 ('farol', 'tejido_trampas.png', (1104, 769, 1262, 1002), 170, False),
                                 ('antorcha', 'tejido_piezas.png', (777, 830, 872, 1002), 100, False),
                                 ('espinas', 'tejido_trampas.png', (1302, 204, 1532, 379), 260, False),
                                 ('columna_rota', 'tejido_piezas.png', (991, 439, 1292, 667), 260, False)]:
    im = (recorte if crudo else pieza)(hj, box)
    if nom == 'espinas': im = sin_blanco(im)
    if nom == 'farol': im = apretar(im, 7)
    im = ancho(im, wpx); q(im, 'arboles', 'kit_5_1_' + nom); d[nom] = [im.width, im.height]
# plataformas (se dibujan al ancho de cada isla; aquí solo se deja buena resolución)
for nom, hj, box, wpx in [('corta_i', 'tejido_plataformas.png', (1160, 15, 1735, 440), 260), ('mediana_i', 'tejido_plataformas.png', (35, 0, 1080, 510), 420),
                          ('larga_i', 'tejido_larga_flores.png', (0, 70, 1774, 835), 560)]:
    im = ancho(pieza(hj, box), wpx); q(im, 'arboles', 'kit_5_1_' + nom); d[nom] = [im.width, im.height, pasto(im)]
    o = ImageOps.mirror(im); n2 = nom[:-2] + '_d'; q(o, 'arboles', 'kit_5_1_' + n2); d[n2] = [o.width, o.height, pasto(o)]
for nom, box, wpx in [('repisa', (1200, 470, 1760, 870), 200), ('puente', (20, 450, 1180, 875), 330)]:
    im = ancho(pieza('tejido_plataformas.png', box), wpx); q(im, 'arboles', 'kit_5_1_' + nom); d[nom] = [im.width, im.height] + ([pasto(im)] if nom == 'repisa' else [])
# la puerta del nivel va delante de la base del telar (centro, casi abajo); 150 = ancho de referencia como en el III y el IV
d['puerta'] = [d['copa'][0] // 2, round(d['copa'][1] * 0.95), 150]
# trampas del capítulo (misma escala entre ellas; el bloque queda de 170 px como el del III y el IV)
T = 'tejido_trampas.png'; FT = 170 / pieza(T, (25, 6, 210, 192)).width
for nom, box, crudo in [('bloque', (25, 6, 210, 192), False), ('bloque_grieta', (425, 6, 616, 192), False), ('polvo', (627, 5, 827, 192), False),
                        ('estatua', (440, 417, 532, 604), True), ('rayo', (545, 440, 712, 580), True)]:
    im = (recorte if crudo else pieza)(T, box)
    if nom == 'rayo': im = rayo_rosa(im)
    q(esc(im, FT * (2.4 if nom == 'rayo' else 1)), 'tejido', nom)
print(json.dumps({'kit_5_1': d}))

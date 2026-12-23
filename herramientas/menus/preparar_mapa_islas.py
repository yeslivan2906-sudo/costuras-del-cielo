"""MAPA PRINCIPAL NUEVO: «Mapa de Islas Flotantes Bordadas» (dibujo de Yesli, 23 dic 2026,
fuentes/mapa_islas_bordadas.png, 941 × 1672). Yesli: «con este hacemos lo que en la otra imagen no se pudo, que todos
los mundos se ven bien y no hay ninguno tapado; colocarle el movimiento a todo» y «que los mundos estén en gris; luego
que se haya desbloqueado coja color, y las cuerdas también, las que los une».

Todo sale de su mismo dibujo, sin redibujar nada:
  assets/menus/mapa_costura.jpg              → el dibujo entero, 720 × 1280 (llena la pantalla, 9:16)
  assets/menus/mapa_i_<pieza>.png            → cada cosa que se mueve, recortada con fondo transparente:
        nube1..6 (las nubes sueltas), estrella1..4 (las estrellas colgadas), grulla1..2, molino (las aspas)
  assets/menus/mapa_i_<pieza>_fondo.png      → lo que había detrás de esa pieza, rellenado (queda quieto debajo)
  assets/menus/mapa_i_isla<N>_gris.png       → la isla del capítulo N en gris (se pone encima mientras está cerrado)
  assets/menus/mapa_i_hilo<N>_gris.png       → el tramo del hilo dorado que llega a la isla N, apagado
  assets/menus/mapa_i_grulla<N>_gris.png     → las grullas en gris (vuelan sobre el bosque del Cap. II)
  herramientas/menus/mapa_islas_piezas.json  → dónde va cada cosa, en unidades del juego (360 × 640)
Las islas en gris se sacan del dibujo ya sin las piezas que se mueven, para que no quede una grulla gris pintada
debajo de la grulla que vuela.
También pone esas posiciones en index.html (const MAPA_ISLAS). Después: python3 -I herramientas/empaquetar_assets.py
Uso: python3 -I herramientas/menus/preparar_mapa_islas.py [carpeta_de_vista]   (la carpeta guarda imágenes para revisar)"""
import os, sys, json
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '..', '..', 'assets', 'menus')
VISTA = sys.argv[1] if len(sys.argv) > 1 else None
im = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_islas_bordadas.png')).convert('RGB'))
AL, AN = im.shape[:2]; K = 360 / AN                      # px del dibujo → unidades del juego (la pantalla mide 360 × 640)
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(int); HU, SA, VA = hsv[..., 0], hsv[..., 1], hsv[..., 2]
FONDO = ((HU >= 112) & (HU <= 143) & (SA >= 165)) | ((HU >= 112) & (HU <= 150) & (VA < 70))   # el cielo de fieltro morado
NUBE = (HU >= 92) & (HU <= 112) & (SA < 170) & (VA > 150)
ORO = (HU >= 8) & (HU <= 38) & (SA >= 90) & (VA >= 170)
u = lambda v: round(float(v) * K, 1)
info = {'K': K, 'piezas': {}, 'islas': {}, 'hilos': {}}

Image.fromarray(im).resize((720, 1280), Image.LANCZOS).save(os.path.join(SAL, 'mapa_costura.jpg'), quality=90)

def mayor(m):
    """la mancha más grande, sin huecos"""
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if k < 2: return m
    i = 1 + int(np.argmax(st[1:, 4])); m = (lab == i).astype(np.uint8) * 255
    cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = np.zeros_like(m); cv2.drawContours(m, cnt, -1, 255, -1); return m

def grandes(m, parte=0.03):
    """las manchas grandes (la isla y lo que cuelga de ella, como el estandarte), sin huecos"""
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if k < 2: return m
    top = st[1:, 4].max(); z = np.isin(lab, [i for i in range(1, k) if st[i, 4] >= top * parte]).astype(np.uint8) * 255
    cnt, _ = cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); z = np.zeros_like(z); cv2.drawContours(z, cnt, -1, 255, -1); return z

def recorte(mask):
    ys, xs = np.where(mask > 0); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

# ---------- 1. las piezas que se mueven: máscara de cada una en todo el dibujo ----------
PIEZAS = {}
def caja(b): x0, y0, x1, y1 = b; z = np.zeros((AL, AN), np.uint8); return z, (slice(y0, y1), slice(x0, x1))
# nubes sueltas: mucho más claras que el cielo
for n, b in {1: (0, 140, 272, 258), 2: (688, 108, 941, 242), 3: (4, 392, 204, 482), 4: (768, 592, 941, 698),
             5: (0, 768, 178, 862), 6: (608, 1032, 941, 1188)}.items():
    z, sl = caja(b); c = im[sl].astype(int).mean(2) > 105
    m = cv2.morphologyEx(c.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); z[sl] = mayor(m)
    PIEZAS['nube%d' % n] = cv2.dilate(z, np.ones((3, 3), np.uint8))
# estrellas colgadas: el hilito dorado y la estrella (todo lo dorado de su franja)
for n, b in {1: (122, 0, 178, 120), 2: (802, 0, 858, 108), 3: (48, 262, 108, 380), 4: (836, 212, 896, 310)}.items():
    z, sl = caja(b); o = (ORO[sl] | ((HU[sl] >= 8) & (HU[sl] <= 40) & (SA[sl] >= 60) & (VA[sl] >= 120))).astype(np.uint8) * 255
    o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((9, 3), np.uint8)); z[sl] = cv2.dilate(mayor(o), np.ones((5, 5), np.uint8))
    PIEZAS['estrella%d' % n] = z
# grullas de papel: crema, poco color
for n, b in {1: (494, 772, 570, 832), 2: (786, 732, 854, 784)}.items():
    z, sl = caja(b); c = ((SA[sl] < 95) & (VA[sl] > 150)).astype(np.uint8) * 255
    c = cv2.morphologyEx(c, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); z[sl] = cv2.dilate(mayor(c), np.ones((3, 3), np.uint8))
    PIEZAS['grulla%d' % n] = z
# aspas del molino: las 4 aspas en X alrededor del botón, sin el techo morado ni el cielo
EJE = (291, 981)
z = np.zeros((AL, AN), np.uint8)
for ang, largo in ((-135, 92), (-45, 88), (135, 88), (45, 92)):
    a = np.radians(ang); d = np.array([np.cos(a), np.sin(a)]); p = np.array([-d[1], d[0]]); c0 = np.array(EJE, float)
    pts = [c0 + p * 14, c0 + d * largo + p * 30, c0 + d * largo - p * 30, c0 - p * 14]
    cv2.fillPoly(z, [np.round(pts).astype(np.int32)], 255)
cv2.circle(z, EJE, 30, 255, -1)
z[FONDO | ((HU >= 135) & (HU <= 180) & (SA > 90)) | (HU <= 6) & (SA > 120)] = 0   # sin cielo, techo morado ni techos rosados
PIEZAS['molino'] = cv2.dilate(mayor(cv2.morphologyEx(z, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))), np.ones((3, 3), np.uint8))
PIVOTE = {'estrella1': 'arriba', 'estrella2': 'arriba', 'estrella3': 'arriba', 'estrella4': 'arriba', 'molino': EJE}

# ---------- 2. el dibujo sin las piezas (rellenado) ----------
todo = np.zeros((AL, AN), np.uint8)
for m in PIEZAS.values(): todo |= m
limpio = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), cv2.dilate(todo, np.ones((7, 7), np.uint8)), 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)

def guardar(nombre, rgb, alfa, x0, y0):
    Image.fromarray(np.dstack([rgb, alfa]).astype(np.uint8), 'RGBA').save(os.path.join(SAL, 'mapa_i_' + nombre + '.png'), optimize=True)

for n, m in PIEZAS.items():
    x0, y0, x1, y1 = recorte(m); c = im[y0:y1, x0:x1]; a = cv2.GaussianBlur(m[y0:y1, x0:x1], (5, 5), 0)
    guardar(n, c, a, x0, y0)
    P = 22; fx0, fy0, fx1, fy1 = max(0, x0 - P), max(0, y0 - P), min(AN, x1 + P), min(AL, y1 + P)
    borde = cv2.GaussianBlur(cv2.dilate(m[fy0:fy1, fx0:fx1], np.ones((13, 13), np.uint8)), (11, 11), 0)
    guardar(n + '_fondo', limpio[fy0:fy1, fx0:fx1], borde, fx0, fy0)
    pv = PIVOTE.get(n)
    if pv == 'arriba': ys = np.where(m[y0:y1].any(1))[0]; xs = np.where(m[y0 + ys[0]] > 0)[0]; pv = (int(xs.mean()), y0)
    info['piezas'][n] = {'x': u(x0), 'y': u(y0), 'fx': u(fx0), 'fy': u(fy0), 'w': int(x1 - x0), 'h': int(y1 - y0),
                         'borde': 'izq' if x0 == 0 else 'der' if x1 >= AN else 'arriba' if y0 == 0 else ''}
    if pv: info['piezas'][n]['px'] = int(pv[0] - x0); info['piezas'][n]['py'] = int(pv[1] - y0)

# ---------- 3. las islas (cada capítulo) ----------
CAJA = {5: (265, 35, 655, 330), 4: (505, 320, 940, 610), 3: (12, 455, 445, 755), 2: (415, 685, 930, 1015), 1: (18, 905, 465, 1260)}
# La Fisura tiene telas moradas casi del mismo color que el cielo: su contorno va a mano (px del dibujo)
FISURA = [(543, 432), (550, 422), (575, 405), (615, 377), (650, 372), (700, 357), (735, 340), (765, 332), (800, 327), (820, 342), (845, 370),
          (870, 367), (880, 390), (872, 432), (860, 450), (885, 460), (915, 470), (927, 500), (925, 535), (910, 545), (887, 502),
          (880, 515), (850, 545), (805, 582), (760, 587), (715, 600), (690, 590), (650, 570), (622, 600), (607, 570), (575, 550),
          (540, 530), (520, 495), (535, 475), (555, 455), (585, 435), (560, 435)]
BOTON = {5: (403, 265), 4: (695, 538), 3: (193, 688), 2: (678, 933), 1: (265, 1170)}   # el botón naranja de cada isla (px)
ISLA = {}
for n, (x0, y0, x1, y1) in CAJA.items():
    c = im[y0:y1, x0:x1]; f = (FONDO | NUBE)[y0:y1, x0:x1]
    m = np.where(f, cv2.GC_PR_BGD, cv2.GC_PR_FGD).astype(np.uint8); m[f & (SA[y0:y1, x0:x1] > 200)] = cv2.GC_BGD
    hu, sa = HU[y0:y1, x0:x1], SA[y0:y1, x0:x1]
    seguro = ~f & (sa > 100) & ((hu < 100) | (hu > 152))                   # colores que el cielo nunca tiene (rosado, verde, dorado...)
    m[cv2.erode(seguro.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = cv2.GC_FGD
    if n == 5:   # el árbol morado de la derecha del Gran Telar es casi del color del cielo
        arbol = np.zeros(c.shape[:2], np.uint8); cv2.ellipse(arbol, (600 - x0, 128 - y0), (44, 34), 0, 0, 360, 255, -1); m[arbol > 0] = cv2.GC_FGD
    if n == 4:
        pol = np.zeros(c.shape[:2], np.uint8); cv2.fillPoly(pol, [np.array(FISURA) - (x0, y0)], 255)
        m[:] = cv2.GC_BGD; m[cv2.dilate(pol, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_FGD; m[cv2.erode(pol, np.ones((31, 31), np.uint8)) > 0] = cv2.GC_FGD
    m[:3], m[-3:], m[:, :3], m[:, -3:] = cv2.GC_BGD, cv2.GC_BGD, cv2.GC_BGD, cv2.GC_BGD
    cv2.grabCut(cv2.cvtColor(c, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    mk = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8) * 255
    if n == 4: mk = cv2.bitwise_or(mk, cv2.erode(pol, np.ones((41, 41), np.uint8)))
    mk = grandes(cv2.morphologyEx(mk, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)))
    z = np.zeros((AL, AN), np.uint8); z[y0:y1, x0:x1] = mk; ISLA[n] = z

# ---------- 4. el hilo dorado: un tramo por cada isla a la que llega (2…5) ----------
islas = np.zeros((AL, AN), np.uint8)
for m in ISLA.values(): islas |= m
# cada tramo va por su camino (px del dibujo, de la isla N-1… a la N); se toma lo dorado brillante a lo largo del camino
CAMINO = {5: [(470, 285), (455, 312), (435, 330), (420, 352), (415, 378), (425, 398), (455, 414), (480, 425), (510, 433), (535, 442), (552, 452), (568, 468)],
          4: [(568, 540), (555, 552), (530, 562), (487, 570), (465, 575), (440, 582), (420, 592), (403, 601)],
          3: [(316, 688), (298, 705), (290, 722), (292, 745), (305, 762), (330, 772), (372, 782), (400, 790), (430, 800), (455, 815), (470, 832), (478, 846)],
          2: [(528, 934), (540, 950), (546, 968), (543, 990), (532, 1005), (510, 1015), (462, 1020), (430, 1028), (400, 1042), (380, 1055), (370, 1064)]}
BRILLO = ((HU >= 12) & (HU <= 32) & (SA >= 105) & (VA >= 195)).astype(np.uint8) * 255
HILO = {}
for n, pts in CAMINO.items():
    pasillo = np.zeros((AL, AN), np.uint8); cv2.polylines(pasillo, [np.array(pts, np.int32)], False, 255, 30)
    HILO[n] = cv2.morphologyEx(BRILLO & pasillo, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) & pasillo
# lo dorado del hilo que se mete en la isla no es de la isla
# (el pedacito de hilo que entra en una isla se queda en el gris de esa isla: así no quedan puntas doradas sueltas)
# donde el hilo entra o sale de una isla quedaban hojitas y pasto sueltos: lo que no es cielo cerca de esa punta es de la isla
for n, pts in CAMINO.items():
    for isla, (x, y) in ((n, pts[-1]), (n - 1, pts[0])):
        d = np.zeros((AL, AN), np.uint8); cv2.circle(d, (x, y), 24, 255, -1); ISLA[isla][(d > 0) & ~FONDO] = 255


def gris(rgb):
    g = rgb.astype(float) @ [0.30, 0.59, 0.11]
    g = 40 + g * 0.72                                                # algo más apagado que el original
    return np.clip(np.dstack([g * 0.97, g * 0.96, g * 1.06]), 0, 255)   # gris de fieltro, un poquito frío

for n, m in ISLA.items():
    x0, y0, x1, y1 = recorte(m); a = cv2.GaussianBlur(m[y0:y1, x0:x1], (3, 3), 0)
    if n > 1: guardar('isla%d_gris' % n, gris(limpio[y0:y1, x0:x1]), a, x0, y0)
    info['islas'][n] = {'x': u(x0), 'y': u(y0), 'x1': u(x1), 'y1': u(y1), 'boton': [u(BOTON[n][0]), u(BOTON[n][1])]}
for n, m in HILO.items():
    x0, y0, x1, y1 = recorte(m); P = 14; x0, y0, x1, y1 = max(0, x0 - P), max(0, y0 - P), min(AN, x1 + P), min(AL, y1 + P)
    nucleo = m[y0:y1, x0:x1]; halo = cv2.dilate(nucleo, np.ones((21, 21), np.uint8))
    sinhilo = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(np.ascontiguousarray(im[y0:y1, x0:x1]), cv2.COLOR_RGB2BGR), halo, 7, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    w = (cv2.GaussianBlur(nucleo, (3, 3), 0) / 255.0)[..., None]
    rgb = sinhilo * (1 - w * 0.75) + np.array([150, 140, 168]) * w * 0.75   # el cielo sin el brillo, con la puntada apagada
    a = cv2.GaussianBlur(halo, (9, 9), 0)
    guardar('hilo%d_gris' % n, rgb, a, x0, y0)
    info['hilos'][n] = {'x': u(x0), 'y': u(y0), 'camino': [[u(p[0]), u(p[1])] for p in CAMINO[n]]}
for n in (1, 2):   # grullas en gris (se usan mientras el bosque del Cap. II está cerrado)
    m = PIEZAS['grulla%d' % n]; x0, y0, x1, y1 = recorte(m)
    guardar('grulla%d_gris' % n, gris(im[y0:y1, x0:x1]), cv2.GaussianBlur(m[y0:y1, x0:x1], (5, 5), 0), x0, y0)

json.dump(info, open(os.path.join(R, 'mapa_islas_piezas.json'), 'w'), indent=1, ensure_ascii=False)
# y lo mismo en index.html (const MAPA_ISLAS), para que el juego use estas posiciones
import re
js = lambda o: json.dumps(o, separators=(',', ':')).replace('"', '')
pz = {k: {kk: v[kk] for kk in ('x', 'y', 'fx', 'fy', 'px', 'py') if kk in v} for k, v in info['piezas'].items()}
il = {k: {kk: v[kk] for kk in ('x', 'y', 'x1', 'y1', 'boton')} for k, v in info['islas'].items()}
hl = {k: {'x': v['x'], 'y': v['y'], 'camino': v['camino']} for k, v in info['hilos'].items()}
HTML = os.path.join(R, '..', '..', 'index.html'); th = open(HTML, encoding='utf-8').read()
th2 = re.sub(r'const MAPA_ISLAS = \{\n.*?\n\};\n', lambda m: 'const MAPA_ISLAS = {\n  piezas: ' + js(pz) + ',\n  islas: ' + js(il) + ',\n  hilos: ' + js(hl) + '\n};\n', th, count=1, flags=re.S)
if th2 != th: open(HTML, 'w', encoding='utf-8').write(th2); print('index.html: MAPA_ISLAS al día')
print(json.dumps(info, ensure_ascii=False))
if VISTA:   # imágenes para revisar a ojo
    os.makedirs(VISTA, exist_ok=True)
    v = (im // 4).copy()
    for m in PIEZAS.values(): v[m > 0] = im[m > 0]
    Image.fromarray(v).save(os.path.join(VISTA, 'piezas.png'))
    v = im.copy()
    for n, m in ISLA.items(): v[m > 0] = gris(limpio)[m > 0]
    for n, m in HILO.items(): v[m > 0] = (255, 0, 0)
    Image.fromarray(v.astype(np.uint8)).save(os.path.join(VISTA, 'islas_gris.png'))
    Image.fromarray(limpio).save(os.path.join(VISTA, 'limpio.png'))

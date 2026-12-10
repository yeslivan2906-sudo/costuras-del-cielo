"""Piezas de Yesli para el MAPA DE COSTURA (fuentes/mapa_piezas.png, sobre magenta) → assets/menus/mp_*.png
cartel, cartel_cerrado, candado, abierto (✓), taller, exploracion, boton (abrir capítulo), parche (fondo de abajo).
Uso: python3 -I herramientas/menus/preparar_mapa_piezas.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets', 'menus')
src = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_piezas.png')).convert('RGB')).astype(float)
CAJAS = {'cartel': (20, 0, 765, 228), 'cartel_cerrado': (785, 0, 1536, 228), 'candado': (90, 230, 300, 455),
         'abierto': (320, 245, 600, 425), 'taller': (635, 222, 1420, 460), 'exploracion': (5, 452, 610, 718),
         'boton': (620, 485, 1530, 685), 'parche': (5, 722, 1531, 1022)}
for nom, (x0, y0, x1, y1) in CAJAS.items():
    a = src[y0:y1, x0:x1]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2)
    lab, _ = ndimage.label(d < 70); bordes = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fuera = np.isin(lab, list(bordes))
    lh, nh = ndimage.label((d < 45) & ~fuera)   # huecos cerrados de magenta puro (el arco del candado)
    if nh: tam = ndimage.sum(np.ones_like(d), lh, range(1, nh + 1)); fuera |= np.isin(lh, np.nonzero(tam > 150)[0] + 1)
    con = ndimage.binary_dilation(fuera, iterations=3)
    al = np.where(fuera, 0.0, np.where(con, np.clip((d - 70) / 80, 0, 1), 1.0))
    spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con
    a = a.copy(); a[..., 0] -= spill * 0.9; a[..., 2] -= spill * 0.9
    im = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA')
    im = im.crop(Image.fromarray((al * 255).astype(np.uint8)).point(lambda v: 255 if v > 20 else 0).getbbox())
    im.save(os.path.join(A, 'mp_' + nom + '.png'), optimize=True); print(nom, im.size)

# EL PARCHE DE ABAJO DEL MAPA: la pieza de Yesli es ancha y bajita; se alarga repitiendo su acolchado (cada 76 px de
# alto) por el medio, sin repetir las estrellas colgantes, y se pega al mapa → assets/menus/mapa_costura.jpg
p = np.array(Image.open(os.path.join(A, 'mp_parche.png')).convert('RGBA'))
P, top, bot = 152, 24, 150   # acolchado: un rombo entero mide ~152 px de alto · arriba se dejan las estrellas colgantes enteras
tile = p[top:top + P].copy()
xs = np.arange(22, p.shape[1] - 22)                  # sin estrellas, hojas ni nubes: todo se copia del acolchado del centro
tile[:, xs] = p[top:top + P][:, 528 + (xs - 528) % 456]
alto = 827; n = max(0, (alto - p.shape[0]) // P)
corte = top + P   # la primera repetición empieza donde termina un rombo entero, para que no se note la unión
arriba = p[:corte].copy(); xc = np.arange(200, p.shape[1] - 200)
arriba[110:corte, xc] = p[110:corte][:, 528 + (xc - 528) % 456]   # las puntas de las nubes que asomaban
cuerpo = np.concatenate([arriba] + [tile] * n + [p[corte:]])
parche = Image.fromarray(cuerpo, 'RGBA'); parche = parche.resize((720, 1280 - 886), Image.LANCZOS)   # justo hasta el mapa
mapa = Image.open(os.path.join(R, 'fuentes', 'mapa_costura.png')).convert('RGB'); mapa = mapa.resize((720, round(mapa.height * 720 / mapa.width)), Image.LANCZOS)
out = Image.new('RGB', (720, 1280), (60, 30, 110)); out.paste(mapa, (0, 0))
fondo = Image.new('RGBA', (720, 1280 - mapa.height + 14), (62, 32, 112, 255)); out.paste(fondo, (0, mapa.height - 14))
y = 1280 - parche.height; out.paste(parche, (0, max(mapa.height - 14, y)), parche)
out.save(os.path.join(A, 'mapa_costura.jpg'), quality=88); print('mapa_costura', out.size, 'parche', parche.size)

# PARCHE NUEVO de Yesli (fuentes/parche_mapa.png, 1774 × 887, con su botón cosido): reemplaza el alargado de arriba.
# Va a lo ancho (720 × 360) pegado abajo; el botón queda en (359, 1184) px de la pantalla, ancho ~442.
fp = os.path.join(R, 'fuentes', 'parche_mapa.png')
if os.path.exists(fp):
    a = np.array(Image.open(fp).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); lab, _ = ndimage.label(d < 70)
    bordes = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; fuera = np.isin(lab, list(bordes))
    al = np.where(fuera, 0.0, 1.0); al = ndimage.gaussian_filter(al, 1)
    pn = Image.fromarray(np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').resize((720, 1280 - mapa.height + 12), Image.LANCZOS)   # justo debajo del mapa (sin franja lisa entre los dos)
    out = Image.new('RGB', (720, 1280), (60, 30, 110)); out.paste(mapa, (0, 0))
    out.paste(mapa.crop((0, mapa.height - 40, 720, mapa.height)).transpose(Image.FLIP_TOP_BOTTOM), (0, mapa.height))   # debajo de las esquinas redondas
    out.paste(pn, (0, mapa.height - 12), pn)
    out.save(os.path.join(A, 'mapa_costura.jpg'), quality=88); print('mapa_costura con parche nuevo')

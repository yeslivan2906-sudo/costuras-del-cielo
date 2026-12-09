# Arte de Yesli para el NUEVO TALLER DE NUBE (hojas sobre magenta en herramientas/taller/fuentes/) → assets/taller/
#   fondo.png (el taller con el pergamino vacío), pestana_<x> y pestana_<x>_on (personajes, capuchas, agujas, tienda),
#   tarjeta_estrella / tarjeta_luna / tarjeta_carrete, aguja_<nombre> (4 de mejora + 8 elementales), paquete_1..3
# Uso: python3 -I herramientas/taller/preparar_taller.py
import numpy as np, os
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(R, 'fuentes'); A = os.path.join(R, '..', '..', 'assets', 'taller')
os.makedirs(A, exist_ok=True)

def quitar_magenta(a, halo=False):
    """a: RGB float. Devuelve RGBA uint8. Fondo = magenta conectado al borde. halo=True: el brillo dorado sobre magenta
    pasa a dorado translúcido (en vez de quedar rosado)."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2)
    lab, n = ndimage.label(d < 60)
    bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fuera = np.isin(lab, list(bordes))
    # huecos cerrados (el ojo de la aguja, los lazos del hilo): magenta MUY puro y de buen tamaño también es fondo
    lh, nh = ndimage.label((d < 38) & ~fuera)
    if nh: tam = ndimage.sum(np.ones_like(d), lh, range(1, nh + 1)); fuera |= np.isin(lh, np.nonzero(tam > 150)[0] + 1)
    con = ndimage.binary_dilation(fuera, iterations=3)
    al = np.where(fuera, 0.0, np.where(con, np.clip((d - 60) / 80, 0, 1), 1.0))
    a = a.copy()
    if halo:   # rosado-anaranjado (magenta + dorado): alfa según lo poco magenta que es, color dorado
        rosa = (~fuera) & (g < 190) & (b > 90) & (r > 200) & (np.abs(r - b) > 20)
        nucleo = ndimage.binary_fill_holes(ndimage.binary_opening(~fuera & ~rosa, iterations=2))
        aro = (~fuera) & ~nucleo
        k = np.clip((g - 40) / 170, 0, 1)
        al = np.where(aro, k ** 1.3 * 0.9, al)
        a = np.where(aro[..., None], np.array([255.0, 205, 95]), a)
    spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con
    a[..., 0] -= spill * 0.9; a[..., 2] -= spill * 0.9
    return np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8)

def piezas(arr, minimo=4000, juntar=18, filas=2):
    """Separa las piezas de una hoja (componentes grandes; las chispitas cercanas se unen a su pieza). Orden: filas, luego x."""
    m = arr[..., 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=juntar))
    cajas = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if sl is None: continue
        if (m[sl] & (lab[sl] == i + 1)).sum() < minimo: continue
        cajas.append((sl[0].start, sl[0].stop, sl[1].start, sl[1].stop, i + 1))
    h = arr.shape[0]; cajas.sort(key=lambda c: (int((c[0] + c[1]) / 2 / (h / filas)), c[2]))
    out = []
    for y0, y1, x0, x1, i in cajas:
        p = arr[y0:y1, x0:x1].copy(); p[..., 3] = np.where(lab[y0:y1, x0:x1] == i, p[..., 3], 0); out.append(p)
    return out

def guarda(arr, nom, maxi):
    bb = Image.fromarray(arr[..., 3]).point(lambda v: 255 if v > 8 else 0).getbbox()
    o = Image.fromarray(arr, 'RGBA').crop(bb); o.thumbnail((maxi, maxi), Image.LANCZOS)
    o.save(os.path.join(A, nom + '.png'), optimize=True); print(nom, o.size)

def hoja(nom, halo=False):
    return quitar_magenta(np.array(Image.open(os.path.join(F, nom)).convert('RGB')).astype(float), halo)

# fondo: tal cual (sin magenta), a 816 de ancho (lo que ocupa en pantalla de 720 con los lados recortados)
fo = Image.open(os.path.join(F, 'fondo.png')).convert('RGB'); fo = fo.resize((816, round(fo.height * 816 / fo.width)), Image.LANCZOS)
fo.save(os.path.join(A, 'fondo.jpg'), quality=88); print('fondo', fo.size)

# pestañas: fila de arriba = normal, fila de abajo = elegida (con brillo)
P = hoja('pestanas.png'); Ph = hoja('pestanas.png', halo=True); hh = P.shape[0] // 2
nombres = ['personajes', 'capuchas', 'agujas', 'tienda']
for k, p in enumerate(piezas(P[:hh], juntar=6, filas=1)[:4]): guarda(p, 'pestana_' + nombres[k], 220)
cw = Ph.shape[1] // 4   # con brillo los halos se tocan: se parte en 4 columnas iguales
for k in range(4): guarda(Ph[hh:, k * cw:(k + 1) * cw], 'pestana_' + nombres[k] + '_on', 240)

for k, p in enumerate(piezas(hoja('tarjetas.png'), juntar=4, filas=1)[:3]): guarda(p, 'tarjeta_' + ['estrella', 'luna', 'carrete'][k], 360)
for k, p in enumerate(piezas(hoja('agujas4.png'), juntar=10, filas=1)[:4]): guarda(p, 'aguja_' + ['madera', 'plata', 'dorada', 'estrella'][k], 220)
el = ['madera2', 'plata2', 'dorada2', 'estrella2', 'hoja', 'hielo', 'fuego', 'agua', 'flor', 'luna', 'sol', 'cristal']
for k, p in enumerate(piezas(hoja('agujas12.png'), juntar=6)[:12]):
    if k >= 4: guarda(p, 'aguja_' + el[k], 200)
for k, p in enumerate(piezas(hoja('paquetes.png'), juntar=14, filas=1)[:3]): guarda(p, 'paquete_' + str(k + 1), 260)

# HOJA «Agujas especiales (10)» y «Capuchas especiales (10)» (fuentes/especiales.png): se recorta por zonas para no
# llevarse las etiquetas de abajo de cada dibujo.
E = hoja('especiales.png'); Eh = hoja('especiales.png', halo=True)   # las agujas tienen brillo sobre el magenta
ag = ['fuego', 'hielo', 'viento', 'rayo', 'flor', 'luna', 'sol', 'sombra', 'agua', 'estelar']
def sin_rosado(p):   # quita el brillo rosado que dejó el magenta alrededor (no toca morados ni rosas de verdad)
    r, g, b = [p[..., i].astype(int) for i in range(3)]
    m = (r > 150) & (b > 150) & (g < np.minimum(r, b) - 60); p = p.copy(); p[..., 3] = np.where(m, p[..., 3] * 0.12, p[..., 3]).astype(np.uint8); return p
brillo = {'fuego', 'rayo', 'sol'}
for k, (p, q) in enumerate(zip(piezas(E[90:368, 15:1515], juntar=4, filas=1, minimo=3000)[:10], piezas(Eh[90:368, 15:1515], juntar=4, filas=1, minimo=3000)[:10])):
    guarda(sin_rosado(q if ag[k] in brillo else p), 'aguja_' + ag[k], 220)
ca = ['ignea', 'invernal', 'alada', 'lunar', 'solar', 'silvestre', 'marina', 'dragon', 'zorro', 'estelar']
def mayor(arr):   # la pieza más grande de un recorte (sin bordes punteados ni restos)
    arr = arr.copy(); arr[:8, :, 3] = 0   # la raya del título de arriba
    for y in range(8, 30):                 # y cualquier raya larga que quede arriba
        if (arr[y, :, 3] > 40).sum() > arr.shape[1] * 0.6: arr[:y + 3, :, 3] = 0
    ps = piezas(arr, juntar=3, filas=1, minimo=1500); return max(ps, key=lambda q: (q[..., 3] > 40).sum())
cajas = [(x - 150, 516, x + 150, 690) for x in (175, 480, 760, 1065, 1345)] + [(x - 155, 738, x + 155, 942) for x in (190, 495, 770, 1075, min(1375, 1350))]
for k, (x0, y0, x1, y1) in enumerate(cajas): guarda(sin_rosado(mayor(E[y0:y1, x0:x1])), 'capucha_' + ca[k], 240)

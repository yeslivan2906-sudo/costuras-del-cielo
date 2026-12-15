# Insignias de nivel y botones del costado del Capítulo III de Yesli (15 dic 2026), fondo azul #0000FF → PNG transparentes.
# Uso: python3 herramientas/mapa_capitulo/preparar_cap3_piezas.py
import numpy as np
from PIL import Image
from scipy import ndimage
F = 'herramientas/mapa_capitulo/fuentes/'
def quitar_azul(im):
    a = np.asarray(im.convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    azul = (b > 150) & (b - r > 90) & (b - g > 90)
    # bordes: azul a medias → transparencia suave y sin tinte azul
    medio = (b - np.maximum(r, g) > 40) & ~azul
    al = np.where(azul, 0, 255).astype(np.uint8)
    al = np.where(medio, 140, al).astype(np.uint8)
    rgb = a.copy(); rgb[..., 2] = np.where(medio, np.maximum(r, g), b)
    out = np.dstack([rgb.astype(np.uint8), al]); return Image.fromarray(out, 'RGBA'), ~azul
def piezas(nombre, n, alto_max):
    im = Image.open(F + nombre); rgba, solido = quitar_azul(im)
    lab, k = ndimage.label(ndimage.binary_dilation(solido, iterations=3))
    cajas = sorted([(s, (lab[s] > 0).sum()) for s in ndimage.find_objects(lab)], key=lambda t: -t[1])[:n]
    cajas = sorted([c[0] for c in cajas], key=lambda s: (round(s[0].start / 200), s[1].start))
    res = []
    for ys, xs in cajas:
        p = rgba.crop((xs.start, ys.start, xs.stop, ys.stop))
        if p.height > alto_max: p = p.resize((round(p.width * alto_max / p.height), alto_max), Image.LANCZOS)
        res.append(p)
    return res
ins = piezas('cap3_insignias.png', 3, 300)
for p, nom in zip(ins, ['abierto', 'actual', 'cerrado']): p.save('assets/interfaz2/med3_' + nom + '.png', optimize=True); print('med3_' + nom, p.size)
bot = piezas('cap3_botones.png', 6, 160)
for p, nom in zip(bot, ['volver', 'recompensas', 'apariencias', 'misiones', 'historia', 'mapa_mundo']):
    p.save('assets/interfaz2/cap3_' + nom + '.png', optimize=True); print('cap3_' + nom, p.size)
# los 3 huecos de estrella de las insignias abiertas quedaban transparentes (se veía el mapa): se rellenan con fieltro
# ciruela oscuro, y se miden sus centros (fracción del ancho/alto) para poner encima las estrellas ganadas
for nom in ['abierto', 'actual']:
    p = Image.open('assets/interfaz2/med3_' + nom + '.png'); a = np.asarray(p).copy()
    solido = a[..., 3] > 200; huecos = ndimage.binary_fill_holes(solido) & ~solido
    lab, k = ndimage.label(huecos); cs = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (lab[sl] == i + 1).sum() < 200: continue
        cy, cx = ndimage.center_of_mass(lab == i + 1); cs.append((cx / p.width, cy / p.height, (sl[1].stop - sl[1].start) / p.width))
    a[huecos] = [92, 40, 84, 235]; Image.fromarray(a, 'RGBA').save('assets/interfaz2/med3_' + nom + '.png', optimize=True)
    print(nom, 'huecos', [tuple(round(v, 3) for v in c) for c in sorted(cs)])

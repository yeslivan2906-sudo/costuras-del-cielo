# Prepara el arte de Yesli (15 dic 2026, 11:24) para 3 minijuegos del Cap. VI. Fuentes (ChatGPT, fondo azul #0000FF):
#   fuentes/abeja_piezas.png    — Vuelo de la Abeja: tallo que cuelga (rosa abajo), tallo que crece (rosa arriba), rosa sola, estrella de lana
#   fuentes/semillas_piezas.png — Semillas al Viento: lanzador-flor, maceta vacía, maceta con flor, semilla, flecha, nube de viento
#   fuentes/petalos_piezas.png  — Pétalos que Caen: guirnalda de rosas (arriba), pétalos rosa/turquesa/amarillo y canasta (abajo)
# Las piezas se separan por manchas (unidas con un pequeño engrosado para que espinas y hojas queden con su pieza).
# Salida: assets/tapiz/abeja_*, semillas_*, petalos_*. Uso: python3 -I herramientas/tapiz/preparar_jardin6b.py
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from preparar_pesca6 import sin_azul, SAL

def piezas(nombre, une=10):
    arr = sin_azul(Image.open(os.path.join(AQUI, 'fuentes', nombre)))
    m = arr[..., 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=une))
    out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        mk = (lab == i + 1) & m
        if mk.sum() > 2000: out.append((mk, s))
    return arr, out

def guarda(arr, mk, nombre, lado, cuant=False):
    ys, xs = np.where(mk)
    y0, y1, x0, x1 = max(0, ys.min() - 4), ys.max() + 5, max(0, xs.min() - 4), xs.max() + 5
    m = ndimage.binary_dilation(mk, iterations=4)[y0:y1, x0:x1]
    p = arr[y0:y1, x0:x1].copy(); p[..., 3] = (p[..., 3] * m).astype(np.uint8)
    im = Image.fromarray(p, 'RGBA'); k = lado / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if cuant: im = im.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)
    im.save(os.path.join(SAL, nombre + '.png'), optimize=True); print(nombre, im.size)

def main():
    arr, ps = piezas('abeja_piezas.png')
    ps.sort(key=lambda p: p[1][1].start)
    for (mk, _), (nom, lado) in zip(ps, [('abeja_tallo_cuelga', 400), ('abeja_tallo_crece', 400), ('abeja_rosa', 128), ('abeja_estrella', 96)]): guarda(arr, mk, nom, lado)
    arr, ps = piezas('semillas_piezas.png')
    ps.sort(key=lambda p: p[1][1].start)
    for (mk, _), (nom, lado) in zip(ps, [('semillas_lanzador', 200), ('semillas_maceta', 128), ('semillas_maceta_flor', 160), ('semillas_semilla', 48), ('semillas_flecha', 128), ('semillas_viento', 128)]): guarda(arr, mk, nom, lado)
    arr, ps = piezas('petalos_piezas.png')
    arriba = [p for p in ps if p[1][0].stop < 400]; abajo = sorted([p for p in ps if p[1][0].start >= 250], key=lambda p: p[1][1].start)
    guarda(arr, max(arriba, key=lambda p: p[0].sum())[0], 'petalos_rama', 720, cuant=True)
    for (mk, _), nom in zip(abajo, ['petalos_rosa', 'petalos_turquesa', 'petalos_amarillo', 'petalos_canasta']): guarda(arr, mk, nom, 160 if nom.endswith('canasta') else 64)
    print('piezas:', len(ps))

if __name__ == '__main__':
    main()

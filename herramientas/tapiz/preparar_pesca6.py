# Prepara el arte de Yesli para la «Pesca de Botones» (Cap. VI, 15 dic 2026). Fuentes (ChatGPT, fondo azul #0000FF):
#   fuentes/pesca_piezas.png   — 4 botones (rosa, turquesa, amarillo, lila), anzuelo, carrete, vara de pescar y salpicadura
#   fuentes/pesca_estanque.png — estanque de fieltro turquesa con nenúfares en las esquinas
# Las piezas se separan por manchas (no por cuadrícula: la vara es larga). Salida: assets/tapiz/pesca_*.png
# Uso: python3 -I herramientas/tapiz/preparar_pesca6.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage

AQUI = os.path.dirname(os.path.abspath(__file__))
SAL = os.path.abspath(os.path.join(AQUI, '..', '..', 'assets', 'tapiz'))

def sin_azul(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    azul = b - np.maximum(r, g)
    alfa = np.clip((200 - azul) / 120, 0, 1)
    b2 = np.where(alfa < 1, np.minimum(b, np.maximum(r, g) + 10), b)
    return np.dstack([r, g, b2, alfa * 255]).clip(0, 255).astype(np.uint8)

def guarda(arr, mascara, nombre, lado):
    ys, xs = np.where(mascara)
    y0, y1, x0, x1 = max(0, ys.min() - 4), ys.max() + 5, max(0, xs.min() - 4), xs.max() + 5
    m = ndimage.binary_dilation(mascara, iterations=4)[y0:y1, x0:x1]
    p = arr[y0:y1, x0:x1].copy(); p[..., 3] = (p[..., 3] * m).astype(np.uint8)
    im = Image.fromarray(p, 'RGBA'); k = lado / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im.save(os.path.join(SAL, nombre + '.png'), optimize=True); print(nombre, im.size)

def main():
    arr = sin_azul(Image.open(os.path.join(AQUI, 'fuentes', 'pesca_piezas.png')))
    lab, n = ndimage.label(arr[..., 3] > 40)
    manchas = [(lab == i + 1, s) for i, s in enumerate(ndimage.find_objects(lab)) if (lab[s] == i + 1).sum() > 300]
    arriba = sorted([m for m in manchas if m[1][0].start < 450], key=lambda m: m[1][1].start)
    abajo = [m for m in manchas if m[1][0].start >= 450]
    for (mk, _), col in zip(arriba, ['rosa', 'turquesa', 'amarillo', 'lila']): guarda(arr, mk, 'pesca_boton_' + col, 96)
    grandes = sorted(abajo, key=lambda m: -m[0].sum())[:3]          # anzuelo, carrete y vara; lo demás son gotitas
    for mk, s in sorted(grandes, key=lambda m: m[1][1].start):
        w = s[1].stop - s[1].start
        nombre = 'pesca_vara' if w > 600 else 'pesca_carrete' if s[1].start > 450 else 'pesca_anzuelo'
        guarda(arr, mk, nombre, 640 if nombre == 'pesca_vara' else 128)
    gotas = np.zeros_like(lab, bool)
    for mk, s in abajo:
        if not any(mk is g[0] for g in grandes): gotas |= mk
    guarda(arr, gotas, 'pesca_salpicadura', 128)
    est = sin_azul(Image.open(os.path.join(AQUI, 'fuentes', 'pesca_estanque.png')))
    ys, xs = np.where(est[..., 3] > 40)
    im = Image.fromarray(est[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA').resize((720, 400), Image.LANCZOS)
    im = im.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)   # fieltro igual, archivo liviano (Android)
    im.save(os.path.join(SAL, 'pesca_estanque.png'), optimize=True); print('pesca_estanque', im.size)

if __name__ == '__main__':
    main()

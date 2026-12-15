# Prepara el arte de Yesli para el minijuego «Jardín que Florece» (Cap. VI, 15 dic 2026).
# Fuentes (ChatGPT, fondo azul #0000FF):
#   fuentes/jardin_piezas.png  — hoja 4 × 2: capullos rosa/turquesa/amarillo + mata de hilo gris (fila 1),
#                                flores abiertas rosa/turquesa/amarilla + cuadro de fieltro (fila 2)
#   fuentes/jardin_tablero.png — tablero cuadrado de fieltro verde con puntadas doradas y flores en las esquinas
# Salida: assets/tapiz/jardin_*.png con transparencia. Uso: python3 -I herramientas/tapiz/preparar_jardin6.py
import os, sys
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
SAL = os.path.join(RAIZ, 'assets', 'tapiz')

def sin_azul(im):
    """Quita el fondo azul con borde suave y limpia el reflejo azul en los bordes."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    azul = b - np.maximum(r, g)                     # cuánto más azul que lo demás
    alfa = np.clip((200 - azul) / 120, 0, 1)        # >200: fondo; <80: pieza
    # quitar el azul que se mete en el borde
    b2 = np.where(alfa < 1, np.minimum(b, np.maximum(r, g) + 10), b)
    out = np.dstack([r, g, b2, alfa * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def recorta(im, pad=4):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bb: return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))

def a_tam(im, lado):
    k = lado / max(im.width, im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)

def main():
    os.makedirs(SAL, exist_ok=True)
    hoja = sin_azul(Image.open(os.path.join(AQUI, 'fuentes', 'jardin_piezas.png')))
    W, H = hoja.size; cw, ch = W / 4, H / 2
    nombres = [['jardin_boton_rosa', 'jardin_boton_turquesa', 'jardin_boton_amarillo', 'jardin_mata'],
               ['jardin_flor_rosa', 'jardin_flor_turquesa', 'jardin_flor_amarilla', 'jardin_cuadro']]
    for f in range(2):
        for c in range(4):
            celda = hoja.crop((round(c * cw), round(f * ch), round((c + 1) * cw), round((f + 1) * ch)))
            p = a_tam(recorta(celda), 128 if nombres[f][c] == 'jardin_cuadro' else 160)
            p.save(os.path.join(SAL, nombres[f][c] + '.png'), optimize=True)
            print(nombres[f][c], p.size)
    tab = recorta(sin_azul(Image.open(os.path.join(AQUI, 'fuentes', 'jardin_tablero.png'))), 0).resize((600, 600), Image.LANCZOS)
    # 256 colores con tramado: el fieltro se ve igual y el archivo pasa de ~870 KB a ~160 KB (Android)
    tab = tab.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)
    tab.save(os.path.join(SAL, 'jardin_tablero.png'), optimize=True)
    print('jardin_tablero', tab.size)

if __name__ == '__main__':
    main()

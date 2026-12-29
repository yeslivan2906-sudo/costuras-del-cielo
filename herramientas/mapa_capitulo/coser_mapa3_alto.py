# Une el dibujo original del mapa de ruinas (1024x1592) con el cielo de arriba y el río de abajo que hizo su ChatGPT.
# Final 1024x2560 → 720x1800 (fondos_altos) y su centro 720x1280 (mapa_capitulo3.jpg, sin reflejos borrosos).
import sys, numpy as np
from PIL import Image
D = 'herramientas/mapa_capitulo/fuentes/ruinas_alto/'   # fuente1024.png = mapa_capitulo3_yesli.png recortado (110..1012) a 1024 de ancho
# Uso: python3 -I herramientas/mapa_capitulo/coser_mapa3_alto.py assets/fondos_altos/menus_mapa_capitulo3.jpg assets/menus/mapa_capitulo3.jpg
O = np.asarray(Image.open(D + 'fuente1024.png').convert('RGB'), float); HO = O.shape[0]   # 1592
A = np.asarray(Image.open(D + 'r2_arriba_sal.jpg').convert('RGB').crop((0, 0, 1024, 613)), float)   # filas 0..612 del lienzo (mapa desde 512)
B = np.asarray(Image.open(D + 'r2_abajo_sal.jpg').convert('RGB').crop((0, 0, 1024, 613)), float)    # filas 923..1535 del lienzo (mapa hasta 1080)
def mejor(gen, grow, orow, n=80):
    return min((np.abs(gen[grow + d:grow + d + n, 100:924] - O[orow:orow + n, 100:924]).mean(), d) for d in range(-8, 9))
ea, da = mejor(A, 512, 0); eb, db = mejor(B, 1080 - 923 - 80, HO - 80)
print('arriba %.1f (%+d)  abajo %.1f (%+d)' % (ea, da, eb, db))
TOP, BOT = 512, 456; T = np.zeros((TOP + HO + BOT, 1024, 3)); T[TOP:TOP + HO] = O
a0 = 512 + da; T[0:TOP] = A[a0 - TOP:a0]
F = 60; w = np.linspace(0, 1, F)[:, None, None]
T[TOP:TOP + F] = A[a0:a0 + F] * (1 - w) + O[0:F] * w
b0 = 1080 + db - 923; T[TOP + HO:] = B[b0:b0 + BOT]
T[TOP + HO - F:TOP + HO] = O[HO - F:HO] * (1 - w) + B[b0 - F:b0] * w
im = Image.fromarray(np.clip(T, 0, 255).astype('uint8'))
alto = im.resize((720, 1800), Image.LANCZOS); alto.save(sys.argv[1], quality=88, optimize=True)
# el 720x1280 de siempre: el mapa queda donde estaba (fila 100 del 720x1280 = fila 0 del dibujo)
k = 720 / 1024; y0 = round((TOP - 100 / k) * k)   # filas del alto que corresponden a la fila 0 del 720x1280
alto.crop((0, y0, 720, y0 + 1280)).save(sys.argv[2], quality=90, optimize=True)
print('y0', y0)

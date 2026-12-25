# Une un dibujo aprobado con los pedazos de arriba y abajo que hizo ChatGPT desde ese mismo dibujo (25 dic 2026,
# pantalla completa sin borroso). Los pedazos vienen de un lienzo 1024x1536 donde el dibujo (a 1024 de ancho) empezaba en
# la fila 420 (pedazo de arriba) o terminaba en la 1116 (pedazo de abajo).
# arriba.jpg = filas 0..612 de ese lienzo; abajo.jpg = filas 923..1535 (capturas de 1024 px de ancho).
# Resultado: el dibujo con E filas más arriba y abajo (a 1024 de ancho), guardado al ancho original del dibujo.
# Uso: python3 -I unir.py original.jpg arriba.jpg abajo.jpg salida.jpg [E]
#   E = 370 para dibujos de 720x1280 (cubre hasta 9:22,5, ALTO 900).
import sys
import numpy as np
from PIL import Image
orig, ta, tb, out = sys.argv[1:5]
E = int(sys.argv[5]) if len(sys.argv) > 5 else 370
src = Image.open(orig).convert('RGB'); HO = round(src.height * 1024 / src.width)
O = np.asarray(src.resize((1024, HO), Image.LANCZOS), float)
A = np.asarray(Image.open(ta).convert('RGB').crop((0, 0, 1024, 613)), float)
B = np.asarray(Image.open(tb).convert('RGB').crop((0, 0, 1024, 613)), float)
def mejor(gen, orow, grow, n=130):   # pequeño ajuste vertical por si ChatGPT movió el dibujo 1-3 px
    return min((np.abs(gen[grow + d:grow + d + n, 100:924] - O[orow:orow + n, 100:924]).mean(), d) for d in range(-6, 7))
ea, da = mejor(A, 20, 440); eb, db = mejor(B, HO - 163, 30)
print('desvío arriba %.1f (%+d)  abajo %.1f (%+d)' % (ea, da, eb, db))
T = np.zeros((E + HO + E, 1024, 3)); T[E:E + HO] = O
top0 = 420 + da; T[0:E] = A[top0 - E:top0]
bot0 = 1116 + db - 923; T[E + HO:] = B[bot0:bot0 + E]
# unión: los últimos P px del dibujo se toman del pedazo (que los vuelve a pintar casi igual) y antes hay F px de mezcla
# suave; así el borde del dibujo no deja una raya donde empieza lo nuevo
P, F = 60, 110   # caben en el solape de los pedazos (unos 190 px)
w = np.linspace(0, 1, F)[:, None, None]
T[E:E + P] = A[top0:top0 + P]
T[E + P:E + P + F] = A[top0 + P:top0 + P + F] * (1 - w) + O[P:P + F] * w
T[E + HO - P:E + HO] = B[bot0 - P:bot0]
T[E + HO - P - F:E + HO - P] = O[HO - P - F:HO - P] * (1 - w) + B[bot0 - P - F:bot0 - P] * w
H2 = round(T.shape[0] * src.width / 1024)
im = Image.fromarray(np.clip(T, 0, 255).astype('uint8')).resize((src.width, H2), Image.LANCZOS)
im.save(out, quality=88); print(out, im.size)

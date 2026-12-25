# Une un dibujo aprobado (720x1280) con los pedazos de arriba y abajo que hizo ChatGPT (25 dic 2026, pantalla completa sin borroso).
# Los pedazos vienen de un lienzo 1024x1536 donde el dibujo empezaba en la fila 420 (arriba) o terminaba en la 1116 (abajo).
# arriba.jpg = filas 0..612 de ese lienzo; abajo.jpg = filas 923..1535. Resultado: 720x1800 (130 unidades extra arriba y abajo).
# Uso: python3 -I unir.py original.jpg arriba.jpg abajo.jpg salida.jpg
import sys
import numpy as np
from PIL import Image
orig, ta, tb, out = sys.argv[1:5]
o = Image.open(orig).convert('RGB').resize((1024, 1820), Image.LANCZOS); O = np.asarray(o, float)
A = np.asarray(Image.open(ta).convert('RGB').crop((0, 0, 1024, 613)), float)
B = np.asarray(Image.open(tb).convert('RGB').crop((0, 0, 1024, 613)), float)
def mejor(gen, orow, grow, n=130):   # pequeño ajuste vertical por si ChatGPT movió el dibujo 1-3 px
    r = [(np.abs(gen[grow + d:grow + d + n, 100:924] - O[orow:orow + n, 100:924]).mean(), d) for d in range(-6, 7)]
    return min(r)
ea, da = mejor(A, 20, 440); eb, db = mejor(B, 1657, 30)
print('desvío arriba %.1f (%+d)  abajo %.1f (%+d)' % (ea, da, eb, db))
E = 370   # filas extra a 1024 de ancho = 260 px a 720: cubre hasta 9:22,5 (ALTO 900)
H = E + 1820 + E; T = np.zeros((H, 1024, 3))
T[E:E + 1820] = O
top0 = 420 + da   # fila del lienzo de ChatGPT donde empieza el dibujo
T[0:E] = A[top0 - E:top0]
bot0 = 1116 + db - 923   # fila del pedazo de abajo donde termina el dibujo
T[E + 1820:] = B[bot0:bot0 + E]
# unión: los últimos P px del dibujo se toman del pedazo (que los vuelve a pintar casi igual) y antes hay F px de mezcla
# suave; así el borde oscuro del dibujo no deja una raya donde empieza lo nuevo
P, F = 60, 110   # caben en el solape de los pedazos (unos 190 px)
w = np.linspace(0, 1, F)[:, None, None]
T[E:E + P] = A[top0:top0 + P]
T[E + P:E + P + F] = A[top0 + P:top0 + P + F] * (1 - w) + O[P:P + F] * w
T[E + 1820 - P:E + 1820] = B[bot0 - P:bot0]
T[E + 1820 - P - F:E + 1820 - P] = O[1820 - P - F:1820 - P] * (1 - w) + B[bot0 - P - F:bot0 - P] * w
im = Image.fromarray(np.clip(T, 0, 255).astype('uint8')).resize((720, 1800), Image.LANCZOS)
im.save(out, quality=88); print(out, im.size)

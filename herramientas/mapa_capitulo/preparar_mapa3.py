"""MAPA DEL CAPÍTULO III (mapa de Yesli «Mapa celeste de ruinas bordadas», 1122 × 1402) → assets/menus/mapa_capitulo3.jpg (720 × 1280).
El mapa es más ancho que la pantalla: se recorta un poco a los lados (sin tocar el camino) y se completa arriba y abajo
alargando su propio cielo y sus nubes (difuminados), sin dibujar nada nuevo.  Uso: python3 -I herramientas/mapa_capitulo/preparar_mapa3.py"""
import os
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets', 'menus')
im = Image.open(os.path.join(D, 'fuentes', 'mapa_capitulo3_yesli.png')).convert('RGB')
X0, X1 = 110, 1012; k = 720 / (X1 - X0); TOP = 100
c = im.crop((X0, 0, X1, im.height)).resize((720, round(im.height * k)), Image.LANCZOS)
out = Image.new('RGB', (720, 1280))
from PIL import ImageOps
arriba = ImageOps.flip(c.crop((0, 0, 720, TOP + 30))).filter(ImageFilter.GaussianBlur(1.5))   # el cielo de arriba, reflejado
abajo_h = 1280 - TOP - c.height; abajo = ImageOps.flip(c.crop((0, c.height - abajo_h - 30, 720, c.height))).filter(ImageFilter.GaussianBlur(1.5))   # las nubes de abajo, reflejadas
out.paste(arriba, (0, 0)); out.paste(abajo, (0, 1280 - abajo_h - 30))
# el mapa encima con los bordes fundidos con lo alargado
m = Image.new('L', c.size, 255); px = m.load()
for y in range(24):
    for x in range(720): px[x, y] = int(255 * y / 24); px[x, c.height - 1 - y] = int(255 * y / 24)
out.paste(c, (0, TOP), m); out.save(os.path.join(A, 'mapa_capitulo3.jpg'), quality=90)
print('escala', round(k, 4), 'arriba', TOP, 'alto', c.height)

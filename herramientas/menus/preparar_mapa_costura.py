"""(MAPA VIEJO: desde el 23 dic 2026 el mapa principal es el de islas bordadas, preparar_mapa_islas.py, que escribe
el mismo assets/menus/mapa_costura.jpg. Correr este solo para volver al mapa viejo.)
MAPA DEL MUNDO de costura (dibujo de Yesli, fuentes/mapa_costura.png, 1122 × 1402) → assets/menus/mapa_costura.jpg (720 × 1280).
El dibujo va a lo ancho arriba (720 × 900). Debajo sigue su mismo cielo de fieltro: las nubes de abajo del dibujo, en espejo,
detrás del panel «Continuar» y el botón para abrir capítulos.
16 dic 2026: Yesli pidió quitar el fondo que había alrededor del cuadro «Continuar» (antes era un parche morado con borde de
puntadas doradas y botones en las esquinas; se puede volver a armar con --parche).
Uso: python3 -I herramientas/menus/preparar_mapa_costura.py [--parche]"""
import os, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(R, 'fuentes', 'mapa_costura.png')).convert('RGB')
m = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)   # 720 × 900
H0 = m.height; PH = 1280 - H0 + 14                                     # el parche se monta 14 px sobre el marco
rng = np.random.default_rng(3)
# fieltro: morado con grano
base = np.zeros((PH, 720, 3)); base[:] = (60, 36, 112)
grano = rng.normal(0, 7, (PH, 720, 1)); base = np.clip(base + grano + np.linspace(8, -10, PH)[:, None, None], 0, 255)
p = Image.fromarray(base.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)); d = ImageDraw.Draw(p, 'RGBA')
# acolchado: arcos como el cielo del mapa (líneas de puntadas finas)
for fila, y in enumerate(range(10, PH + 60, 56)):
    for x in range(-60 + (fila % 2) * 60, 780, 120):
        d.pieslice((x - 64, y - 40, x + 64, y + 64), 180, 360, fill=(74, 46, 132, 255) if fila % 2 else (66, 40, 122, 255))
        for a in range(180, 361, 9): r = math.radians(a); d.ellipse((x + 60 * math.cos(r) - 1, y + 2 + 56 * math.sin(r) - 1, x + 60 * math.cos(r) + 1, y + 2 + 56 * math.sin(r) + 1), fill=(130, 100, 190, 150))
p = p.filter(ImageFilter.GaussianBlur(0.4)); d = ImageDraw.Draw(p, 'RGBA')
# borde: cordón dorado con puntadas
d.rounded_rectangle((10, 6, 709, PH - 10), 26, outline=(150, 98, 30, 255), width=9)
d.rounded_rectangle((10, 6, 709, PH - 10), 26, outline=(240, 180, 70, 255), width=5)
for x in range(30, 700, 14): d.line((x, 8, x + 7, 4), fill=(255, 225, 140, 255), width=2); d.line((x, PH - 12, x + 7, PH - 8), fill=(255, 225, 140, 255), width=2)
for y in range(30, PH - 20, 14): d.line((8, y, 12, y + 7), fill=(255, 225, 140, 255), width=2); d.line((707, y, 711, y + 7), fill=(255, 225, 140, 255), width=2)
# los botones de las esquinas, recortados del mismo dibujo
bot = m.crop((4, H0 - 50, 50, H0 - 4)); mk = Image.new('L', bot.size, 0); ImageDraw.Draw(mk).ellipse((2, 2, bot.width - 3, bot.height - 3), fill=255)
for (x, y) in ((0, PH - 50), (720 - bot.width - 0, PH - 50)): p.paste(bot, (x, y), mk)
out = Image.new('RGB', (720, 1280)); out.paste(m, (0, 0))
if '--parche' not in sys.argv:   # sin parche: el cielo del dibujo sigue hacia abajo (nubes de abajo en espejo, sin costura visible)
    a = np.asarray(m); banda = a[780:H0]; filas = []; i = 0
    while sum(f.shape[0] for f in filas) < 1280 - H0: filas.append(banda[::-1] if i % 2 == 0 else banda); i += 1
    out.paste(Image.fromarray(np.concatenate(filas)[:1280 - H0]), (0, H0))
    out.save(os.path.join(R, '..', '..', 'assets', 'menus', 'mapa_costura.jpg'), quality=88); print(out.size, 'sin parche'); sys.exit()
# sombra suave donde se cose el parche
sh = Image.new('RGBA', (720, 30), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle((0, 0, 720, 30), fill=(20, 8, 40, 90))
out.paste(sh.filter(ImageFilter.GaussianBlur(8)), (0, H0 - 22), sh.filter(ImageFilter.GaussianBlur(8)))
out.paste(p, (0, 1280 - PH))
out.save(os.path.join(R, '..', '..', 'assets', 'menus', 'mapa_costura.jpg'), quality=88); print(out.size)

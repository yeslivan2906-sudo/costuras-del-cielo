"""Puntos del agua del mapa de 8 capítulos (fuentes/mapa_mundo8.png), donde el juego hace brillar destellos que
corren con el agua (MAPA8_AGUA en index.html). Uso: python3 -I herramientas/menus/medir_agua_mapa8.py"""
import os
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__))
im = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_mundo8.png')).convert('RGB').resize((360, 640), Image.LANCZOS)).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
agua = cv2.erode(((b > 200) & (g > 175) & (r < 170) & (b - r > 60)).astype(np.uint8), np.ones((3, 3), np.uint8))
agua[:85] = 0; agua[300:] = 0; agua[:, 200:] = 0   # solo el río y las cascadas (la cinta de arriba y los cristales también son azules)
ys, xs = np.where(agua > 0); rng = np.random.default_rng(16); i = rng.choice(len(xs), 36, replace=False)
print('const MAPA8_AGUA = [' + ', '.join(f'[{xs[k]}, {ys[k]}]' for k in sorted(i, key=lambda k: ys[k])) + '];')

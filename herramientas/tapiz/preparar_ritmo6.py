# Prepara el telar de Yesli para «Tejer al Ritmo» (Cap. VI, 15 dic 2026).
# Fuente (ChatGPT, fondo azul #0000FF): fuentes/ritmo_telar.png, 1086 × 1448. Sin recortar, a la mitad (543 × 724), para que
# las medidas del juego valgan: hilos en x 151.8 / 271.9 / 390.3 y aros en y 530 (en píxeles de la imagen de salida).
# Salida: assets/tapiz/ritmo_telar.png. Uso: python3 -I herramientas/tapiz/preparar_ritmo6.py
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from preparar_jardin6 import sin_azul, SAL
im = sin_azul(Image.open(os.path.join(AQUI, 'fuentes', 'ritmo_telar.png'))).resize((543, 724), Image.LANCZOS)
im = im.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)   # liviano para Android
im.save(os.path.join(SAL, 'ritmo_telar.png'), optimize=True); print('ritmo_telar', im.size, os.path.getsize(os.path.join(SAL, 'ritmo_telar.png')) // 1024, 'KB')

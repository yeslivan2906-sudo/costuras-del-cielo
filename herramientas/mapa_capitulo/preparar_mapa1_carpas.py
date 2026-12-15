# MAPA DEL CAPÍTULO I CON CARPAS (dibujo de Yesli, 15 dic 2026): el Cap. I es la isla de la carpa en su mapa del mundo de
# 8 capítulos, y su mapa de niveles ahora va igual («el primer mundo es de carpas»). fuentes/mapa_capitulo1_carpas.png
# (941 × 1671) → assets/menus/mapa_capitulo1_carpas.jpg a 720 × 1280. Trae 12 círculos vacíos: los medallones de los
# niveles van encima (MAPA_CAP1_CARPAS en index.html, medidos en esta imagen). El mapa de antes (mapa_capitulo1.jpg con
# cascadas y nubes que se mueven) sigue en assets como respaldo hasta que Yesli lo vea en el celular.
# Uso: python3 -I herramientas/mapa_capitulo/preparar_mapa1_carpas.py
import os
from PIL import Image
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.dirname(os.path.dirname(aqui))
im = Image.open(os.path.join(aqui, 'fuentes', 'mapa_capitulo1_carpas.png')).convert('RGB').resize((720, 1280), Image.LANCZOS)
dst = os.path.join(raiz, 'assets', 'menus', 'mapa_capitulo1_carpas.jpg'); im.save(dst, quality=88, optimize=True, progressive=True)
print('listo', dst, os.path.getsize(dst) // 1024, 'KB')

"""Fondos de la historia del Capítulo II (dibujos de Yesli, 11 dic 2026) → assets/historia, sin redibujar nada:
solo se escalan (sin estirar) y, donde hace falta, se corta un borde o se separan los dos paneles de una imagen.
Todas quedan a escala de la historia (pantalla de 720 × 1280); las que son más anchas o más altas se recorren con la cámara.
  cap2_viaje  ← lumi_nube_isla.png (1024 × 1536)  → 853 × 1280 (la cámara pasa de Lumi a la isla)
  cap2_isla   ← isla_flotante.png (1086 × 1448)   → 960 × 1280 (centrada)
  cap2_gris   ← mundos_restaurado_ruinas_v2.png (segunda versión, con el cocotero arriba a la derecha), panel derecho (roto, gris)   → 720 × 1600 (la cámara baja de las copas de arriba a las de abajo)
  cap2_color  ← mundos_restaurado_ruinas_v2.png, panel izquierdo (cosido)      → 720 × 1600 (misma vista, para el fundido de gris a color)
Uso: python3 -I herramientas/historia/preparar_fondos_cap2.py"""
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, 'fuentes', 'cap2'); OUT = os.path.join(D, '..', '..', 'assets', 'historia')
def guardar(im, nombre):
    dst = os.path.join(OUT, nombre + '.jpg'); im.convert('RGB').save(dst, 'JPEG', quality=86, optimize=True, progressive=True)
    print(nombre, im.size, os.path.getsize(dst) // 1024, 'KB')
def alto(im, h): return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
guardar(alto(Image.open(os.path.join(F, 'lumi_nube_isla.png')), 1280), 'cap2_viaje')
guardar(alto(Image.open(os.path.join(F, 'isla_flotante.png')), 1280), 'cap2_isla')
m = Image.open(os.path.join(F, 'mundos_restaurado_ruinas_v2.png'))   # 1024 × 1535: línea blanca en x 508–515
for nombre, caja in (('cap2_color', (0, 0, 506, 1124)), ('cap2_gris', (518, 0, 1024, 1124))):
    p = m.crop(caja); guardar(p.resize((720, round(p.height * 720 / p.width)), Image.LANCZOS), nombre)

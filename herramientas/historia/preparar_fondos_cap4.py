"""Fondos de la historia del Capítulo IV («La Fisura»), sin redibujar nada → assets/historia (752 × 1280, ancho de la cámara 720 + 32):
  cap4_fisura_gris   ← assets/arboles/kit_4_1_fondo.jpg (el fondo de Yesli de los niveles del Cap. IV, 720 × 1226): casi sin color y más
                       oscuro (las islas que perdieron sus hilos); la grieta de luz rosada se deja brillar (es la rasgadura que avanza).
  cap4_fisura_cosida ← fuentes/cap4/fisura_cosida.png (Yesli, ChatGPT, 13 dic 2026: el mismo fondo con la grieta cosida con hilo dorado).
                       Coincide con el abierto (se revisó superponiéndolos), así que en el final el gris se desvanece encima (campo «antes»).
Uso: python3 -I herramientas/historia/preparar_fondos_cap4.py"""
import os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); OUT = os.path.join(R, 'assets', 'historia')
TAM = (752, 1280)
def guardar(im, nombre):
    dst = os.path.join(OUT, nombre + '.jpg'); im.convert('RGB').save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
    print(nombre, im.size, os.path.getsize(dst) // 1024, 'KB')
abierto = Image.open(os.path.join(R, 'assets', 'arboles', 'kit_4_1_fondo.jpg')).convert('RGB').resize(TAM, Image.LANCZOS)
a = np.asarray(abierto).astype(float)
lum = a @ [0.299, 0.587, 0.114]
g = (a * .22 + lum[..., None] * .78) * .72 + np.array([8, 4, 18])        # casi sin color, más oscuro, un poco morado
grieta = np.clip((lum - 175) / 60, 0, 1) * np.clip((a[..., 0] - a[..., 1] - 25) / 50, 0, 1)   # lo rosado muy claro: la grieta de luz
g = g * (1 - grieta[..., None]) + a * grieta[..., None]
guardar(Image.fromarray(g.clip(0, 255).astype(np.uint8)), 'cap4_fisura_gris')
cosida = Image.open(os.path.join(D, 'fuentes', 'cap4', 'fisura_cosida.png')).convert('RGB').resize(TAM, Image.LANCZOS)
guardar(cosida, 'cap4_fisura_cosida')

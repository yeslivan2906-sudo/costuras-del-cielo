"""Fondo de la historia del Capítulo V («El Gran Tejido»), sin redibujar nada → assets/historia (720 × 1280):
  cap5_telar ← fuentes/cap5/fondo_gran_tejido.jpg (el fondo de Yesli del Gran Telar, 941 × 1672: el telar dorado arriba con la
               estrella, hilos hacia las islas, cielo de noche y nubes de fieltro abajo). Solo se achica.
  En 720 px: estrella del telar ≈ (360, 56); hilos del telar entre x 262 y 458, de y 92 a 232; postes en x ≈ 236 y 484.
Uso: python3 -I herramientas/historia/preparar_fondos_cap5.py"""
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); OUT = os.path.join(R, 'assets', 'historia')
im = Image.open(os.path.join(D, 'fuentes', 'cap5', 'fondo_gran_tejido.jpg')).convert('RGB').resize((720, 1280), Image.LANCZOS)
dst = os.path.join(OUT, 'cap5_telar.jpg'); im.save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
print('cap5_telar', im.size, os.path.getsize(dst) // 1024, 'KB')

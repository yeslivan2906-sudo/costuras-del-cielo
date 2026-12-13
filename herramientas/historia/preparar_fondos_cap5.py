"""Fondos de la historia del Capítulo V («El Gran Tejido»), sin redibujar nada → assets/historia (720 × 1280):
  cap5_telar ← fuentes/cap5/fondo_gran_tejido.jpg (el fondo de Yesli del Gran Telar, 941 × 1672: el telar dorado arriba con la
               estrella, hilos hacia las islas, cielo de noche y nubes de fieltro abajo). Solo se achica.
  En 720 px: estrella del telar ≈ (360, 56); hilos del telar entre x 262 y 458, de y 92 a 232; postes en x ≈ 236 y 484.
  cap5_telar_roto ← fuentes/cap5/H3_telar_roto.jpg (dibujo H3 de Yesli, 13 dic, 1024 × 1536, recortado al centro a 9:16: el Gran Telar cortado de un tajo,
               hilos dorados rotos colgando y chispas). Solo se achica.
  cap5_r1 … cap5_r9 ← fuentes/cap5/recuerdo_R1 … R9.jpg: los 9 dibujos de Yesli (ChatGPT, 13 dic) del recuerdo de él de niño
               (941 × ~1672, con su marco de costura). Solo se achican a 720 × 1280.
Uso: python3 -I herramientas/historia/preparar_fondos_cap5.py"""
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); OUT = os.path.join(R, 'assets', 'historia')
PARES = [('fondo_gran_tejido.jpg', 'cap5_telar', 84), ('H3_telar_roto.jpg', 'cap5_telar_roto', 84)] + [(f'recuerdo_R{i}.jpg', f'cap5_r{i}', 80) for i in range(1, 10)]
for src, nombre, q in PARES:
    im = Image.open(os.path.join(D, 'fuentes', 'cap5', src)).convert('RGB')
    ancho = round(im.height * 9 / 16)                     # 2:3 (H3) → se recorta al centro a 9:16 para no aplastarla
    if im.width > ancho + 4: x0 = (im.width - ancho) // 2; im = im.crop((x0, 0, x0 + ancho, im.height))
    im = im.resize((720, 1280), Image.LANCZOS)
    dst = os.path.join(OUT, nombre + '.jpg'); im.save(dst, 'JPEG', quality=q, optimize=True, progressive=True)
    print(nombre, im.size, os.path.getsize(dst) // 1024, 'KB')

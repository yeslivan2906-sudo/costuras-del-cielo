"""Fondos de la historia del Capítulo VI («Jardines bordados»), sin redibujar nada → assets/historia.
Yesli mandó (17 dic 2026, ChatGPT) dos imágenes, cada una con el «antes» (gris, dormido) arriba y el «después» (florecido) abajo:
  fuentes/cap6/ruinas_jardin_antes_despues.png (1024 × 1536): ruinas de arcos y un templete con estrella, césped de tela al centro.
  fuentes/cap6/jardin_flotante_antes_despues.png (941 × 1672): islas flotantes con cascadas, arco de piedra, árboles y un camino.
Se corta cada mitad sin su marco de cordón (las esquinas con botón casi no se ven) y se deja a su tamaño, sin agrandar
(el juego la estira con `tam`; agrandarla aquí solo pesaría más sin verse mejor). Son apaisadas: en la historia van con
`tam: [ancho, 1280]` y `base` para elegir qué parte se ve (la pantalla muestra 720 de ancho).
  cap6_ruinas_gris / cap6_ruinas_flor  → 964 × 713  → tam [1731, 1280] (templete hacia x ≈ 1240, arcos a la izquierda)
  cap6_flotante_gris / cap6_flotante_flor → 877 × 783 → tam [1434, 1280]
Uso: python3 -I herramientas/historia/preparar_fondos_cap6.py"""
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..'); OUT = os.path.join(R, 'assets', 'historia')
CORTES = [('ruinas_jardin_antes_despues.png', 'cap6_ruinas_gris', (30, 30, 994, 740), (964, 713)),
          ('ruinas_jardin_antes_despues.png', 'cap6_ruinas_flor', (30, 790, 994, 1506), (964, 713)),
          ('jardin_flotante_antes_despues.png', 'cap6_flotante_gris', (32, 30, 909, 808), (877, 783)),
          ('jardin_flotante_antes_despues.png', 'cap6_flotante_flor', (32, 852, 909, 1640), (877, 783))]
for src, nombre, caja, tam in CORTES:
    im = Image.open(os.path.join(D, 'fuentes', 'cap6', src)).convert('RGB').crop(caja).resize(tam, Image.LANCZOS)
    dst = os.path.join(OUT, nombre + '.jpg'); im.save(dst, 'JPEG', quality=86, optimize=True, progressive=True)
    print(nombre, im.size, os.path.getsize(dst) // 1024, 'KB')

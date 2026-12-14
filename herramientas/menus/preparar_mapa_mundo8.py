# MAPA DEL MUNDO CON LOS 8 CAPÍTULOS (dibujo de Yesli, 14 dic 2026): fuentes/mapa_mundo8.png (941 × 1672, casi 9:16)
# → assets/menus/mapa_mundo8.jpg a 720 × 1280 (el doble de la pantalla del juego, 360 × 640), sin recortar nada.
# Las zonas de cada isla, carteles y pin están en index.html (MAPA_MUNDO8). Uso: python3 -I herramientas/menus/preparar_mapa_mundo8.py
import os
from PIL import Image
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.dirname(os.path.dirname(aqui))
im = Image.open(os.path.join(aqui, 'fuentes', 'mapa_mundo8.png')).convert('RGB').resize((720, 1280), Image.LANCZOS)
dst = os.path.join(raiz, 'assets', 'menus', 'mapa_mundo8.jpg'); im.save(dst, quality=88, optimize=True, progressive=True)
print('listo', dst, os.path.getsize(dst) // 1024, 'KB')

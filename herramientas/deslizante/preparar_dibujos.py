# Dibujos de los ROMPECABEZAS DESLIZANTES: cada nivel con su propia imagen (pedido de Yesli). Se recorta un cuadrado del
# arte de sus postales (sin el borde de sello) → assets/acertijos/deslizante_<nombre>.jpg (600×600).
#   Engranajes: el punto de cruz con la rosa · 2-3: el bosque de los hongos · 3-4: las ruinas bajo la luna
# 30 dic 2026 (Yesli: «mira como se ve muy pexelado»): las postales viejas eran chiquitas y el rompecabezas se veía pixelado.
# Su ChatGPT redibujó los tres nítidos (fuentes/<nombre>_chatgpt_1024.jpg); ahora salen de ahí: python3 preparar_dibujos.py
import os
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(R, '..', '..', 'assets', 'galeria'); A = os.path.join(R, '..', '..', 'assets', 'acertijos')
import sys
VIEJO = len(sys.argv) > 1 and sys.argv[1] == 'postales'   # las postales viejas solo si se pide: python3 preparar_dibujos.py postales
for post, nom, (x, y, lado) in ([] if not VIEJO else [('postal_1-11', 'rosa', (38, 70, 324)), ('postal_1-4', 'bosque', (38, 60, 324)), ('postal_1-7', 'ruinas', (36, 60, 324))]):
    im = Image.open(os.path.join(G, post + '.png')).convert('RGB').crop((x, y, x + lado, y + lado)).resize((600, 600), Image.LANCZOS)
    im.save(os.path.join(A, f'deslizante_{nom}.jpg'), quality=90); print(nom)

if not VIEJO:
    F = os.path.join(R, 'fuentes')
    for nom in ('rosa', 'bosque', 'ruinas'):
        Image.open(os.path.join(F, f'{nom}_chatgpt_1024.jpg')).convert('RGB').resize((600, 600), Image.LANCZOS).save(os.path.join(A, f'deslizante_{nom}.jpg'), quality=90); print('nítido', nom)

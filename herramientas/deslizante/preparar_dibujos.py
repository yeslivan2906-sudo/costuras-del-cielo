# Dibujos de los ROMPECABEZAS DESLIZANTES: cada nivel con su propia imagen (pedido de Yesli). Se recorta un cuadrado del
# arte de sus postales (sin el borde de sello) → assets/acertijos/deslizante_<nombre>.jpg (600×600).
#   Engranajes: el punto de cruz con la rosa · 2-3: el bosque de los hongos · 3-4: las ruinas bajo la luna
import os
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(R, '..', '..', 'assets', 'galeria'); A = os.path.join(R, '..', '..', 'assets', 'acertijos')
for post, nom, (x, y, lado) in [('postal_1-11', 'rosa', (38, 70, 324)), ('postal_1-4', 'bosque', (38, 60, 324)), ('postal_1-7', 'ruinas', (36, 60, 324))]:
    im = Image.open(os.path.join(G, post + '.png')).convert('RGB').crop((x, y, x + lado, y + lado)).resize((600, 600), Image.LANCZOS)
    im.save(os.path.join(A, f'deslizante_{nom}.jpg'), quality=90); print(nom)

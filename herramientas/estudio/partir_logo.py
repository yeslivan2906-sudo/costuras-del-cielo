# Parte el logo de Estrella Errante Games en 2 piezas para la animación de entrada:
#   logo_estrella.png (solo la estrella de 4 puntas, que cae del cielo) y logo_resto.png (todo lo demás, mismo tamaño que
#   el logo, sin la estrella). La estrella se pone en su sitio: centro (326, 145) del logo de 640 px.
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets', 'estudio')
L = Image.open(os.path.join(A, 'logo_estrella_errante.png')).convert('RGBA'); W, H = L.size
M = Image.new('L', (W, H), 0); d = ImageDraw.Draw(M)
cx, cy = 326, 145
d.polygon([(cx, 36), (cx + 22, cy - 22), (cx + 96, cy + 4), (cx + 22, cy + 24), (cx, 260), (cx - 22, cy + 24), (cx - 92, cy + 6), (cx - 22, cy - 22)], 255)
d.ellipse((cx - 52, cy - 52, cx + 52, cy + 52), 255)
M = M.filter(ImageFilter.GaussianBlur(2)); m = np.array(M) / 255.0; a = np.array(L).astype(float)
est = a.copy(); est[..., 3] *= m; resto = a.copy(); resto[..., 3] *= (1 - m)
E = Image.fromarray(est.astype(np.uint8)); bb = E.getbbox(); E = E.crop(bb)
E.save(os.path.join(A, 'logo_estrella.png'), optimize=True); Image.fromarray(resto.astype(np.uint8)).save(os.path.join(A, 'logo_resto.png'), optimize=True)
print('estrella', bb, 'centro de la pieza en el logo', ((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2), 'logo', (W, H))

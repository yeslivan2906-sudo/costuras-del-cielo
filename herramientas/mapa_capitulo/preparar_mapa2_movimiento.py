"""MAPA DEL CAPÍTULO II EN MOVIMIENTO (arte de Yesli, mapa_capitulo2.jpg):
saca las dos grullas de origami como piezas sueltas (con transparencia) y deja el cielo limpio debajo, para que en el
juego puedan moverse sin dejar una copia quieta detrás. El resto del movimiento (agua, flores, hojas, farol) se hace en
el juego con recortes del mismo mapa.  Uso: python3 -I herramientas/mapa_capitulo/preparar_mapa2_movimiento.py"""
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage
D = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(D, '..', '..', 'assets', 'menus')
src = os.path.join(D, 'fuentes', 'mapa_capitulo2_original.jpg')
if not os.path.exists(src): Image.open(os.path.join(M, 'mapa_capitulo2.jpg')).save(src, quality=95)   # se guarda el original una vez
im = np.array(Image.open(src).convert('RGB'))
limpio = im.copy(); out = {}
for nom, (x0, y0, x1, y1) in {'grulla_a': (588, 88, 720, 190), 'grulla_b': (0, 386, 84, 496)}.items():
    c = im[y0:y1, x0:x1].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    morado = (b > g + 35) & (r < 230)
    m = ~morado; m = ndimage.binary_opening(m, iterations=1); lab, n = ndimage.label(m)
    k = np.argmax(np.bincount(lab.ravel())[1:]) + 1; m = ndimage.binary_fill_holes(lab == k)
    m = ndimage.binary_dilation(m, iterations=1)
    al = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0) * 255
    Image.fromarray(np.dstack([c, al]).astype(np.uint8), 'RGBA').save(os.path.join(M, f'mapa2_{nom}.png'))
    full = np.zeros(im.shape[:2], np.uint8); full[y0:y1, x0:x1] = ndimage.binary_dilation(m, iterations=4) * 255
    limpio = cv2.inpaint(limpio, full, 9, cv2.INPAINT_TELEA)
    out[nom] = [x0, y0, x1 - x0, y1 - y0]
Image.fromarray(limpio).save(os.path.join(M, 'mapa_capitulo2.jpg'), quality=90)
print(out)

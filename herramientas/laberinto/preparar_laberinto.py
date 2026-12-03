# Arte de Yesli para el LABERINTO DEL HILO (hoja sobre magenta: fuentes/laberinto_hoja.png) → assets/acertijos/lab_*.png
#  tablero (marco con lazo; la tela lisa del centro es donde va el laberinto), pared de costura, nudo-botón de las uniones,
#  tramo de hilo dorado, nudito de las curvas, punta brillante, carrete de salida, aguja de meta, casilla con brillo y niebla.
import numpy as np, os
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets', 'acertijos')
src = np.array(Image.open(os.path.join(R, 'fuentes', 'laberinto_hoja.png')).convert('RGB')).astype(float); M = np.array([255.0, 0, 255.0])
# nombre: (caja x0, y0, x1, y1), con brillo (halo dorado mezclado con el magenta), tamaño máximo
PIEZAS = {'tablero': ((22, 8, 888, 802), False, 720), 'pared': ((931, 63, 1507, 167), False, 400), 'nudo': ((1128, 174, 1274, 313), False, 96),
          'hilo': ((926, 330, 1477, 404), True, 400), 'hilo_nudo': ((991, 433, 1093, 532), False, 64), 'punta': ((1172, 406, 1425, 552), True, 160),
          'carrete': ((920, 552, 1165, 825), False, 140), 'meta': ((1213, 548, 1495, 823), False, 150), 'brillo': ((172, 792, 402, 1000), True, 120),
          'niebla': ((498, 792, 798, 1004), False, 140)}
for nom, ((x0, y0, x1, y1), brillo, maxi) in PIEZAS.items():
    a = src[y0:y1, x0:x1].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    if brillo:   # el halo dorado sobre magenta: el verde dice cuánto brillo hay; se quita el magenta mezclado
        lab, n = ndimage.label(al < 0.5); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        fuera = np.isin(lab, list(bordes)); nucleo = ndimage.binary_erosion(~fuera, iterations=3)
        ah = np.clip((g - 10) / 215.0, 0, 1); ah = np.where(nucleo, 1.0, ah)
        F = (a - (1 - ah)[..., None] * M) / np.maximum(ah, 0.04)[..., None]
        a = np.where(nucleo[..., None], a, np.array([255.0, 205, 90])); al = np.where(nucleo, 1.0, np.clip((g - 30) / 220.0, 0, 1) ** 1.2)   # halo: dorado limpio
    else:
        lab, n = ndimage.label(al < 0.5); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        con = ndimage.binary_dilation(np.isin(lab, list(bordes)), iterations=2); al = np.where(con, al, 1.0)
        spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
        # solo la pieza grande (si se coló un trocito de la pieza vecina)
        lb, k = ndimage.label(al > 0.3)
        if k > 1: big = np.argmax(ndimage.sum(np.ones_like(al), lb, range(1, k + 1))) + 1; al = np.where(ndimage.binary_dilation(lb == big, iterations=3), al, 0)
    o = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA')
    o = o.crop(Image.fromarray(((al > 0.06) * 255).astype(np.uint8)).getbbox())
    o.thumbnail((maxi, maxi), Image.LANCZOS)
    o.save(os.path.join(A, f'lab_{nom}.png'), optimize=True)
    print(nom, o.size)

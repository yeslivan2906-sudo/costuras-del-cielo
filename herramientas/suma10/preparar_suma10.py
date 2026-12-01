# Arte de Yesli para el acertijo Suma 10:
#  · fondo (izquierda de la hoja, 752 px de ancho) → assets/menus/numeros_fondo.jpg (720 × 1280; se recorta un poco arriba y abajo)
#  · casillas normal / elegida (con brillo) / vacía y botón «+» (sobre magenta) → assets/acertijos/numeros_*.png
import numpy as np, os
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets')
hoja = Image.open(os.path.join(R, 'fuentes', 'suma10_hoja.png')).convert('RGB')
Y0, Y1 = 80, 1456   # recorte vertical (cielo de arriba y rocas de abajo) para quedar en 9:16
hoja.crop((0, Y0, 752, Y1)).resize((720, 1280), Image.LANCZOS).save(os.path.join(A, 'menus', 'numeros_fondo.jpg'), quality=88)
src = np.array(hoja).astype(float); M = np.array([255.0, 0, 255.0])
PIEZAS = {'casilla': ((787, 197, 992, 403), False), 'casilla_elegida': ((760, 430, 1018, 705), True),
          'casilla_vacia': ((787, 734, 992, 943), False), 'mas': ((757, 980, 1021, 1251), False)}
for nom, ((x0, y0, x1, y1), brillo) in PIEZAS.items():
    m = 4; a = src[y0 - m:y1 + m, max(756, x0 - m):min(1024, x1 + m)].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    if brillo:   # el brillo dorado mezclado con el magenta se separa con el verde
        tinte = (b > g + 12) & (r > 170)
        lab, n = ndimage.label(tinte | (al < 0.5)); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        halo = np.isin(lab, list(bordes)); ah = np.clip(g / 225.0, 0, 1)
        F = (a - (1 - ah)[..., None] * M) / np.maximum(ah, 0.04)[..., None]
        a = np.where(halo[..., None], np.clip(F, 0, 255), a); al = np.where(halo, ah, 1.0)
    else:
        lab, n = ndimage.label(al < 0.5); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        con = ndimage.binary_dilation(np.isin(lab, list(bordes)), iterations=2); al = np.where(con, al, 1.0)
        spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
    o = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA')
    o = o.crop(Image.fromarray(((al > 0.06) * 255).astype(np.uint8)).getbbox())
    o.thumbnail((140, 140), Image.LANCZOS)
    o.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, 'acertijos', f'numeros_{nom}.png'), optimize=True)
    print(nom, o.size)

# Kit de interfaz festiva de Yesli (fondo magenta) → assets/ui/premio_*.png
# Se recorta cada pieza por su caja, se quita el magenta conectado al borde y se suaviza el borde.
import numpy as np, os
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); UI = os.path.join(R, '..', '..', 'assets', 'ui')
src = np.array(Image.open(os.path.join(R, 'fuentes', 'kit_festivo.png')).convert('RGB')).astype(float)
PIEZAS = {   # nombre: caja (x0, y0, x1, y1) en la hoja de 1536 × 1024
  'marco_medalla': (13, 21, 613, 981), 'cinta': (622, 25, 1511, 231),
  'caja_monedas': (641, 251, 967, 415), 'caja_cristales': (987, 251, 1308, 415),
  'laurel_i': (1205, 426, 1312, 636), 'laurel_d': (1405, 426, 1516, 636),
  'boton_genial': (648, 447, 1118, 575), 'boton_recibir': (625, 602, 1180, 719),
  'placa': (1185, 665, 1525, 752), 'boton_opinion': (634, 737, 1158, 848),
  'mono': (1194, 778, 1518, 890), 'boton_cerrar': (654, 870, 1119, 979),
  'nube1': (1133, 899, 1331, 997), 'nube2': (1363, 901, 1525, 997)}
for nom, (x0, y0, x1, y1) in PIEZAS.items():
    m = 6; a = src[max(0, y0 - m):y1 + m, max(0, x0 - m):x1 + m].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    lab, n = ndimage.label(al < 0.5); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    con = ndimage.binary_dilation(np.isin(lab, list(bordes)), iterations=2); al = np.where(con, al, 1.0)
    spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
    o = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA'); o = o.crop(o.getbbox())
    o.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(UI, f'premio_{nom}.png'), optimize=True)
    print(nom, o.size)

# ---- segunda hoja: marco de Regalos de Nube, placa con laureles y casillas de día (las brillantes traen resplandor) ----
src2 = np.array(Image.open(os.path.join(R, 'fuentes', 'marcos_regalos.png')).convert('RGB')).astype(float)
PIEZAS2 = {'marco_regalos': ((12, 5, 725, 1020), False), 'placa_laureles': ((755, 121, 1506, 277), False),
           'casilla': ((758, 394, 976, 709), False), 'casilla_hoy': ((992, 330, 1238, 735), True), 'casilla_medalla': ((1238, 300, 1532, 790), True)}
M = np.array([255.0, 0, 255.0])
for nom, ((x0, y0, x1, y1), brillo) in PIEZAS2.items():
    m = 4; a = src2[max(0, y0 - m):y1 + m, max(0, x0 - m):x1 + m].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    if brillo:
        # el resplandor dorado está mezclado con el magenta: se separa usando el verde (el magenta no tiene verde)
        tinte = (b > g + 12) & (r > 170)
        lab, n = ndimage.label(tinte | (al < 0.5)); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        halo = np.isin(lab, list(bordes))
        ah = np.clip(g / 225.0, 0, 1)
        F = (a - (1 - ah)[..., None] * M) / np.maximum(ah, 0.04)[..., None]
        a = np.where(halo[..., None], np.clip(F, 0, 255), a); al = np.where(halo, ah, 1.0)
    else:
        lab, n = ndimage.label(al < 0.5); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        con = ndimage.binary_dilation(np.isin(lab, list(bordes)), iterations=2); al = np.where(con, al, 1.0)
        spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
    o = Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA')
    bb = Image.fromarray(((al > 0.06) * 255).astype(np.uint8)).getbbox(); o = o.crop(bb)
    o.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(UI, f'premio_{nom}.png'), optimize=True)
    print(nom, o.size)

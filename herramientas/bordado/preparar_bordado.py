# Arte de Yesli para el PATRÓN DE BORDADO (hoja sobre magenta: fuentes/bordado_hoja.png) → assets/acertijos/
#   bordado_aro_vacio / bordado_aro_lleno: el mismo bastidor con el dibujo punteado y con la flor bordada (alineados al píxel)
#   bordado_<puntada> y bordado_<puntada>_luz: los 4 botones en forma de flor (recta, curva, cruce, contorno), normal y encendido
import numpy as np, os
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets', 'acertijos')
src = np.array(Image.open(os.path.join(R, 'fuentes', 'bordado_hoja.png')).convert('RGB')).astype(float)

def recorta(caja, brillo=False):
    x0, y0, x1, y1 = caja; a = src[y0:y1, x0:x1].copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2); al = np.clip((d - 60) / 70, 0, 1)
    # fondo = magenta puro conectado al borde (los morados/rosas de la pieza NO cuentan como fondo)
    lab, n = ndimage.label(d < 45); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fuera = np.isin(lab, list(bordes))
    if brillo:   # halo dorado sobre magenta → dorado limpio con transparencia según el verde
        nucleo = ndimage.binary_erosion(ndimage.binary_fill_holes(ndimage.binary_opening(d > 175, iterations=1)), iterations=2)
        a = np.where(nucleo[..., None], a, np.array([255.0, 214, 110])); al = np.where(nucleo, 1.0, np.clip((g - 30) / 220.0, 0, 1) ** 1.2)
    else:
        con = ndimage.binary_dilation(fuera, iterations=3); al = np.where(fuera, 0.0, np.where(con, np.clip((d - 60) / 70, 0, 1), 1.0))
        spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= spill * 0.9; a[..., 2] -= spill * 0.9
        lb, k = ndimage.label(al > 0.3)
        if k > 1: big = np.argmax(ndimage.sum(np.ones_like(al), lb, range(1, k + 1))) + 1; al = np.where(ndimage.binary_dilation(lb == big, iterations=3), al, 0)
    return np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8)

def guarda(arr, nom, maxi):
    o = Image.fromarray(arr, 'RGBA'); o.thumbnail((maxi, maxi), Image.LANCZOS); o.save(os.path.join(A, nom + '.png'), optimize=True); print(nom, o.size)

# los dos aros: misma caja relativa; se busca el corrimiento que mejor los alinea (por la silueta)
V = recorta((133, 0, 748, 578)); best = None
for dx in range(-6, 7):
    for dy in range(-6, 7):
        L = recorta((782 + dx, 0 + max(dy, 0), 1397 + dx, 578 + max(dy, 0)))
        if L.shape != V.shape: continue
        e = np.abs(L[..., 3].astype(int) - V[..., 3].astype(int)).mean()
        if best is None or e < best[0]: best = (e, dx, dy)
_, dx, dy = best; print('corrimiento del aro lleno', dx, dy, round(best[0], 2))
L = recorta((782 + dx, max(dy, 0), 1397 + dx, 578 + max(dy, 0)))
caja = Image.fromarray(np.maximum(V[..., 3], L[..., 3])).getbbox()
guarda(V[caja[1]:caja[3], caja[0]:caja[2]], 'bordado_aro_vacio', 560); guarda(L[caja[1]:caja[3], caja[0]:caja[2]], 'bordado_aro_lleno', 560)
for nom, cx in [('recta', 335), ('curva', 633), ('cruce', 916), ('contorno', 1208)]:
    p = recorta((cx - 125, 572, cx + 125, 783)); p = p[slice(*[[Image.fromarray(p[..., 3]).getbbox()[i] for i in (1, 3)]][0]), slice(*[Image.fromarray(p[..., 3]).getbbox()[i] for i in (0, 2)])]
    guarda(p, 'bordado_' + nom, 160)
    q = recorta((cx - 145, 778, cx + 145, 1018), brillo=True); bb = Image.fromarray((q[..., 3] > 15).astype(np.uint8) * 255).getbbox(); q = q[bb[1]:bb[3], bb[0]:bb[2]]
    guarda(q, 'bordado_' + nom + '_luz', 190)

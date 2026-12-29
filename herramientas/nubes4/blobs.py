import sys, numpy as np, cv2
from PIL import Image
def piezas(ruta, minimo=3000):
    a = np.array(Image.open(ruta).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
    d = np.sqrt(((a - G) ** 2).sum(-1)); gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    fondo = (d < 70) | ((gx > 140) & (a[..., 1] > 190))          # solo el verde puro del fondo (el pasto es verde oscuro)
    blanco = (a.min(-1) > 200).astype(np.uint8)
    o = lambda k: cv2.morphologyEx(blanco, cv2.MORPH_OPEN, np.ones(k, np.uint8))
    # solo las líneas blancas delgadas que separan los cuadros (las nubes claras de su hoja son anchas y no cuentan)
    lin = (o((1, 120)) & (1 - cv2.dilate(o((7, 120)), np.ones((3, 3), np.uint8)))) | (o((120, 1)) & (1 - cv2.dilate(o((120, 7)), np.ones((3, 3), np.uint8))))
    lin = cv2.dilate(lin, np.ones((5, 5), np.uint8)) > 0
    fondo = fondo | lin
    H, W = fondo.shape; fondo[:8] = True; fondo[-8:] = True; fondo[:, :8] = True; fondo[:, -8:] = True
    borde = cv2.dilate(fondo.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~fondo   # franja de 2 px junto al fondo
    al = np.where(fondo, 0.0, np.where(borde, np.clip((d - 70) / 120, 0, 1), 1.0)).astype(np.float32)
    col = a.copy(); m_ = borde & (al > 0)
    col[m_] = np.clip((a[m_] - (1 - al[m_, None]) * G) / al[m_, None], 0, 255)
    ex = col[..., 1] - np.maximum(col[..., 0], col[..., 2]) - 20; sp = borde & (ex > 0); col[sp, 1] -= ex[sp]   # sin halo verde, solo en el borde
    m = cv2.dilate((al > 0.5).astype(np.uint8), np.ones((15, 15), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    out = []
    for i in range(1, k):
        x, y, w, h, n = st[i]
        if n < minimo: continue
        aa = np.where(lab[y:y+h, x:x+w] == i, al[y:y+h, x:x+w], 0)
        im = Image.fromarray(np.dstack([col[y:y+h, x:x+w], aa * 255]).astype(np.uint8), 'RGBA')
        bb = im.getbbox(); out.append(((x + bb[0], y + bb[1]), im.crop(bb)))
    return out
if __name__ == '__main__':
    for (x, y), im in sorted(piezas(sys.argv[1]), key=lambda t: (t[0][1] // 200, t[0][0])): print(x, y, im.size)

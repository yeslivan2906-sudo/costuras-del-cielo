"""PIEZAS DE LOS MINIJUEGOS DE LOS CAPS. III Y IV (hojas de Yesli hechas con ChatGPT, fondo verde #00FF00, 12 dic 2026).
- ../arboles/fuentes/ruinas_piezas_minis.png → assets/acertijos/frasco, alfileres_cojin, ovillos_cesta (256 px de lado mayor), Cap. III
- ../arboles/fuentes/fisura_minis_a.png → polilla, polilla_cierra, alfiler, casilla_tapada, casilla_abierta, farol, farol_encendido, piedra
- ../arboles/fuentes/fisura_minis_b.png → boton_oro, boton_madera, parche, dedal, carrete, isla, cajita, casilla_lino
- ../arboles/fuentes/fisura_minis_c.png → tinta, tinta_1 (la tinta que se mueve), gota, cuenta, costura, flecha
Las del Cap. IV van a assets/acertijos4/ (128 px de lado mayor; la costura 200 px de largo).
Cada pieza es una mancha de la hoja (las partes cercanas se juntan), ordenadas por fila y de izquierda a derecha.
Uso: python3 -I herramientas/acertijos/preparar_acertijos34.py"""
import os
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, '..', 'arboles', 'fuentes'); A = os.path.join(D, '..', '..', 'assets')
def piezas(n, cuantas, junta=25, vidrio=False):
    a = np.array(Image.open(os.path.join(F, n)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
    al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
    col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
    # sin reflejo verde: el verde no pasa del mayor entre rojo y azul donde hay transparencia (bordes, vidrio del frasco)
    tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], tope), col[..., 1])
    vid = np.zeros(al.shape, bool)
    if vidrio:
        # el frasco es de vidrio y deja ver el verde: donde la hoja es verdosa (dentro del frasco) el vidrio queda blanco azulado
        # y transparente, y solo se ven sus reflejos (más blancos = más opacos); así la tinta que se dibuja detrás se ve a través
        R, Gc, B = a[..., 0], a[..., 1], a[..., 2]; verdoso = (Gc - np.maximum(R, B) > 35)
        # el vidrio: lo que queda encerrado por el contorno del frasco (se cierra el contorno y se rellena desde fuera)
        borde = cv2.morphologyEx((al > 0.5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
        fuera = borde.copy(); h, w = fuera.shape; msk = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(fuera, msk, (0, 0), 2)
        cerca = (fuera != 2) & verdoso
        luz = np.maximum(R, B) / 255
        col = np.where(cerca[..., None], np.array([226, 242, 246], np.float32), col)
        al = np.where(cerca, np.clip(0.1 + luz * 0.95, 0.1, 0.9), al); vid = cerca
    m = ((al > 0.5) | vid).astype(np.uint8); grupos = cv2.dilate(m, np.ones((junta, junta), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(grupos, connectivity=8)
    cajas = sorted([tuple(st[i][:4]) + (i,) for i in range(1, k) if st[i][4] > 8000], key=lambda r: r[1])
    assert len(cajas) == cuantas, (n, len(cajas), cajas)
    filas, out = [], []
    for c in cajas:
        if filas and c[1] < filas[-1][0][1] + filas[-1][0][3] * 0.5: filas[-1].append(c)
        else: filas.append([c])
    for f in filas:
        for x, y, w, h, i in sorted(f):
            dentro = (lab[y:y + h, x:x + w] == i)
            im = Image.fromarray(np.dstack([col[y:y + h, x:x + w], al[y:y + h, x:x + w] * 255 * dentro]).astype(np.uint8), 'RGBA')
            out.append(im.crop(im.getbbox()))
    return out
def lado(im, L): f = L / max(im.size); return im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
# piezas que los minijuegos del Cap. IV todavía no usan: quedan guardadas aparte (no entran al paquete del juego)
RESERVA = {'cuenta', 'gota'}; RV = os.path.join(D, 'fuentes_cap4_reserva')
def guarda(im, carpeta, nombre, L):
    dest = RV if nombre in RESERVA else os.path.join(A, carpeta); os.makedirs(dest, exist_ok=True)
    if nombre in RESERVA and os.path.exists(os.path.join(A, carpeta, nombre + '.png')): os.remove(os.path.join(A, carpeta, nombre + '.png'))
    lado(im, L).quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(dest, nombre + '.png'), optimize=True)
for im, n in zip(piezas('ruinas_piezas_minis.png', 3, junta=41, vidrio=True), ['frasco', 'alfileres_cojin', 'ovillos_cesta']): guarda(im, 'acertijos', n, 256)
NOM = {'fisura_minis_a.png': ['polilla', 'polilla_cierra', 'alfiler', 'casilla_tapada', 'casilla_abierta', 'farol', 'farol_encendido', 'piedra'],
       'fisura_minis_b.png': ['boton_oro', 'boton_madera', 'parche', 'dedal', 'carrete', 'isla', 'cajita', 'casilla_lino'],
       'fisura_minis_c.png': ['tinta', 'tinta_1', 'gota', 'cuenta', 'costura', 'flecha']}
for hoja, nombres in NOM.items():
    for im, n in zip(piezas(hoja, len(nombres), junta=7), nombres): guarda(im, 'acertijos4', n, 200 if n == 'costura' else 128)
print('listo')

"""PIEZAS QUE SE MUEVEN en el mapa principal (dibujo de Yesli, fuentes/mapa_costura.png, 16 dic 2026).
Se recortan de su mismo dibujo, sin redibujarlas: las 4 estrellas colgadas (se mecen desde su hilo) y las 2 grullas
de papel de la isla del bosque (flotan). Para cada una sale:
  assets/menus/mapa_p_<nombre>.png        → la pieza sola, fondo transparente
  assets/menus/mapa_p_<nombre>_fondo.png  → lo que había detrás, rellenado y con borde suave (queda quieto)
e imprime dónde va (en unidades del juego) para MAPA_PIEZAS en index.html.
Uso: python3 -I herramientas/menus/preparar_piezas_mapa.py"""
import os
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '..', '..', 'assets', 'menus')
im = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_costura.png')).convert('RGB'))
K = 360 / im.shape[1]
def guardar(nombre, x0, y0, c, m, pivote):
    m = cv2.dilate(m, np.ones((3, 3), np.uint8)); alfa = cv2.GaussianBlur(m, (3, 3), 0)
    Image.fromarray(np.dstack([c, alfa]), 'RGBA').save(os.path.join(SAL, f'mapa_p_{nombre}.png'), optimize=True)
    hueco = cv2.dilate(m, np.ones((7, 7), np.uint8))
    rel = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(c, cv2.COLOR_RGB2BGR), hueco, 7, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    borde = cv2.GaussianBlur(cv2.dilate(hueco, np.ones((7, 7), np.uint8)), (11, 11), 0)
    Image.fromarray(np.dstack([rel, borde]), 'RGBA').save(os.path.join(SAL, f'mapa_p_{nombre}_fondo.png'), optimize=True)
    px, py = pivote
    print(f"  {nombre}: {{ x: {x0 * K:.1f}, y: {y0 * K:.1f}, px: {px}, py: {py} }}   // esquina del recorte (unidades) y pivote (px del recorte)")
def estrella(nombre, box, desde=0):   # desde: fila del recorte donde termina la nube (el hilo empieza ahí)
    x0, y0, x1, y1 = box; c = im[y0:y1, x0:x1].copy(); r, g, b = [c[..., i].astype(int) for i in range(3)]
    oro = ((r > 190) & (g > 130) & (b < 120) & (r - b > 90)).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(oro); i = 1 + int(np.argmax(st[1:, 4]))   # la estrella = la mancha más grande
    sx = cen[i][0]; m = (lab == i)
    for j in range(1, n):   # el hilo: puntadas doradas justo encima de la estrella, en la misma columna
        if j != i and abs(cen[j][0] - sx) < 7 and st[j][1] + st[j][3] <= st[i][1] + 4 and st[j][2] < 16 and st[j][1] >= desde: m |= lab == j
    top = int(np.where(m.any(1))[0][0]) if m.any() else st[i][1]
    yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
    banda = (np.abs(xx - sx) < 6) & (yy >= max(desde, top - 3)) & (yy <= st[i][1] + 3) & (r > 150) & (r - b > 45)
    m = m | banda
    m = cv2.morphologyEx(m.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    ys = np.where(m.any(1))[0]; guardar(nombre, x0, y0, c, m, (round(sx), int(ys[0])))
def grulla(nombre, box):
    x0, y0, x1, y1 = box; c = im[y0:y1, x0:x1].copy(); r, g, b = [c[..., i].astype(int) for i in range(3)]
    papel = ((r > 175) & (g > 150) & (b > 105) & (r - b < 95) & (g > 0.78 * r) & (np.abs(r - g) < 45)).astype(np.uint8)
    papel = cv2.morphologyEx(papel * 255, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(papel); i = 1 + int(np.argmax(st[1:, 4])); m = (lab == i).astype(np.uint8) * 255
    cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); m = np.zeros_like(m); cv2.drawContours(m, cnt, -1, 255, -1)
    ys, xs = np.where(m > 0); guardar(nombre, x0, y0, c, m, (round(xs.mean()), round(ys.mean())))
print('MAPA_PIEZAS:')
estrella('estrella1', (130, 0, 225, 160)); estrella('estrella2', (940, 0, 1035, 150))
estrella('estrella3', (55, 270, 150, 440), 18); estrella('estrella4', (960, 200, 1065, 350), 22)
grulla('grulla1', (595, 730, 705, 815)); grulla('grulla2', (925, 700, 1015, 790))

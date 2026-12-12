"""ENEMIGOS PROPIOS DE LOS CAPÍTULOS III, IV Y V (hojas de Yesli hechas con ChatGPT sobre verde #00FF00, 12 dic 2026).
Antes los tres capítulos usaban la ardilla de papel del Capítulo II; ahora cada uno tiene el suyo, con la misma conducta:
  Cap. III «ruinas» → gólem de piedra cosida · Cap. IV «fisura» → erizo de alfileres · Cap. V «tejido» → ratón con tijeras.
Cada hoja: 2 filas × 4 cuadros, mirando a la derecha (arriba quieto, abajo corriendo).
Todos los cuadros de un enemigo van en el MISMO lienzo, con los pies abajo al centro, para que no salte al cambiar de cuadro.
Salida: assets/<carpeta>/<nombre>_quieta1..4.png y <nombre>_corre1..4.png
Uso: python3 -I herramientas/criaturas/preparar_enemigos_345.py"""
import os
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, '..', 'arboles', 'fuentes')
ALTO = 180   # alto del lienzo final (la ardilla mide ~140; en el juego se dibuja a 36 u de alto)
def cuadros(nombre_hoja):
    a = np.array(Image.open(os.path.join(F, nombre_hoja)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
    al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
    col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
    borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
    H, W = al.shape; out = []
    for fila in range(2):
        for c in range(4):
            x0, x1, y0, y1 = c * W // 4, (c + 1) * W // 4, fila * H // 2, (fila + 1) * H // 2
            sub = al[y0:y1, x0:x1]
            # la mancha grande del personaje y lo que esté pegado a ella (cola, alfileres); fuera restos sueltos
            k, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate((sub > 0.5).astype(np.uint8), np.ones((9, 9), np.uint8)))
            g = 1 + int(np.argmax(st[1:, 4])); m = lab == g
            im = Image.fromarray(np.dstack([col[y0:y1, x0:x1], np.where(m, sub, 0) * 255]).astype(np.uint8), 'RGBA')
            out.append(im.crop(im.getbbox()))
    return out
def preparar(hoja, carpeta, nombre):
    fr = cuadros(hoja); w = max(f.width for f in fr) + 8; h = max(f.height for f in fr) + 4
    os.makedirs(os.path.join(A, carpeta), exist_ok=True); f2 = ALTO / h
    for i, f in enumerate(fr):
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); c.alpha_composite(f, ((w - f.width) // 2, h - 2 - f.height))
        c = c.resize((round(w * f2), ALTO), Image.LANCZOS)
        n = nombre + ('_quieta' if i < 4 else '_corre') + str(i % 4 + 1)
        c.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, n + '.png'), optimize=True)
    print(nombre, 'lienzo', round(w * f2), '×', ALTO, '· cuadros (alto px en la hoja):', [f.height for f in fr])
preparar('ruinas_golem.png', 'ruinas', 'golem')
preparar('fisura_erizo.png', 'fisura', 'erizo')
preparar('tejido_raton.png', 'tejido', 'raton')

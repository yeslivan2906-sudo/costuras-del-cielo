"""ÁRBOLES DEL CAPÍTULO II (hojas de Yesli, fondo magenta): raíces, tronco (se repite), copa con su puerta y las frutas
(normal / dorada / cristal × entera / cayendo / aplastada). Sin redibujar: solo se recorta y se escala al 80 %.
Escribe assets/arboles/<árbol>_*.png y imprime ARBOLES (medidas y dónde está la puerta pintada en la copa) para index.html.
Uso: python3 -I herramientas/arboles/preparar_arboles.py"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cortar import pieza, guardar, hoja
import numpy as np
K = 0.8   # px de la hoja → px del juego (la puerta pintada queda del tamaño de la puerta del juego)
FR = 64   # px de cada fruta
ARB = {
  'manzano': dict(hoja='manzano.png', raices=(4, 554, 380, 1000), tronco=(373, 17, 747, 1000), copa=(753, 35, 1163, 975), puerta=(983, 455),
                  frutas=[[(1169, 140, 1290, 320), (1296, 130, 1398, 320), (1396, 190, 1532, 320)],
                          [(1169, 405, 1290, 560), (1296, 375, 1400, 560), (1396, 445, 1532, 580)],
                          [(1165, 665, 1292, 820), (1296, 680, 1402, 830), (1396, 715, 1534, 840)]]),
  'cerezo': dict(hoja='cerezo.png', raices=(9, 560, 362, 1000), tronco=(362, 15, 748, 1000), copa=(753, 18, 1154, 975), puerta=(973, 458),
                 frutas=[[(1165, 173, 1283, 331), (1292, 164, 1396, 331), (1395, 214, 1529, 331)],
                         [(1165, 421, 1283, 581), (1292, 383, 1396, 581), (1396, 460, 1528, 581)],
                         [(1165, 677, 1283, 824), (1292, 652, 1396, 829), (1396, 721, 1528, 851)]]),
  'celestial': dict(hoja='celestial.png', raices=(5, 527, 351, 998), tronco=(316, 15, 716, 998), copa=(716, 15, 1190, 760), puerta=(965, 455),
                    frutas=[[(1192, 174, 1300, 330), (1309, 111, 1414, 330), (1407, 207, 1532, 330)],
                            [(1191, 401, 1303, 552), (1310, 362, 1413, 575), (1407, 453, 1532, 575)],
                            [(1189, 629, 1303, 806), (1311, 597, 1414, 783), (1407, 679, 1532, 806)]]),
  'cocotero': dict(hoja='palmera.png', frutas=[[(1236, 172, 1342, 322), (1342, 196, 1432, 330), (1402, 168, 1528, 302)],
                                               [(1172, 421, 1301, 571), (1307, 382, 1401, 571), (1407, 442, 1521, 571)],
                                               [(1158, 605, 1303, 769), (1309, 591, 1400, 772), (1405, 622, 1525, 779)]]),
}
def origen(n, box):   # dónde empieza (en la hoja) la pieza ya recortada a su contorno
    col, al = hoja(n); a = al[box[1]:box[3], box[0]:box[2]]; ys, xs = np.where(a > 0.35); return box[0] + xs.min(), box[1] + ys.min()
def sin_sombra(im):   # quita la sombrita morada pintada debajo de la fruta (al caer no debe ir pegada a ella)
    a = np.array(im).astype(int); h = a.shape[0]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (g < 45) & (np.abs(r - b) < 50) & (r < 210) & (np.arange(h)[:, None] > h * 0.62)
    a[..., 3][m] = 0; from PIL import Image as I; o = I.fromarray(a.astype(np.uint8), 'RGBA'); return o.crop(o.getbbox())
datos = {}
for nom, A in ARB.items():
    d = {}
    for parte in ('raices', 'tronco', 'copa'):
        if parte not in A: continue
        im = pieza(A['hoja'], A[parte]); w, h = round(im.width * K), round(im.height * K)
        guardar(im.resize((w, h)), 'arboles', f'{nom}_{parte}'); d[parte] = [w, h]
    if 'copa' in A:
        ox, oy = origen(A['hoja'], A['copa']); d['puerta'] = [round((A['puerta'][0] - ox) * K), round((A['puerta'][1] - oy) * K)]
    for f, fila in zip(('normal', 'dorada', 'cristal'), A['frutas']):
        for i, box in enumerate(fila, 1):
            im = sin_sombra(pieza(A['hoja'], box)); k = FR / max(im.width, im.height)
            guardar(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k)))), 'arboles', f'{nom}_{f}{i}')
    datos[nom] = d
print('const ARBOLES = ' + json.dumps(datos) + ';')

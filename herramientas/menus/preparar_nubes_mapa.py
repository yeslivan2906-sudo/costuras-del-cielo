"""NUBES QUE SE MUEVEN en el mapa principal (dibujo de Yesli, fuentes/mapa_costura.png; 22 dic 2026, Yesli: «quiero que
las nubes se muevan del mapa»). Se recortan de su mismo dibujo, sin redibujarlas, las 5 nubes que están sueltas en el cielo:
  1 arriba a la izquierda (de ella cuelga la estrella 3)   2 arriba a la derecha (de ella cuelga la estrella 4)
  3 a la izquierda, sobre la aldea                          4 a la derecha, entre La Fisura y el bosque
  5 abajo a la derecha
Todas tocan el borde del dibujo, así que en el juego solo se corren hacia afuera y vuelven (nunca se ve el corte).
La nube de la izquierda que queda detrás de las ruinas y las nubes del fondo de abajo NO se recortan: están metidas detrás
de las islas y al moverse se vería el corte.
Para cada una sale (igual que las estrellas y las grullas, ver preparar_piezas_mapa.py):
  assets/menus/mapa_p_nube<N>.png        → la nube sola, fondo transparente
  assets/menus/mapa_p_nube<N>_fondo.png  → el cielo que había detrás, rellenado y con borde suave (queda quieto)
e imprime dónde va (en unidades del juego) para animarMapaPrincipal() en index.html.
Uso: python3 -I herramientas/menus/preparar_nubes_mapa.py"""
import os
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '..', '..', 'assets', 'menus')
im = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_costura.png')).convert('RGB'))
K = 360 / im.shape[1]
# caja de búsqueda de cada nube (px del dibujo de 1122 × 1402)
NUBES = {1: (0, 120, 330, 300), 2: (820, 95, 1122, 255), 3: (0, 755, 225, 860), 4: (890, 585, 1122, 700), 5: (700, 970, 1122, 1150)}
print('NUBES (esquina del recorte en unidades, pivote en px del recorte):')
for n, (x0, y0, x1, y1) in NUBES.items():
    c = im[y0:y1, x0:x1].copy()
    m = (c.astype(int).mean(2) > 105).astype(np.uint8) * 255          # la nube es mucho más clara que el cielo de fieltro
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    k, lab, st, cen = cv2.connectedComponentsWithStats(m); i = 1 + int(np.argmax(st[1:, 4])); m = (lab == i).astype(np.uint8) * 255
    cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = np.zeros_like(m); cv2.drawContours(m, cnt, -1, 255, -1)
    ys, xs = np.where(m > 0); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    c, m = c[by0:by1, bx0:bx1], m[by0:by1, bx0:bx1]; X0, Y0 = x0 + bx0, y0 + by0
    alfa = cv2.GaussianBlur(m, (5, 5), 0)
    Image.fromarray(np.dstack([c, alfa]), 'RGBA').save(os.path.join(SAL, f'mapa_p_nube{n}.png'), optimize=True)
    # detrás: el cielo rellenado (un margen alrededor para que el relleno tome color del cielo de verdad)
    P = 24; fx0, fy0, fx1, fy1 = max(0, X0 - P), max(0, Y0 - P), min(im.shape[1], X0 + c.shape[1] + P), min(im.shape[0], Y0 + c.shape[0] + P)
    fc = im[fy0:fy1, fx0:fx1].copy(); hueco = np.zeros(fc.shape[:2], np.uint8); hueco[Y0 - fy0:Y0 - fy0 + m.shape[0], X0 - fx0:X0 - fx0 + m.shape[1]] = m
    hueco = cv2.dilate(hueco, np.ones((7, 7), np.uint8))
    rel = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(fc, cv2.COLOR_RGB2BGR), hueco, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    borde = cv2.GaussianBlur(cv2.dilate(hueco, np.ones((7, 7), np.uint8)), (11, 11), 0)
    Image.fromarray(np.dstack([rel, borde]), 'RGBA').save(os.path.join(SAL, f'mapa_p_nube{n}_fondo.png'), optimize=True)
    print(f"  nube{n}: pieza x {X0 * K:.1f} y {Y0 * K:.1f} ({c.shape[1]}×{c.shape[0]} px) · fondo x {fx0 * K:.1f} y {fy0 * K:.1f}"
          f" · toca borde {'izquierdo' if X0 == 0 else 'derecho' if X0 + c.shape[1] >= im.shape[1] else 'ninguno'}")

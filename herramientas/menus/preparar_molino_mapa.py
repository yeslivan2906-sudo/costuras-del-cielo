"""MOLINO del mapa principal (dibujo de Yesli, fuentes/mapa_costura.png, 1122 × 1402, 16 dic 2026 sin marco).
Para que las aspas giren en el juego sin cambiar su dibujo, se recortan de ese mismo mapa:
  assets/menus/mapa_molino_aspas.png  → las 4 aspas y el botón del centro, fondo transparente (giran)
  assets/menus/mapa_molino_fondo.png  → lo que hay detrás (techo, torre, cielo) rellenado, con borde suave (queda quieto)
El juego pone el fondo encima del mapa y las aspas girando encima del fondo. El mapa de base no se toca.
Uso: python3 -I herramientas/menus/preparar_molino_mapa.py"""
import os, math
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__))
SAL = os.path.join(R, '..', '..', 'assets', 'menus')
im = np.array(Image.open(os.path.join(R, 'fuentes', 'mapa_costura.png')).convert('RGB')).astype(np.int32)
HX, HY, RAD = 342, 901, 96            # centro del botón del molino y radio de las aspas (px del dibujo)
x0, y0 = HX - RAD - 8, HY - RAD - 8; x1, y1 = HX + RAD + 9, HY + RAD + 9
c = im[y0:y1, x0:x1]; h, w = c.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]; dx = xx - (HX - x0); dy = yy - (HY - y0); r = np.hypot(dx, dy); ang = np.degrees(np.arctan2(dy, dx))
Rr, G, B = c[..., 0], c[..., 1], c[..., 2]
# tela crema y marco dorado de las aspas (el techo es morado y el cielo azul)
oro = (Rr > 180) & (G > 115) & (G < 215) & (B < 110) & (G > 0.55 * Rr)
crema = (Rr > 205) & (G > 185) & (B > 135) & (B < 238) & (Rr - B > 12)
color = oro | crema
EJES = [(-135, 96), (-50, 96), (50, 84), (130, 86)]   # ángulo de cada aspa y su largo (medidos en el dibujo)
def dang(a, b): return np.abs((a - b + 180) % 360 - 180)
cuna = np.zeros_like(r, bool)
for e, largo in EJES: cuna |= (dang(ang, e) < np.clip(8 + 640 / np.maximum(r, 1), 0, 40)) & (r < largo)
m = (color & cuna) | (r < 19)
m = cv2.morphologyEx(m.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
keep = np.zeros_like(m); keep[lab == lab[HY - y0, HX - x0]] = 255   # solo lo pegado al botón del centro
keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
alfa = cv2.GaussianBlur(keep, (3, 3), 0)
asp = np.dstack([c.astype(np.uint8), alfa]); Image.fromarray(asp, 'RGBA').save(os.path.join(SAL, 'mapa_molino_aspas.png'), optimize=True)
# fondo: rellenar lo que tapaban las aspas
hueco = cv2.dilate(keep, np.ones((7, 7), np.uint8))
bgr = cv2.cvtColor(c.astype(np.uint8), cv2.COLOR_RGB2BGR)
rel = cv2.cvtColor(cv2.inpaint(bgr, hueco, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB).astype(np.float32)
# grano de fieltro en lo rellenado (si no, se ve como una mancha lisa al girar)
anillo = (cv2.dilate(hueco, np.ones((15, 15), np.uint8)) > 0) & (hueco == 0)
gris = c.astype(np.float32).mean(2); fino = gris - cv2.GaussianBlur(gris, (0, 0), 2)
sd = float(fino[anillo].std()); rng = np.random.default_rng(7)
ruido = cv2.GaussianBlur(rng.normal(0, 1, gris.shape).astype(np.float32), (0, 0), 0.8); ruido *= 0.5 * sd / max(1e-3, ruido.std())
rel = np.clip(rel + (ruido * (hueco > 0))[..., None], 0, 255).astype(np.uint8)
borde = cv2.GaussianBlur(cv2.dilate(hueco, np.ones((9, 9), np.uint8)), (15, 15), 0)
Image.fromarray(np.dstack([rel, borde]), 'RGBA').save(os.path.join(SAL, 'mapa_molino_fondo.png'), optimize=True)
print('recorte', (x0, y0, x1, y1), 'centro en el recorte', (HX - x0, HY - y0))

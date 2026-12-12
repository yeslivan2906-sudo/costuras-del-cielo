"""PIEZAS DE LOS MINIJUEGOS DEL CAP. V (hojas de Yesli hechas con ChatGPT, fondo verde #00FF00, 12 dic 2026).
- fuentes_cap5/fondo_minis.png    → assets/menus/minijuego_fondo5.jpg (720 × 1280): fondo de los minijuegos del Cap. V
- fuentes_cap5/piezas_minis2.png  → estrella, estrella_brilla, buho, buho_cierra, perla_blanca(_brilla), parche, parche_rojo, destello
- fuentes_cap5/piezas_minis.png   → boton_dorado, boton_morado, boton_flor, carrete, carrete_brilla, chispa
- fuentes_cap5/estrella_12.png    → estrella_t0 … estrella_t5 (titileo: 6 cuadros del mismo tamaño, la estrella quieta)
- fuentes_cap5/hoja_mixta.png     → casilla_lino, casilla_morada, casilla_agua
- fuentes_cap5/piezas_faltantes.png → boton_negro, boton_blanco, perla_negra, perla_nido (blanca, pareja de la negra), cuenta_azul,
                                     barco, barco_punta, barco_medio, aguja_ojo, aguja_medio, aguja_punta, puntada_diagonal
Todo en assets/acertijos5/. Uso: python3 -I herramientas/acertijos/preparar_acertijos5.py"""
import os
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, 'fuentes_cap5'); A = os.path.join(D, '..', '..', 'assets')
O = os.path.join(A, 'acertijos5'); os.makedirs(O, exist_ok=True)
_c = {}
def hoja(n):
    """color sin el verde y alfa por distancia al verde puro; en los bordes se quita el reflejo verde"""
    if n not in _c:
        a = np.array(Image.open(os.path.join(F, n)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
        al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
        col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
        borde = al < 0.999; tope = np.maximum(col[..., 0], col[..., 2])
        col[..., 1] = np.where(borde, np.minimum(col[..., 1], tope), col[..., 1])
        # brillos y rayos semitransparentes: sobre el verde salían verde limón; se dejan dorados (G ≤ 0,9·R)
        col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], 0.9 * col[..., 0]), col[..., 1])
        # resplandor que ChatGPT ya pintó mezclado con el verde (amarillo limón opaco): se baja su alfa y se dora
        R, Gc, B = col[..., 0], col[..., 1], col[..., 2]; lima = (Gc > R - 6) & (Gc > B + 40)
        k = np.clip(R / np.maximum(Gc, 1), 0, 1); al = np.where(lima, al * k ** 2, al)
        col[..., 1] = np.where(lima, 0.84 * R, Gc)
        _c[n] = (col, al, cv2.connectedComponentsWithStats((al > 0.5).astype(np.uint8), connectivity=8))
    return _c[n]
def pieza(n, x, y, w, h, m=4):
    """las manchas que caen enteras dentro de la caja (con margen m); lo que asoma de las vecinas se queda fuera"""
    col, al, (k, lab, st, _) = hoja(n); x0, y0, x1, y1 = max(0, x - m), max(0, y - m), x + w + m, y + h + m
    keep = np.zeros(k, bool)
    for i in range(1, k):
        X, Y, W, H, ar = st[i]
        if ar >= 12 and X >= x0 and Y >= y0 and X + W <= x1 and Y + H <= y1: keep[i] = True
    mk = cv2.dilate(keep[lab].astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    a = np.where(mk, al, 0)[y0:y1, x0:x1]; c = col[y0:y1, x0:x1]
    im = Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8), 'RGBA'); return im.crop(im.getbbox())
def lado(im, L):
    """el lado mayor queda en L px"""
    f = L / max(im.size); return im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
# piezas que los minijuegos del Cap. V todavía no usan: quedan guardadas aparte (no entran al paquete del juego)
RESERVA = {'estrella', 'estrella_brilla', 'perla_blanca', 'perla_blanca_brilla', 'boton_flor', 'chispa', 'barco_punta', 'barco_medio'}
RV = os.path.join(F, 'reserva'); os.makedirs(RV, exist_ok=True)
def q(im, nombre):
    if os.path.exists(os.path.join(O, nombre + '.png')) and nombre in RESERVA: os.remove(os.path.join(O, nombre + '.png'))
    im.save(os.path.join(RV if nombre in RESERVA else O, nombre + '.png'), optimize=True)
# fondo
f = Image.open(os.path.join(F, 'fondo_minis.png')).convert('RGB')
f = f.resize((720, round(f.height * 720 / f.width)), Image.LANCZOS); d = (f.height - 1280) // 2
f.crop((0, d, 720, d + 1280)).save(os.path.join(A, 'menus', 'minijuego_fondo5.jpg'), quality=88)
H2 = 'piezas_minis2.png'
for n, b, L in [('estrella', (166, 0, 199, 235), 112), ('estrella_brilla', (424, 0, 263, 252), 124),
                ('buho', (753, 1, 273, 238), 120), ('buho_cierra', (1075, 1, 272, 238), 120),
                ('perla_blanca', (1459, 23, 237, 215), 112), ('perla_blanca_brilla', (1765, 8, 238, 230), 118),
                ('parche', (117, 298, 188, 159), 112), ('parche_rojo', (1165, 288, 178, 155), 112),
                ('destello', (1737, 469, 333, 247), 200)]:
    q(lado(pieza(H2, *b), L), n)
H1 = 'piezas_minis.png'
for n, b, L in [('boton_dorado', (1744, 353, 116, 116), 104), ('boton_morado', (1872, 351, 128, 122), 104),
                ('boton_flor', (2005, 344, 142, 131), 104), ('carrete', (26, 11, 245, 165), 112),
                ('carrete_brilla', (332, 9, 237, 162), 112), ('chispa', (425, 345, 117, 117), 48)]:
    q(lado(pieza(H1, *b), L), n)
# titileo de la estrella: 6 cuadros (del 1 al 6 de su hoja), alineados por la argolla de arriba y el centro
cuadros = [(81, 20, 246, 315), (399, 20, 258, 315), (729, 20, 262, 315), (1040, 20, 335, 315), (1395, 20, 348, 340), (1774, 19, 362, 344)]
ps = [pieza('estrella_12.png', *b, m=2) for b in cuadros]
W = max(p.width for p in ps); Hh = max(p.height for p in ps)
for i, p in enumerate(ps):
    c = Image.new('RGBA', (W, Hh)); c.alpha_composite(p, ((W - p.width) // 2, 0)); q(lado(c, 128), f'estrella_t{i}')
HM = 'hoja_mixta.png'
for n, b in [('casilla_lino', (8, 517, 123, 126)), ('casilla_morada', (137, 516, 123, 127)), ('casilla_agua', (1141, 501, 116, 126))]:
    q(lado(pieza(HM, *b, m=2), 96), n)
HF = 'piezas_faltantes.png'
for n, b, L in [('boton_negro', (49, 25, 299, 290), 104), ('boton_blanco', (395, 25, 295, 287), 104),
                ('perla_negra', (742, 45, 305, 251), 112), ('perla_nido', (1091, 44, 304, 252), 112),
                ('cuenta_azul', (1469, 45, 257, 250), 96), ('barco', (49, 319, 613, 309), 160),
                ('barco_punta', (787, 389, 243, 209), 96), ('barco_medio', (1078, 410, 431, 188), 120),
                ('aguja_ojo', (49, 700, 327, 118), 128), ('aguja_medio', (460, 733, 395, 54), 128),
                ('aguja_punta', (956, 732, 356, 57), 128), ('puntada_diagonal', (1400, 559, 325, 285), 112)]:
    q(lado(pieza(HF, *b), L), n)
print(sorted(os.listdir(O)))

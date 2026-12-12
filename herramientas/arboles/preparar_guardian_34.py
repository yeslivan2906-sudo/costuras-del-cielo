"""CAPÍTULOS III Y IV: el guardián de la trampa del rayo y su rayo, hojas de Yesli hechas con ChatGPT sobre verde #00FF00 (12 dic 2026).
- fuentes/ruinas_guardian.png → Cap. III: el búho de fieltro 3 veces (apagado, avisando, disparando) y el rayo rosado 3 veces.
- fuentes/fisura_guardian.png → Cap. IV: el encapuchado con su estrella de 8 puntas cruzada por el hilo roto, 3 veces, y el rayo dorado 3 veces.
Salida en assets/ruinas y assets/fisura: estatua, estatua_aviso, estatua_rayo, rayo, rayo_1, rayo_2 (las mismas que el carrete del Cap. V).
Los 3 cuadros salen del mismo tamaño, alineados por su borde izquierdo, para cambiar de cuadro sin que salte.
Imprime dónde está la joya o la estrella del pecho (de donde sale el rayo) en fracción del cuadro, para el código (GUARDIAN_RAYO).
El destello del encapuchado se reparte por debajo de la estrella, así que su centro se fija a mano (0,5; 0,53), medido en la vista previa.
Uso: python3 -I herramientas/arboles/preparar_guardian_34.py"""
import os, json
import numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
def hacer(fuente, carpeta, ALTO_PX=260, joya_fija=None):
    a = np.array(Image.open(os.path.join(F, fuente)).convert('RGB')).astype(np.float32); G = np.array([0, 255, 0], np.float32)
    al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
    col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
    tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], tope), col[..., 1])
    # brillos semitransparentes sobre el verde: el verde no pasa del rojo (dorados y rosados se quedan sin tono limón)
    col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], col[..., 0] * 0.92 + 8), col[..., 1])
    def corte(box):
        x0, y0, x1, y1 = box
        return Image.fromarray(np.dstack([col[y0:y1, x0:x1], al[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA')
    def q(im, nombre):
        im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, nombre + '.png'), optimize=True)
    m = cv2.morphologyEx((al > 0.5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    grandes = [tuple(st[i]) for i in range(1, k) if st[i][4] > 20000]
    # motas sueltas de ChatGPT lejos de las figuras y de los rayos: fuera (lo que está a menos de 14 px se queda: chispas del rayo)
    cerca = cv2.dilate(np.isin(lab, [i for i in range(1, k) if st[i][4] > 20000]).astype(np.uint8), np.ones((29, 29), np.uint8)).astype(bool)
    al = np.where(cerca, al, 0)
    figuras = sorted([r for r in grandes if r[1] < 500], key=lambda r: r[0]); rayos = sorted([r for r in grandes if r[1] >= 500], key=lambda r: r[1])
    assert len(figuras) == 3 and len(rayos) == 3, (fuente, figuras, rayos)
    W = max(r[2] for r in figuras) + 8; y0 = min(r[1] for r in figuras) - 4; y1 = max(r[1] + r[3] for r in figuras) + 4
    f = ALTO_PX / (y1 - y0)
    for (x, y, w, h, ar), n in zip(figuras, ['estatua', 'estatua_aviso', 'estatua_rayo']):
        im = corte((x - 4, y0, x - 4 + W, y1)); q(im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS), n)
    # la joya: el centro de lo más brillante del 3.er cuadro (el destello del pecho), buscado en la franja central
    x, y, w, h, _ = figuras[2]; x0 = x - 4; z = a[y0:y1, x0:x0 + W].sum(-1); z[al[y0:y1, x0:x0 + W] < 0.9] = 0
    z[:int(0.2 * (y1 - y0))] = 0; z[:, :int(0.25 * W)] = 0; z[:, int(0.75 * W):] = 0
    yy, xx = np.where(z >= np.percentile(z[z > 0], 99.5))
    joya = {'x': round(float(xx.mean()) / W, 3), 'y': round(float(yy.mean()) / (y1 - y0), 3), 'proporcion': round(W / (y1 - y0), 3)}
    if joya_fija: joya.update(x=joya_fija[0], y=joya_fija[1])
    X0 = min(r[0] for r in rayos) - 6; X1 = max(r[0] + r[2] for r in rayos) + 6; AL = max(r[3] for r in rayos) + 30
    for (x, y, w, h, ar), n in zip(rayos, ['rayo', 'rayo_1', 'rayo_2']):
        c = y + h // 2; im = corte((X0, c - AL // 2, X1, c + AL // 2)); fr = 700 / im.width
        q(im.resize((700, round(im.height * fr)), Image.LANCZOS), n)
    return joya
print(json.dumps({'ruinas': hacer('ruinas_guardian.png', 'ruinas'), 'fisura': hacer('fisura_guardian.png', 'fisura', joya_fija=(0.5, 0.53))}))

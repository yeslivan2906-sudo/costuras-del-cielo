"""Copa completa por arriba (28 dic 2026, Yesli: «abundantes hojas, que se vea natural el árbol… que caigan hojitas»).
Las copas de los kits 2_1 a 2_5 venían cortadas en línea recta arriba. Su ChatGPT las completó hacia arriba sobre un lienzo
1024 con la copa ×2.2 abajo (ver fuentes_copas/). Este script:
  1. busca dónde quedó la copa original dentro de la imagen nueva (escala y posición),
  2. deja la parte de abajo con los píxeles ORIGINALES (puerta, arco, ramas, flores) y funde hacia la copa nueva,
  3. guarda assets/arboles/<kit>_copa.png (más alta) y <kit>_copa_hojas.png (solo las hojas de arriba, borde de abajo
     fundido: el juego la mece encima), y escribe en KITS de index.html copa, puerta y hojas.alto.
Uso: python3 copa_completa.py kit_2_1 fuentes_copas/kit_2_1_nueva.png <y_mezcla> <alto_hojas> [colores hex,...]
  alto_hojas: filas de la capa que se mece (o «+N»: lo añadido arriba + N filas de la copa original).
  y_mezcla: fila de la copa ORIGINAL desde la que manda el original (se funde 35 px por encima)."""
import sys, os, re, json, numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
kit, nueva, ymez, alto = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
colores = [int(c, 16) for c in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
o = Image.open(f'{R}/assets/arboles/{kit}_copa.png').convert('RGBA'); ow, oh = o.size
g = Image.open(nueva).convert('RGBA')
# 1. escala: la copa original ocupaba 2.2/1024 del lienzo → en la imagen nueva, ancho_original*2.2/1024*g.ancho
sc = g.width * 2.2 / 1024
G0 = g.resize((round(g.width / sc), round(g.height / sc)), Image.LANCZOS)
A = np.asarray(G0, float); O = np.asarray(o, float)
x0, y0 = round((1024 - ow * 2.2) / 2 / 2.2), round((1024 - 20 - oh * 2.2) / 2.2)   # donde se puso en el lienzo
best = None
for dy in range(-6, 7):
    for dx in range(-6, 7):
        y, x = y0 + dy, x0 + dx
        p = A[y + oh // 3:y + oh, x + ow // 4:x + 3 * ow // 4, :3]; t = O[oh // 3:, ow // 4:3 * ow // 4, :3]
        if p.shape != t.shape: continue
        e = np.abs(p - t).mean()
        if best is None or e < best[0]: best = (e, x, y)
e, x0, y0 = best; print('alineada en', x0, y0, 'error', round(e, 1))
# 2. mezcla (en alfa premultiplicado)
H, W = A.shape[:2]; OO = np.zeros_like(A); OO[y0:y0 + oh, x0:x0 + ow] = O
m = np.clip((np.arange(H)[:, None] - y0 - (ymez - 35)) / 35, 0, 1) * np.ones((1, W))
m = (m * (OO[..., 3] > 0))[..., None]
pm = lambda B: np.concatenate([B[..., :3] * B[..., 3:4] / 255, B[..., 3:4]], 2)
Rr = pm(A) * (1 - m) + pm(OO) * m
a = Rr[..., 3:4]; col = np.where(a > 0, Rr[..., :3] * 255 / np.maximum(a, 1e-3), 0)
im = Image.fromarray(np.concatenate([col, a], 2).clip(0, 255).astype(np.uint8), 'RGBA')
bx0, by0, bx1, by1 = im.getbbox(); im = im.crop((bx0, by0, bx1, by1))
im.save(f'{R}/assets/arboles/{kit}_copa.png', optimize=True)
alto = (y0 - by0 + int(alto[1:])) if alto.startswith('+') else int(alto)   # «+N» = N filas de la copa original
# 3. capa de hojas: filas 0..alto, con el borde de abajo fundido (60 px)
hz = np.asarray(im, float).copy()[:alto]; f = np.clip((alto - np.arange(alto)) / 60, 0, 1)[:, None]; hz[..., 3] *= f
Image.fromarray(hz.astype(np.uint8), 'RGBA').save(f'{R}/assets/arboles/{kit}_copa_hojas.png', optimize=True)
# 4. KITS
ix = os.path.join(R, 'index.html'); s = open(ix, encoding='utf8').read()
mm = re.search(r'^const KITS = (\{.*\});$', s, re.M); K = json.loads(mm.group(1)); k = K[kit]
dx, dy = x0 - bx0, y0 - by0
k['puerta'] = [k['puerta'][0] + dx, k['puerta'][1] + dy] + k['puerta'][2:]
k['copa'] = [im.width, im.height]; k['hojas'] = {'alto': alto}
if colores: k['hojas']['colores'] = colores
s = s[:mm.start(1)] + json.dumps(K, ensure_ascii=False, separators=(', ', ': ')) + s[mm.end(1):]
open(ix, 'w', encoding='utf8').write(s); print(kit, 'copa', k['copa'], 'puerta', k['puerta'], 'hojas', k['hojas'])

# TREPAR DE ESPALDAS (28 dic 2026, Yesli: las escaleras «no debe de verse de medio lado»): corta la hoja de 4 cuadros
# (fondo magenta, dibujada en su ChatGPT) en assets/personajes/lumi_<id>_climb1..4.png, 148 × 100 como las demás poses:
# misma altura que «quieto» (92 px de la cabeza a los pies), pies en y = 96, centrada en x = 74.
# Uso: python3 preparar_trepar.py <hoja.png> <id>
import sys, numpy as np
from PIL import Image
hoja, pid = sys.argv[1], sys.argv[2]
im = np.array(Image.open(hoja).convert('RGB')).astype(float)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# distancia al magenta: 0 = fondo, 1 = personaje (borde suave)
m = np.clip((np.minimum(r, b) - g - 40) / 90, 0, 1)
alfa = 1 - m
# quitar el tinte magenta de los bordes
lim = np.minimum((r + b) / 2, g + (1 - alfa) * 0 + 60)
im2 = im.copy(); exceso = np.clip(np.minimum(r, b) - np.maximum(g, 0) - 30, 0, None) * (1 - alfa)
im2[..., 0] -= exceso; im2[..., 2] -= exceso
fg = alfa > 0.5
cols = fg.sum(0) > 3; segs = []; on = False
for x, v in enumerate(cols):
    if v and not on: s0 = x; on = True
    if not v and on: segs.append((s0, x)); on = False
if on: segs.append((s0, len(cols)))
segs = [sg for sg in segs if sg[1] - sg[0] > 60]
assert len(segs) == 4, segs
rgba = np.dstack([np.clip(im2, 0, 255), alfa * 255]).astype(np.uint8)
alto = max(np.where(fg[:, a:b].sum(1) > 0)[0].max() - np.where(fg[:, a:b].sum(1) > 0)[0].min() for a, b in segs)
k = 92 / alto
for i, (a, b2) in enumerate(segs):
    ys = np.where(fg[:, a:b2].sum(1) > 0)[0]; y0, y1 = ys.min(), ys.max()
    cut = Image.fromarray(rgba[y0:y1 + 1, a:b2])
    w, h = round(cut.width * k), round(cut.height * k)
    cut = cut.resize((w, h), Image.LANCZOS)
    out = Image.new('RGBA', (148, 100), (0, 0, 0, 0))
    out.alpha_composite(cut, (74 - w // 2, 96 - h))
    out.save(f'/home/claude/costuras-del-cielo/assets/personajes/lumi_{pid}_climb{i + 1}.png')
print('ok', pid, [s for s in segs], round(k, 3))

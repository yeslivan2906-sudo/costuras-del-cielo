"""Espinas de los capítulos VI, VII y VIII (29 dic 2026), hechas en el ChatGPT de Yesli sobre verde (fuentes/espinas_chatgpt.png):
rosal bordado (VI), conchitas de la cinta del río (VII) y picos de hielo de algodón (VIII). Quita el verde y recorta cada tira.
Salida: assets/arboles/kit_6_1_espinas.png, kit_7_1_espinas.png, kit_8_1_espinas.png. Uso: python3 -I herramientas/dificultad/espinas_dificultad.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
a = np.array(Image.open(os.path.join(R, 'herramientas', 'dificultad', 'fuentes', 'espinas_chatgpt.png')).convert('RGB')).astype(float)
M = np.median(a[:8].reshape(-1, 3), 0); d = np.sqrt(((a - M) ** 2).sum(-1)); gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
fondo = (d < 70) | ((gx > 90) & (a[..., 1] > 120))
al = np.where(fondo, 0.0, 1.0); al = ndimage.gaussian_filter(al, 0.7)
c = a.copy(); ex = c[..., 1] - np.maximum(c[..., 0], c[..., 2]) - 10; sp = ex > 0; c[sp, 1] -= ex[sp]   # sin reflejo verde
RGBA = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8)
lab, k = ndimage.label(ndimage.binary_dilation(al > .5, iterations=6))
cajas = sorted([sl for sl in ndimage.find_objects(lab) if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) > 20000], key=lambda sl: sl[0].start)
assert len(cajas) == 3, len(cajas)
for cap, sl in zip((6, 7, 8), cajas):
    im = Image.fromarray(RGBA[sl]); bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); im = im.crop(bb)
    im = im.resize((300, round(300 * im.height / im.width)), Image.LANCZOS)
    im.save(os.path.join(R, 'assets', 'arboles', f'kit_{cap}_1_espinas.png')); print(cap, im.size)

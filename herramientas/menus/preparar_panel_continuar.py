"""Panel «Continuar» y marco morado de Yesli (sobre magenta) → assets/menus/mp_continuar.png, mp_marco.png
El hueco de la foto del nivel (magenta encerrado) también queda transparente. Las posiciones de cada parte las usa
index.html en px del dibujo SIN recortar (no se recorta, para que no cambien).
Uso: python3 -I herramientas/menus/preparar_panel_continuar.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets', 'menus')
for f, nom in (('panel_continuar2.png', 'mp_continuar'), ('marco_morado.png', 'mp_marco'), ('exploracion.png', 'mp_exploracion2')):
    a = np.array(Image.open(os.path.join(R, 'fuentes', f)).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2)
    lab, n = ndimage.label(d < 70); tam = ndimage.sum(np.ones_like(d), lab, range(1, n + 1))
    fuera = np.isin(lab, np.nonzero(tam > 3000)[0] + 1)          # todo magenta grande: el fondo y el hueco de la foto
    con = ndimage.binary_dilation(fuera, iterations=3)
    al = np.where(fuera, 0.0, np.where(con, np.clip((d - 70) / 80, 0, 1), 1.0))
    sp = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * con; a[..., 0] -= sp * 0.9; a[..., 2] -= sp * 0.9
    Image.fromarray(np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8), 'RGBA').save(os.path.join(A, nom + '.png'), optimize=True); print(nom, a.shape[1::-1])

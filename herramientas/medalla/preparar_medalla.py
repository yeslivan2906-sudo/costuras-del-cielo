# Medalla de Fundador (arte de Yesli, fondo magenta #FF00FF) → assets/ui/medalla_fundador.png (512 px, transparente)
import numpy as np, os
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(R, '..', '..')
im = Image.open(os.path.join(R, 'fuentes', 'medalla_fundador.png')).convert('RGB')
a = np.array(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
# magenta: rojo y azul altos, verde muy bajo y rojo ≈ azul (los morados de la medalla tienen el azul bastante más alto o el rojo bajo)
d = np.sqrt((255 - r) ** 2 + g ** 2 * 1.6 + (255 - b) ** 2)
al = np.clip((d - 60) / 70, 0, 1)
# solo el magenta CONECTADO al borde es fondo (los morados de dentro se quedan)
fondo = al < 0.5
from scipy import ndimage
lab, n = ndimage.label(fondo); bordes = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
conectado = np.isin(lab, list(bordes))
conectado = ndimage.binary_dilation(conectado, iterations=2)
al = np.where(conectado, al, 1.0)
# quita el tinte magenta de los bordes semitransparentes
spill = np.clip(np.minimum(r, b) - g - 40, 0, None) * (1 - al) * conectado
a[..., 0] -= spill * 0.6; a[..., 2] -= spill * 0.6
out = np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8)
o = Image.fromarray(out, 'RGBA'); o = o.crop(o.getbbox())
o.thumbnail((512, 512), Image.LANCZOS)
o.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(RAIZ, 'assets', 'ui', 'medalla_fundador.png'), optimize=True)
print('medalla', o.size)

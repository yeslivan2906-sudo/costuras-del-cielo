"""Enemigos nuevos de los capítulos VI y VII (29 dic 2026, Yesli: «haz los 10 minijuegos con más enemigos»; antes el VI y el VII
tenían un solo enemigo por nivel). Mismo recorte que herramientas/cap2/enemigos_cap2.py. Fuentes en herramientas/dificultad/fuentes/<tipo>_chatgpt.png.
Uso: python3 -I herramientas/dificultad/enemigos_dificultad.py [tipo]

Copia del de los enemigos del Cap. II (29 dic 2026): la RANA DE ORIGAMI y el CARACOL DE PAPEL, que reemplazan a las ardillas del II
(Yesli: «porque siempre ardilla», eligió «Rana y erizo» y luego «Caracol de papel»; el erizo ya existía en el Cap. IV).
Hojas de sprites hechas en su ChatGPT sobre verde (herramientas/cap2/fuentes/rana_chatgpt.png y caracol_chatgpt.png):
8 poses en 2 filas de 4, mirando a la derecha. Solo se quita el verde; cada cuadro va en un lienzo del mismo tamaño,
centrado y con los pies abajo, así el juego no salta al cambiar de cuadro. Salida: assets/bosque2/rana_* y caracol_*.
Uso: python3 -I herramientas/cap2/enemigos_cap2.py [rana|caracol]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(R, 'assets', 'tapiz')
# nombre de cada una de las 8 poses (fila 1 y fila 2, de izquierda a derecha) → cuadros del juego
POSES = {
  'saltamontes': [['quieta1'], ['quieta2'], ['aviso1'], ['saltar1'], ['caer1'], ['mareada1', 'remendarse2'], ['golpe1', 'golpe2', 'remendarse1'], ['remendarse3', 'remendarse4']],
  # Ríos (30 dic 2026, Yesli: «Agua y 2 criaturas de río»): pez saltarín que brinca en la orilla (se mueve como la rana)
  'pezsaltarin': [['quieta1'], ['quieta2'], ['aviso1'], ['saltar1'], ['caer1'], ['mareada1', 'remendarse2'], ['golpe1', 'golpe2', 'remendarse1'], ['remendarse3', 'remendarse4']],
  'anguila':     [['asoma1'], ['asoma2'], ['aviso1'], ['saltar1'], ['caer1'], ['mareada1', 'remendarse2'], ['golpe1', 'golpe2', 'remendarse1'], ['remendarse3', 'remendarse4']],
  'nutria':      [['quieta1'], ['quieta2'], ['quieta3'], ['quieta4'], ['corre1'], ['corre2'], ['corre3'], ['corre4']],
  'garza':       [['posada1', 'posada2'], ['despierta1', 'despierta2', 'remendarse2'], ['volar1', 'volar3'], ['volar2', 'volar4'], ['picada1', 'picada2'], ['golpe1', 'golpe2', 'remendarse1'], ['remendarse3'], ['remendarse4']],
}
def recortar(tipo):
    a = np.array(Image.open(os.path.join(R, 'herramientas', 'dificultad', 'fuentes', tipo + '_chatgpt.png')).convert('RGB')).astype(float)
    borde = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    M = np.median(borde[(borde[:, 1] > 150) & (borde[:, 0] < 90) & (borde[:, 2] < 90)], 0)
    d = np.sqrt(((a - M) ** 2).sum(-1)); gx = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    fondo = (d < 60) | ((gx > 150) & (a[..., 1] > 170))
    lab0, k0 = ndimage.label(fondo); toca = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))) - {0}
    tam0 = ndimage.sum(fondo, lab0, range(1, k0 + 1)); media0 = ndimage.mean(d, lab0, range(1, k0 + 1))
    fondo = np.isin(lab0, [i + 1 for i in range(k0) if (i + 1) in toca or tam0[i] > 400 or media0[i] < 35])
    cerca = ndimage.binary_dilation(fondo, iterations=4) & ~fondo
    al = np.where(fondo, 0.0, np.where(cerca, ((d - 60) / 140).clip(0, 1), 1.0))
    c = a.copy(); m = cerca & (al > 0); c[m] = ((a[m] - (1 - al[m, None]) * M) / al[m, None]).clip(0, 255)
    ex = c[..., 1] - np.maximum(c[..., 0], c[..., 2]) - 20; sp = cerca & (ex > 0); c[sp, 1] -= ex[sp]
    # la rana es verde: el reflejo verde del borde se baja solo en la franja del borde (arriba), no adentro
    RGBA = np.dstack([c.clip(0, 255), al * 255]).astype(np.uint8); fig = al > .5
    lab, k = ndimage.label(ndimage.binary_dilation(fig, iterations=10))   # estrellitas y gotas pegadas a su pose
    cajas = [sl for sl in ndimage.find_objects(lab) if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) > 4000]
    H = a.shape[0]; filas = [sorted([sl for sl in cajas if ((sl[0].start + sl[0].stop) / 2 < H / 2) == (f == 0)], key=lambda sl: sl[1].start) for f in (0, 1)]
    def unir(f):   # estrellitas o rayitas sueltas encima o al lado de una pose: se juntan con su pose (se tocan de lado o casi)
        f = list(f); i = 0
        while i < len(f) - 1:
            a, b = f[i], f[i + 1]
            if b[1].start < a[1].stop + 30 and len(f) > 4:
                f[i] = (slice(min(a[0].start, b[0].start), max(a[0].stop, b[0].stop)), slice(a[1].start, max(a[1].stop, b[1].stop))); del f[i + 1]
            else: i += 1
        return f
    filas = [unir(f) for f in filas]
    poses = filas[0] + filas[1]; assert len(poses) == 8, [len(f) for f in filas]
    ims = []
    for sl in poses:
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        im = RGBA[y0:y1, x0:x1].copy(); f = fig[y0:y1, x0:x1]; im[~ndimage.binary_dilation(f, iterations=2), 3] = 0
        ys, xs = np.nonzero(f); ims.append(Image.fromarray(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    # mismo lienzo para todos: alto de la pose más alta, ancho de la más ancha; pies abajo y centrados
    Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); alto = 200; esc = alto / Hc
    for im, nombres in zip(ims, POSES[tipo]):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im)
        L = L.resize((round(Wc * esc), alto), Image.LANCZOS)
        for n in nombres: L.save(os.path.join(OUT, f'{tipo}_{n}.png'))
    print(tipo, 'lienzo', Wc, Hc, '→', round(Wc * esc), alto)
for t in (sys.argv[1:] or POSES.keys()): recortar(t)

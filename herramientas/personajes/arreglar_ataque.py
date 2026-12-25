"""ATAQUE SIN CORTES (24 dic 2026). Corre después de lote_personajes.py:
  · quita el borde rosado que dejó el fondo magenta en los efectos dibujados (solo a la derecha de la mano),
  · busca dónde está la mano en atacar 2 y 3 (para que el juego ponga ahí la aguja comprada) y lo guarda en manos_ataque.json,
  · Noct (no tenemos su hoja): borra la raya suelta y las manchas moradas del suelo, y el halo rosado pasa a dorado,
  · Rexy: borra el puntito suelto detrás de la cola.
Uso: python3 -I herramientas/personajes/arreglar_ataque.py"""
import os, glob, json
import numpy as np
from PIL import Image
from scipy import ndimage
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'personajes')
leer = lambda n: np.array(Image.open(os.path.join(D, n)).convert('RGBA')).astype(float)
def guardar(a, n): Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(D, n))
CALIDOS = 'bodo miel misha nilo pipo tinta tula cardo clara lino iris drako olivia coti'.split()   # sus efectos son dorados: el rosado es resto del fondo
def dorar(a, zona):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; m = zona & (a[..., 3] > 0) & (R - G > 40) & (B - G > 25)
    a[..., 1] = np.where(m, np.maximum(G, R * 0.74), G); a[..., 2] = np.where(m, np.minimum(B, R * 0.5), B); return int(m.sum())
def sueltas(a, cond):   # borra manchas sueltas que cumplan cond(y0,y1,x0,x1,tamaño)
    lab, k = ndimage.label(a[..., 3] > 20); n = 0
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        t = int((lab == i).sum())
        if cond(sl[0].start, sl[0].stop, sl[1].start, sl[1].stop, t): a[lab == i] = 0; n += 1
    return n
for pid in CALIDOS:
    for k in (1, 2, 3):
        a = leer(f'lumi_{pid}_attack{k}.png'); z = np.zeros(a.shape[:2], bool); z[:, a.shape[1] // 2 + 20:] = True
        dorar(a, z); guardar(a, f'lumi_{pid}_attack{k}.png')
# Noct
for f in sorted(glob.glob(os.path.join(D, 'lumi_noct_*.png'))):
    n = os.path.basename(f); a = leer(n); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    fila = np.arange(a.shape[0])[:, None] >= 91
    a[fila & (G < 45) & (R > 70) & (B > 80) & (np.abs(R - B) < 90)] = 0                     # sombra morada del suelo
    sueltas(a, lambda y0, y1, x0, x1, t: x1 <= 5 or t <= 4 or (t < 40 and y0 > 90))         # raya de la hoja y restos
    if 'sew' in n or n in ('lumi_noct_attack2.png', 'lumi_noct_attack.png'): a[..., 3] *= ((148 - np.arange(148)) / 20).clip(0, 1)   # el hilo y el brillo se desvanecen en vez de cortarse
    z = np.zeros(a.shape[:2], bool); z[:, 88:] = True; dorar(a, z); guardar(a, n)
for k in (1, 2, 3):
    a = leer(f'lumi_rexy_attack{k}.png'); sueltas(a, lambda y0, y1, x0, x1, t: x1 < 40 and t < 12); guardar(a, f'lumi_rexy_attack{k}.png')
for pid in CALIDOS + ['noct', 'rexy']:
    Image.open(os.path.join(D, f'lumi_{pid}_attack2.png')).save(os.path.join(D, f'lumi_{pid}_attack.png'))
# mano: la vara o aguja sale del cuerpo hacia la derecha → primera columna (desde el eje) donde lo pintado en la zona de los
# brazos mide 12 px o menos de alto; la mano queda justo antes
manos = {}
for f in sorted(glob.glob(os.path.join(D, 'lumi_*_attack2.png'))):
    pid = os.path.basename(f).split('_')[1]; v = []
    for k in (2, 3):
        a = leer(f'lumi_{pid}_attack{k}.png'); ex = (a.shape[1] - 148) // 2; m = a[:100, ex:ex + 148, 3] > 90; r = None
        for x in range(86, 112):
            ys = np.nonzero(m[40:88, x])[0]
            if len(ys) and ys.max() - ys.min() <= 11: r = [x, int(ys.mean() + 40)]; break
        v.append(r)
    manos[pid] = v
# correcciones a ojo: donde el efecto tapa la mano o el brazo no va estirado
for pid, v in manos.items():
    manos[pid] = [[v[0][0] - 3, v[0][1]] if v[0] else [(v[1] or [104, 71])[0] - 4, 71], [v[1][0] - 3, v[1][1]] if v[1] else [100, 71]]
manos.update({'ambar': [[103, 74], [96, 74]], 'bruma': [[100, 70], [94, 74]], 'clara': [[100, 62], [96, 82]], 'rexy': [[97, 67], [93, 72]], 'noct': [[92, 53], [90, 70]]})
json.dump(manos, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'manos_ataque.json'), 'w'))
print(json.dumps(manos))

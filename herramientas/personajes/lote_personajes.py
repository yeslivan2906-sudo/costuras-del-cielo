"""LOTE DE PERSONAJES: procesa varias hojas de Yesli (formato: retrato grande a la izquierda, etiquetas «Quieto (6)»…
en el medio, cuadros a la derecha; fondo magenta) sin medir nada a mano:
  1) busca las 5 filas de cuadros (a la derecha de las etiquetas),
  2) borra etiquetas y retrato (limpiar_hoja.py),
  3) recorta los cuadros con preparar_personaje.py (POR_CABEZA=1: todas las filas del mismo tamaño),
  4) hace el retrato 88 × 88 con la cara del dibujo grande (marco como el de Noct).
También acepta una carpeta de cuadros sueltos (quieto/ caminar/ saltar/ atacar/ coser/ + retrato.png), como la de Tomi.
Uso: python3 -I herramientas/personajes/lote_personajes.py id:hoja.png [id:hoja.png | id:carpeta/] …"""
import sys, os, subprocess, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
R = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(R, '..', '..', 'assets', 'personajes'); TMP = os.path.join(R, 'fuentes', '_tmp')
os.makedirs(TMP, exist_ok=True)

def es_magenta(a):
    return (a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70) & (np.abs(a[..., 0] - a[..., 2]) < 90)

def retrato(cara_rgba, dst):
    S = 352; o = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    d.rounded_rectangle((4, 4, S - 4, S - 4), radius=40, fill=(214, 150, 52, 255)); d.rounded_rectangle((14, 14, S - 14, S - 14), radius=32, fill=(110, 40, 90, 255))
    face = cara_rgba.resize((S - 40, S - 40), Image.LANCZOS)
    m = Image.new('L', face.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, face.width - 1, face.height - 1), radius=28, fill=255)
    al = np.minimum(np.array(face)[..., 3], np.array(m)); face.putalpha(Image.fromarray(al))
    o.alpha_composite(face, (20, 20)); o.resize((88, 88), Image.LANCZOS).save(dst)

def hoja(pid, ruta):
    a = np.array(Image.open(ruta).convert('RGB')).astype(int); H_, W_ = a.shape[:2]
    mag = es_magenta(a); fig = ~mag
    # columna donde empiezan los cuadros: a la derecha de las etiquetas (las etiquetas terminan antes de ~0.45 del ancho)
    xs0 = int(W_ * 0.44)
    perfil = fig[:, xs0:].sum(1); ys = np.nonzero(perfil > 3)[0]
    bandas = []; s0 = ys[0]; p = ys[0]
    for y in ys[1:]:
        if y - p > 8: bandas.append([s0, p]); s0 = y
        p = y
    bandas.append([s0, p]); bandas = [b for b in bandas if b[1] - b[0] > 40]
    while len(bandas) < 5:   # dos filas casi pegadas: se parte la banda más alta por su fila más vacía
        i = int(np.argmax([b1 - b0 for b0, b1 in bandas])); b0, b1 = bandas[i]; m = (b1 - b0) // 4
        c = b0 + m + int(np.argmin(perfil[b0 + m:b1 - m])); bandas[i:i + 1] = [[b0, c], [c + 1, b1]]
    assert len(bandas) == 5, (pid, bandas)
    # etiquetas: la mancha que cruza el centro de cada banda entre x = 0.28 y 0.43 del ancho
    # etiquetas: la mancha que cruza el centro de cada banda hacia el 37 % del ancho (dentro de la etiqueta, a la derecha
    # del icono, que a veces es una mancha aparte); termina donde empiezan 8 px seguidos de magenta en esa fila
    lab, _ = ndimage.label(fig); xmin_et = W_
    for y0, y1 in bandas:
        yc = (y0 + y1) // 2
        x1 = next(x for x in range(int(W_ * 0.37), int(W_ * 0.43)) if lab[yc, x]); k = lab[yc, x1]
        xe = next(x for x in range(x1, W_ - 8) if mag[yc, x:x + 5].all())   # 5 px: la cola de Coti queda muy cerca de la etiqueta
        yy, xx = np.nonzero(lab == k); sel = xx <= xe; yy, xx = yy[sel], xx[sel]; xmin_et = min(xmin_et, xx.min())
        a[yy.min() - 8:yy.max() + 9, xx.min() - 60:xe + 3] = [255, 0, 255]
    XR = xmin_et - 4
    # retrato: la cara del dibujo grande (arriba a la izquierda)
    izq = fig[:, :XR].copy(); izq[int(H_ * 0.76):] = False
    l2, n2 = ndimage.label(izq); tam = ndimage.sum(izq, l2, range(1, n2 + 1)); big = np.argmax(tam) + 1
    yy, xx = np.nonzero(l2 == big); top = yy.min(); lado = int((xx.max() - xx.min()) * 0.80)
    cx = int(np.median(xx[yy < top + lado])) + int(lado * 0.04)
    org = Image.open(ruta).convert('RGBA'); oa = np.array(org); oa[..., 3] = np.where(mag, 0, 255); org = Image.fromarray(oa)
    y0r = top + int(lado * 0.10)
    retrato(org.crop((cx - lado // 2, y0r, cx + lado // 2, y0r + lado)), os.path.join(OUT, f'portrait_{pid}.png'))
    a[:, :XR] = [255, 0, 255]
    limpia = os.path.join(TMP, pid + '.png'); Image.fromarray(a.astype(np.uint8)).save(limpia)
    lim = [0] + [(bandas[i][1] + bandas[i + 1][0]) // 2 for i in range(4)] + [H_]   # sin pisar la fila vecina
    filas = ';'.join(f'{max(lim[i], y0 - 6)},{min(lim[i + 1], y1 + 6)}' for i, (y0, y1) in enumerate(bandas))
    subprocess.run([sys.executable, '-I', os.path.join(R, 'preparar_personaje.py'), limpia, pid, filas, str(XR), '0,0,8,8'], check=True, env=dict(os.environ, POR_CABEZA='1'))
    retrato(org.crop((cx - lado // 2, y0r, cx + lado // 2, y0r + lado)), os.path.join(OUT, f'portrait_{pid}.png'))   # (preparar_personaje lo pisa)

def carpeta(pid, ruta):
    # cuadros sueltos → una hoja en el formato de siempre (magenta, 5 filas) y el mismo proceso
    nombres = [('quieto', 6), ('caminar', 8), ('saltar', 3), ('atacar', 3), ('coser', 4)]
    fr = {k: [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(ruta, k, '*.png')))] for k, _ in nombres}
    cw = max(im.width for v in fr.values() for im in v) + 30; ch = max(im.height for v in fr.values() for im in v) + 30
    h = Image.new('RGBA', (cw * 8, ch * 5), (255, 0, 255, 255))
    for r, (k, n) in enumerate(nombres):
        assert len(fr[k]) == n, (k, len(fr[k]))
        for i, im in enumerate(fr[k]): h.alpha_composite(im, (i * cw + 15, r * ch + 15))
    hp = os.path.join(TMP, pid + '.png'); h.convert('RGB').save(hp)
    filas = ';'.join(f'{r * ch},{(r + 1) * ch}' for r in range(5))
    subprocess.run([sys.executable, '-I', os.path.join(R, 'preparar_personaje.py'), hp, pid, filas, '0', '0,0,8,8'], check=True, env=dict(os.environ, POR_CABEZA='1'))
    ret = Image.open(os.path.join(ruta, 'retrato.png')).convert('RGBA'); al = np.array(ret)[..., 3] > 40
    yy, xx = np.nonzero(al); top = yy.min(); lado = int((xx.max() - xx.min()) * 0.80); cx = int(np.median(xx[yy < top + lado]))
    y0r = top + int(lado * 0.10)
    retrato(ret.crop((cx - lado // 2, y0r, cx + lado // 2, y0r + lado)), os.path.join(OUT, f'portrait_{pid}.png'))

for arg in sys.argv[1:]:
    pid, ruta = arg.split(':', 1)
    (carpeta if os.path.isdir(ruta) else hoja)(pid, ruta)

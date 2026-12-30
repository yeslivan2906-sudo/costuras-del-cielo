"""Plataformas de la Puerta de Nubes que SE VEN COMO NUBES (30 dic 2026, Yesli: «quiero que la de nube la plataforma se vea nube no así»;
vio la foto y dijo «Sí, empieza»). Salen de su mismo dibujo (fuentes/plataformas_con_barra/, las piezas que hizo su ChatGPT): se quita la
barra dorada de arriba y las estrellas colgando, y encima de la nube se pone la misma nube al revés, así queda esponjada arriba y abajo.
Escribe assets/arboles/kit_12_1_{larga,mediana,corta}_{i,d} y kit_12_1_repisa, e imprime las entradas nuevas de KITS.kit_12_1 ([ancho, alto, pasto]).
Uso: python3 -I herramientas/nubes4/nubes_esponjadas.py"""
import os, json
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(D, 'fuentes', 'plataformas_con_barra'); A = os.path.join(D, '..', '..', 'assets', 'arboles')
def limpia(a):
    a = a.astype(float); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    a[..., 1] = np.where(g > r, np.minimum(g, r - 8), g)                 # el borde verde del recorte (en el dorado g < r)
    al = np.where(al < 70, 0, al); a[..., 3] = np.array(Image.fromarray(al.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)))
    return a.clip(0, 255).astype(np.uint8)
out = {}
for f in ['larga_i', 'larga_d', 'mediana_i', 'mediana_d', 'corta_i', 'corta_d', 'repisa']:
    im = Image.open(os.path.join(F, f'kit_12_1_{f}.png')).convert('RGBA'); a = np.array(im).astype(int)
    h, w = a.shape[:2]; op = a[..., 3] > 90
    yel = (a[..., 0] > 200) & (a[..., 1] > 150) & (a[..., 2] < 130) & op
    be = max(y for y in range(int(h * .45)) if yel[y].mean() > 0.35) + 7      # fin de la barra dorada
    cov = op.mean(1); cb = next(y for y in range(be + 10, h) if cov[y] < 0.25)  # donde empiezan las estrellas
    C = np.array(im.crop((0, be, w, cb))).astype(int); r, g, b = C[..., 0], C[..., 1], C[..., 2]
    C[-14:][((r > 170) & (g > 130) & (b < 150))[-14:]] = [0, 0, 0, 0]           # hilitos de las estrellas
    C = Image.fromarray(C.astype(np.uint8))
    T = C.transpose(Image.FLIP_TOP_BOTTOM).transpose(Image.FLIP_LEFT_RIGHT); T = T.resize((w, int(C.height * 0.9)), Image.LANCZOS)
    sol = 10; H = T.height + C.height - sol
    new = Image.new('RGBA', (w, H), (0, 0, 0, 0)); new.alpha_composite(T, (0, 0))
    Ca = np.array(C).astype(float); Ca[..., 3] *= np.clip(np.arange(Ca.shape[0]) / sol, 0, 1)[:, None]
    new.alpha_composite(Image.fromarray(Ca.astype(np.uint8)), (0, T.height - sol))
    new = Image.fromarray(limpia(np.array(new)))
    na = np.array(new)[..., 3] > 90; mid = na[:, int(w * .2):int(w * .8)]
    ps = next(y for y in range(H) if mid[y].mean() > 0.6)
    new.save(os.path.join(A, f'kit_12_1_{f}.png'), optimize=True); out[f] = [w, H, round(ps / H, 3)]
print(json.dumps(out))

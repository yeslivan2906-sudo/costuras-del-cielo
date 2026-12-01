"""KIT DEL 2-11 «Bosque Otoñal» (hoja «Kit de Bosque Otoñal Nivel 2-11» de Yesli).
Árbol (troncos, copa, raíces, ramas, puente, repisa, farol, espinas, hongo, fondo), la ARAÑA DE TELA (abierta, recogida,
hilo y telaraña), la fruta de otoño y piezas para los minijuegos nuevos (botón, cuadrito de tela y carrete para teñir).
Uso: python3 -I herramientas/arboles/preparar_kit_2_11.py   (imprime la entrada de KITS)"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cortar import pieza
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); N = 'otono_kit_2_11.png'
def q(im, carpeta, nombre): im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, nombre + '.png'), optimize=True)
def pasto(im):
    a = np.array(im)[..., 3] > 90; w = a.shape[1]
    for y in range(a.shape[0]):
        if a[y, int(w * .15):int(w * .85)].mean() > 0.55: return round((y + 2) / a.shape[0], 3)
    return 0.15
CAJAS = {'tronco': (329, 9, 502, 521), 'copa': (652, 6, 1040, 332), 'raices': (661, 349, 1033, 521),
         'corta_i': (1023, 6, 1183, 72), 'mediana_i': (1042, 71, 1264, 186), 'larga_i': (1235, 5, 1515, 115),
         'puente': (1023, 266, 1332, 398), 'repisa': (1208, 413, 1324, 479), 'farol': (1333, 257, 1451, 404), 'espinas': (1248, 494, 1436, 560),
         'hongo': (1017, 505, 1211, 675), 'arana_abierta': (15, 528, 228, 702), 'arana_cerrada': (236, 528, 335, 702),
         'arana_hilo': (388, 538, 408, 702), 'telarana': (429, 550, 596, 693)}
d = {}
for p, box in CAJAS.items():
    im = pieza(N, box); q(im, 'arboles', 'kit_2_11_' + p); d[p] = [im.width, im.height]
    if p.startswith(('corta', 'mediana', 'larga', 'repisa')): d[p].append(pasto(im))
    if p.endswith('_i') and p.startswith(('corta', 'mediana', 'larga')):
        o = ImageOps.mirror(im); n2 = p[:-2] + '_d'; q(o, 'arboles', 'kit_2_11_' + n2); d[n2] = [o.width, o.height, pasto(o)]
d['puerta'] = [197, 272, 76]   # centro y escalón de la puerta pintada en la copa, y su ancho
hojaRGB = Image.open(os.path.join(D, 'fuentes', N)).convert('RGB')
f = hojaRGB.crop((18, 12, 316, 523)); f.resize((720, round(f.height * 720 / f.width)), Image.LANCZOS).save(os.path.join(A, 'arboles', 'kit_2_11_fondo.jpg'), quality=88)
# troncos: los dos fundidos en uno que se repite sin costura (como el 2-8)
def pm(a): b = a.copy(); b[..., :3] *= b[..., 3:4] / 255; return b
def crudo(box): t = pieza(N, box, todo=True); t = t.resize((d['tronco'][0], round(t.height * d['tronco'][0] / t.width)), Image.LANCZOS); return np.array(t).astype(np.float32)
A_, B_ = crudo((329, 30, 502, 500)), crudo((504, 30, 670, 500)); R = 60; w = np.linspace(0, 1, R)[:, None, None]; w = w * w * (3 - 2 * w)
def mezcla(abajo, arriba): m = pm(abajo) * (1 - w) + pm(arriba) * w; al = m[..., 3:4]; m[..., :3] = np.where(al > 0, m[..., :3] * 255 / np.maximum(al, 1), 0); return m
out = np.concatenate([A_[R:-R], mezcla(A_[-R:], B_[:R]), B_[R:-R], mezcla(B_[-R:], A_[:R])], 0)
q(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA'), 'arboles', 'kit_2_11_tronco_rep'); d['tronco_rep'] = [out.shape[1], out.shape[0]]
# fruta de otoño (manzana): 3 vistas un poco giradas
for nom, box in {'normal': (606, 554, 705, 679), 'dorada': (726, 553, 846, 686), 'cristal': (868, 555, 986, 680)}.items():
    im = pieza(N, box)
    for k, ang in enumerate([-8, 0, 8]): q(im.rotate(ang, resample=Image.BICUBIC, expand=True), 'arboles', f'otono_{nom}{k + 1}')
# MINIJUEGOS: botón (Botones Encendidos), cuadrito de tela (Teñir la Tela) y carrete (Adivina los Carretes), en gris para teñirlos
src = np.array(hojaRGB).astype(np.float32)
def gris(rgb, alfa, nombre, carpeta='acertijos', brillo=1.15):
    L_ = (rgb[..., 0] * 0.3 + rgb[..., 1] * 0.59 + rgb[..., 2] * 0.11) * brillo
    q(Image.fromarray(np.dstack([L_, L_, L_, alfa]).clip(0, 255).astype(np.uint8), 'RGBA'), carpeta, nombre)
cx, cy, r = 150, 865, 40; c = src[cy - r:cy + r, cx - r:cx + r]; yy, xx = np.mgrid[-r:r, -r:r]; al = np.clip((r - 1.5 - np.hypot(xx + .5, yy + .5)) * 120, 0, 255)
gris(c, al, 'luces_boton', brillo=1.25)
c = src[902:958, 500:557]; panel = np.array([110, 70, 130.]); dd = np.linalg.norm(c - panel, axis=-1); al = np.clip((dd - 40) * 6, 0, 255)
gris(c, al, 'tenir_cuadro', brillo=1.05)
# carrete: madera tal cual + hilo en gris (se tiñe del color de cada carrete)
c = src[800:915, 700:786]; dd = np.linalg.norm(c - panel, axis=-1); al = np.clip((dd - 45) * 5, 0, 255)
hilo = (c[..., 2] > c[..., 0] + 30) & (c[..., 1] > c[..., 0] + 10); alH = np.where(hilo, al, 0); alM = np.where(hilo, 0, al)
q(Image.fromarray(np.dstack([c, alM]).clip(0, 255).astype(np.uint8), 'RGBA'), 'acertijos', 'codigo_madera'); gris(c, alH, 'codigo_hilo', brillo=1.2)
print(json.dumps({'kit_2_11': d}))

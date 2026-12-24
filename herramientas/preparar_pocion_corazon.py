#!/usr/bin/env python3
"""Corazón y poción COSIDOS de Yesli (IMG_22722, 24 dic 2026: «las pociones se ve fea así y el corazón también hay que colocarlo
cosido»). Quita el verde, saca de su corazón la versión apagada (el corazón perdido) y pone su poción en la cajita de la barra.
Uso: python3 herramientas/preparar_pocion_corazon.py <imagen con fondo verde>
→ assets/items/{corazon,corazon_vacio,pocion}.png y assets/ui/hud_hueco_pocion2.png"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
exceso = g - np.maximum(r, b); alfa = 1 - np.clip((exceso - 20) / 110, 0, 1)
al = Image.fromarray((alfa * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
rgb = a.copy(); rgb[..., 1] = np.where(exceso > 0, np.maximum(r, b), g)   # sin reflejo verde en el borde
im = Image.fromarray(np.dstack([rgb, np.asarray(al, float)]).clip(0, 255).astype('uint8'), 'RGBA')
corte = round(im.width * .5437); cor, poc = im.crop((0, 0, corte, im.height)), im.crop((corte, 0, im.width, im.height))
limpia = lambda q: q.crop(q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
cor, poc = limpia(cor), limpia(poc)
def guarda(q, ruta, alto):
    q = q.resize((round(q.width * alto / q.height), alto), Image.LANCZOS); q.save(os.path.join(R, ruta), optimize=True); print(ruta, q.size)
guarda(cor, 'assets/items/corazon.png', 130); guarda(poc, 'assets/items/pocion.png', 170)
v = np.asarray(cor, float).copy(); lum = v[..., :3] @ [.4, .4, .2]
v[..., :3] = lum[..., None] * .62 * np.array([.92, .84, 1.08]) + np.array([34, 28, 46]); guarda(Image.fromarray(v.clip(0, 255).astype('uint8'), 'RGBA'), 'assets/items/corazon_vacio.png', 130)
# la cajita de la barra de abajo: la misma de Yesli (ui/hud_hueco_pocion), con su poción cosida en vez de la de vidrio
z = 4; base = Image.open(os.path.join(R, 'assets/ui/hud_hueco_pocion.png')).convert('RGBA'); c = base.resize((base.width * z, base.height * z), Image.LANCZOS); orig = c.copy()
f = Image.open(os.path.join(R, 'assets/menus/numeros_fondo.jpg')).convert('L').crop((110, 500, 610, 990)).resize(c.size, Image.LANCZOS)   # la fibra del fieltro crema
grano = np.clip((np.asarray(f, float) - np.asarray(f.filter(ImageFilter.GaussianBlur(26)), float)) / 42, -1, 1)
esq = [(224, 384), (224, 330), (234, 296), (264, 262), (300, 246), (384, 232), (384, 384)]   # la esquina del número se queda
m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m); d.rounded_rectangle((38, 27, 346, 330), 26, fill=255); d.polygon(esq, fill=0)
fel = Image.fromarray(np.clip(np.array((205, 160, 126), float) * (1 + grano[..., None] * .3), 0, 255).astype('uint8')).convert('RGBA'); fel.putalpha(m.filter(ImageFilter.GaussianBlur(3))); c.alpha_composite(fel)
h = 300; p = poc.resize((round(poc.width * h / poc.height), h), Image.LANCZOS); c.alpha_composite(p, (44, 32))
k = Image.new('L', c.size, 0); ImageDraw.Draw(k).polygon(esq, fill=255); orig.putalpha(Image.fromarray((np.asarray(k, float) * np.asarray(orig.getchannel('A'), float) / 255).astype('uint8'))); c.alpha_composite(orig)
c.resize(base.size, Image.LANCZOS).save(os.path.join(R, 'assets/ui/hud_hueco_pocion2.png'), optimize=True)

"""OPCIONES COSIDA (24 dic 2026): arma la pantalla de Opciones con el dibujo de Yesli (fuentes/opciones_cosida.png, 852×1846,
fieltro cosido, sin textos). Su dibujo es más alto que la pantalla del juego (9:16), así que NO se aplasta: se recorta el pergamino vacío y se
acomodan sus mismas piezas (letreros, iconos, líneas, botón rojo) en las filas de siempre. Con sus piezas se hacen también las que no traía:
pestaña de Idioma encendida, interruptores, barras, botones de flecha y los iconos de Vibración, Tutoriales y Pistas (fieltro de su dibujo).
Salida en assets/interfaz2: opciones_fondo_sin_letras.jpg, opciones_fondo_idioma.jpg, opt_on, opt_off, opt_riel, opt_lleno, opt_perilla (.webp)
Uso: python3 -I herramientas/opciones/componer_opciones.py   (después: empaquetar_assets.py)"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', '..', 'assets', 'interfaz2')
F = Image.open(os.path.join(D, 'fuentes', 'opciones_cosida.png')).convert('RGB'); f = np.array(F).astype(float)
K = 720 / 852; AW, AH = 852, 1515                       # se arma al tamaño de su dibujo y al final se baja a 720×1280
u = lambda v: v * 2 / K                                 # unidades del juego (360×640) → píxeles de este lienzo

def masc(size, caja, r, pluma):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).rounded_rectangle(caja, r, fill=255); return m.filter(ImageFilter.GaussianBlur(pluma))
def cuerpo():
    """cielo de arriba + panel vacío + paisaje de abajo"""
    c = np.zeros((AH, AW, 3)); c[:398] = f[:398]
    c[398:1250] = 0
    tira = f[966:1202]; n, x = len(tira), 14             # franja de pergamino vacío con su borde cosido
    y = 436
    lleno = np.zeros((1300, AW, 3)); peso = np.zeros((1300, 1, 1)); rampa = np.ones((n, 1, 1)); rampa[:x, 0, 0] = np.linspace(.02, 1, x); rampa[-x:, 0, 0] = np.linspace(1, .02, x)
    y = 420
    while y < 1262:
        h = min(n, 1300 - y); lleno[y:y + h] += tira[:h] * rampa[:h]; peso[y:y + h] += rampa[:h]; y += n - x
    lleno /= np.maximum(peso, 1e-6)
    c[398:1262] = lleno[398:1262]
    a = f[445:485]; r = np.ones((40, 1, 1)); r[-14:, 0, 0] = np.linspace(1, 0, 14); c[398:438] = a * r + c[398:438] * (1 - r)
    b = f[1538:1538 + AH - 1248]; r = np.ones((len(b), AW, 1)); r[:14] = np.linspace(0, 1, 14)[:, None, None]; r[:22, 370:820] = (np.arange(22)[:, None, None] - 13).clip(0, 8) / 8;   # ahí asomaba la sombra del botón rojo
    c[1248:] = b * r + np.pad(c[1248:1262], ((0, AH - 1262), (0, 0), (0, 0)), mode='edge') * (1 - r)
    return Image.fromarray(c.clip(0, 255).astype('uint8'))
def pon(C, caja, cx, cy, e=1, pluma=5):
    """pega un trozo de su dibujo (con pergamino alrededor) centrado en cx, cy; iguala el tono del pergamino"""
    p = F.crop(caja); w, h = round(p.width * e), round(p.height * e); p = p.resize((w, h), Image.LANCZOS); a = np.array(p).astype(float)
    x0, y0 = round(cx - w / 2), round(cy - h / 2); d = np.array(C.crop((x0, y0, x0 + w, y0 + h))).astype(float)
    bo = lambda z: np.median(np.concatenate([z[:3].reshape(-1, 3), z[-3:].reshape(-1, 3)]), 0)
    a += bo(d) - bo(a); C.paste(Image.fromarray(a.clip(0, 255).astype('uint8')), (x0, y0), masc((w, h), (pluma, pluma, w - pluma, h - pluma), 6, pluma / 2.2))
def fieltro(w, h, caja):
    """textura de fieltro sacada de un trozo liso de su dibujo, en espejo para que no se note la unión"""
    t = F.crop(caja); a = np.array(t); a = np.concatenate([a, a[:, ::-1]], 1); a = np.concatenate([a, a[::-1]], 0)
    return Image.fromarray(np.tile(a, (h // a.shape[0] + 1, w // a.shape[1] + 1, 1))[:h, :w])
MARRON, CREMA, PERG = (30, 90, 48, 112), (118, 360, 132, 400), (300, 1000, 500, 1180)
def pieza(w, h, dibuja, tex, bisel=3, sombra=5):
    """pieza de fieltro: forma (máscara dibujada a ×4) rellena de textura, con canto y sombra → RGBA"""
    m = Image.new('L', (w * 4, h * 4), 0); dibuja(ImageDraw.Draw(m)); m = m.resize((w, h), Image.LANCZOS)
    a = np.array(tex.resize((w, h)) if tex.size != (w, h) else tex).astype(float); ma = np.array(m).astype(float) / 255
    luz = np.array(m.filter(ImageFilter.GaussianBlur(bisel))).astype(float) / 255; gy, gx = np.gradient(luz); a *= (1 + 1.6 * (gy + gx) * bisel / 3)[..., None]
    s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); sm = Image.new('L', (w, h), 0); sm.paste(m, (1, 3)); s.putalpha(sm.filter(ImageFilter.GaussianBlur(sombra / 2)).point(lambda v: v * .45))
    p = Image.fromarray(a.clip(0, 255).astype('uint8')).convert('RGBA'); p.putalpha(m); s.alpha_composite(p); return s
def tono(im, rgb):
    a = np.array(im.convert('RGB')).astype(float); g = a.mean(-1); g = g / g.mean(); return Image.fromarray((g[..., None] * np.array(rgb)).clip(0, 255).astype('uint8'))
def puntadas(im, pts, col=(255, 196, 60), ancho=3, largo=9, hueco=6):
    """hilo dorado: rayitas a lo largo de una línea de puntos"""
    g = im.size; c = Image.new('RGBA', (g[0] * 4, g[1] * 4), (0, 0, 0, 0)); d = ImageDraw.Draw(c); ac, dentro = 0, True; ini = pts[0]
    P = [np.array(p, float) for p in pts]; seg = []; 
    for a, b in zip(P, P[1:]):
        L = np.hypot(*(b - a)); n = max(1, int(L / .5)); seg += [a + (b - a) * i / n for i in range(n)]
    seg.append(P[-1]); paso = int((largo + hueco) / .5); l = int(largo / .5)
    for i in range(0, len(seg) - l // 2, paso):
        t = [tuple(q * 4) for q in seg[i:i + l]]
        d.line([(x + 3, y + 5) for x, y in t], fill=(70, 30, 10, 150), width=ancho * 4); d.line(t, fill=col + (255,), width=ancho * 4); d.line([(x - 1, y - 3) for x, y in t], fill=(255, 236, 160, 255), width=ancho)
    im.alpha_composite(c.resize(g, Image.LANCZOS)); return im
def borde(w, h, m, r):
    """puntos de un rectángulo redondeado metido m px"""
    x0, y0, x1, y1 = m, m, w - m, h - m; p = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
        p += [(cx + r * np.cos(np.radians(a0 + i * 10)), cy + r * np.sin(np.radians(a0 + i * 10))) for i in range(10)]
    return p + [p[0]]
def pildora(w, h, caja_y, rgb=None):
    """cápsula cosida: las dos puntas del letrero morado (o su versión en otro color), a la medida"""
    y0, y1 = caja_y; T = F.crop((32, y0, 344, y1)); e = h / (y1 - y0 - 8); T = T.resize((round(T.width * e), round(T.height * e)), Image.LANCZOS)
    a = np.array(T).astype(float); H = a.shape[0]
    der = a[:, -round(w / 2 + 6 * e):]; izq = der[:, ::-1]; p = np.concatenate([izq, der], 1)
    if rgb is not None:                                     # solo cambia el morado, el hilo dorado se queda
        mor = ((p[..., 2] - p[..., 1]) / 16).clip(0, 1); mor = np.array(Image.fromarray((mor * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))) / 255.
        g = p.mean(-1); med = np.median(g[mor > .8]); q = (g / med)[..., None] ** .6 * np.array(rgb, float); p = p * (1 - mor[..., None]) + q * mor[..., None]
    im = Image.fromarray(p.clip(0, 255).astype('uint8')).convert('RGBA'); W = im.width
    im.putalpha(masc((W * 1, H), (4 * e, 4 * e, W - 5 * e, H - 5 * e), (H - 9 * e) / 2, .8)); return im

def recorta(caja, umbral=70, claro=False):
    """icono suelto de su dibujo: alfa = distancia al color de alrededor"""
    a = np.array(F.crop(caja)).astype(float); fondo = np.median(np.concatenate([a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - fondo) ** 2).sum(-1)); al = ((d - umbral * .5) / umbral).clip(0, 1); im = Image.fromarray(a.astype('uint8')).convert('RGBA'); im.putalpha(Image.fromarray((al * 255).astype('uint8'))); return im
def sella(C, im, cx, cy, e=1):
    im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); b = C.convert('RGBA'); b.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2))); C.paste(b.convert('RGB'))

# ---------- iconos que faltaban (Vibración, Tutoriales, Pistas): fieltro café con hilo crema, como los suyos
CAFE = (62, 34, 24); HILO = (190, 140, 100)
def marron(w, h): return tono(fieltro(w, h, (60, 1880, 61, 1881)) if 0 else fieltro(w, h, PERG), CAFE)
def crema(w, h): return tono(fieltro(w, h, PERG), (243, 224, 186))
def ic_celular():
    w, h = 104, 84; q = lambda *v: [x * 4 for x in v]
    im = pieza(w, h, lambda d: (d.rounded_rectangle(q(31, 6, 73, 78), 36, fill=255), [d.arc(q(52 - r, 42 - r, 52 + r, 42 + r), a, b, fill=255, width=26) for r in (34, 47) for a, b in ((-32, 32), (148, 212))]), marron(w, h))
    im.alpha_composite(pieza(w, h, lambda d: d.rounded_rectangle(q(38, 15, 66, 63), 14, fill=255), crema(w, h), 2, 1)); im.alpha_composite(pieza(w, h, lambda d: d.ellipse(q(49, 67, 55, 73), fill=255), crema(w, h), 1, 1))
    return puntadas(im, borde(w, h, 0, 1)[:0] or [(34.5, 12), (34.5, 70)], HILO, 1, 5, 4)
def ic_control():
    w, h = 104, 84; q = lambda *v: [x * 4 for x in v]
    def fig(d):
        d.rounded_rectangle(q(14, 18, 90, 56), 72, fill=255); d.polygon(q(14, 38, 6, 66, 12, 74, 22, 74, 36, 54), fill=255); d.polygon(q(90, 38, 98, 66, 92, 74, 82, 74, 68, 54), fill=255)
        d.ellipse(q(5, 56, 25, 76), fill=255); d.ellipse(q(79, 56, 99, 76), fill=255)
    im = pieza(w, h, fig, marron(w, h))
    im.alpha_composite(pieza(w, h, lambda d: (d.rounded_rectangle(q(23, 33, 43, 40), 8, fill=255), d.rounded_rectangle(q(29.5, 26.5, 36.5, 46.5), 8, fill=255), [d.ellipse(q(x - 4, y - 4, x + 4, y + 4), fill=255) for x, y in ((71, 28), (71, 45), (62.5, 36.5), (79.5, 36.5))]), crema(w, h), 1, 1))
    return puntadas(im, [(26, 21.5), (78, 21.5)], HILO, 1, 5, 4)
def ic_pista():
    w, h = 90, 90; q = lambda *v: [x * 4 for x in v]
    im = pieza(w, h, lambda d: d.ellipse(q(6, 6, 84, 84), fill=255), marron(w, h)); im.alpha_composite(pieza(w, h, lambda d: d.ellipse(q(15, 15, 75, 75), fill=255), crema(w, h), 2, 1))
    def fig(d):
        d.arc(q(31, 25, 59, 53), 175, 400, fill=255, width=32); d.line(q(54, 47, 45, 53, 45, 59), fill=255, width=32, joint='curve'); d.ellipse(q(28.5, 35, 36.5, 43), fill=255); d.ellipse(q(41, 55, 49, 62), fill=255); d.ellipse(q(40.5, 64, 49.5, 73), fill=255)
    im.alpha_composite(pieza(w, h, fig, marron(w, h), 2, 1)); return puntadas(im, [(45 + 34.5 * np.cos(i / 9), 45 + 34.5 * np.sin(i / 9)) for i in range(57)], HILO, 1, 5, 4)

FILAS = dict(audio=201, musica=233, efectos=259, voces=285, juego=325, vibracion=354, tutoriales=381, pistas=409, otros=447, nube=481.5, reset=517)
ICX = 113
def altavoz_crema():
    im = recorta((66, 672, 160, 752), 60); al = im.getchannel('A'); w, h = im.size; a = np.array(im.convert('RGB')).astype(float).mean(-1); a = (a / np.median(a[np.array(al) > 200])).clip(.5, 2) ** .25
    t = Image.fromarray((np.array(crema(w, h)).astype(float) * a[..., None]).clip(0, 255).astype('uint8')).convert('RGBA'); t.putalpha(al); s = Image.new('RGBA', (w, h), (30, 0, 40, 0)); s.putalpha(Image.fromarray((np.roll(np.array(al.filter(ImageFilter.GaussianBlur(2))), 3, 0) * .6).astype('uint8'))); s.alpha_composite(t); return s

def general():
    C = cuerpo(); pestanas(C, True)
    pon(C, (30, 480, 816, 576), 423, u(FILAS['audio'])); pon(C, (30, 862, 816, 958), 423, u(FILAS['juego'])); pon(C, (30, 1234, 816, 1330), 423, u(FILAS['otros']))
    y = round(u(FILAS['audio'])); L = C.crop((188, y - 46, 345, y + 46)).transpose(0); C.paste(L, (31, y - 46), masc(L.size, (6, 6, 170, 86), 30, 3)); sella(C, altavoz_crema(), 98, y - 2, .72)   # traía una estrella en Audio: letrero limpio + su altavoz en crema
    for a in (606 / 2, 850 / 2): pon(C, (36, 1211, 814, 1231), 425, u(a), 1, 2)
    for caja, fila in (((66, 576, 162, 668), 'musica'), ((64, 670, 164, 756), 'efectos'), ((62, 758, 166, 843), 'voces'), ((58, 1338, 166, 1424), 'nube'), ((66, 1436, 162, 1530), 'reset')): sella(C, recorta(caja, 60), ICX, u(FILAS[fila]), .7)
    for ic, fila in ((ic_celular, 'vibracion'), (ic_control, 'tutoriales'), (ic_pista, 'pistas')): sella(C, ic(), ICX, u(FILAS[fila]), .68)
    pon(C, (392, 1432, 794, 1544), u(265), u(FILAS['reset']), .8)
    # flechas de las pistas: su botón de volver, en chiquito; y la cápsula crema del medio
    fl = F.crop((14, 20, 138, 146)).convert('RGBA'); fl.putalpha(masc(fl.size, (6, 6, 117, 119), 34, 1.2)); sella(C, fl, u(196), u(FILAS['pistas']), .48); sella(C, fl.transpose(0), u(316), u(FILAS['pistas']), .48)
    sella(C, pildora(round(u(84)), round(u(23)), (482, 574), (246, 222, 184)), u(256), u(FILAS['pistas']))
    sella(C, ic_pista(), u(186), u(FILAS['nube']), .42)       # «?» de la nube
    return C
def pestanas(C, gen):
    m = masc((440, 147), (6, 6, 222, 160), 26, 3)
    G = F.crop((50, 300, 490, 447)); dor = G.crop((0, 0, 228, 147)); mor = G.crop((224, 0, 440, 147)); ga = recorta((116, 326, 214, 426), 130); gl = recorta((330, 330, 422, 422), 130)
    def tapa(im, x0, y0, x1, y1, desde):
        t = im.crop(desde).resize((x1 - x0, y1 - y0), Image.LANCZOS); im.paste(t, (x0, y0), masc(t.size, (5, 5, t.width - 5, t.height - 5), 14, 4))
    def felt(im, cx, cy, s):                              # tapa el icono con el fieltro que tiene al lado, en espejo
        p = im.crop((cx - s - 30, cy - s, cx - s + 2, cy + s)); a = np.array(p); a = np.concatenate([a, a[:, ::-1]], 1); a = np.tile(a, (1, 4, 1))[:, :2 * s + 4]; q = Image.fromarray(a); im.paste(q, (cx - s - 2, cy - s), masc(q.size, (3, 3, q.width - 3, q.height - 3), 10, 3))
    if not gen: felt(dor, 115, 76, 50); felt(mor, 102, 76, 46)
    def pega(im, x, w):
        im = im.resize((w, 147), Image.LANCZOS); C.paste(im, (x, 253), masc(im.size, (5, 5, w - 5, 170), 24, 2.5))
    if gen: pega(mor, 274, 216); pega(dor, 50, 228)
    else: pega(mor, 56, 216); pega(dor, 270, 228); sella(C, ga, 164, 330); sella(C, gl, 384, 330)
def baja(C, n): C.resize((720, 1280), Image.LANCZOS).save(os.path.join(OUT, n), quality=90, optimize=True, subsampling=0)
def guarda(im, n): im.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=90, method=6)

baja(general(), 'opciones_fondo_sin_letras.jpg'); I = cuerpo(); pestanas(I, False); baja(I, 'opciones_fondo_idioma.jpg')
# ---------- piezas que se mueven (al tamaño del juego: 2 px por unidad)
def perilla(d, rgb):
    im = pieza(d, d, lambda g: g.ellipse([8, 8, d * 4 - 20, d * 4 - 20], fill=255), tono(fieltro(d, d, PERG), (112, 62, 26)), 2, 3); im.alpha_composite(pieza(d, d, lambda g: g.ellipse([18, 18, d * 4 - 30, d * 4 - 30], fill=255), tono(fieltro(d, d, PERG), rgb), 3, 1)); return im
def inter(on):
    w, h = 104, 48; im = Image.new('RGBA', (w + 8, h + 8), (0, 0, 0, 0)); p = pildora(w, h, (1236, 1328), (255, 176, 24) if on else (92, 72, 104)); p = p.resize((w + 4, h + 6), Image.LANCZOS); im.alpha_composite(p, (2, 1))
    k = perilla(44, (250, 232, 190) if on else (226, 216, 226)); cx = w - 21 if on else 29; im.alpha_composite(k, (cx - 22, 28 - 24 + 2))
    if on: puntadas(im, [(cx - 9, 28), (cx - 3, 35), (cx + 9, 19)], (150, 74, 12), 5, 40, 1)
    else:
        for a, b in (((74, 21), (88, 35)), ((88, 21), (74, 35))): puntadas(im, [a, b], (240, 226, 240), 3, 40, 1)
    return im
guarda(inter(True), 'opt_on'); guarda(inter(False), 'opt_off')
def barra(rgb, hilo):
    w, h = 264, 26; im = pieza(w, h, lambda g: g.rounded_rectangle([8, 8, w * 4 - 8, h * 4 - 16], 44, fill=255), tono(fieltro(w, h, PERG), (84, 46, 24)), 2, 2); im.alpha_composite(pieza(w, h, lambda g: g.rounded_rectangle([16, 16, w * 4 - 16, h * 4 - 24], 36, fill=255), tono(fieltro(w, h, PERG), rgb), 2, 1))
    return puntadas(im, [(12, 12), (w - 12, 12)], hilo, 2, 8, 6)
guarda(barra((126, 92, 74), (168, 128, 100)), 'opt_riel'); guarda(barra((244, 176, 34), (255, 226, 130)), 'opt_lleno'); guarda(perilla(38, (248, 190, 60)), 'opt_perilla')
print('listo')

"""ENEMIGOS NUEVOS DE LOS CAPÍTULOS II A V (hojas de Yesli hechas con ChatGPT sobre verde #00FF00, 23 dic 2026).
Cada enemigo trae 2 hojas de 1536 × 1024 con 2 filas × 4 cuadros, mirando a la derecha (fuentes/<nombre>_1.png y _2.png).
Qué cuadro es cada uno: tabla HOJAS de abajo (y herramientas/criaturas/ENEMIGOS_NUEVOS.md).
Todos los cuadros de un enemigo van en el MISMO lienzo, con la base abajo al centro, para que no salte al cambiar de cuadro.
Salida: assets/<carpeta>/<nombre>_<animación><n>.png
Uso: python3 -I herramientas/criaturas/preparar_enemigos_nuevos.py   (solo necesita numpy y Pillow)"""
import os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', '..', 'assets'); F = os.path.join(D, 'fuentes')
ALTO = 180   # alto del lienzo final; en el juego se dibuja más chico (ver NUEVOS en index.html)
# nombre: (carpeta, [16 nombres de cuadro: 8 de la hoja 1 y 8 de la hoja 2, en orden de lectura])
HOJAS = {
  'tinta':      ('bosque2', ['arrastrar1', 'arrastrar2', 'arrastrar3', 'arrastrar4', 'aviso1', 'aviso2', 'ataque1', 'ataque2',
                             'golpe1', 'golpe2', 'gota1', 'charco1', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'hongo':      ('bosque2', ['dormido1', 'dormido2', 'dormido3', 'dormido4', 'aviso1', 'aviso2', 'saltar1', 'caer1',
                             'aterriza1', 'mareado1', 'golpe1', 'golpe2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'gargola':    ('ruinas',  ['posada1', 'posada2', 'despierta1', 'despierta2', 'volar1', 'volar2', 'volar3', 'volar4',
                             'picada1', 'picada2', 'golpe1', 'golpe2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'escarabajo': ('ruinas',  ['caminar1', 'caminar2', 'caminar3', 'caminar4', 'aviso1', 'aviso2', 'bola1', 'bola2',
                             'patas1', 'patas2', 'golpe1', 'golpe2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'sombra':     ('fisura',  ['flotar1', 'flotar2', 'flotar3', 'flotar4', 'brillo1', 'brillo2', 'ataque1', 'ataque2',
                             'golpe1', 'golpe2', 'quieta1', 'quieta2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'polilla':    ('fisura',  ['volar1', 'volar2', 'volar3', 'volar4', 'aviso1', 'aviso2', 'ataque1', 'ataque2',
                             'golpe1', 'golpe2', 'polvo1', 'posada1', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'lanzadera':  ('tejido',  ['correr1', 'correr2', 'correr3', 'correr4', 'girar1', 'girar2', 'ataque1', 'ataque2',
                             'golpe1', 'golpe2', 'mareada1', 'mareada2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
  'cangrejo':   ('tejido',  ['caminar1', 'caminar2', 'caminar3', 'caminar4', 'aviso1', 'aviso2', 'ataque1', 'ataque2',
                             'golpe1', 'golpe2', 'escondido1', 'escondido2', 'remendarse1', 'remendarse2', 'remendarse3', 'remendarse4']),
}
SUELTOS = {'gota1', 'charco1', 'polvo1'}   # piezas que el juego dibuja aparte (proyectiles): cada una en su propio lienzo
def alfa(a):
    G = np.array([0, 255, 0], np.float32)
    al = np.clip((np.sqrt(((a - G) ** 2).sum(-1)) - 90) / 80, 0, 1)
    col = np.clip((a - (1 - al[..., None]) * G) / np.maximum(al[..., None], 0.05), 0, 255)
    tope = np.maximum(col[..., 0], col[..., 2]); col[..., 1] = np.where(al < 0.999, np.minimum(col[..., 1], tope), col[..., 1])
    return al, col
def mancha_mayor(m, paso=4, crece=3):
    """la mancha grande (y lo que esté pegado a ella, a menos de paso*crece px); fuera restos sueltos (destellos, gotitas)"""
    h, w = m.shape; hh, ww = (h + paso - 1) // paso, (w + paso - 1) // paso
    p = np.zeros((hh * paso, ww * paso), bool); p[:h, :w] = m; c = p.reshape(hh, paso, ww, paso).any((1, 3))
    d = c.copy()
    for _ in range(crece):
        e = d.copy(); e[1:] |= d[:-1]; e[:-1] |= d[1:]; e[:, 1:] |= d[:, :-1]; e[:, :-1] |= d[:, 1:]; d = e
    lab = np.zeros(d.shape, np.int32); n = 0; tam = {}
    for y0, x0 in zip(*np.nonzero(d)):
        if lab[y0, x0]: continue
        n += 1; pila = [(y0, x0)]; lab[y0, x0] = n; k = 0
        while pila:
            y, x = pila.pop(); k += 1
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < d.shape[0] and 0 <= xx < d.shape[1] and d[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; pila.append((yy, xx))
        tam[n] = k
    if not n: return m
    g = max(tam, key=tam.get); keep = np.repeat(np.repeat(lab == g, paso, 0), paso, 1)[:h, :w]
    return m & keep
def cuadros(archivo):
    a = np.array(Image.open(os.path.join(F, archivo)).convert('RGB')).astype(np.float32); al, col = alfa(a)
    H, W = al.shape; out = []
    for fila in range(2):
        for c in range(4):
            x0, x1, y0, y1 = c * W // 4, (c + 1) * W // 4, fila * H // 2, (fila + 1) * H // 2
            sub = al[y0:y1, x0:x1]; m = mancha_mayor(sub > 0.5)
            im = Image.fromarray(np.dstack([col[y0:y1, x0:x1], np.where(m, sub, 0) * 255]).astype(np.uint8), 'RGBA')
            out.append(im.crop(im.getbbox()))
    return out
def guardar(im, carpeta, n):
    im.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, carpeta, n + '.png'), optimize=True)
for nombre, (carpeta, nombres) in HOJAS.items():
    fr = cuadros(nombre + '_1.png') + cuadros(nombre + '_2.png'); os.makedirs(os.path.join(A, carpeta), exist_ok=True)
    cuerpo = [f for f, n in zip(fr, nombres) if n not in SUELTOS]
    w = max(f.width for f in cuerpo) + 8; h = max(f.height for f in cuerpo) + 4; k = ALTO / h
    for f, n in zip(fr, nombres):
        if n in SUELTOS:   # proyectil: su propio lienzo, al mismo tamaño relativo que el cuerpo
            guardar(f.resize((max(1, round(f.width * k)), max(1, round(f.height * k))), Image.LANCZOS), carpeta, nombre + '_' + n); continue
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); c.alpha_composite(f, ((w - f.width) // 2, h - 2 - f.height))
        guardar(c.resize((round(w * k), ALTO), Image.LANCZOS), carpeta, nombre + '_' + n)
    print(nombre, '→', carpeta, '· lienzo', round(w * k), '×', ALTO, '· alto de cada cuadro en la hoja:', [f.height for f in fr])

"""Recorta los espejos de Yesli (Los Espejos del Búho, 3-5) desde sus hojas sobre verde #00FF00.
Cada hoja trae un diseño en 3 estados, de izquierda a derecha: marco vacío, apagado (agrietado) y encendido (portal).
Salida (256 × 256, transparente, los 3 estados con la MISMA escala y el pie abajo al centro):
  assets/acertijos/espejo.png           marco vacío   → el objeto en el nivel, antes de resolver
  assets/acertijos/espejo_apagado.png   agrietado     → los espejos del tablero sin luz
  assets/acertijos/espejo_abierto.png   portal        → con luz (tablero y objeto ya resuelto)
Uso: python3 herramientas/espejos/preparar_espejos.py [diseño]   (1, 2 o 3; por defecto 2, el elegido)
Los originales de fuentes/ no se tocan."""
import os, sys
from PIL import Image, ImageFilter
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, '..', '..', 'assets', 'acertijos')
NOMBRES = ['espejo', 'espejo_apagado', 'espejo_abierto']
LADO, MARGEN = 256, 6

def quitar_verde(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    verdor = g - np.maximum(r, b)                      # cuánto más verde que rojo/azul
    alfa = np.clip(1 - (verdor - 15) / 45, 0, 1)        # < 15: opaco · > 60: transparente (el brillo del portal sobre verde sale amarillo verdoso)
    # despill: en los bordes, el verde no puede pasar del mayor de rojo/azul (quita el halo verde)
    borde = alfa < 1
    g2 = np.where(borde | (verdor > 10), np.minimum(g, np.maximum(r, b)), g)
    out = np.dstack([r, g2, b, alfa * 255]).clip(0, 255).astype(np.uint8)
    o = Image.fromarray(out, 'RGBA')
    # quita motitas sueltas: alfa por debajo de 8 → 0
    al = np.asarray(o)[..., 3].copy(); al[al < 8] = 0
    o.putalpha(Image.fromarray(al))
    return o

def columnas_de_estados(im):
    """Divide la hoja en los 3 estados buscando las franjas verdes verticales entre ellos."""
    al = np.asarray(im)[..., 3] > 30
    usada = al.any(axis=0)
    tramos, dentro = [], False
    for x, u in enumerate(usada):
        if u and not dentro: ini, dentro = x, True
        if not u and dentro: tramos.append((ini, x)); dentro = False
    if dentro: tramos.append((ini, len(usada)))
    tramos = [t for t in tramos if t[1] - t[0] > 40]   # descarta motitas
    # junta tramos muy cercanos (piezas del mismo estado separadas por un hueco pequeño)
    junt = [list(tramos[0])]
    for a, b in tramos[1:]:
        if a - junt[-1][1] < 40: junt[-1][1] = b
        else: junt.append([a, b])
    assert len(junt) == 3, f'esperaba 3 estados, salieron {len(junt)}: {junt}'
    return junt

def main():
    dis = sys.argv[1] if len(sys.argv) > 1 else '2'
    hoja = quitar_verde(Image.open(os.path.join(AQUI, 'fuentes', f'espejos_diseno_{dis}.png')))
    piezas = []
    for a, b in columnas_de_estados(hoja):
        p = hoja.crop((a, 0, b, hoja.height)); piezas.append(p.crop(p.getbbox()))
    # misma escala para los 3 (el más grande cabe en 256 con margen)
    mw, mh = max(p.width for p in piezas), max(p.height for p in piezas)
    k = (LADO - 2 * MARGEN) / max(mw, mh)
    for nombre, p in zip(NOMBRES, piezas):
        q = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        lienzo = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
        lienzo.alpha_composite(q, ((LADO - q.width) // 2, LADO - MARGEN - q.height))   # pie abajo al centro
        lienzo.save(os.path.join(SALIDA, nombre + '.png'), optimize=True)
        print(nombre, q.size)

if __name__ == '__main__': main()

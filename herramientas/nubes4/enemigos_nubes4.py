# ---------------- enemigos (lo ejecuta preparar_nubes4.py) ----------------
# hoja 1 (nubes_enemigos.png), 3 filas × 5: globo de fieltro (flotando, flotando, aviso inflado, picada, golpe) · molinillo de viento
# (caminando, caminando, girando, quieto con aviso, golpe) · nube de tormenta lila (la cambió por la gris oscura: Yesli «Nube de tormenta más oscura»)
# hoja 2 (nubes_enemigos_2.png), 2 filas × 4: globo (soltando pelusa, pelusa sola, remendándose, remendado) · molinillo (girando, mareado, remendándose, remendado)
# nubes_tormenta.png, 2 filas × 5: nube de tormenta gris oscura (volando, volando, aviso, soplando, golpe) / (cansada, rayito, soplido, remendándose, remendada)
E1 = piezas(os.path.join(F, 'nubes_enemigos.png'), minimo=200); E2 = piezas(os.path.join(F, 'nubes_enemigos_2.png'), minimo=2000)
ET = piezas(os.path.join(F, 'nubes_tormenta.png'), minimo=2000)
def guardar(nombre, cuadros, alto_px):
    """mismo lienzo para todos los cuadros (pies abajo, centrados) y mirando a la derecha, como los quiere el juego"""
    ims = [ImageOps.mirror(im) for _, im in cuadros]; Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); f = alto_px / Hc
    for (ks, _), im in zip(cuadros, ims):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im); L = esc(L, f)
        for k in ks.split(','): q(L, 'cielo4', nombre + '_' + k)
def suelto(nombre, im, w):
    """un dibujo suelto (pelusa, soplido, rayito), sin lienzo común"""
    q(ancho(ImageOps.mirror(im), w), 'cielo4', nombre)
def recorte(im, h): return im.crop((0, 0, im.width, min(h, im.height)))
# globo de fieltro: se mueve como la polilla (flota, avisa inflándose, se lanza y suelta una nube de pelusa que tapa la vista)
guardar('globo', [('volar1,volar3', cerca(E1, 69, 39)), ('volar2,volar4', cerca(E1, 372, 70)), ('aviso1,aviso2', cerca(E1, 626, 49)),
                  ('ataque1', cerca(E1, 953, 50)), ('ataque2', recorte(cerca(E2, 86, 69), 300)), ('golpe1,golpe2', cerca(E1, 1280, 54)),
                  ('remendarse1,remendarse2', cerca(E2, 838, 72)), ('remendarse3,remendarse4', cerca(E2, 1202, 61))], 200)
suelto('globo_polvo1', cerca(E2, 514, 269), 150)
# molinillo de viento: se mueve como el caracol (camina; al ver a Lumi se queda quieto y gira con las aspas, que no se pueden coser;
# después queda mareado y ahí se le cose)
guardar('molinillo', [('caminar1', cerca(E1, 71, 369)), ('caminar2', cerca(E1, 364, 373)), ('concha1', cerca(E1, 960, 369)),
                      ('girar1', cerca(E1, 642, 371)), ('girar2', cerca(E2, 67, 576)), ('asoma1', cerca(E2, 457, 553)), ('golpe1,golpe2', cerca(E1, 1282, 364)),
                      ('remendarse1,remendarse2', cerca(E2, 831, 587)), ('remendarse3,remendarse4', cerca(E2, 1210, 586))], 200)
# nube de tormenta gris oscura (jefe del 4-12): se mueve como el dragón de hielo (vuela alto, sopla viento, suelta rayitos; se cansa, baja y ahí se le cose)
guardar('tormenta', [('volar1', cerca(ET, 22, 146)), ('volar2', cerca(ET, 315, 176)), ('aviso1', cerca(ET, 606, 140)), ('soplar1', cerca(ET, 901, 166)),
                     ('golpe1,golpe2', cerca(ET, 1252, 155)), ('aturdido1', cerca(ET, 14, 571)),
                     ('remendarse1,remendarse2', cerca(ET, 921, 606)), ('remendarse3,remendarse4', cerca(ET, 1241, 606))], 300)
suelto('tormenta_rayo1', cerca(ET, 395, 658), 80)
suelto('tormenta_soplo1', cerca(ET, 633, 663), 120)

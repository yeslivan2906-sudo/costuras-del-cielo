# ---------------- enemigos (lo ejecuta preparar_cristal5.py) ----------------
# hoja 1 (cristal_enemigos.png), 3 filas × 5: mariposa de vidrio (posada cerrada, posada abriendo, despertando, volando, en picada) · tortuga de cristal
# (caminando, caminando, aviso, deslizándose de panza, mareada) · gólem de cristal, jefe del 5-12 (quieto, aviso, lanzando, el cristalito solo, golpeado)
# hoja 2 (cristal_enemigos_2.png), 3 filas × 4: mariposa (volando con las alas abajo, golpeada, remendándose, remendada) · tortuga (golpeada,
# metida en el caparazón, remendándose, remendada) · gólem (golpeado mareado, cansado sentado, remendándose, remendado)
E1 = piezas(os.path.join(F, 'cristal_enemigos.png'), minimo=2000); E2 = piezas(os.path.join(F, 'cristal_enemigos_2.png'), minimo=2000)
def guardar(nombre, cuadros, alto_px):
    """mismo lienzo para todos los cuadros (pies abajo, centrados) y mirando a la derecha, como los quiere el juego"""
    ims = [ImageOps.mirror(im) for _, im in cuadros]; Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); f = alto_px / Hc
    for (ks, _), im in zip(cuadros, ims):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im); L = esc(L, f)
        for k in ks.split(','): q(L, 'cristal5', nombre + '_' + k)
# mariposa de vidrio: se mueve como la gárgola (posada no se cose; despierta, sube y baja en picada hacia Lumi; vuelve a su sitio)
guardar('mariposa', [('posada1', cerca(E1, 61, 58)), ('posada2', cerca(E1, 354, 74)), ('despierta1,despierta2', cerca(E1, 626, 33)),
                     ('volar1,volar3', cerca(E1, 921, 60)), ('volar2,volar4', cerca(E2, 62, 58)), ('picada1,picada2', cerca(E1, 1245, 63)),
                     ('golpe1,golpe2', cerca(E2, 431, 29)), ('remendarse1,remendarse2', cerca(E2, 829, 40)), ('remendarse3,remendarse4', cerca(E2, 1211, 37))], 190)
# tortuga de cristal: se mueve como el pingüino (camina, avisa y se tira de panza a toda velocidad; al final queda mareada y ahí se cose)
guardar('tortuga', [('caminar1', cerca(E1, 51, 368)), ('caminar2', cerca(E1, 354, 368)), ('aviso1', cerca(E1, 637, 381)), ('panza1', cerca(E1, 928, 388)),
                    ('golpe1', cerca(E1, 1262, 355)), ('golpe2', cerca(E2, 59, 370)),
                    ('remendarse1,remendarse2', cerca(E2, 815, 380)), ('remendarse3,remendarse4', cerca(E2, 1203, 378))], 200)
# gólem de cristal (jefe del 5-12): se mueve como el muñeco de nieve (quieto, avisa y lanza un cristalito en curva hacia Lumi)
guardar('golem', [('quieto1', cerca(E1, 30, 652)), ('aviso1', cerca(E1, 311, 646)), ('lanzar1', cerca(E1, 605, 666)),
                  ('golpe1', cerca(E1, 1228, 663)), ('golpe2', cerca(E2, 64, 662)),
                  ('remendarse1,remendarse2', cerca(E2, 811, 662)), ('remendarse3,remendarse4', cerca(E2, 1186, 660))], 320)
q(ancho(cerca(E1, 1019, 741), 60), 'cristal5', 'golem_bola1')

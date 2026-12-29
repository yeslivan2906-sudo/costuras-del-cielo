# ---------------- enemigos (lo ejecuta preparar_ovillos2.py) ----------------
# hoja 1 (ovillos_enemigos.png), 3 filas × 5: oveja (quieta, caminando, bola, mareada, golpe) · pájaro tejedor (alas arriba,
# alas abajo, picada, soltando el ovillo, golpe) · carnero lila (quieto, embistiendo, corriendo, mareado, golpe)
# hoja 2 (ovillos_enemigos_2.png), 3 filas × 4: oveja (a punto de rodar, patas arriba, remendándose, remendada) · pájaro (aviso,
# mareado, remendándose, remendado) · carnero (aviso raspando el suelo, cansado, remendándose, remendado)
E1 = piezas(os.path.join(F, 'ovillos_enemigos.png'), minimo=200); E2 = piezas(os.path.join(F, 'ovillos_enemigos_2.png'), minimo=200)
def guardar(nombre, cuadros, alto_px):
    """mismo lienzo para todos los cuadros (pies abajo, centrados) y mirando a la derecha, como los quiere el juego"""
    ims = [ImageOps.mirror(im) for _, im in cuadros]; Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); f = alto_px / Hc
    for (ks, _), im in zip(cuadros, ims):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im); L = esc(L, f)
        for k in ks.split(','): q(L, 'ovillos', nombre + '_' + k)
# oveja: se mueve como el escarabajo botón (camina, avisa, se hace bola y rueda, queda patas arriba)
guardar('oveja', [('caminar1,caminar3', cerca(E1, 45, 81)), ('caminar2,caminar4', cerca(E1, 343, 85)), ('bola1,bola2', cerca(E1, 652, 93)),
                  ('aviso1,aviso2', cerca(E2, 65, 103)), ('patas1,patas2', cerca(E2, 423, 104)), ('golpe1', cerca(E1, 946, 31)), ('golpe2', cerca(E1, 1255, 86)),
                  ('remendarse1,remendarse2', cerca(E2, 815, 75)), ('remendarse3,remendarse4', cerca(E2, 1205, 70))], 190)
# pájaro tejedor: vuela como el búho (en ondas; sobre Lumi avisa, suelta un ovillito y baja)
guardar('pajaro', [('volar1', cerca(E1, 22, 376)), ('volar2', cerca(E1, 332, 420)), ('aviso1', cerca(E2, 73, 371)), ('picada1', cerca(E1, 648, 381)),
                   ('soltar1', cerca(E1, 947, 375)), ('golpe1', cerca(E1, 1263, 384)), ('golpe2', cerca(E2, 450, 356)),
                   ('remendarse1,remendarse2', cerca(E2, 827, 383)), ('remendarse3,remendarse4', cerca(E2, 1237, 380))], 190)
q(ancho(ROSA, 28), 'ovillos', 'pajaro_ovillo1')                            # lo que suelta el pájaro
# carnero lila (jefe del 2-12): se mueve como el pingüino (camina, raspa el suelo, embiste y se marea al chocar)
guardar('carnero', [('caminar1', cerca(E1, 620, 704)), ('caminar2', cerca(E1, 31, 713)), ('aviso1', cerca(E2, 41, 697)), ('panza1', cerca(E1, 301, 749)),
                    ('golpe1', cerca(E1, 936, 692)), ('golpe2', cerca(E1, 1236, 726)), ('cansado1', cerca(E2, 444, 678)),
                    ('remendarse1,remendarse2', cerca(E2, 805, 676)), ('remendarse3,remendarse4', cerca(E2, 1190, 670))], 260)

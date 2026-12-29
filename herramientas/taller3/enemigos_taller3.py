# ---------------- enemigos (lo ejecuta preparar_taller3.py) ----------------
# hoja 1 (taller_enemigos.png), 3 filas × 5: carrete de hilo (quieto, saltando, rodando, mareado, golpe) · cinta métrica serpiente
# (enrollada, avanzando, lanzando la punta, mareada, golpe) · maniquí lila (quieto, saltando, cayendo, mareado, golpe)
# hoja 2 (taller_enemigos_2.png), 3 filas × 4: carrete (aviso, tumbado mareado, remendándose, remendado) · cinta (aviso, enrollada
# cerrada, remendándose, remendada) · maniquí (aviso, aterrizando, remendándose, remendado)
E1 = piezas(os.path.join(F, 'taller_enemigos.png'), minimo=200); E2 = piezas(os.path.join(F, 'taller_enemigos_2.png'), minimo=2000)
def guardar(nombre, cuadros, alto_px):
    """mismo lienzo para todos los cuadros (pies abajo, centrados) y mirando a la derecha, como los quiere el juego"""
    ims = [ImageOps.mirror(im) for _, im in cuadros]; Wc, Hc = max(i.width for i in ims), max(i.height for i in ims); f = alto_px / Hc
    for (ks, _), im in zip(cuadros, ims):
        L = Image.new('RGBA', (Wc, Hc), (0, 0, 0, 0)); L.paste(im, ((Wc - im.width) // 2, Hc - im.height), im); L = esc(L, f)
        for k in ks.split(','): q(L, 'costura', nombre + '_' + k)
# carrete de hilo: se mueve como el escarabajo botón (camina a saltitos, avisa, rueda y queda tumbado)
guardar('carrete', [('caminar1,caminar3', cerca(E1, 56, 88)), ('caminar2,caminar4', cerca(E1, 345, 83)), ('bola1,bola2', cerca(E1, 645, 107)),
                    ('aviso1,aviso2', cerca(E2, 75, 92)), ('patas1', cerca(E1, 942, 29)), ('patas2', cerca(E2, 454, 128)), ('golpe1,golpe2', cerca(E1, 1267, 86)),
                    ('remendarse1,remendarse2', cerca(E2, 851, 60)), ('remendarse3,remendarse4', cerca(E2, 1222, 60))], 190)
# cinta métrica serpiente: se mueve como el dedal cangrejo (por delante la punta de metal es dura; lanza la punta y queda enrollada)
guardar('cinta', [('caminar1,caminar2,caminar3,caminar4', cerca(E1, 304, 408)), ('aviso1,aviso2', cerca(E2, 86, 392)), ('ataque1,ataque2', cerca(E1, 604, 439)),
                  ('escondido1', cerca(E1, 47, 389)), ('escondido2', cerca(E2, 472, 412)), ('golpe1', cerca(E1, 1250, 381)), ('golpe2', cerca(E1, 977, 360)),
                  ('remendarse1,remendarse2', cerca(E2, 857, 391)), ('remendarse3,remendarse4', cerca(E2, 1243, 391))], 190)
# maniquí lila (jefe del 3-12): se mueve como el hongo gruñón (quieto, avisa, salta hacia Lumi, cae con una onda y queda mareado)
guardar('maniqui', [('dormido1,dormido2,dormido3,dormido4', cerca(E1, 66, 646)), ('aviso1,aviso2', cerca(E2, 105, 684)), ('saltar1', cerca(E1, 352, 635)),
                    ('caer1', cerca(E1, 643, 650)), ('aterriza1', cerca(E2, 442, 714)), ('mareado1', cerca(E1, 950, 631)), ('golpe1,golpe2', cerca(E1, 1236, 663)),
                    ('remendarse1,remendarse2', cerca(E2, 866, 688)), ('remendarse3,remendarse4', cerca(E2, 1254, 687))], 260)

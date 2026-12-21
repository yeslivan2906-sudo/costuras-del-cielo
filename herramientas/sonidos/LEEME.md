# Sonidos del juego (20 dic 2026)

Yesli pidió muchos sonidos nuevos, distintos a los pitidos que tiene el juego (Sfx con osciladores en index.html).
`hacer_sonidos.mjs` graba 49 efectos en 19 grupos (saltar, botones, error, coser, monedas, hojas, diamantes, corazones,
golpes, remendar, cofres, puerta, minijuego resuelto, nivel completo, caerse, rebotes, abejas/viento/agua, cubo de hilos,
historias y menús), con 2 a 4 opciones cada uno. Instrumentos del banco GeneralUser GS (libre, también comercial) y ruidos
hechos por código (viento, papel, burbujas, resorte, zumbido, cremallera, bisagra, pop, silbato).

Uso: `bash hacer_sonidos.sh <GeneralUser.sf2> <carpeta>` (node con spessasynth_core y ffmpeg). Volumen parejo: -16 LUFS.
Copia de los MP3 en /mnt/project-files/costuras_sonidos/. Página para escucharlos: escuchar_sonidos.html en la página de prueba.
Todavía NO están dentro del juego: Yesli elige primero (grupo y número) y después se cambian los Sfx por los elegidos.

## Tanda 2 (21 dic 2026)
Yesli: «no, los otros sonidos» = los momentos que todavía sonaban con pitidos. 47 sonidos en 22 grupos (atacar, golpear
criaturas, criatura enojada, tijeras, proyectiles, jefe: aparece, golpe, escudo, aviso, vencido; plataformas que se rompen,
bloques que caen, reloj, se acabó el tiempo, el cielo se descose, compuertas, cremalleras, telar, estrellas al ganar, piezas
de minijuegos, y los otros dos del cubo). `bash hacer_sonidos.sh <sf2> <carpeta> 2`. Copia en
/mnt/project-files/costuras_sonidos/tanda2/. En la página de prueba: sonidos2/ y arriba en escuchar_sonidos.html.
Todavía no están en el juego: falta que elija.

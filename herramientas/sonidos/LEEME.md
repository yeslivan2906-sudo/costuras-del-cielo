# Sonidos del juego (20 dic 2026)

Yesli pidió muchos sonidos nuevos, distintos a los pitidos que tiene el juego (Sfx con osciladores en index.html).
`hacer_sonidos.mjs` graba 49 efectos en 19 grupos (saltar, botones, error, coser, monedas, hojas, diamantes, corazones,
golpes, remendar, cofres, puerta, minijuego resuelto, nivel completo, caerse, rebotes, abejas/viento/agua, cubo de hilos,
historias y menús), con 2 a 4 opciones cada uno. Instrumentos del banco GeneralUser GS (libre, también comercial) y ruidos
hechos por código (viento, papel, burbujas, resorte, zumbido, cremallera, bisagra, pop, silbato).

Uso: `bash hacer_sonidos.sh <GeneralUser.sf2> <carpeta>` (node con spessasynth_core y ffmpeg). Volumen parejo: -16 LUFS.
Copia de los MP3 en /mnt/project-files/costuras_sonidos/. Página para escucharlos: escuchar_sonidos.html en la página de prueba.
Todavía NO están dentro del juego: Yesli elige primero (grupo y número) y después se cambian los Sfx por los elegidos.

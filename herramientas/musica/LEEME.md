# Música grabada con instrumentos de verdad (17 dic 2026)
Yesli: «mejor no piano, otras melodías y que sean dulces y no tristes». El piano hecho con código sonaba artificial.
`componer.mjs` escribe 5 melodías originales (MIDI) y las graba con el banco de sonidos **GeneralUser GS v1.471**
(S. Christian Collins; su licencia permite usarlo sin restricción para crear música, también comercial), usando
`spessasynth_core` (Apache-2.0). Ninguna usa piano.

    npm pack generaluser && npm install spessasynth_core@4.4.16
    node componer.mjs GeneralUser.sf2 salida/      # crea dulce1..5 .mid y .wav (bucle sin corte)
    ffmpeg -i salida/dulce1.wav -c:a libmp3lame -b:a 112k dulce1.mp3

1 Cajita del taller (cajita de música + arpa) · 2 Paseo de Lumi (flauta + cuerdas punteadas) · 3 Jardín de botones
(kalimba + marimba) · 4 Nubes de algodón (celesta + arpa) · 5 Hilo de estrellas (ocarina + cuerdas punteadas).
Yesli escogió las 5 (17 dic, 3:19 PM). Están en el juego como `assets/musica/*.mp3` (dulce1 = cajita_del_taller,
dulce2 = paseo_de_lumi, dulce3 = jardin_de_botones, dulce4 = nubes_de_algodon, dulce5 = hilo_de_estrellas).
Para pasar el WAV a MP3: `ffmpeg -i dulceN.wav -codec:a libmp3lame -b:a 112k nombre.mp3`.

18 dic: 3 más a pedido de Yesli: dulce6 = engranajes_de_colores (Cap. III), dulce7 = rio_de_cintas (Cap. VII),
dulce8 = nieve_de_algodon (Cap. VIII). Para grabar solo algunas: `node componer.mjs <sf2> <salida> dulce6,dulce7`.

18 dic, 4 PM: «Hilo de estrellas» no les gustó. `componer_fluidsynth.mjs` (dulce9–14) graba con FluidSynth y el banco
FluidR3_GM (paquetes `fluidsynth` y `fluid-soundfont-gm` de Ubuntu): `node componer_fluidsynth.mjs salida/ dulce14` y luego
`bash grabar_fluidsynth.sh salida/` (`bucle_wav.mjs` suma la cola al principio; volumen igualado a ~-11 dB).
No le gustaron dulce9–11 ni dulce12–13; escogió dulce14 = lazos_de_colores (Caps. I y V).

## Canciones de Pixabay (21 dic 2026)
`preparar_pixabay.sh entrada.mp3 assets/musica/nombre.mp3`: quita silencios al inicio y al final, deja la canción en
-16 LUFS (pico -1,5 dB), le pone un fundido de 2 s al final para que el bucle no corte en seco y la guarda en MP3
112 kbps. Necesita ffmpeg y python3. Después: poner el nombre en `GRABADAS` (index.html), en `app_android/preparar_www.js`
y en herramientas/pruebas/musica.js.

26 dic: Cap. VI (Tierra del Tapiz) = «Magic In the Air» (geoffharvey) como `magia_en_el_aire.mp3`; Yesli la escogió
de 4 opciones y mandó el mp3. jardin_de_botones ya no suena.

26 dic: Cap. VII (Ríos de cinta) = «Fairy Tale Ballet» (PaulYudin) como `ballet_de_cuento.mp3`; Yesli mandó dos y dijo «Elige».
rio_de_cintas ya no suena.

28 dic: Cap. VIII (Nieve de algodón) = «Snow is Coming» (geoffharvey) como `llega_la_nieve.mp3`; Yesli la escogió de 3 opciones
y mandó el mp3. nieve_de_algodon ya no suena (el archivo se queda en assets/musica, como los viejos).

30 dic: Tapiz 1 (Gran Carpa, cap. interno 9) = «Clowns Circus Waltz» (alex_besss) como `vals_de_la_carpa.mp3`; Yesli la escogió
de 3 opciones y mandó el mp3. Los Tapiz 2-5 (caps. 10-13) siguen con la del VI hasta que lleguen las suyas.
30 dic (después): Tapiz 2-5 con las que escogió Yesli: cap. 10 Valle de Ovillos = «The Tree of Life» (geoffharvey) `arbol_de_la_vida.mp3`;
cap. 11 Taller de Costura = «Clockwork Ballerina» (geoffharvey) `bailarina_de_cuerda.mp3`; cap. 12 Puerta de Nubes = «Sky Gardens Waltz»
(sunspellauditory) `vals_del_cielo.mp3`; cap. 13 Arco de Cristal = «The Crystal Cave» (geoffharvey) `cueva_de_cristal.mp3`.

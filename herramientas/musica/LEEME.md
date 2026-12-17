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

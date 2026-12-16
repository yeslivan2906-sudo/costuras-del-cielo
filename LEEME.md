# Costuras del Cielo

Juego de plataformas y acertijos en un mundo de papel y tela, vertical, para Android.
**Estrella Errante Games** · Phaser 3.80.1 · app Android con Capacitor · versión 1.0.0.

Todo el arte es de Yesli (Estrella Errante Games). El código es un solo `index.html`.

## Carpetas
| Carpeta | Qué hay |
|---|---|
| `index.html` | el juego completo |
| `index_prueba_android.html` | el mismo juego + panel de medición para probar en el teléfono |
| `assets/` | imágenes del juego ya preparadas (y `menus/titulo_video.mp4`, la portada) |
| `herramientas/` | scripts que preparan el arte de Yesli (quitar el magenta, recortar…), las pruebas automáticas (`pruebas/`) y los originales (`*/fuentes/`) |
| `herramientas/idiomas/` | `traducciones.tsv` (español · inglés · portugués) y `aplicar_idiomas.py` |
| `maestros/` | arte original de Yesli a tamaño completo |
| `lib/` | Phaser |
| `app_android/` | proyecto Android (Capacitor) |

## Después de clonar (o de cambiar imágenes)
El paquete de imágenes es grande (≈ 63 MB) y no va en git: se genera.
```
python3 herramientas/empaquetar_assets.py          # crea assets/paquete_assets.js
```
Luego se puede abrir `index.html` con doble clic (el video de la portada solo se ve desde un servidor o en la app).

## Cambiar textos o traducciones
Editar `herramientas/idiomas/traducciones.tsv` (una línea por texto: español, inglés y portugués separados por TAB) y correr
```
python3 herramientas/idiomas/aplicar_idiomas.py
```

## App Android
```
cd app_android
npm install
npm run sync        # copia el juego a la app
npm run abrir       # abre Android Studio para compilar / firmar
```
Versión en `app_android/android/app/build.gradle`: `versionName` (la que ven los jugadores) y `versionCode`
(número interno: **subirlo en cada envío a la Play Store**).

## Pruebas automáticas
```
node herramientas/pruebas/recorrido_completo.js lib/phaser.min.js "$PWD" /tmp/salida
```
(una por nivel: `nivel_tendederos.js`, `nivel_arroyo.js`… y `menus_y_controles.js`, `emocion.js`, `calidad_auto.js`).


## Más variedad de minijuegos (14 dic 2026)
Yesli jugó los Caps. II a IV y dijo «hay pocos mini juego». Cambios (marcados en el código con un comentario):
- Caps. II 2-1 a 2-6: cada nivel tenía 2 minijuegos y la puerta; ahora tiene 3 y la puerta (memoria, engranajes, luces, Suma 10, Coser el Patrón, tangram).
- Caps. III 3-9 a 3-12 y IV 4-7 a 4-12: los niveles repetían casi los mismos minijuegos. En cada uno se cambiaron 2 de los repetidos (Tetris, ovillos, frascos o punto de cruz) por otros del juego que casi no salían (sudoku, deslizante, engranajes, memoria, Coser el Patrón, balanza, reloj, hilos, nudos, secuencia, luces, tangram, carretes, etc.). El minijuego nuevo de cada nivel no se tocó.
- Puertas: en los Caps. III y IV la puerta siempre era «Puntada a Tiempo». Ahora, en 16 de los 24 niveles, la puerta es un laberinto en la niebla o tubos de cremallera.
- Todos los textos ya tenían traducción. Prueba sin navegador: `node herramientas/pruebas/variedad_minijuegos.js index.html` (arma los 42 minijuegos cambiados) y `geometria_torres.js` (actualizado con los nuevos nombres).

## Movimiento en la batalla del aprendiz (14 dic 2026)
Yesli pidió animar la batalla del aprendiz. Sin modelo 3D ni dibujos nuevos: `jefeMueveAprendiz` mueve sus mismos dibujos cada cuadro.
- Flotando: respira y se mece.
- Aviso: se encoge y tiembla antes de atacar.
- Tijeras: se echa atrás, luego se lanza hacia Lumi y deja un eco gris que se desvanece (`jefeEcoAprendiz`).
- Descoser: sube y cae de golpe, con un temblor corto de cámara.
- Cansado: respira lento y doblado. Escudo: se alza y vibra.
- Golpe de Lumi: retrocede y vuelve. Al perder: se hunde y se ladea.
Prueba sin navegador: `node herramientas/pruebas/movimiento_aprendiz.js index.html`. Sin ver aún en un teléfono.

## Enemigos que vuelven (14 dic 2026)
Yesli: al perder todos los corazones los enemigos no volvían. Ahora `lumiRemendada` trae de vuelta, con la vida llena y en su sitio, las criaturas que Lumi ya había remendado (`crearCriatura`).
No vuelven las de arena, las del jefe (fase3) ni el guardián. Las que vuelven no dan monedas ni cuentan otra vez para misiones.
Caer al vacío no cuenta como morir y no cambia nada. Prueba: `node herramientas/pruebas/enemigos_vuelven.js index.html`.

### Murciélago nítido (15 dic 2026)
Yesli: «areglemos el personje se ve muy pexelado que se vea mucho mejor» y «colocalo de unas ves ya». Los 15 cuadros del murciélago medían 170×130; con su hoja nueva en grande (fondo verde, `herramientas/criaturas/fuentes/murcielago_hoja_verde.png`) salen a 340×260 con `herramientas/criaturas/preparar_murcielago_verde.py`, mismos nombres y poses. El juego los dibuja a la mitad (`o.setScale(170 / o.width)`): mismo tamaño en pantalla, doble detalle; la galería recorta el cuadro nuevo. Prueba: `herramientas/pruebas/murcielago_nitido.js`.
- Arreglo (15 dic, 2:30 PM, captura de Yesli: el marco grande de la galería salía vacío con el murciélago chiquito arriba): el celular tenía guardado el paquete de imágenes viejo y el juego nuevo recortaba el dibujo viejo con la caja del nuevo. Ahora (1) la caja de la galería lleva `base` (ancho para el que se midió) y se ajusta al ancho real del dibujo, y (2) `empaquetar_assets.py` pone en index.html `paquete_assetsN.js?v=<huella>`, así el navegador baja el paquete nuevo apenas cambia (en GitHub Pages lo hace el mismo paso que arma el paquete).

### Los enemigos pelean (15 dic 2026)
Yesli: «los enemigos uno le da un golpe y se quedan quietos y no pelean arregla eso es para todo los enemigos». Antes cada golpe los atontaba y luego descansaban; pegando seguido (la aguja deja cada 0,38 s) el lobo, la ardilla, el gólem, el erizo, el ratón, la oruga, el guardián y las tijeras no volvían a atacar nunca. Ahora (`golpearCriaturas`): **aguante**, solo se atontan con un golpe cada 1,3 s y nunca mientras atacan (el golpe quita vida igual); **contraataque**, tras el atontón avisan enseguida y embisten / cortan si Lumi sigue cerca; el murciélago y la araña vuelven antes a la carga; las criaturas de suelo también se enfadan (furia) con media vida. Nube lo explica la primera vez. Los jefes no cambian. Prueba: `herramientas/pruebas/enemigos_pelean.js` (con el código de antes fallaba en lobo, ardilla, guardián y tijeras).


### Mapa principal en movimiento (16 dic 2026)
Yesli: «el mapa principal lo vas a animar» (su video de Gemini solo fue de muestra). Su dibujo nuevo sin marco (`herramientas/menus/fuentes/mapa_costura.png`; el de marco quedó como `mapa_costura_con_marco.png`) → `assets/menus/mapa_costura.jpg`. `mapaCostura` llama a `animarMapaPrincipal`: las aspas del molino (recortadas con `preparar_molino_mapa.py`) dan una vuelta entera cada 6 s; las 4 estrellas colgantes y las 2 grullas (recortadas con `preparar_piezas_mapa.py`, cada una con su «fondo») se mecen y flotan; luces por el hilo dorado, rayo en La Fisura, luciérnagas y chispas en código. Sin el fondo morado con borde dorado alrededor de «Continuar» (16 dic, Yesli: «sube solo lo fondo morado de continuar»): `preparar_mapa_costura.py` sigue el cielo del dibujo hacia abajo (`--parche` arma el de antes); los carteles de los capítulos siguen como siempre. Si falta una imagen, esa parte no se mueve y nada se rompe. Prueba: `node herramientas/pruebas/mapas_animados.js`. Sin probar en celular.

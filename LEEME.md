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
### Pagos y anuncios (22 dic 2026)
- **Compras** con Google Play Billing (plugin `@capgo/native-purchases`, el mismo de Nexavacío). Productos consumibles en Play Console:
  `cristales_25`, `cristales_70`, `cristales_160`, `monedas_800`, `monedas_2500`. Cada compra se suma una sola vez y una compra
  pagada que no se terminó se recupera sola al abrir el juego o con «Restaurar compras». En el navegador sigue el modo prueba.
- **Anuncios recompensados** de AdMob: app «Costuras del Cielo» y bloque «Premio» creados el 22 dic 2026 (IDs en AndroidManifest.xml y en `ADMOB.recompensa`). Sin ID de publicidad (permiso AD_ID quitado, política de Familias). Si se vacía `ADMOB.recompensa`, la app muestra el
  anuncio simulado. Con los IDs: instalar `@capacitor-community/admob`, poner el ID de la app en `AndroidManifest.xml`
  (`com.google.android.gms.ads.APPLICATION_ID`) y el del bloque en `ADMOB.recompensa` (index.html).
- Prueba: `node herramientas/pruebas/pagos.js`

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

## La tierra vecina: llegada y mapa (14 dic 2026)
Yesli: el juego sigue después del Cap. V en «ese país vecino», que «es más grande»: 3 capítulos más (VI–VIII), 12 niveles cada uno,
historia abierta. Se ve distinto (tela bordada: «ríos de cinta, jardines bordados, nieve de algodón»); monedas y diamantes son los mismos.
- Llegada: historia `vecina` (herramientas/historia/historia.js, coreografía `DIRIGEV`, 5 escenas sobre sus dibujos del puente y de la
  tierra desde arriba). Se ve al ganar el duelo del Cap. V, después de '5fin2' (`irTierraVecina`).
- Mapa: escena `TierraVecina` con su dibujo `menus/mapa_tierra_vecina`; los círculos (`CAPS_VECINA`) dicen «Muy pronto» con candado.
  Chispas doradas suben por el camino y hebras grises se mecen en los bordes. «Ver la llegada» repite la historia.
- Mapa del mundo: con el Cap. V ganado (`tierraVecinaAbierta()`), un hilo dorado sale del Gran Telar hacia un letrero «Tierra del Tapiz».
- Nombre: Tierra del Tapiz (elegido por Yesli el 14 dic). Pendiente: su letrero de ChatGPT; la propuesta de minijuegos, mecánicas y tienda nuevos; los Caps. VI–VIII.
- Prueba: `node herramientas/pruebas/tierra_vecina.js`.

## Tierra del Tapiz: minijuegos de movimiento y ritmo (14 dic 2026)
Propuesta aprobada por Yesli («Me gusta, constrúyela»). Primeros tres, para el Capítulo VI (Jardines bordados):
- `jardin` · **Jardín que Florece**: coser una flor la abre a ella y a sus 4 vecinas; las flores se cierran solas (anillo
  dorado, `vida` segundos). Hay que tener todo el jardín abierto a la vez con las puntadas justas + `margen` (1). Matas grises
  (`matas`) no florecen. Pista: Nube marca con un círculo dorado una flor de la solución más corta.
- `ritmo` · **Tejer al Ritmo**: canción de cajita; las notas bajan por 3 hilos y se tocan al llegar al aro dorado. Tocar a
  destiempo descose una puntada. Se gana con `meta` puntadas. Pista: Nube baja el ritmo y agranda el aro.
- `pesca` · **Pesca de Botones**: el anzuelo va y viene; «¡Lanzar!» lo baja recto y engancha el primer botón que toca. Hay que
  pescar los colores que pide Nube (`pedidos`). Pista: Nube pesca uno del color pedido.
Funciones puras en el bloque `TAPIZ-INICIO/FIN`; prueba: `node herramientas/pruebas/minijuegos_tapiz.js`.
Van sobre tela acolchada rosada y turquesa dibujada por código (`MINI_TAPIZ`); si existe `menus/minijuego_fondo_tapiz`, se usa
esa imagen de Yesli. Todos los dibujos de estos minijuegos son provisionales hasta que lleguen los suyos.

## Imágenes de Yesli del 15 dic 2026: mapa de carpas del Cap. I, fondo del Cap. VI y fondo de minijuegos
- Regla de Yesli: cada capítulo se ve como su isla en el mapa del mundo de 8 capítulos. La isla del Cap. I es una carpa, así que su mapa de niveles ahora es de carpas.
- Cap. I: `capitulo1Carpas()` usa `a/menus/mapa_capitulo1_carpas` si existe; los medallones van sobre sus 12 círculos (`MAPA_CAP1_CARPAS`, medidos en su dibujo) con `medallonesCap1()` (el mismo código de siempre, ahora compartido) y los botones son los de los otros capítulos (`botonesCapitulo`). Título y estrellas van por código. Si falta la imagen, sale el mapa de antes con cascadas y nubes.
- Cap. VI: su fondo del jardín bordado es ahora `kit_6_1_fondo`. Los minijuegos de la Tierra del Tapiz usan su fondo rosa (`minijuego_fondo_tapiz`); la colcha por código queda de respaldo.
- Cap. VI: su mapa de invernaderos (`mapa_capitulo6`), con los niveles sobre sus 12 círculos (`MAPA_CAP6`, medidos en su dibujo).
- Prueba: `node herramientas/pruebas/mapa_capitulo1_carpas.js`.

## Mapa del mundo con los 8 capítulos (14 dic 2026)

Dibujo de Yesli (`herramientas/menus/fuentes/mapa_mundo8.png` → `assets/menus/mapa_mundo8.jpg` con `preparar_mapa_mundo8.py`). Llena la pantalla; si está, la escena Mundos lo usa (`mapaMundo8`) y el mapa viejo (`mapaCostura`) queda de respaldo.
Orden elegido por Yesli («Sí, con ese orden»), de abajo arriba: carpa I, ovillos II, máquina de coser III, nubes con puerta IV, cristales V, invernadero VI, río con lavanda y molinos VII, montañas nevadas VIII. La cúpula con el loto es el Taller de Nube.
Zonas, carteles y pin en `MAPA_MUNDO8`. I–V se abren como antes; VI–VIII (Tierra del Tapiz) al ganar el duelo del Cap. V; el VI ve la llegada la primera vez y entra directo a su mapa; VII y VIII avisan «llegará en una actualización». Con partida guardada el panel «Continuar» empieza cerrado para que se vea todo el mapa (pedido de Yesli, 15 dic 2026): el botón «Continuar» de abajo lo abre y la ✕ lo cierra. Prueba: `node herramientas/pruebas/mapa_mundo8.js`.

### Mapas en movimiento (16 dic 2026)
Yesli: «el mapa principal lo vas a animar y el mapa del mundo». Su video de Gemini solo sirvió de muestra; no va en el juego.
- **Mapa principal** (`mapaCostura` → `animarMapaPrincipal`): su dibujo nuevo sin marco (`herramientas/menus/fuentes/mapa_costura.png`, el de marco quedó como `mapa_costura_con_marco.png`) vuelve a `assets/menus/mapa_costura.jpg`. Las aspas del molino se recortan del dibujo (`preparar_molino_mapa.py`) y dan una vuelta entera cada 6 s, así siempre terminan como en el dibujo. Las 4 estrellas colgantes y las 2 grullas también son recortes (`preparar_piezas_mapa.py`, cada una con su «fondo» que tapa el hueco): las estrellas se mecen y las grullas flotan. En código: luces que corren por el hilo dorado, brillo de estrellas y del telar, rayo en La Fisura, luciérnagas y chispas.
- **Mapa de 8 capítulos** (`mapaMundo8` → `animarMapaMundo8`): luces por el camino dorado, destellos en el río (`MAPA8_AGUA`, medido con `medir_agua_mapa8.py`), nieve en las montañas, brillo del sol, la cinta del cielo, los cristales y los lotos, faroles y estrellas.
- 16 dic 2026 (Yesli: «sube solo lo fondo morado de continuar»): sin el fondo morado con borde dorado alrededor de «Continuar»; `preparar_mapa_costura.py` sigue el cielo del dibujo hacia abajo (`--parche` arma el de antes). Los carteles de los capítulos quedan como siempre.
- Si falta una imagen, esa parte no se mueve y nada se rompe. Prueba: `node herramientas/pruebas/mapas_animados.js`. En la página de prueba: `#mapa-principal` y `#mundo8`. Sin probar en celular.

### Sin diamantes sueltos en los niveles (16 dic 2026)
Yesli: «no me has quitado los diamantes que hay por los niveles» (regla suya: los diamantes solo se compran).
- Los 2 diamantes puestos en niveles y los premios `'crystal'` de los acertijos ya no son diamantes: salen como **moneda grande** (`type_ 'secreto'`, textura `coin` ×1,4, gira como las monedas). La primera da +5 monedas y cuenta como el secreto del nivel (`collected.crystal`, logro de secretos intacto); las siguientes, +2.
- El final del nivel ya no suma diamantes por el secreto (`newCrys = 0`). La fruta de cristal da +10 monedas. Las pistas del bastidor y el cuco dicen «te dejó un regalo».
- Siguen dando unos pocos diamantes: misiones (nivel del jefe), calendario (días 7 y 14). Prueba: `node herramientas/pruebas/sin_diamantes_niveles.js`.

### Minijuegos del Capítulo V más limpios (16 dic 2026)
Yesli (captura de Las Polillas): «debemos mejorar todo, que se ve feo».
- La explicación se salía de su placa de fieltro (textos de 4 a 6 líneas en una placa de 64). Ahora la placa crece con el texto (`M.placaH`) y el tablero se acomoda debajo (`M.tope`).
- Las Polillas salía a la mitad de tamaño: el acomodo del Cap. V tomaba `G.n` (número de polillas) como lado del tablero. Ahora usa `M.nCasillas`. Prueba: `node herramientas/pruebas/minijuegos_cap5_placa.js`.
- Yesli: «debemos colocar el diseño con imágenes cosidas de todo». En el Cap. V el título va en `ui/boton_ancho`, la explicación en `ui/premio_placa` (estirada en 9 partes; sin WebGL, estirada entera) con letra morada (`M.fieltro`). Destapar/Alfiler de Las Polillas son `ui/boton_ancho` (el modo elegido, `boton_ancho_apretado`), y las teclas de números de Torres, Sumas y Mayores son `ui/casilla_vacia`. No se dibujó arte nuevo: son sus imágenes que ya estaban en el juego.


## Capítulo VI: 3 minijuegos nuevos y repartidos en los niveles (14 dic 2026)

Yesli pidió más minijuegos para el VI («Haz 2 o 3 más»). Hay 3 nuevos, todos con fondo de tapiz rosa y turquesa, con pista de Nube y sin «saltar»:

- **Vuelo de la Abeja** (`abeja`): tocar hace aletear la abeja de botón; pasar por los huecos de los rosales sin tocar espinas. 3 corazones. Ajustes: `puertas`, `hueco`, `vel`, `semilla`. Pista: huecos más anchos, abeja más lenta y corazones llenos.
- **Semillas al Viento** (`semillas`): un toque fija el ángulo y otro la fuerza; el viento cambia en cada lanzamiento. Ajustes: `macetas`, `viento`, `holgura`, `semilla`. Pista: Nube siembra una maceta.
- **Pétalos que Caen** (`petalos`): la canasta sigue el dedo y atrapa solo el color que pide Nube (cambia cada 3). Otro color enreda la canasta medio segundo; si se escapan 3 del color pedido, empieza otra vez. Ajustes: `meta`, `vel`, `cada`, `canasta`, `semilla`. Pista: canasta más grande, pétalos más lentos y atrapa uno.

Funciones puras entre `// TAPIZ-INICIO` y `// TAPIZ-FIN` (`abejaGenerar`, `abejaChoca`, `semillaCae`, `semillaApuntar`, `semillaGenerar`, `petalosGenerar`); escenas `miniAbeja`, `miniSemillas`, `miniPetalos`.
Los niveles 6-2 a 6-12 mezclan los 6 tipos (al menos uno nuevo y uno de los primeros en cada nivel), más difíciles nivel a nivel. Prueba: `node herramientas/pruebas/minijuegos_tapiz2.js` (juega cada uno con piloto automático, también con los ajustes de cada nivel).

## Capítulo VI «Jardines bordados»: nivel 6-1 (14 dic 2026)

- Piezas: `herramientas/arboles/preparar_kit_6.py` corta la hoja única de Yesli (`fuentes/tapiz_hoja6.png`) y crea `kit_6_1` y `assets/tapiz/`. Si llegan `fuentes/tapiz_fondo6.png`, `tapiz_mapa6.png` o `tapiz_minijuego.png`, el mismo script los usa.
- Nivel: `LEVEL_JARDIN6_1` «El Jardín Despierta», generado con su propia geometría (no copia la de los Caps. III–V): 6 pisos de 280, Lumi cruza el centro en cada piso por una abeja de botón o dos repisas, y sube por una flor o una enredadera del lado contrario.
- Mecánicas nuevas: flor dormida (hongo con `coser:true`, Lumi se queda quieta junto a ella 0,9 s y la cose; luego es trampolín; `coserFlor`, entre `// FLOR-INICIO` y `// FLOR-FIN`), enredaderas (escaleras con `arte`), abejas de botón (móviles con arte `a/tapiz/abeja`) y orugas grises (criatura `ardilla` con arte de oruga). Misiones: `flor`, `escalera`, `abeja`, `remendar:ardilla`.
- Minijuegos del 6-1: Jardín que Florece, Tejer al Ritmo y Pesca de Botones.
- Mapa: `capitulo6` en la escena Capitulo (provisional, rosado y turquesa, `MAPA_CAP6`). Se entra desde el círculo VI del mapa de la Tierra del Tapiz.
- Pruebas: `node herramientas/pruebas/geometria_jardin6.js` (saltos posibles, nada encima de nada) y `node herramientas/pruebas/flor_dormida_cap6.js`.
- Niveles 6-2 a 6-12 (14 dic 2026): `trabajo/cap6/hacer_specs6.js` escribe los specs (copia en /mnt/project-files/costuras_cap6/). De 5 a 8 pisos, abejas más rápidas (vuelta de 4,6 s a 3,3 s), más orugas, jardines de 5 × 5 desde el 6-6, ritmo más rápido y más pedidos de pesca. Cada nivel tiene los 3 minijuegos del Cap. VI en otro orden y con otra semilla.
- No se ha jugado en un celular.

### Imágenes viejas quitadas (15 dic 2026)
Yesli vio que al abrir un mapa salía un instante la imagen vieja y después la nueva. Causa: la grulla de entrada al Cap. I
descubría el mapa viejo (`menus/mapa_capitulo1`) y luego el capítulo pintaba el de carpas. Ahora la grulla usa el de carpas, y
salieron de `assets/menus` (y de los paquetes) las imágenes que ya no se ven: el mapa viejo del Cap. I con sus cascadas y nubes
(`mapa_capitulo1`, `mapa_cap1_agua1-3`, `mapa_cap1_nube1-5`), el mapa viejo del mundo (`mapa_costura`) y el mapa de 3 círculos de la
Tierra del Tapiz (`mapa_tierra_vecina`). Después del duelo del Cap. V se ve la llegada y se va al mapa del mundo de 8 capítulos.
El código de respaldo sigue, pero no se usa. Copias en git y en /mnt/project-files/costuras_cap6/respaldo_mapas_viejos/.

### Jardín que Florece con el arte de Yesli (15 dic 2026)
El minijuego del Cap. VI usa sus imágenes (`assets/tapiz/jardin_*`): tablero de fieltro verde con flores en las esquinas (336 u, centrado en 180,372), un cuadro de fieltro con pasto por casilla, capullos cerrados y flores abiertas en rosa, turquesa y amarillo, y la mata de hilo gris en las casillas malas. Con su arte la cuadrícula es de 60 u por casilla en 4 × 4 y 50 u en 5 × 5, para que las flores de las esquinas del tablero se vean. Las piezas se crean una sola vez y cada 60 ms solo se muestran u ocultan; la flor abierta se achica cuando le queda poco y el anillo dorado (rojo al final), las marcas de pista de Nube y la lógica siguen igual. Si faltan las imágenes, se dibuja como antes. Prueba: `node herramientas/pruebas/minijuegos_tapiz.js`.

### Pesca de Botones: animación (15 dic 2026)
A pedido de Yesli («arreglemos la animación también»): los botones flotan y se mecen sobre el agua, el anzuelo se balancea mientras va de lado a lado, el carrete de la punta de la vara gira al soltar y recoger el hilo, el agua salpica (ondas y gotitas) cuando el anzuelo entra y sale y cuando un botón equivocado vuelve al agua, y el botón bueno vuela hasta su círculo de abajo. La lógica (qué botón engancha) no cambió. Prueba: `node herramientas/pruebas/minijuegos_tapiz.js`.

Con el arte de Yesli (`assets/tapiz/pesca_*`): estanque de fieltro con nenúfares (344 × 191 u, centrado en 180,384), vara de pescar arriba (el hilo cuelga de la vara en el punto donde va el anzuelo), anzuelo plateado con hilo dorado, botones de fieltro de 4 colores, el botón pedido arriba a la derecha, y abajo el carrete con el hilo donde se ensartan los botones pescados (el carrete da un saltito con cada uno). La salpicadura de su hoja aparece al entrar y salir el anzuelo, y de vez en cuando se abre una onda en el agua. Sin las imágenes, se dibuja como antes.

### Mapa del mundo: panel encima y botones separados (15 dic 2026)
Con el panel «Continuar» abierto, el «Taller de Nube» y los carteles de los Capítulos I y II salían encima del panel. Ahora el
panel sube 20 de profundidad y una zona invisible bajo sus botones no deja tocar las islas de atrás. El cartel del Capítulo I subió
(574) para no tocar «Continuar», el del Taller quedó más abajo (562), como pidió Yesli, y «Abrir el Capítulo» es más pequeño (136 de ancho, letra 10)
y quedó a la izquierda, separado de «Continuar». Prueba: herramientas/pruebas/mapa_mundo8.js.
El botón «Continuar» de abajo (panel cerrado) usa el botón dorado de Yesli `interfaz2/boton_continuar` (la palabra viene pintada,
no se traduce); si falta, la pastilla dibujada de antes.
Con partida guardada, el botón «Continuar» sale siempre en el mapa de 8 capítulos (antes solo si se llegaba desde «Continuar»). La zona
para tocar el Taller de Nube es solo la cúpula de cristal ([85, 472, 90, 66]) y su letrero: antes agarraba toques junto al camino.

### Letreros, botón «¡Lanzar!» y Tejer al Ritmo (15 dic 2026)
- Pedido de Yesli (11:05): «ese lanzar cámbiele el diseño, tantas imágenes que tenemos y no hay una bonita», y los letreros del título y de la explicación.
- En TODOS los minijuegos de la Tierra del Tapiz el título va en el cartel de flores (`menus/mp_cartel`, 236 de ancho, y la letra se encoge si no cabe en la parte crema) y la explicación en la placa crema (`ui/premio_placa`, 322 × 70), con letra morada `#5a1e48`. Si faltan esas imágenes, quedan las placas dibujadas de antes.
- Pesca de Botones: «¡Lanzar!» usa el botón morado con estrellas (`menus/mp_boton`, 210 de ancho); sin la imagen, el óvalo rosado de antes.
- Tejer al Ritmo (11:06, «mejoremos el juego de tejer al ritmo, todo; el fondo está bien»): los 3 hilos corren hacia abajo como en un telar y vibran al dar la puntada; las notas y los 3 carretes para tocar son los botones de fieltro de su arte del Cap. VI (`tapiz/pesca_boton_*`, una imagen por nota creada una vez); al acertar salen chispas y la palabra sube; racha desde 3 aciertos; al fallar el hilo se pone rojo y el carrete tiembla; la puntada nueva de la tela brilla. Sin las imágenes, se dibuja como antes. El telar del centro sigue dibujado por código hasta que llegue su imagen.
- 11:13: llegó su telar (`tapiz/ritmo_telar.png`). Va a 262 de ancho con su borde de arriba en y 210; los 3 carriles caen sobre sus hilos (x 122 / 180 / 237) y los aros sobre sus aros dorados (y 466). Los botones para tocar van sobre los banderines de abajo (y 536, 50 de alto) y el mensaje en y 586. Con el telar, sobre sus hilos bajan puntaditas de luz, y al acertar o fallar el hilo vibra o se pone rojo.

### Vuelo de la Abeja, Semillas al Viento y Pétalos que Caen con el arte de Yesli (15 dic 2026, 11:24)
- Fuentes: herramientas/tapiz/fuentes/abeja_piezas.png, semillas_piezas.png, petalos_piezas.png; se separan con herramientas/tapiz/preparar_jardin6b.py.
- Abeja: tallos de rosal (`abeja_tallo_cuelga`, rosa abajo; `abeja_tallo_crece`, rosa arriba) a 48 de ancho, con la rosa en el borde del hueco; si el tallo necesita más largo que su dibujo, se estira un poco hacia afuera; lo que sale del cielo se recorta con setCrop. La estrellita de lana gira en cada hueco y al pasarlo salen chispas. La abeja aletea con abeja1…abeja6 y se pone roja al chocar.
- Semillas: la flor-cañón (`semillas_lanzador`, su boca en x0, y0) se encoge al cargar fuerza y rebota al lanzar; la flecha de hilo dorado apunta; la semilla gira con estela; al caer sale tierra o brillo; la maceta brota con su flor (salta); la nube de viento sopla hacia el lado del viento y crece con su fuerza.
- Pétalos: guirnalda de rosas arriba (se mece; los pétalos nacen debajo), 14 pétalos de fieltro que se reusan, giran y se mecen; la canasta de mimbre se inclina al andar, salta al atrapar (con chispas) y tiembla roja si se enreda. El texto «Pétalos: …» sube a y 184 y el pedido baja a y 252.
- Sin las imágenes, cada uno se dibuja como antes. Pruebas: minijuegos_tapiz2.js («Con el arte de Yesli»).


### 15 dic · Taller de Nube: toque que se pasaba
Al tocar la cúpula del mapa, el mismo toque terminaba encima de una tarjeta del Taller y la compraba (salía «Necesitas 18 diamantes» de Ámbar y saltaba a la Tienda). Ahora cada tarjeta solo responde si el dedo bajó sobre ella dentro del Taller (`tarjeta2`, marca `z.bajo`).

### 15 dic · Mapa del Capítulo III de costura (arte de Yesli)
Como la isla de la máquina de coser de su mapa del mundo. Fondo `menus/mapa_capitulo3_costura` (sus 12 parches medidos en `MAPA_CAP3_COSTURA`), insignias propias `interfaz2/med3_abierto|actual|cerrado` con las 3 estrellas ARRIBA en corona (`MED3`, huecos rellenados de fieltro ciruela) y botones propios del costado `interfaz2/cap3_*` («También los botones»: solo el Cap. III; los nombres los escribe el juego). El mapa de ruinas de antes se quitó (Yesli: «Quitarlo»); si faltara el nuevo, sale el fondo del bosque. Herramientas: `herramientas/mapa_capitulo/preparar_mapa3_costura.py` y `preparar_cap3_piezas.py`. Prueba: `herramientas/pruebas/mapa_capitulo3_costura.js`.

### Murciélago nítido (15 dic 2026)
Yesli: «areglemos el personje se ve muy pexelado que se vea mucho mejor». Los 15 cuadros del murciélago medían 170×130 (se habían achicado mucho de la hoja vieja, que ya no estaba). Con su hoja nueva en grande (fondo verde, `herramientas/criaturas/fuentes/murcielago_hoja_verde.png`) salen a 340×260 con `herramientas/criaturas/preparar_murcielago_verde.py`, mismos nombres y mismas poses (volar 4, aviso 2, picada 3, golpe 2, remendarse 4). En el juego se dibujan a la mitad (`o.setScale(170 / o.width)`), así que ocupa lo mismo que antes con el doble de detalle; la galería recorta el cuadro nuevo. Prueba: `herramientas/pruebas/murcielago_nitido.js`.
- Arreglo (15 dic, 2:30 PM, captura de Yesli: el marco grande de la galería salía vacío con el murciélago chiquito arriba): el celular tenía guardado el paquete de imágenes viejo y el juego nuevo recortaba el dibujo viejo con la caja del nuevo. Ahora (1) la caja de la galería lleva `base` (ancho para el que se midió) y se ajusta al ancho real del dibujo, y (2) `empaquetar_assets.py` pone en index.html `paquete_assetsN.js?v=<huella>`, así el navegador baja el paquete nuevo apenas cambia (en GitHub Pages lo hace el mismo paso que arma el paquete).

### Los enemigos pelean (15 dic 2026)
Yesli: «los enemigos uno le da un golpe y se quedan quietos y no pelean arregla eso es para todo los enemigos». Antes cada golpe los atontaba y luego descansaban; pegando seguido (la aguja deja cada 0,38 s) el lobo, la ardilla, el gólem, el erizo, el ratón, la oruga, el guardián y las tijeras no volvían a atacar nunca. Ahora (`golpearCriaturas`): **aguante**, solo se atontan con un golpe cada 1,3 s y nunca mientras atacan (el golpe quita vida igual); **contraataque**, tras el atontón avisan enseguida y embisten / cortan si Lumi sigue cerca; el murciélago y la araña vuelven antes a la carga; las criaturas de suelo también se enfadan (furia) con media vida. Nube lo explica la primera vez. Los jefes no cambian. Prueba: `herramientas/pruebas/enemigos_pelean.js` (con el código de antes fallaba en lobo, ardilla, guardián y tijeras).

### Botones de fieltro cosido en todo el juego (16 dic 2026)
A pedido de Yesli ("el diseño con imágenes cosidas de todo"), `uiButton` usa su botón ancho de fieltro
(`assets/ui/boton_ancho`, y `boton_ancho_apretado` al tocarlo) en menús, Opciones, borrar partida, tienda,
reparar, resultados, «Continuar» del fin del Capítulo I y la ayuda «¡Sí, ayúdame!». En WebGL se estira con
nineslice (60/60/18/18) para que las esquinas cosidas no se deformen; el texto es oscuro (#4a2448) y se
achica si taparía los botones de los costados. Los botones de menos de 100 de ancho (número, precio) usan
`assets/ui/casilla_vacia`. Si falta la imagen, queda el botón de código. Algunos pares de botones se
ensancharon un poco (132 de ancho) para que el texto quepa. Prueba: `herramientas/pruebas/botones_fieltro.js`.
No probado en celular.

### Niveles que repetían plataformas, con su propio recorrido (16 dic 2026)
En la revisión que pidió Yesli ("revisa eso mundo que ves simple") salió que 4-7 a 4-12 tenían las mismas islas que el 3-12,
4-1 a 4-6 copiaban las del 3-6 al 3-11, 5-7 a 5-12 eran iguales al 5-6 y el 6-3 igual al 6-1. Sin tocar los datos de cada
nivel, el bloque `<variantes-nivel>` de index.html (función `variarNivel` y tabla `VARIANTES_NIVEL`, aplicada justo después de
`LEVELS`) voltea la torre (espejo) y corre el hueco con su puente a otro lugar en varios pisos; lo que está en ese piso se
estira o encoge con él y los 150 u de cada orilla no se mueven. Los valores los eligió
`herramientas/niveles_variados/elegir_variantes.js`, que solo acepta una variante si `geometria_torres.js` (o
`geometria_jardin6.js`) sube la torre con la física del juego, si nada interactivo queda apretado y si el dibujo no es igual al
de otro nivel. Ninguno de los 74 niveles repite islas. En el Cap. IV solo 4 de 9 pisos se pueden mover (rayos de las estatuas y
el hongo del suelo), así que esos niveles siguen pareciéndose en la forma de torre. No probado en celular.

### 4-7 a 4-12 y 5-7 a 5-12 rehechos a mano con forma propia (16 dic 2026)
Yesli eligió rehacerlos ("Sí, rehazlos") porque con las variantes seguían teniendo la misma torre de pisos de lado a lado. Cada
uno tiene ahora su receta de subidas en `herramientas/niveles_variados/rehacer_torres.js` (RECETAS): escaleras de repisas en
diagonal con rellano y hongo, repisas que suben de vuelta por encima del piso, chimeneas en zigzag, terrazas de ramas, pisos en
tres brazos con dos puentes y repisas que se desmoronan. Por ejemplo 4-7 «La escalinata», 4-9 «Las chimeneas», 5-7 «La espiral
del telar», 5-12 «El gran bastidor». El script arma los pisos, las compuertas, la cima (J, gran grieta, K y la repisa secreta),
los 8 puentes, y reparte palancas, minijuegos (cada uno detrás de su compuerta), ardillas, búhos, carretes, espinas, monedas, 22
hojas y faroles; solo acepta un nivel si `geometria_torres.js` lo sube entero con la física del juego. Con `--escribir` cambia en
index.html de cada LEVEL_… lo que va de `spawn:` a `lanterns:` (los minijuegos solo cambian x e y; nombre, misión y frutas
igual). Esos 12 ya no están en `VARIANTES_NIVEL` ni en `elegir_variantes.js`. Solo usa el arte de cada capítulo (ramas y
repisas de su kit). Ningún nivel de torre repite islas. No probado en celular.

### Historia del Capítulo VI «Jardines bordados» (17 dic 2026, rama capitulo-5)
Entrada (5 escenas, la primera vez que se entra al Cap. VI desde la Tierra del Tapiz, con `conHistoria`) y final (6 escenas, al ganar
el 6-12 la primera vez, `verHistoria('6fin')`). Guion aprobado por Yesli. Fondos de Yesli: el jardín flotante y las ruinas del
jardín, cada uno gris y florecido (`preparar_fondos_cap6.py`). Detalle en `herramientas/historia/LEEME.md`; prueba `node herramientas/pruebas/historia_cap6.js`.
No probado en celular.

### Adornos en los niveles de los Capítulos II a VI (17 dic 2026, rama capitulo-5)
Los 60 niveles de los Caps. II a VI tenían `deco: []`. Ahora llevan 406 adornos, cada uno del arte de Yesli de SU capítulo:
II molinete y flor del kit de cada árbol; III y IV la antorcha y la columna rota de su kit; V el farol que cuelga bajo los
banderines (se mece) y el carrete; VI la mata y las tres flores del jardín. No se usan piezas que en el juego son algo (hongo
saltarín, farol que se enciende, espinas, tronco colgante, flor cerrada, telaraña, espiral de viento). Van detrás de las islas
y de Lumi, sin física, y nunca junto a la puerta, un minijuego, un corazón, un carrete, una compuerta, una palanca, espinas,
un hongo, una estatua o una criatura. Los pone `node herramientas/niveles_variados/decorar_niveles.js --escribir` (siempre
igual; se puede volver a correr) y los revisa `node herramientas/pruebas/decoracion_caps.js`. Cada adorno lleva `piso` para
que `variarNivel()` lo corra con su isla. El Cap. II lleva pocos (1 a 4 por nivel) porque sus niveles son angostos y están
llenos. No probado en celular.
### Un obstáculo propio para cada capítulo, de 3-6 a 5-12 (17 dic 2026, rama capitulo-5)
Pedido de Yesli: «Variar los obstáculos». Los 31 niveles de 3-6 a 5-12 usaban los mismos 7 obstáculos. Cada capítulo recibe
uno suyo, con una mecánica que ya existía y con SU arte (nada nuevo, ningún personaje nuevo):
- **Cap. III, péndulos de piedra:** el bloque de piedra (`a/ruinas/bloque`) colgado de un hilo dorado sobre un puente de
  cuerda (en el 3-6, sobre el hueco que se salta). Se mece y hiere; desde la orilla nunca alcanza a Lumi y cada pasada deja
  ~1,3 s libres para cruzar (el puente se cruza en 0,83 s). 1 en el 3-6, 2 del 3-7 al 3-9, 3 del 3-10 al 3-12.
- **Cap. IV, corrientes de nubes:** la columna de aire del Cap. II, pero suben las nubecitas de la Fisura (`a/fisura/polvo`)
  y el brillo es lila. Ocupan el sitio de la mitad de los hongos saltarines de cada nivel y suben al mismo piso que ellos;
  la otra mitad de los hongos sigue igual.
- **Cap. V, ráfagas de retazos:** el viento que cambia de lado del Cap. II, con los retazos del Tejido (`a/tejido/polvo`), en
  2 o 3 pisos del medio de la torre (nunca en el piso de salida ni en el de la puerta). Más suave en el suelo (12) para que no
  tumbe a Lumi de una repisa.
Están en el bloque `<obstaculos-capitulo>` de index.html (tabla `OBSTACULOS_CAP`, con coordenadas que ya llevan la variante
del nivel; `ponerObstaculos()` los agrega al cargar). Los elige `node herramientas/niveles_variados/obstaculos_capitulos.js
--escribir` (siempre igual; cada corriente se prueba con geometria_torres.js antes de ponerla) y los revisan
`node herramientas/pruebas/obstaculos_capitulos.js` y `geometria_torres.js` (que ahora también sube por las corrientes y
comprueba que no dejan saltarse una compuerta). Nube avisa la primera vez con su propio texto. No probado en celular.

## Memoria y arreglos pequeños (17 dic 2026, rama capitulo-5)
Revisión completa del código pedida por Yesli. Lo primero que eligió arreglar: la memoria y los errores pequeños.

- **Arte bajo demanda** (bloque `const Arte` en `index.html`, antes de las escenas). Antes, al abrir, el juego subía a la
  memoria de video todo el arte de los 8 capítulos (unas 1.800 imágenes, ~470 MB sin comprimir). Ahora Boot solo las
  carga; cada imagen `a/…` se sube la primera vez que el juego la pide, y las grandes (1 MB o más: fondos, mapas, tableros)
  se sueltan 1,5 s después de cambiar de pantalla si la pantalla nueva no las usó. Si vuelven a hacer falta, se suben solas.
  No se sueltan las de personajes ni las de una animación. El resto del código no cambió: sigue preguntando
  `textures.exists('a/…')` igual. Prueba: `herramientas/pruebas/arte_bajo_demanda.js`.
- **App Android**: `app_android/preparar_www.js` ahora copia también `assets/menus/mapa_video.mp4` (sin él, el mapa del
  mundo no se movía en la app).
- **Traducción**: las 21 misiones del Cap. VI (orugas, flores dormidas, enredaderas, abejas de botón) ya están en inglés y
  portugués.
- **Pruebas al día**: `enemigos_cap3_5.js` conoce las orugas del Cap. VI; `movimiento_aprendiz.js`, `pistas_minijuegos.js`
  y `variedad_minijuegos.js` encuentran solas el `index.html`; `panel_prueba_android.js` (es del teléfono, no de node) ya no
  falla al correr la carpeta. Toda la carpeta de pruebas pasa.
- Sin probar en un teléfono: cuánto baja la memoria de verdad hay que medirlo allí.

## Música del juego (17 dic 2026, rama capitulo-5)
Pedido de Yesli: «hagamos la música, quiero una melodía de piano en el principio». Todo hecho con código (`Musica` en
index.html, junto a `Sfx`): sin archivos de audio, gratis, y no pesa en la descarga.
- **Portada y menús** (Título, Opciones, Mundos, Galería, Tienda, Tierra Vecina): vals de piano original en 3/4.
- **Cada capítulo** suena en su mapa y en sus niveles: I cajita de música, II flauta y arpa del bosque, III marimba en
  menor, IV celesta de nubes, V piano y arpa de cristal, VI flauta del jardín. VII y VIII usan la del VI por ahora.
- Volumen = Ajustes › Música (cambia al momento); «Sonido: no» la apaga; se calla en las historias (tienen su cajita)
  y cuando el teléfono deja el juego; arranca con el primer toque (regla de los navegadores).
- Para cambiar una melodía: editar `Musica.TEMAS` (notas «A4:1.5», compases con «|», un acorde por compás).
- Prueba: `node herramientas/pruebas/musica.js` (compases completos, volumen, silencio en historias y segundo plano).
- Sin probar en teléfono.
- 17 dic, 3 PM: Yesli pidió cambiar el piano de la portada («pásame varias melodías de piano y yo te digo cuál»).
  Sonido de piano mejorado (cuerda que se oscurece al sonar) y 4 melodías nuevas en `Musica.TEMAS` (piano1 «Canción de
  cuna del taller», piano2 «Vals de las estrellas», piano3 «Nana de la luna», piano4 «Hilo dorado»). La portada sigue
  con la de antes hasta que ella elija; en la página de prueba están en «Escuchar las melodías».
- 17 dic, 3:13 PM: le parecieron «tristes y feas»; pidió «otras melodías, dulces y no tristes», sin piano. Se quitaron
  piano1–4. Se grabaron 5 melodías con sonidos de instrumentos de verdad (herramientas/musica) y a las 3:19 PM escogió
  las 5. Ahora suenan en el juego desde `assets/musica/` (`Musica.GRABADAS`):
  - Portada y menús: «Cajita del taller» (cajita de música, arpa y cuerdas).
  - Cap. I y V: «Hilo de estrellas» (ocarina, pizzicato y campanitas).
  - Cap. II: «Paseo de Lumi» (flauta, pizzicato y campanitas).
  - Cap. III: «Cajita del taller».
  - Cap. IV: «Nubes de algodón» (celesta, arpa y cuerdas, en 3/4).
  - Cap. VI, VII y VIII: «Jardín de botones» (kalimba y marimba, en 6/8).
  Suenan con `<audio>` (no se decodifican enteras, para no gastar ~26 MB por canción en Android), con fundido de 0,9 s
  al cambiar, siguen Ajustes › Música y «Sonido», se pausan en historias y en segundo plano, y si un archivo no carga
  suena la música hecha con código. Las 5 pesan ~4,5 MB en total (MP3 a 112 kbps) y van al APK (preparar_www.js).
  Prueba: herramientas/pruebas/musica.js. Sin probar en teléfono.
- 18 dic: Yesli pidió 3 melodías más («sí hágalas») para los capítulos que repetían. Desde entonces:
  Cap. III «Engranajes de colores» (xilófono y marimba), Cap. VII «Río de cintas» (flauta dulce y arpa, en 6/8),
  Cap. VIII «Nieve de algodón» (vibráfono y celesta, en 3/4). Las otras 5 siguen igual (Caps. I y V comparten
  «Hilo de estrellas»). Son 8 archivos, ~7,2 MB en total.
- 18 dic, 4 PM: «Hilo de estrellas» no les gustó a Yesli ni a gente cercana. Tras dos tandas de 3 melodías nuevas
  escogió «Lazos de colores» (cajita de música y marimba, en 6/8), que ahora suena en los Caps. I y V. Se quitó
  `hilo_de_estrellas.mp3`. Hecha con `herramientas/musica/componer_fluidsynth.mjs` (FluidSynth + banco FluidR3_GM).
  Sin probar en teléfono.

## Guardado seguro (18 dic 2026, rama capitulo-5)
Yesli dijo «Dale» al guardado seguro (para no perder el avance). Antes el avance estaba en un solo lugar
(`localStorage`, clave `costuras_save_v1`). Ahora (`Save` en index.html):
- Cada guardado se escribe dos veces: primero `costuras_save_v1_copia` y luego el principal. Cada guardado lleva un
  número (`_n`); al abrir se usa el más nuevo de los dos que esté entero. Si el celular se apaga o se queda sin espacio
  a mitad de un guardado, el avance no se pierde.
- Una tercera copia va a IndexedDB (`costuras_respaldo`), ~1 s después de cada guardado. Si en `localStorage` no
  queda nada, al abrir se recupera de ahí (Boot espera como mucho 0,8 s) y se vuelve a guardar en los dos lugares.
- Se pide al navegador guardado persistente (`navigator.storage.persist`), para que no lo borre por falta de espacio.
- App Android: la copia de seguridad de Google del celular ahora guarda solo el avance (vista web: Local Storage e
  IndexedDB) y las preferencias, no las cachés, para no pasar el límite de 25 MB. Así, al pasar a un celular nuevo con la
  misma cuenta de Google, el avance debería llegar. Reglas: `app_android/android/app/src/main/res/xml/respaldo_reglas.xml`
  (Android 12+) y `respaldo_viejo.xml` (7 a 11), puestas en AndroidManifest.xml.
- Ajustes › «Guardar en la nube» sigue sin cuenta; su aviso ahora dice que el avance ya se guarda con copia.
- Prueba: herramientas/pruebas/guardado.js. Sin probar en teléfono; la copia de Google solo se puede probar con un
  celular de verdad (o `adb shell bmgr backupnow com.estrellaerrante.costurasdelcielo`).
- No se hizo un «código para pasar el avance» a mano: sin servidor, cualquiera podría copiarlo y regalar diamantes.

## Guardado en la nube con Supabase (21 dic 2026, rama guardado-nube)
Yesli pidió «conectemos el subase» y eligió «Código y proyecto nuevo».
- Proyecto de Supabase **costuras-del-cielo** (organización nexavacio, plan gratis), aparte del de Nexavacío.
  Dirección y clave pública en `NUBE_CONFIG` (index.html). La clave «publishable» es pública a propósito; la «secret» NUNCA va en el juego.
- Cada jugador entra con una cuenta **anónima** (sin correo ni datos personales). Tablas, reglas (RLS) y funciones en
  `herramientas/nube/tablas.sql` (ya corrido en el proyecto; se puede volver a correr en el SQL Editor sin romper nada).
- El celular sigue siendo lo principal (Save). `Nube` (index.html, después de Save) trae la copia de la nube al abrir (espera
  como mucho 2 s), la mezcla con la del celular (`Nube.fusionar`: junta niveles, estrellas, secretos y compras; monedas y
  diamantes salen de la copia más nueva; una partida eliminada no revive) y sube ~15 s después de cada guardado y al salir.
- Opciones → «Guardar en la nube» (prendido por defecto; el jugador lo puede apagar). Tocar el texto o el «?» abre el panel
  con el **código de rescate** (12 letras, ej. ABCD-EFGH-JKMN) y «Usar un código» para traer el avance en un celular nuevo.
  El código se guarda cifrado en la nube; máximo 8 intentos por hora.
- Los diamantes viven en el celular como siempre: la nube no los hace más seguros que el guardado del celular.
- Prueba: `node herramientas/pruebas/nube.js`. El proyecto gratis se pausa tras una semana sin uso; se prende en el panel de Supabase.

## El Cubo de Hilos (20 dic 2026, rama capitulo-5)

Yesli mandó la captura de un juego de flechas sobre un cubo («Este juego también lo quiero que lo pongas») y eligió
«Minijuego en Costuras». Es la misma idea con nuestro dibujo, sin copiar el aspecto de ese juego: un cubo de fieltro rosado,
turquesa y crema con costuras doradas, visto de esquina. Cada hilo termina en una aguja; al tocarlo sale de la tela hacia donde
apunta si nada le cierra el paso (otro hilo o su propio cuerpo). Si está trabado, tiembla y avisa. ◀ ▶ o deslizar el dedo de lado
giran el cubo para ver los otros lados (5 caras: 4 lados y la tapa). Pista de Nube: saca un hilo libre y gira el cubo si hace
falta. No se puede saltar. Todo dibujado por código (no necesita imágenes nuevas).

- Dónde: 6-3 (4×4), 6-6 (4×4), 6-9 (5×5) y 6-12 (5×5, el más difícil), con su tarea en la misión de cada nivel.
- Código: funciones puras en `// CUBO-INICIO … // CUBO-FIN`, el minijuego en `miniCubo(M)`, tipo `cubo` en `MINI_TAPIZ`.
- Prueba: `node herramientas/pruebas/minijuego_cubo_cap6.js`. Sin probar en teléfono.
- Traducciones: 9 frases nuevas en `herramientas/idiomas/traducciones.tsv`. También se pasaron a la tabla 21 frases del
  Cap. VI que estaban en el juego pero faltaban en la tabla (si no, volver a correr `aplicar_idiomas.py` las borraba).

## Sonidos grabados (21 dic 2026, rama capitulo-5)

Yesli escuchó los 49 sonidos de `herramientas/sonidos` y eligió (21 dic, 8:48 AM): Saltar 2, Botones 3, Error 2, Coser 2,
Monedas 2, Hojas y secretos 1, Diamantes 2, Corazones y pociones 2, Golpes 1, Remendar 2, Cofres 2, Minijuego resuelto 2,
Nivel completo 2, Caerse 1, Rebotes 1, Abejas/viento/agua (las 3), Cubo de hilos 2, Historias y menús 2. No eligió de
«Puerta dorada»: al cruzar la puerta suena «Nivel completo». Del cubo eligió solo el 2 (hilo trabado); sacar un hilo y girar
siguen con su tono de antes. De menús, solo el 2 (abrir): suena al abrir un minijuego.

- Archivos: `assets/sonidos/*.mp3` (20, unos 380 KB), copiados al APK por `app_android/preparar_www.js`.
- Código: `Sfx.play()` en index.html (WebAudio, se bajan al primer toque); los métodos de siempre (jump, click, error, stitch,
  collect, win, respawn, bloom, tap) ahora tocan el grabado y, si no ha llegado, el pitido de antes. Nuevos: moneda, hoja,
  diamante, pocion, golpe, remendar, cofre, minijuego, rebote, abeja, viento, gota, trabado, menu.
- Dónde suena cada uno: misión completa y regalos = cofre; compras con diamantes = diamante; ráfagas y corrientes = viento;
  subir a una abeja = zumbido; manchar en Los Charcos de Tinta = gota.
- Prueba: `node herramientas/pruebas/sonidos.js`. Sin probar en teléfono.

### Sonidos, tanda 2 (21 dic 2026)
Yesli pidió sonidos para lo que todavía pitaba y, al ver la tanda 2, dijo «escoge cualquier sonido» (11:32 AM). Escogí yo uno
por momento: aguja (Silbido de aguja), golpear criaturas (Golpe en la tela), criatura enojada (Gruñido de fagot), tijeras
(Clic de tijeras y Corte con brillo), proyectiles (Bolita que sale y Silbido que pasa, también el rayo de la estatua), jefe
(Timbales y metales, Trompetita de aviso, Campanada al golpearlo, Cristal en el escudo, Orquesta al vencerlo), plataformas
(Crujido al temblar, Hilo que se rompe al caer), bloques (Polvo y Golpe sordo al aplastar), reloj (Tic, Campanita de aviso,
Cucú al acabarse), el cielo se descose (Tambores de alerta), compuertas y palancas (Cremallera corta y Madera), cremallera
(Bajar por la cremallera), telar (Cuerda de arpa que sube de tono), estrellas al ganar (Campanita), cubo (Hilo que sube con
arpa, Girar con clic de madera), fuelle (Ráfaga de viento), botón rebotador (Resorte), lianas (Fichita de madera).
Dentro de los minijuegos, todos los toques de pieza suenan a «Botón de tela» afinado según el tono de antes, y los errores a
«Cuerda apagada» (Sfx.enMini). En total 50 archivos en assets/sonidos (unos 660 KB). Prueba: herramientas/pruebas/sonidos.js.
Sin probar en teléfono.

## Primer mundo publicado en main, segundo mundo escondido (21 dic 2026)
Yesli pidió montar el juego sin el segundo mundo («No el segundo mundo no eso está en fase de prueba»). Main trae todo lo de
`capitulo-5` (Caps. I-V decorados, obstáculos de III-V, 8 melodías con «Lazos de colores», sonidos grabados, guardado seguro,
mapas de carpas del Cap. I y de costura del Cap. III), pero la Tierra del Tapiz queda apagada con `TAPIZ_PUBLICADO` en index.html:
- no se carga el arte del Tapiz (`ARTE_TAPIZ`: mapa de 8 capítulos, `tapiz/`, kit del 6-1, mapa del Cap. VI), así que sale el
  mapa del mundo de costura de siempre;
- después del duelo del Cap. V se ve «5fin2» y nada más (sin llegada ni letrero «Tierra del Tapiz»);
- el Cap. VI no se abre ni con `?nivel=6-x`.
La página de prueba la prende con `window.TAPIZ_PRUEBA = true` antes del juego (o `?tapiz=1`). Para publicar el segundo mundo:
poner `TAPIZ_PUBLICADO` en true. El guardado usa la misma clave de siempre (`costuras_save_v1`): el avance de los probadores sigue.
App Android: versionCode 11, versionName 1.1.0. GitHub Pages ahora copia también la música, los sonidos y el video del mapa.

## Sin música de fondo (21 dic 2026)
A Yesli no le gustó la música de fondo («son estresantes») y eligió «Quitarla». `Musica.ENCENDIDA` está en false: no suena
música en la portada, los mapas ni los niveles; los efectos de sonido siguen. Los mp3 se quedan en `assets/musica/` por si se
vuelve a encender (true) con canciones que ella escoja.

## Taller sin capuchas y personajes con habilidad (21-22 dic 2026)
Yesli no quiso capuchas («mejor capuchas no y colocamos los personajes … con su abilidaddes»). El Taller de Nube tiene
Personajes, Agujas y Tienda; quien llevaba una capucha vuelve a la Lumi Clásica (`sinCapuchaVieja`). Cada personaje tiene una
habilidad (`HABILIDADES` junto a `PERSONAJES` en index.html; lista aprobada por ella el 21 dic), escrita en su tarjeta y dicha por
Nube la primera vez que juegas con él: Noct alumbra más de noche, Rexy pega más fuerte, Ámbar atrae monedas y hojas, Lía empieza
cada nivel con una poción, Coral salta más alto, Bruma cae despacio, Mimo hace que las criaturas tarden más en atacar, Nieve tiene
un corazón extra, Kiro da doble salto, Astro ve brillar los secretos, Brasa quema con la aguja y Dino corre más rápido. Lumi no
tiene habilidad extra. Prueba: `node herramientas/pruebas/habilidades.js`. App Android: versionCode 12, versionName 1.2.0.

## Nubes que se mueven y compras sin multiplicación (22 dic 2026) · versión 1.3.0
- **Nubes del mapa principal** (Yesli: «quiero que las nubes se muevan del mapa»): las 5 nubes sueltas del cielo se recortan de
  su dibujo con `herramientas/menus/preparar_nubes_mapa.py` (`assets/menus/mapa_p_nube1..5` y su `_fondo`) y en
  `animarMapaPrincipal()` se corren despacio hacia el borde que tocan y vuelven; las estrellas 3 y 4 se corren con su nube.
  La nube detrás de las ruinas y las del fondo de abajo quedan quietas (están metidas detrás de las islas). Prueba:
  `node herramientas/pruebas/mapas_animados.js`.
- **Compras sin multiplicación** (Yesli: «quítale eso porque sale esa multiplicación»): `comprarFlujo` abre directo la compra
  de Google Play, que ya pide confirmar con la cuenta. Un doble toque no abre dos compras. Después Yesli pidió «quita si hay en
  algún lado que debe de hacerlo un adulto»: «Enviar opinión» abre el correo directo (sin «(adultos)» ni multiplicación), la
  función `puertaPadres` ya no existe y se sacaron de traducciones.tsv las frases de adultos que no se usaban.
  Prueba: `node herramientas/pruebas/compras_sin_multiplicacion.js`.
- App Android: versionCode 13, versionName 1.3.0 (lleva también los pagos de Google Play y los anuncios de AdMob).

## Capítulo VII «Ríos de cinta» (26 dic 2026)
Yesli pidió el arte a su ChatGPT («Pídelo a ChatGPT») y aprobó los dibujos («Me gustan, ármalo»).
- 12 niveles `rio7_1`…`rio7_12` armados en el juego por `nivelRio7()` (index.html, junto a `CAP7`): los recorridos del Cap. VI,
  ya probados, en espejo (el 7-3 como está dibujado, porque el 6-3 ya se juega en espejo), con sus nombres, sus piezas (orillas de
  lavanda, lotos dormidos que se cosen y lanzan, cintas que se trepan, peces de fieltro que cruzan el río, cangrejos grises),
  otras semillas en los minijuegos (menos el Cubo) y el reloj un 5 % más largo.
- Se abre al ganar el 6-12 (`cap7Abierto()`; la página de prueba lo abre de una vez). En la Tierra del Tapiz el letrero del VII
  dice «Después del VI» hasta entonces. Mapa propio (`capitulo7`, `MAPA_CAP7`).
- Música: sigue `rio_de_cintas` (hecha por código, de antes) hasta que Yesli escoja una de Pixabay.
- Pruebas: `node herramientas/pruebas/geometria_rio7.js` (orillas, saltos, lotos, cintas, peces y misión, sin navegador).
  Con navegador, un robot ganó los 12 sin errores (cada minijuego resuelto o saltado, Lumi llevada a la puerta). Sin probar en teléfono.

# Historia del Capítulo I · «El Lienzo Inicial»

Capa HTML encima del juego (no es una escena de Phaser). Se ve sola la primera vez que se empieza una partida nueva
(`nuevaPartida`) o se entra al Capítulo I desde el mapa (`caerAlCapitulo`), y se puede volver a ver con el botón
**Historia** de la pantalla del capítulo. Que ya se vio queda en `Save.data.historias[1]` (se borra con «Empezar de nuevo»).

## Archivos
| Archivo | Qué es |
|---|---|
| `historia.js` | El módulo: escenas, coreografía, sonido, transición, texto. **Se edita aquí, no en index.html.** |
| `aplicar_historia.py` | Mete `historia.js` en `index.html` (bloque `<!-- HISTORIA -->`) con las letras incrustadas. |
| `recortar_personajes.py` | Quita el fondo magenta de los dibujos de Yesli → `assets/historia/*.webp` (520 px de alto). |
| `letras/` | Nunito 700 (texto) y Fredoka 600 (títulos), licencia OFL. |
| `fuentes/` | Originales de Yesli: la historia v5 aprobada, la hoja con las 3 poses de «alguien» y, en `chatgpt/`, las 2 imágenes anchas. |
| `assets/historia/` | 6 fondos (720 × 1280), 2 tomas anchas (1672 × 941: `cap1_corte`, `cap1_lumi_mundos`) y 14 personajes recortados. |

Después de cambiar algo: `python3 -I herramientas/historia/aplicar_historia.py` y, si cambian dibujos,
`python3 -I herramientas/empaquetar_assets.py`. Los textos nuevos van en `herramientas/idiomas/traducciones.tsv`
(`python3 -I herramientas/idiomas/aplicar_idiomas.py`).

## Guion (aprobado por Yesli el 11 dic 2026) y animación de cada escena
Tiempos en milisegundos desde que empieza la escena. Coordenadas en px de la imagen de 720 × 1280.

| # | Fondo | Quién habla | Animación |
|---|---|---|---|
| 1 | cap1_1 cielo de colores | — | 5 hilos dorados se cosen solos con aguja (desde 600, uno cada 700); al cerrarse cada uno, un moño brilla; estrellas titilan. |
| 2 | cap1_2 noche gris | — | La nubecita duerme. **Alguien** entra por la derecha (0–900, pose *llega*) y recorre 7 puntos de corte (desde 1500, uno cada 1050): en cada uno se queda 380 ms con la pose *corta* (las tijeras laten), el hilo se revienta con chispas y la cámara tiembla. El color de la escena 1 se borra de arriba abajo (velo). Sale por la izquierda (hasta ~9750). Música triste. |
| 3 | **toma** cap1_corte, luego cap1_2 (más cerca) | — | Toma ancha (0–7000): las tijeras cortan el hilo (chispa y sonido a los 1000) y la cámara pasa despacio hasta el que huye con el saco (paneo 1700–5300, viento a los 3200); se desvanece 6200–7000. Después, como antes: de 7 islas suben los carretes dorados y salen volando a todas partes (desde 900, uno cada 260, 1700 cada vuelo). **Alguien** corre con el saco (pose *huye*, trotecito) de abajo a la izquierda hacia arriba a la derecha (600–6400) y se desvanece. El cielo pierde brillo y color. Música triste. |
| 4 | cap1_3 cuarto | — | Amanece (0–2500). Lumi bosteza y a los 2900 se sienta feliz con un rebote; Nube entra por la ventana a los 3600. |
| 5 | cap1_4 puente | Tilo | Tilo llega corriendo (250–1500) y señala; Lumi escucha; Nube preocupada flota. Viento con hojas y astillas del puente. |
| 6 | cap1_4 (de cerca) | Lumi | Lumi escucha y, al empezar a hablar, salta asombrada y decidida con chispas; Nube feliz aparece. |
| 7 | cap1_5 carrete | — | El carrete brilla con rayos que giran; Lumi asombrada, Tilo lo señala, Nube feliz. |
| 8 | cap1_6 islas | Nube | Lumi de espaldas con la aguja; Nube habla; las islas se encienden una a una (desde 700, cada 450) y la aguja cose el camino. **Cierre** (al tocar después del texto): el panel se va y aparece la toma cap1_lumi_mundos (0–800), Lumi de espaldas y la cámara pasa a las islas separadas de noche (paneo 1700–5300, notas a los 800, brillo a los 4300); a los 6400 sale el título encima. Tocar durante el cierre va directo al título. |
| — | Título | — | Cinta «CAPÍTULO I», «El Lienzo Inicial» y botón «¡A coser!». |

**Tomas anchas** (`TOMA_CORTE` abre la escena 3; `TOMA_MUNDOS` es el cierre de la escena 8, porque es de noche — decisión de Yesli): la imagen va arriba a 480 px de alto (de 640 de pantalla), con el borde
de abajo difuminado sobre la escena, para que el panel del texto no la tape. Quieta 0–1700 (la tela de la transición tapa los primeros ~560 ms) → paneo con ease 1700–5300 (de `de` a `a`,
en px de pantalla) con acercamiento de 1 a 1,06 → quieta → se desvanece en los últimos 800 ms. El reloj de la escena de siempre
empieza cuando la toma termina (los tiempos de la tabla para esas escenas cuentan desde ahí). El texto sale encima de la toma.

Entre escenas (Yesli, 13 dic, opción E): una escena se funde en la otra (opacidad 0,95 s) mientras suben chispitas doradas (1300 ms).
La tela de lienzo con la estrella de antes queda en `costuraTela()`, sin usar.
Todos los personajes respiran (escala ±1,8 %, ciclo de 2,6 s) y saltan 28 px al hablar.

## «Alguien» (sin nombre)
Dibujos de Yesli (3 poses en una hoja, fondo magenta): `alguien_llega` (de pie con las tijeras doradas),
`alguien_corta` (cortando un hilo dorado), `alguien_huye` (corriendo con el saco de carretes).
Se muestran a 280 px de alto (en la imagen de 720) con un leve brillo morado alrededor.
Si alguna imagen faltara, se dibuja una sombra con capucha y tijeras hecha con código (`sombra()` en historia.js).

## Capítulo III · «Ruinas del Cielo» (13 dic 2026)
Guion de Claude (12 dic, Yesli no lo cambió) con la idea de Yesli de la **rasgadura** (13 dic: «por la rasgadura de los mundos se está
absorbiendo todo, por eso hay que volver a coser»). Se ve la primera vez que se entra al Cap. III (`HISTORIAS[3]`, 5 escenas) y al ganar
el 3-12 (`HISTORIAS['3fin']`, 4 escenas). Coreografía en `DIRIGE3` y `DIRIGE3F`; prueba: `node herramientas/pruebas/historia_cap3.js`.

Imágenes de Yesli (ChatGPT, fondo verde) en `fuentes/cap3`:
| Pieza | Fuente | Cómo se preparó |
|---|---|---|
| `cap3_ruinas.jpg` (853 × 1280) | `ruinas_fondo.png` | `preparar_fondos_cap3.py` (solo se escala) |
| `cap3_ruinas_gris.jpg` | la misma | sin color, más oscura y con los faroles apagados (`preparar_fondos_cap3.py`) |
| `cap3_mapa.webp` (720 de alto) | `mapa_rasgadura.png` | `ALTO=720 recortar_verde.py … 4 4 1250 1250 cap3_mapa` |
| `cap3_puerta.webp` (640) | `puerta_estrella.png` | `ALTO=640 recortar_verde.py … 4 4 1250 1250 cap3_puerta` |
| `cap3_alguien_torre.webp` (960) | `encapuchado_torre.png` → `encapuchado_torre_gris.png` | el carrete salió dorado y se pasó a gris (es el hilo gris que roba); `ALTO=960 recortar_verde.py … 4 4 1020 1536 cap3_alguien_torre abajo` |
| `cap3_eryndor_miedo.webp` (520) | `eryndor_preocupado.png` | Eryndor preocupado (13 dic), para la escena 9; `recortar_verde.py … 4 4 1226 1275 cap3_eryndor_miedo` |

| # | Fondo | Quién habla | Animación |
|---|---|---|---|
| 1 | ruinas grises | Nube | La grulla con Lumi y Nube llega volando (300–6300, se hace pequeña hacia las ruinas); ráfagas; polvo de piedra que cae; los faroles casi apagados titilan. |
| 2 | ruinas grises (de cerca) | Eryndor | Eryndor entra volando (200–1600); al hablar, un hilo dorado viejo se dibuja en los arcos y se apaga (4,2 s). |
| 3 | ruinas grises borrosas | Nube | La puerta sube y aparece (200–1300); al hablar, la estrella de 8 puntas late con luz dorada; Nube la señala. |
| 4 | ruinas de noche | ??? | El encapuchado en la torre aparece (400–2000), la capa ondea; su emblema brilla apenas; hebras grises se escapan del carrete; viento. |
| 5 | ruinas grises (la torre) | Lumi | Lumi de espaldas con la aguja; al hablar salta decidida con chispas; la torre más alta «llama» (brilla más); Nube la anima. |
| 6 | ruinas, de gris a color | — | El hilo dorado cose del farol de la izquierda a la torre (900–5900) con la aguja; cada farol y ventana se enciende al llegar el hilo; el gris se va; luciérnagas. |
| 7 | ruinas oscuras + mapa | Lumi | El mapa aparece (200–1200) y desde los 1000 la rasgadura se traga pedacitos de piedra y chispas. Lumi, de espaldas, mira el mapa; al susto (texto + 700, mínimo 2200) se voltea con la pose de asombro, salta hacia atrás, la cámara se sacude y queda temblando; Nube preocupada tiembla con gotitas de sudor; viento que va hacia la rasgadura. (Yesli, 13 dic: que se vean asustados y que Lumi vea el mapa.) |
| 8 | igual, más oscuro | Nube | «¿Y si también se traga nuestra aldea?»: Lumi (escucha) y Nube tiemblan, la cámara se sacude cada 2,6 s, el remolino tira más. |
| 9 | mapa de cerca | Eryndor preocupado | Eryndor entra volando desde arriba a la izquierda (150–1450 ms, aleteo) y queda flotando con un temblor; Lumi y Nube siguen temblando; el remolino tira cada vez más; al final del texto un hilo dorado con la aguja va hacia la rasgadura. |
| — | Título | — | Cinta «CAPÍTULO III», «¡Ruinas cosidas!» y «Continuar». |

Botón **Historia** del mapa del Cap. III: en (37, 360), entre los niveles 8 y 3 (en (37, 304) tocaba el nivel 8).

## Capítulo IV · «La Fisura» (13 dic 2026)
Guion de Claude (13 dic); Yesli dijo «Sigamos con el 4» e hizo sus 4 imágenes. Se ve la primera vez que se entra al Cap. IV
(`HISTORIAS[4]`, 5 escenas) y al ganar el 4-12 (`HISTORIAS['4fin']`, 4 escenas). Coreografía en `DIRIGE4` y `DIRIGE4F` (con `GRIETA4`,
el camino de la grieta de abajo hacia arriba, `grieta4()` y `puntadas4()`); prueba: `node herramientas/pruebas/historia_cap4.js`.

Imágenes de Yesli (ChatGPT, fondo verde) en `fuentes/cap4`:
| Pieza | Fuente | Cómo se preparó |
|---|---|---|
| `cap4_fisura_gris.jpg` (752 × 1280) | `assets/arboles/kit_4_1_fondo.jpg` (el fondo de sus niveles) | `preparar_fondos_cap4.py`: casi sin color y más oscuro, la grieta rosa queda |
| `cap4_fisura_cosida.jpg` (752 × 1280) | `fisura_cosida.png` | `preparar_fondos_cap4.py` (solo se escala; coincide con el fondo de arriba) |
| `cap4_alguien_corta.webp` (900) | `encapuchado_corta.png` | `ALTO=900 recortar_verde.py … 0 0 1024 1536 cap4_alguien_corta`; las puntas del hilo dorado se desvanecen (12 % de cada lado) |
| `cap4_alguien_rasgada.webp` (760) | `encapuchado_capucha_rasgada.png` | `ALTO=760 recortar_verde.py … 0 0 1199 1312 cap4_alguien_rasgada abajo` |
| `cap4_dedal.webp` (420) | `dedal_tejedores.png` | `ALTO=420 recortar_verde.py … 4 4 1195 1308 cap4_dedal` (su estrella salió de 7 puntas; Yesli puede mandar otra) |

| # | Fondo | Quién habla | Animación |
|---|---|---|---|
| 1 | fisura gris | Nube | Lumi de espaldas con la aguja y Nube preocupada aparecen; la grieta rosa late y pedacitos lilas entran a ella desde los lados. |
| 2 | fisura gris (de cerca) | Eryndor preocupado | Eryndor entra volando (150–1450); al hablar (texto + 1200, mínimo 2800) la grieta se abre más y la cámara se sacude. |
| 3 | fisura oscura | ??? | El encapuchado sale de la sombra (300–1800), ojos dorados; chispas en la tijera; al cortar (texto + 900, mínimo 2600) ris-ras, estallido de chispas y hebras grises, la cámara se sacude. |
| 4 | fisura borrosa | Nube | El dedal cae girando (400–1100), rebota y su estrella brilla (desde 1900); Lumi asombrada, Nube pregunta. |
| 5 | fisura gris | Lumi | Lumi decide (salto con chispas); la primera puntada dorada entra por abajo de la grieta con la aguja; Nube la anima. |
| 6 | fisura, de gris a cosida | — | La aguja cose la grieta de abajo hacia arriba (900–5900) con puntadas en cruz; el gris se va; luciérnagas. |
| 7 | cielo cosido oscuro | ??? | El encapuchado con la capucha rasgada aparece (300–1700), la capa ondea; hebras grises salen del carrete; Lumi y Nube tiemblan; un sacudón. |
| 8 | igual, borroso | Eryndor preocupado | Eryndor entra volando y tiembla; arriba, lejos, la luz dorada del Gran Telar y hebras grises que suben hacia ella. |
| 9 | cielo cosido | Lumi | Lumi decide (salto); un hilo dorado sube hacia el Gran Telar; Nube feliz. |
| — | Título | — | Cinta «CAPÍTULO IV», «¡Fisura cosida!» y «Continuar». |

Botón **Historia** del mapa del Cap. IV: en (37, 390) (en (37, 304) tocaba el nivel 7; el más cercano queda a 84 px).

## Capítulo V · «El Gran Tejido» (13 dic 2026)
Cierra la historia de los 5 capítulos (Yesli: «Sí, cerrarla así»; nada perfecto, él no se vuelve bueno). Se ve la primera vez que se
entra al Cap. V (`HISTORIAS[5]`, 5 escenas) y al ganar el 5-12: `HISTORIAS['5fin']` (16 escenas: se quita la capucha, su recuerdo
R1–R9, la oferta de Lumi, por qué ella sí puede coser —«El hilo dorado guarda su magia. Cose con quien quiere unir, no con quien
quiere romper»— y su «No»; 18 escenas), luego la batalla JUGABLE (nivel `tejido5_jefe`, `LEVEL_TEJIDO5_JEFE`; prueba
`node herramientas/pruebas/duelo_cap5.js`) y, al ganarla, `HISTORIAS['5fin2']` (8 escenas: la batalla, el tajo al telar —el fondo pasa a
`cap5_telar_roto`—, la huida con su dibujo de espaldas y la grulla de Yesli). El botón Historia del mapa repite las tres si ya se vieron.
Coreografía en `DIRIGE5`, `DIRIGE5F`, `DIRIGE5F2` (con `HILOS5`, `telar5()`, `recuerdo()`, `tejedor()` en silueta sin cara,
`ESTRELLA8`, `grulla()`, `hebras5()`, `choque5()`); prueba: `node herramientas/pruebas/historia_cap5.js`.
El recuerdo R1–R9 usa los 9 dibujos de Yesli (ChatGPT, 13 dic; prompts en la página FegfK1NCWcYUVjHapSrUrZ): `cap5_r1`…`cap5_r9`
(720 × 1280, con su marco de costura), hechos con `preparar_fondos_cap5.py` desde `fuentes/cap5/recuerdo_R1…R9.jpg`. Encima solo van
luces y partículas (`farol5()`, `titila5()`, `recuerdo()`), puestas sobre los faroles, carretes y la rasgadura de cada dibujo.

Imágenes de Yesli (ChatGPT, fondo verde) en `fuentes/cap5` (todas miran a la derecha; en la historia van con `flip` hacia Lumi):
| Pieza | Fuente | Cómo se preparó |
|---|---|---|
| `cap5_telar.jpg` (720 × 1280) | `fondo_gran_tejido.jpg` | `preparar_fondos_cap5.py` (estrella del telar ≈ (365, 50); hilos x 272–452, y 92–232) |
| `cap5_r1.jpg` … `cap5_r9.jpg` (720 × 1280) | `recuerdo_R1.jpg` … `recuerdo_R9.jpg` | `preparar_fondos_cap5.py` (solo se achican; el recuerdo de él de niño) |
| `cap5_aprendiz_capucha.webp` (830 × 900) | `H1_capucha_estrella_rota.png` | `ALTO=900 recortar_verde.py … 0 0 1199 1312 cap5_aprendiz_capucha abajo,sinverde` (busto; va como fijo, abajo) |
| `cap5_aprendiz_listo.webp` (527 × 800) | `B1_listo.png` | `ALTO=800 … 0 0 1024 1536 cap5_aprendiz_listo sinverde`; estrella a +.059 h, .68 h sobre los pies |
| `cap5_aprendiz_lanza.webp` (688 × 800) | `B3_lanza_tijeras.png` | igual; lanza 3 tijeras hacia la derecha |
| `cap5_aprendiz_ataque.webp` (512 × 800) | `B_ataque_tijera_alto.png` | igual; tijera en alto; estrella a −.063 h, .749 h |
| `cap5_aprendiz_golpe.webp` (746 × 800) | `B6_golpe.png` | `ALTO=800 … 0 0 1199 1312 cap5_aprendiz_golpe sinverde` |
| `cap5_aprendiz_cansado.webp` (709 × 700) | `B5_cansado.png` | `ALTO=700 … 0 0 1188 1324 cap5_aprendiz_cansado sinverde` (el aliento quedó gris; hay otra versión herida, `B5_cansado_herido.png`, sin usar) |

| # | Fondo | Quién habla | Animación |
|---|---|---|---|
| 1 | telar | Nube | El corazón del telar late y suben chispas por los hilos; Lumi de espaldas y Nube aparecen. |
| 2 | telar (de cerca) | Eryndor | Eryndor entra volando (150–1450); los hilos del telar brillan uno por uno. |
| 3 | telar | Lumi | La rasgadura gira detrás del telar y crece; al 1400 sacudón; Lumi y Nube tiemblan. |
| 4 | telar oscuro | ??? | Él aparece con la capucha rasgada (300–1800), viento, hebras grises; sacudón al hablar + 1500. |
| 5 | telar | Lumi | Lumi decide (salto); un hilo dorado sube de su aguja al corazón del telar; Nube feliz. |
| F1 | telar | — | Él espera arriba, de espaldas a la luz; Lumi y Nube llegan. |
| F2 | telar borroso | ??? | Al hablar + 1700 (mínimo 2600): destello y sacudón, la capucha rasgada se va y aparece su busto quitándose la capucha (dibujo de Yesli). |
| F3 | telar borroso | El aprendiz | Él quieto, la estrella del pecho late; Lumi asombrada, Nube preocupada. |
| F4–F12 | dibujos de Yesli R1–R9 (viñeta de foto vieja y polvo dorado) | El aprendiz | R1 faroles que titilan, la estrella del castillo late, chispas del hilo de las tijeras · R2 farol, carretes que brillan, el dedal destella (900+) · R3 cada 750 ms una puntada: la islita brilla más (hasta 6600) · R4 la rasgadura late; al 1300 se rompe (sacudón) y remolino · R5 la rasgadura late, pedacitos de papel suben hacia ella, luz en su mano · R6 la luz sube y baja (días), el brillo del carrete se apaga · R7 piedritas y sacudones hasta 3800; desde 4500 una lágrima le baja · R8 toc-toc-toc al 1200 y al 5400 con un anillo en la puerta, viento gris · R9 la aguja va y viene cada 900 ms con su puntada; al 6000 ris-ras. |
| F13 | telar borroso | El aprendiz | Baja la mirada; hebras grises se van con el viento; Lumi escucha. |
| F14 | telar | Lumi | Lumi da un paso y le ofrece un hilo dorado que se queda en el aire. |
| F15 | telar oscuro | El aprendiz | Levanta la tijera: ris-ras, chispas, remolino gris y sacudones; Lumi y Nube tiemblan. |
| F16 | telar | Lumi | Lumi salta con la aguja en alto: dorado contra gris. Título «¡A la batalla!». |
| B1 | telar | — | Tres choques aguja–tijera (cada 1800); al 5400 Lumi lo golpea y sale volando (dibujo «golpe»). |
| B2 | telar | Nube | Lanza tijeritas (900); Lumi salta a un lado. |
| B3 | telar de cerca | — | Tajo al telar (1500): los hilos del medio caen y se ponen grises; la estrella titila. |
| B4 | telar | Nube | Él cansado en el suelo (0–2400), se levanta y se va achicando hacia la rasgadura con su estela gris. |
| B5 | telar | — | Lumi recose cinco hilos; dos quedan rotos y grises. |
| B6 | telar al amanecer | — | Llega la grulla de papel con un sobre (600–4100). |
| B7 | igual | Eryndor | Eryndor llega y lee; hebras grises lejos, hacia la tierra vecina. |
| B8 | igual | Lumi | Lumi decide; un hilo dorado va al horizonte y la grulla lo sigue. Título «Continuará…». |

Botón **Historia** del mapa del Cap. V: en (37, 304) (el nivel más cercano, el 7, queda a 94 px).

## Efecto al entrar a un capítulo (`caerAlCapitulo`, E4 · Hilo con estrellitas)

Elegido por Yesli el 13 dic. Dura 2000 ms. La grulla de papel (`a/historia/cap5_grulla`, 140×157, reusada de su dibujo H5)
cruza la pantalla de derecha a izquierda subiendo en curva; detrás de ella aparece el mapa del capítulo
(`a/menus/mapa_capitulo<cap>`) con una máscara cuyo borde es ondulado (dos senos). Sobre el borde va un hilo dorado
(0xf2c94c, con sombra) y cada 6 puntos una estrellita que titila. Suena `Sfx.stitch` cada 260 ms y `Sfx.bloom` al final;
luego `conHistoria(cap, …)` abre la historia (si toca) y entra al capítulo. Si falta el mapa o la grulla se usa la caída
anterior, `caerAlCapituloNubes`. Sin probar todavía en teléfono.

Escenas del 5fin con Lumi de frente (13 dic, a pedido de Yesli): «Yo sí te recuerdo ahora…» usa `cap5_lumi_ofrece` en (170→200, 1005, alto 440) y el hilo dorado sale de su mano abierta hacia él; «No voy a permitir que lo destruyas» usa `cap5_lumi_alto` en (250, 1000, alto 480), las chispas salen de su aguja. Nube sube arriba a la izquierda (≈ 70, 490, alto 150) para no tapar la aguja.

## Tutorial de Tilo en el nivel 1-1 (13 dic 2026)
Pedido de Yesli: el primer nivel es un tutorial donde Tilo le explica todo a Lumi. Código entre `TUTORIAL-TILO-INICIO` y
`TUTORIAL-TILO-FIN` (métodos de la escena Game). Tilo va delante y espera en 8 paradas (unidades base):
1. x 200 (empieza sola a los 1,9 s): caminar ◀ ▶ y saltar ↑ → sigue al saltar. Barrera invisible en x 250.
2. x 440: monedas (Taller de Nube) y hojas doradas (Galería) → sigue al tomar una hoja (la del molino). Barrera en x 515.
3. sube por los tablones (565,540 → 650,480) hasta 712,440: corazones y poción → sigue al tomar la poción.
4. 745,440: el carrete dorado del tablón → sigue al tomarlo.
5. 872,440: anclaje ✦ y botón del carrete → sigue al coser el puente (desde aquí puede salir la guía automática).
6. cruza el puente a 1085,440: la aguja contra el lobo descosido → sigue al remendarlo.
7. 1290,440: la puerta sellada con el telar → sigue al resolverlo.
8. despedida: estrellas por tiempo, repetir en el mapa, Taller de Nube, ¡cruza la puerta!
Si Lumi ya hizo algo antes de llegar, Tilo lo nombra en una línea («ya») y sigue. «Hablar» repite la explicación.
A los 15 s sin practicar sale una pista. Solo la primera vez (`Save.data.tutoTilo`, se guarda al ganar el 1-1) y con
Tutoriales encendido; si no, Tilo se queda junto a su taller con la charla de siempre. En la página de prueba
(`#nivel-1-1`) sale siempre. Tilo solo aparece en el 1-1.
Arte: poses de Yesli historia/cap1_tilo_explica (quieto), cap1_tilo_camina (al caminar) y cap1_tilo_celebra (al acertar Lumi,
con dos brinquitos y chispas); si faltan, historia/tilo_senala (quieto, 58 de alto, respira ±1,8 %) y historia/tilo_corre (al
caminar; brinquitos de 3, saltos en arco de 40 en 520 ms). Cara del diálogo: historia/cap1_tilo_cara (170 × 170, recorte
de tilo_senala 25,5–365,345). Prueba: `node herramientas/pruebas/tutorial_tilo.js`.

## Capítulo VI · «Jardines bordados» (17 dic 2026)
Primer capítulo de la Tierra del Tapiz. Guion aprobado por Yesli el 17 dic («si esta bien»). Se ve la primera vez que se entra al
Cap. VI desde el mapa de la Tierra del Tapiz (`HISTORIAS[6]`, 5 escenas: el puente baja en un jardín con las flores dormidas y
grises, los cortes de tijera y el hilo gris, «¿El aprendiz llegó antes que nosotros?», «¡A coser!») y al ganar el 6-12, solo la
primera vez (`HISTORIAS['6fin']`, 6 escenas: el color vuelve a los tallos, el círculo cortado en el centro, el aprendiz —«Esta
tierra tiene más hilos que la tuya, y me los voy a llevar todos»— huye río abajo por los ríos de cinta, «Lo que él corte, lo
volvemos a coser»; termina en «Continuará…»). El botón Historia del mapa del Cap. VI las repite.
Coreografía en `DIRIGE6` y `DIRIGE6F` (con `hebrasGrises()`, `circulo6()` el círculo cortado con su borde de puntadas rotas, y
`rioCinta()`); solo personajes que ya existen (Lumi, Nube, la tijera y el aprendiz del Cap. V). Prueba:
`node herramientas/pruebas/historia_cap6.js`.
Fondos de Yesli (17 dic 2026, ChatGPT), cada imagen con el antes gris arriba y el después florecido abajo, en
`fuentes/cap6/` (`ruinas_jardin_antes_despues.png`, `jardin_flotante_antes_despues.png`); `preparar_fondos_cap6.py` corta cada mitad
sin su marco y deja `cap6_ruinas_gris`, `cap6_ruinas_flor` (964 × 713, tam [1731, 1280]) y `cap6_flotante_gris`, `cap6_flotante_flor`
(877 × 783, tam [1434, 1280]). Son apaisados: `base` elige qué parte se ve y cada coreografía llama `vista6(c, -2 × base[0])` para
dibujar en px de pantalla (la prueba revisa que coincidan). Entrada: jardín flotante gris (1–2), ruinas grises (3–5). Final: ruinas
(el gris se va con `antes`, el templete florecido, el círculo cortado —no está en sus dibujos, lo dibuja `circulo6()` en el
césped— y el aprendiz) y el jardín flotante florecido para la huida río abajo (5–6).
No probado en celular.

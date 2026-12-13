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

Entre escenas: una tela de lienzo pasa ondeando (1400 ms) y la aguja borda una estrella dorada.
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

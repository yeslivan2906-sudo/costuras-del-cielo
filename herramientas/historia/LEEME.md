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
| `fuentes/` | Originales de Yesli: la historia v5 aprobada y la hoja con las 3 poses de «alguien». |
| `assets/historia/` | 6 fondos (720 × 1280) y 14 personajes recortados. |

Después de cambiar algo: `python3 -I herramientas/historia/aplicar_historia.py` y, si cambian dibujos,
`python3 -I herramientas/empaquetar_assets.py`. Los textos nuevos van en `herramientas/idiomas/traducciones.tsv`
(`python3 -I herramientas/idiomas/aplicar_idiomas.py`).

## Guion (aprobado por Yesli el 11 dic 2026) y animación de cada escena
Tiempos en milisegundos desde que empieza la escena. Coordenadas en px de la imagen de 720 × 1280.

| # | Fondo | Quién habla | Animación |
|---|---|---|---|
| 1 | cap1_1 cielo de colores | — | 5 hilos dorados se cosen solos con aguja (desde 600, uno cada 700); al cerrarse cada uno, un moño brilla; estrellas titilan. |
| 2 | cap1_2 noche gris | — | La nubecita duerme. **Alguien** entra por la derecha (0–900, pose *llega*) y recorre 7 puntos de corte (desde 1500, uno cada 1050): en cada uno se queda 380 ms con la pose *corta* (las tijeras laten), el hilo se revienta con chispas y la cámara tiembla. El color de la escena 1 se borra de arriba abajo (velo). Sale por la izquierda (hasta ~9750). Música triste. |
| 3 | cap1_2 (más cerca) | — | De 7 islas suben los carretes dorados y salen volando a todas partes (desde 900, uno cada 260, 1700 cada vuelo). **Alguien** corre con el saco (pose *huye*, trotecito) de abajo a la izquierda hacia arriba a la derecha (600–4800) y se desvanece. El cielo pierde brillo y color. Música triste. |
| 4 | cap1_3 cuarto | — | Amanece (0–2500). Lumi bosteza y a los 2900 se sienta feliz con un rebote; Nube entra por la ventana a los 3600. |
| 5 | cap1_4 puente | Tilo | Tilo llega corriendo (250–1500) y señala; Lumi escucha; Nube preocupada flota. Viento con hojas y astillas del puente. |
| 6 | cap1_4 (de cerca) | Lumi | Lumi escucha y, al empezar a hablar, salta asombrada y decidida con chispas; Nube feliz aparece. |
| 7 | cap1_5 carrete | — | El carrete brilla con rayos que giran; Lumi asombrada, Tilo lo señala, Nube feliz. |
| 8 | cap1_6 islas | Nube | Lumi de espaldas con la aguja; Nube habla; las islas se encienden una a una (desde 700, cada 450) y la aguja cose el camino. |
| — | Título | — | Cinta «CAPÍTULO I», «El Lienzo Inicial» y botón «¡A coser!». |

Entre escenas: una tela de lienzo pasa ondeando (1400 ms) y la aguja borda una estrella dorada.
Todos los personajes respiran (escala ±1,8 %, ciclo de 2,6 s) y saltan 28 px al hablar.

## «Alguien» (sin nombre)
Dibujos de Yesli (3 poses en una hoja, fondo magenta): `alguien_llega` (de pie con las tijeras doradas),
`alguien_corta` (cortando un hilo dorado), `alguien_huye` (corriendo con el saco de carretes).
Se muestran a 280 px de alto (en la imagen de 720) con un leve brillo morado alrededor.
Si alguna imagen faltara, se dibuja una sombra con capucha y tijeras hecha con código (`sombra()` en historia.js).

# Enemigos nuevos de los capítulos II a V (23 dic 2026)

Arte: hojas de Yesli hechas con ChatGPT sobre fondo verde #00FF00 (2 hojas por enemigo, 2 filas × 4 cuadros, mirando a la derecha).
Fuentes en `herramientas/criaturas/fuentes/<nombre>_1.png` y `_2.png`. Recorte: `python3 -I herramientas/criaturas/preparar_enemigos_nuevos.py`
(solo numpy y Pillow). Todos los cuadros de un enemigo comparten lienzo de 180 px de alto con la base abajo al centro.
Proyectiles (gota, charco, polvo) van en su propio lienzo. Después de recortar: `python3 -I herramientas/empaquetar_assets.py`.

Conducta: `Game.updateNuevo` en index.html (bloque ENEMIGOS-NUEVOS); datos en `NUEVOS`. Prueba: `node herramientas/pruebas/enemigos_nuevos.js`.
En los niveles: en cada nivel de II a V, de cada 3 criaturas que antes eran ardilla/gólem/erizo/ratón, 1 sigue igual y las otras 2 son las nuevas.
Todas tienen furia (con la mitad de la vida avisan menos y van más rápido), aguante y contraataque como las de siempre.

| Capítulo | Enemigo | Archivos (assets/…) | Estados y cuadros | Cómo se vence |
|---|---|---|---|---|
| II | Charco de tinta vivo `tinta` | bosque2/tinta_* | patrulla: arrastrar1-4 (160 ms) · aviso1-2 (se levanta, 520 ms) · ataque1-2 (escupe una gota a los 260 ms) · descanso: aviso1 (1 s) · golpe1-2 · remendarse1-4 · gota1, charco1 | Plano la aguja rebota. De pie (aviso, ataque, descanso) sí. La gota y el charco (3,5 s) dejan a Lumi lenta. |
| II | Hongo gruñón `hongo` | bosque2/hongo_* | dormido1-4 (320 ms) · aviso1-2 (460 ms) · salto: saltar1 / caer1 (650 ms, sube 78) · aterriza1 + onda · mareado1 (1,8 s) · golpe1-2 · remendarse1-4 | Dormido y en aviso rebota. La onda corre por el suelo: hay que saltarla. Mareado se le pega. |
| III | Gárgola de retazos `gargola` | ruinas/gargola_* | posada1-2 · despierta1-2 (ojos que brillan, 560 ms) · subir y regreso: volar1-4 · picada1-2 (hasta 0,9 s) · golpe1-2 · remendarse1-4 | Posada es de piedra (rebota). Volando sí se le pega. |
| III | Escarabajo botón `escarabajo` | ruinas/escarabajo_* | caminar1-4 (130 ms) · aviso1-2 (se enrolla, 450 ms) · rodar: bola1-2 girando (hasta 1,5 s o 2 rebotes) · patas1-2 (patas arriba, 1,8 s) · golpe1-2 · remendarse1-4 | Enrollado y rodando rebota. Caminando y patas arriba sí. |
| IV | Sombra deshilachada `sombra` | fisura/sombra_* | flotar1-4 (medio transparente) / quieta1-2 cuando Lumi está lejos · brillo1-2 (cada 2,6 s, 1,4 s) · ataque1-2 (se estira 55) · golpe1-2 · remendarse1-4 | De humo rebota y si Lumi la atraviesa le quita 30 de hilo. Solo cuando brilla se le pega. |
| IV | Polilla gris `polilla` | fisura/polilla_* | volar1-4 en zigzag · aviso1-2 (sacude las alas, 450 ms) · ataque1-2 (suelta polvo a los 220 ms) · calma · golpe1-2 · remendarse1-4 · polvo1 | Siempre se le puede pegar. El polvo oscurece la pantalla 2 s. |
| V | Lanzadera loca `lanzadera` | tejido/lanzadera_* | correr1-4 (70 ms; ataque1-2 si va hacia Lumi) · girar1-2 y luego mareada1-2 en cada punta (1 s) · golpe1-2 · remendarse1-4 | Corriendo rebota (hay que saltarla). En las puntas, girando, se le pega. |
| V | Dedal cangrejo `cangrejo` | tejido/cangrejo_* | caminar1-4 (de lado, se voltea hacia Lumi cada 0,65 s) · aviso1-2 (abre pinzas, 400 ms) · ataque1-2 (pellizco) · atascado: escondido1-2 (1,4 s) · golpe1-2 · remendarse1-4 | De frente rebota; por detrás o atascado se le pega. |

Galería → Criaturas: ahora son 18 (las 6 del Cap. I, y por capítulo II-V su enemigo de siempre y los 2 nuevos), en 2 páginas con flechas.
Los de siempre de II-V cuentan por su nombre (ardilla, golem, erizo, raton) al remendarlos.

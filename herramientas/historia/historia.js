// ---------- HISTORIA DE LOS CAPÍTULOS (Capítulos I, II y III) ----------
// Fuente: herramientas/historia/historia.js → la mete en index.html herramientas/historia/aplicar_historia.py (NO editar en index.html).
// Es una capa HTML encima del juego (no una escena de Phaser): imágenes de Yesli (assets/historia), personajes recortados que
// respiran y se mueven, partículas, texto letra a letra en el panel de lienzo (assets/ui/dialogo), una tela de lienzo que pasa
// entre escenas y música de cajita sintetizada. verHistoria(1, alTerminar) la muestra; tocar avanza, «Saltar» va al título.
// Guion aprobado por Yesli el 11 dic 2026 (8 escenas). Animaciones y fotogramas: herramientas/historia/LEEME.md
// CAPÍTULO II («Bosque de Papel», guion aprobado por Yesli el 11 dic 2026): HISTORIAS[2] (6 escenas, al entrar al capítulo) y
// HISTORIAS['2fin'] (2 escenas, al terminar el nivel 12: Yesli, «cuando se todo los 12 niveles se mueste la parte que dices que se cose»).
// Campos extra por escena (solo los usa el Capítulo II; el I queda igual):
//   img con «/» = clave completa de un asset del juego (p. ej. 'arboles/kit_2_2_fondo'); sin «/» = assets/historia/<img>
//   tam: [ancho, alto] de la imagen en px de la escala de 720 (si no es 720 × 1280); base: [x, y] corrimiento fijo de la cámara (px de pantalla)
//   fijos: personajes que no se mueven con la cámara (misma escala de 720 que pon()); antes: imagen encima que se desvanece (gris → color)
//   filtro: filtro CSS solo para el fondo (el bosque apagado); cinta/grande/boton (en la historia): textos del título del final
//
// «ALGUIEN» (el que corta los hilos, sin nombre): dibujos de Yesli (3 poses, 11 dic 2026) recortados con
// herramientas/historia/recortar_personajes.py → assets/historia/alguien_llega, alguien_corta, alguien_huye.
// Si alguna imagen faltara, se dibuja en su lugar una sombra con capucha y tijeras hecha con código (sombra()), para no romper la escena.
// TOMAS: imágenes anchas de Yesli (hechas con ChatGPT, 11 dic 2026) que abren una escena con un paneo lento de lado a lado;
// al terminar se desvanecen y sigue la escena de siempre. Coordenadas en px de pantalla (360×640): la tira mide 480 de alto.
//   de/a: dónde empieza y termina el paneo (translateX); chispa: punto del corte (brillo + sonido de tijera); fin: ms que dura.
//   La tela de la transición tapa los primeros ~560 ms de la escena, por eso la toma se queda quieta hasta los 1700.
const TOMA_CORTE = { img: 'cap1_corte', de: -60, a: -480, chispa: [367, 352], fin: 7000 };     // de las tijeras al que huye con el saco
const TOMA_MUNDOS = { img: 'cap1_lumi_mundos', de: 0, a: -430, fin: 6400 };                     // de Lumi de espaldas a las islas separadas
// cierre: la toma va al FINAL de la escena (Yesli, 11 dic 2026: «Pasarla a la escena 8», porque es de noche): al tocar después del
//   último texto, el panel se va, la toma aparece en 0,8 s, hace el mismo paneo y a los `fin` ms sale el título encima.
const HISTORIAS = {
  1: { titulo: 'El Lienzo Inicial', romano: 'I', escenas: [
    { img: 'cap1_1', pan: [0, -10], t: 'Hace mucho tiempo, el cielo fue cosido a mano. Cada isla estaba unida a las demás con hilo dorado, y mientras los hilos brillaban, las islas tenían color y vida.' },
    { img: 'cap1_2', pan: [0, 10], triste: 1, actores: ['nube_nubecita_dormida', 'alguien_llega', 'alguien_corta'], t: 'Pero una noche, mientras todos dormían, llegó alguien que no quería ver el cielo unido. En silencio, con unas tijeras enormes, cortó las costuras una por una…' },
    { img: 'cap1_2', pan: [-14, -8], zoom: 1.12, origen: '50% 30%', triste: 1, actores: ['alguien_huye'], toma: TOMA_CORTE, t: '…y se llevó los carretes de hilo dorado para esconderlos por todo el cielo. Sin ellos, las islas se separaron y empezaron a perder su color.' },
    { img: 'cap1_3', pan: [-8, 0], actores: ['lumi_bostezo', 'lumi_sentada_feliz', 'nube_feliz'], t: 'En la Aldea Inicial, una pequeña costurera despertó con la luz de la mañana. Su nombre era Lumi. A su lado, como siempre, estaba Nube.' },
    { img: 'cap1_4', pan: [8, 0], q: 'Tilo', actores: ['tilo_corre', 'tilo_senala', 'lumi_escucha', 'nube_preocupado'], t: '¡Lumi! Alguien cortó los hilos dorados. El puente del este se rompió y la aldea quedó separada del resto del cielo.' },
    { img: 'cap1_4', pan: [-10, -4], zoom: 1.3, origen: '80% 68%', q: 'Lumi', actores: ['lumi_escucha', 'lumi_asombro', 'nube_feliz'], t: 'Si los hilos se perdieron… ¡tenemos que encontrarlos!' },
    { img: 'cap1_5', pan: [0, -6], actores: ['lumi_asombro', 'tilo_senala', 'nube_feliz'], t: 'Tilo encontró un carrete brillando sobre las hojas de papel. Es el primero… pero faltan muchos más, escondidos en cada isla.' },
    { img: 'cap1_6', pan: [0, -12], q: 'Nube', cierre: TOMA_MUNDOS, actores: ['lumi_espalda_aguja', 'nube_habla'], t: 'Busquemos cada hilo dorado y cosamos las islas otra vez. Y quizá así descubramos quién quiso separar el cielo.' }
  ] },
  // ---------- CAPÍTULO II: imágenes de Yesli (11 dic 2026) en herramientas/historia/fuentes/cap2 → recortar_verde.py / preparar_fondos_cap2.py ----------
  2: { titulo: 'Bosque de Papel', romano: 'II', escenas: [
    { img: 'cap2_isla', tam: [960, 1280], base: [-60, 0], zoom: 1.22, origen: '62% 12%', pan: [-14, -4], actores: ['cap2_lumi_grulla', 'nube_feliz'], t: 'Con el primer carrete, la aldea volvió a brillar, pero el cielo seguía roto. Sobre una grulla de papel, Lumi y Nube volaron hacia la isla más cercana: el Bosque de Papel.' },
    { img: 'cap2_isla', tam: [960, 1280], base: [-60, 0], pan: [0, -8], triste: 1, filtro: 'saturate(.55) brightness(.9)', actores: ['cap2_lumi_grulla', 'nube_feliz'], t: 'Pero el bosque estaba apagado. Sin sus hilos dorados, las hojas caían sin parar, el viento cambiaba a cada rato y las luciérnagas ya no brillaban.' },
    { img: 'cap2_gris', tam: [720, 1599], base: [0, -50], pan: [0, -10], triste: 1, q: 'Eryndor', fijos: ['cap2_eryndor'], t: 'Este bosque tenía cuatro árboles guardianes: el Manzano de los Susurros, el Cerezo de los Vientos, el Cocotero de las Alturas y el Árbol del Fruto Celestial. Cada copa guardaba un carrete.' },
    { img: 'arboles/kit_2_2_fondo', tam: [720, 1403], pan: [0, -10], triste: 1, filtro: 'saturate(.3) brightness(.8)', q: 'Nube', actores: ['cap2_charco'], fijos: ['nube_preocupado'], t: '¡Mira, Lumi! Charcos de tinta y huellas de botas… Alguien pasó por aquí antes que nosotros.' },
    { img: 'arboles/kit_2_3_fondo', tam: [720, 1400], pan: [6, -6], triste: 1, filtro: 'saturate(.6) brightness(.75)', q: '???', actores: ['cap2_alguien_rama'], t: 'Que el bosque se apague y los árboles se pierdan. Así nadie podrá coser este cielo.' },
    { img: 'cap2_gris', tam: [720, 1599], base: [0, -230], zoom: 1.15, origen: '30% 45%', pan: [4, -6], q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Treparé cada árbol hasta su copa. ¡Este bosque volverá a tener color!' }
  ] },
  '2fin': { titulo: 'Bosque de Papel', romano: 'II', cinta: 'Capítulo II', grande: '¡Bosque cosido!', boton: 'Continuar', escenas: [
    { img: 'cap2_color', antes: 'cap2_gris', tam: [720, 1599], base: [0, -50], pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Con los cuatro carretes, Lumi cosió el bosque otra vez. Las hojas volvieron a sus ramas, las luciérnagas se encendieron y el Bosque de Papel regresó al cielo.' },
    { img: 'cap2_color', tam: [720, 1599], base: [-20, -40], zoom: 1.3, origen: '75% 30%', pan: [0, -6], q: 'Nube', fijos: ['cap2_capa_rama', 'nube_habla'], t: 'Mira, Lumi: un pedazo de su capa, con una estrella bordada. Cada isla que cosemos nos acerca a saber quién es.' }
  ] },
  // ---------- CAPÍTULO III («Ruinas del Cielo»): guion de Claude (12 dic 2026, Yesli no lo cambió) con la idea de Yesli de la rasgadura
  //   (13 dic: «por la rasgadura de los mundos se está absorbiendo todo, por eso hay que volver a coser»). 4 imágenes de Yesli (ChatGPT,
  //   13 dic) en fuentes/cap3: fondo de ruinas → preparar_fondos_cap3.py; mapa, puerta y encapuchado en la torre → recortar_verde.py.
  //   El carrete del encapuchado salió dorado y se pasó a gris (es el hilo gris que roba): encapuchado_torre_gris.png.
  3: { titulo: 'Ruinas del Cielo', romano: 'III', escenas: [
    { img: 'cap3_ruinas_gris', tam: [853, 1280], base: [-60, 0], pan: [-20, -6], triste: 1, q: 'Nube', actores: ['cap2_lumi_grulla', 'nube_feliz'], t: 'Aquí no hay árboles ni flores… solo piedras que se caen a pedazos.' },
    { img: 'cap3_ruinas_gris', tam: [853, 1280], base: [-76, 12], zoom: 1.08, origen: '70% 30%', pan: [10, -8], triste: 1, q: 'Eryndor', fijos: ['cap2_eryndor'], t: 'Estas eran las torres de los tejedores del cielo. Ellos hicieron las primeras costuras. Un día se fueron, y nadie volvió a nombrarlos.' },
    { img: 'cap3_ruinas_gris', tam: [853, 1280], base: [-66, 0], pan: [0, -6], triste: 1, filtro: 'brightness(.8)', q: 'Nube', actores: ['cap3_puerta'], fijos: ['nube_habla'], t: '¡Lumi, mira! La estrella de su capa, tallada en la piedra.' },
    { img: 'cap3_ruinas_gris', tam: [853, 1280], base: [-64, 0], pan: [6, -10], triste: 1, filtro: 'brightness(.55) saturate(.7)', q: '???', actores: ['cap3_alguien_torre'], t: 'Ustedes cosen el cielo… pero nadie se acuerda de quién lo tejió primero.' },
    { img: 'cap3_ruinas_gris', tam: [853, 1280], base: [-82, -36], zoom: 1.12, origen: '75% 20%', pan: [4, -6], q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Subiré cada torre. Estas ruinas volverán a brillar.' }
  ] },
  '3fin': { titulo: 'Ruinas del Cielo', romano: 'III', cinta: 'Capítulo III', grande: '¡Ruinas cosidas!', boton: 'Continuar', escenas: [
    { img: 'cap3_ruinas', antes: 'cap3_ruinas_gris', tam: [853, 1280], base: [-66, 0], pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Con el último carrete, Lumi cosió las torres otra vez. Las piedras recuperaron su color y los faroles de papel se encendieron uno a uno.' },
    // 7–9: Yesli (13 dic): «colocar que Lumi y los personajes están asustados porque se dieron cuenta de que la rasgadura se está
    //   absorbiendo las tierras… y ese mapa, que Lumi lo vea». Lumi mira el mapa, todos tiemblan, la cámara se sacude.
    //   En la 9 entra Eryndor preocupado (su dibujo de ChatGPT del 13 dic, con la gotita de sudor) volando por la izquierda.
    { img: 'cap3_ruinas', tam: [853, 1280], base: [-66, 0], pan: [0, -6], triste: 1, filtro: 'brightness(.5) saturate(.8)', q: 'Lumi', actores: ['cap3_mapa'], fijos: ['lumi_espalda_aguja', 'lumi_asombro', 'nube_preocupado'], t: 'Islas que nunca hemos visto… y en el medio, una rasgadura enorme. ¡Se está tragando pedazos del cielo!' },
    { img: 'cap3_ruinas', tam: [853, 1280], base: [-66, 0], pan: [0, -4], triste: 1, filtro: 'brightness(.4) saturate(.7)', q: 'Nube', actores: ['cap3_mapa'], fijos: ['lumi_escucha', 'nube_preocupado'], t: '¿Y si también se traga nuestra aldea, Lumi?' },
    { img: 'cap3_ruinas', tam: [853, 1280], base: [-66, 0], zoom: 1.25, origen: '50% 45%', pan: [0, -4], triste: 1, filtro: 'brightness(.4) saturate(.8)', q: 'Eryndor', actores: ['cap3_mapa'], fijos: ['cap3_eryndor_miedo', 'lumi_escucha', 'nube_preocupado'], t: 'Cada hilo que él corta abre más la rasgadura, y la rasgadura se lo traga todo. Por eso hay que volver a coser.' }
  ] },
  // ---------- CAPÍTULO IV («La Fisura»): guion de Claude (13 dic 2026). Yesli dijo «Sigamos con el 4» e hizo las 4 imágenes del guion.
  //   Fondo: el de sus niveles del Cap. IV (kit_4_1_fondo) en gris, y su versión con la grieta cosida (fuentes/cap4/fisura_cosida.png)
  //   → preparar_fondos_cap4.py. Encapuchado cortando, capucha rasgada y dedal (fuentes/cap4) → recortar_verde.py. Eryndor preocupado = el del Cap. III.
  //   En el final el viento le rasga la capucha: se le ven la boca, la barbilla, el pelo plateado y una cicatriz cosida.
  4: { titulo: 'La Fisura', romano: 'IV', escenas: [
    { img: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], pan: [0, -10], triste: 1, q: 'Nube', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Lumi… el cielo está partido en dos.' },
    { img: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], zoom: 1.1, origen: '55% 35%', pan: [0, -6], triste: 1, q: 'Eryndor', fijos: ['cap3_eryndor_miedo'], t: 'Es la rasgadura del mapa. Aquí empieza. Cada noche se abre un poco más, y las islas se alejan unas de otras.' },
    { img: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], pan: [-6, -8], triste: 1, filtro: 'brightness(.6) saturate(.8)', q: '???', actores: ['cap4_alguien_corta'], t: 'Los tejedores cosieron este cielo, y ustedes los olvidaron. Ahora yo decido qué hilos se quedan.' },
    { img: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], pan: [0, -6], triste: 1, filtro: 'brightness(.8)', q: 'Nube', actores: ['cap4_dedal'], fijos: ['lumi_asombro', 'nube_habla'], t: 'Un dedal con la estrella de los tejedores… ¿Por qué lo tendría él?' },
    { img: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], pan: [4, -8], q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'No dejaré que la fisura se trague más islas. ¡A coser!' }
  ] },
  '4fin': { titulo: 'La Fisura', romano: 'IV', cinta: 'Capítulo IV', grande: '¡Fisura cosida!', boton: 'Continuar', escenas: [
    { img: 'cap4_fisura_cosida', antes: 'cap4_fisura_gris', tam: [752, 1280], base: [-16, 0], pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Puntada a puntada, Lumi cerró el corazón de la fisura. Las islas dejaron de alejarse… por ahora.' },
    { img: 'cap4_fisura_cosida', tam: [752, 1280], base: [-16, 0], pan: [0, -6], triste: 1, filtro: 'brightness(.5) saturate(.8)', q: '???', actores: ['cap4_alguien_rasgada'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Coses rápido, niña. Pero el último hilo lo tengo yo, y el Gran Telar me espera.' },
    { img: 'cap4_fisura_cosida', tam: [752, 1280], base: [-16, 0], pan: [0, -4], triste: 1, filtro: 'brightness(.55) saturate(.8)', q: 'Eryndor', fijos: ['cap3_eryndor_miedo', 'lumi_escucha', 'nube_preocupado'], t: 'Va hacia el Gran Telar, el corazón de todo el cielo. Si lo rompe, no habrá hilo que alcance.' },
    { img: 'cap4_fisura_cosida', tam: [752, 1280], base: [-16, 0], pan: [0, -8], q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Entonces llegaremos antes que él.' }
  ] }
  ,
  // ---------- CAPÍTULO V («El Gran Tejido»): guion de Claude que Yesli fue armando con él (13 dic 2026). Ella pidió que al final
  //   «se descubre el tejedor… Lumi le dice que cosan y él dice que quiere destruir todo y volver a construirlo… Lumi le dice que no
  //   va a permitir… comienza una batalla» y que su historia «tenga más imágenes y una mini historia de lo que pasó» → el recuerdo de
  //   9 escenas (R1–R9). Fondo: cap5_telar (su fondo del Gran Telar, preparar_fondos_cap5.py). Él, sin capucha: sus 3 dibujos de
  //   ChatGPT del 13 dic (listo, lanza tijeras, ataque) → recortar_verde.py. IMÁGENES: los recuerdos R1–R9 ya son los 9 dibujos de Yesli (13 dic, cap5_r1…r9); antes usaban fondos de otros
  //   capítulos en sepia hasta que lleguen sus dibujos R1–R9 (lista en la página de dibujos del Cap. V); solo hay que cambiar «img».
  //   Orden al ganar el 5-12: '5fin' (hasta «No voy a permitir que lo destruyas») → la batalla jugable (nivel 'tejido5_jefe', LEVEL_TEJIDO5_JEFE) → '5fin2'.
  5: { titulo: 'El Gran Tejido', romano: 'V', escenas: [
    { img: 'cap5_telar', pan: [0, -10], q: 'Nube', fijos: ['lumi_espalda_aguja', 'nube_habla'], t: 'Lumi… ese es el Gran Telar. De ahí salen los hilos de todas las islas.' },
    { img: 'cap5_telar', zoom: 1.25, origen: '50% 8%', pan: [0, 6], q: 'Eryndor', fijos: ['cap3_eryndor_miedo'], t: 'Lo tejieron los tejedores del cielo. Si se rompe su corazón, todas las costuras se sueltan.' },
    { img: 'cap5_telar', pan: [0, -6], triste: 1, q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'La rasgadura está justo detrás… ¡Vamos, antes de que llegue él!' },
    { img: 'cap5_telar', pan: [0, -6], triste: 1, filtro: 'brightness(.55) saturate(.8)', q: '???', actores: ['cap4_alguien_rasgada'], t: 'Por fin. Aquí empezó todo, y aquí lo voy a terminar.' },
    { img: 'cap5_telar', pan: [0, -8], q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Último tramo, Nube. Vamos a coser el cielo entero.' }
  ] },
  '5fin': { titulo: 'El Gran Tejido', romano: 'V', cinta: 'Capítulo V', grande: '¡A la batalla!', boton: 'Continuar', escenas: [
    { img: 'cap5_telar', pan: [0, -8], triste: 1, filtro: 'brightness(.7) saturate(.9)', actores: ['cap4_alguien_rasgada'], fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Lumi llegó a lo alto del Gran Telar. Él la estaba esperando.' },
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.85)', q: '???', actores: ['cap4_alguien_rasgada'], fijos: ['cap5_aprendiz_capucha'], t: '¿Quieres saber quién soy?' },
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.85)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Fui el último aprendiz de los tejedores del cielo.' },
    // el recuerdo (R1–R9): sepia, bordes de foto vieja; los tejedores solo en silueta y sin cara
    { img: 'cap5_r1', pan: [-8, -6], triste: 1, filtro: 'sepia(.15)', q: 'El aprendiz', t: 'Hace mucho, el cielo no tenía costuras rotas. Los tejedores lo cosían cada noche desde sus torres, con hilo dorado.' },
    { img: 'cap5_r2', pan: [0, -6], triste: 1, filtro: 'sepia(.15)', q: 'El aprendiz', t: 'Yo era el aprendiz más pequeño y cuidaba los carretes.' },
    { img: 'cap5_r3', pan: [0, -8], triste: 1, filtro: 'sepia(.15)', q: 'El aprendiz', t: 'De noche practicaba a escondidas. Soñaba con coser mi primera isla.' },
    { img: 'cap5_r4', pan: [0, -6], triste: 1, filtro: 'sepia(.1)', q: 'El aprendiz', t: 'Una noche el cielo crujió. Entre los mundos se abrió la rasgadura, y empezó a tragarse las nubes.' },
    { img: 'cap5_r5', pan: [0, -8], triste: 1, filtro: 'sepia(.1)', q: 'El aprendiz', t: 'Los tejedores tomaron sus agujas y fueron a cerrarla. Me dijeron: «Cuida las torres. Volveremos al amanecer».' },
    { img: 'cap5_r6', pan: [0, -4], triste: 1, q: 'El aprendiz', t: 'Esperé ese amanecer, y el siguiente, y muchos más. Ninguno volvió. El último carrete dorado se fue poniendo gris.' },
    { img: 'cap5_r7', pan: [0, -4], triste: 1, q: 'El aprendiz', t: 'Sin nadie que las cosiera, las torres se cayeron. Me quedé solo entre las ruinas.' },
    { img: 'cap5_r8', pan: [-6, -4], triste: 1, q: 'El aprendiz', t: 'Bajé a las islas a pedir ayuda. Nadie se acordaba de los tejedores. Nadie me abrió la puerta.' },
    { img: 'cap5_r9', pan: [0, -4], triste: 1, q: 'El aprendiz', t: 'Entonces le cosí un hilo roto a la estrella de los tejedores. Desde ese día, es mía.' },
    // de vuelta en lo alto del telar
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.85)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Esperé años. Nadie vino. Nadie me recordó.' },
    { img: 'cap5_telar', pan: [0, -4], filtro: 'brightness(.7) saturate(.9)', q: 'Lumi', actores: ['cap5_aprendiz_listo'], fijos: ['cap5_lumi_ofrece', 'nube_preocupado'], t: 'Yo sí te recuerdo ahora. Cose con nosotros; el cielo te necesita.' },
    // por qué Lumi puede coser el cielo si los tejedores ya no están (Yesli, 13 dic: «Debemos de explicar por qué puede»)
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.85)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Los tejedores ya no están. ¿Cómo puede una costurera de aldea coser el cielo?' },
    { img: 'cap5_telar', pan: [0, -6], filtro: 'brightness(.75) saturate(.9)', q: 'Lumi', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'El hilo dorado guarda su magia. Cose con quien quiere unir, no con quien quiere romper.' },
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.5) saturate(.7)', q: 'El aprendiz', actores: ['cap5_aprendiz_ataque'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'No. Este cielo está roto desde el principio. Voy a deshacerlo todo y tejerlo de nuevo… a mi manera.' },
    { img: 'cap5_telar', pan: [0, -10], filtro: 'brightness(.75) saturate(.9)', q: 'Lumi', actores: ['cap5_aprendiz_listo'], fijos: ['cap5_lumi_alto', 'nube_feliz'], t: 'No voy a permitir que lo destruyas.' }
  ] },
  // después de la batalla: él rompe parte del telar y huye por la rasgadura; el cielo no queda entero; la grulla trae el mensaje
  //   de la tierra vecina (Yesli: «siempre va a haber dificultades y nada perfecto»). Termina en «Continuará…».
  '5fin2': { titulo: 'El Gran Tejido', romano: 'V', cinta: 'Capítulo V', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'cap5_telar', pan: [0, -6], triste: 1, filtro: 'brightness(.65) saturate(.9)', actores: ['cap5_aprendiz_salta', 'cap5_aprendiz_golpe'], fijos: ['lumi_espalda_aguja'], t: 'Su tijera contra la aguja de Lumi. Hilo gris contra hilo dorado.' },
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.85)', q: 'Nube', actores: ['cap5_aprendiz_lanza'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Cuidado, Lumi!' },
    { img: 'cap5_telar_roto', antes: 'cap5_telar', zoom: 1.2, origen: '50% 10%', pan: [0, 4], triste: 1, filtro: 'brightness(.75)', actores: ['cap5_aprendiz_salta'], t: 'Con un tajo de sus tijeras, él rompió parte del Gran Telar.' },
    { img: 'cap5_telar_roto', pan: [0, -4], triste: 1, filtro: 'brightness(.6) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_cansado', 'cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va por la rasgadura con el hilo gris!' },
    { img: 'cap5_telar_roto', pan: [0, -8], triste: 1, filtro: 'brightness(.8) saturate(.85)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Lumi cosió todo lo que pudo. El cielo resistió… pero no quedó entero.' },
    { img: 'cap5_telar_roto', pan: [0, -8], filtro: 'sepia(.35) saturate(1.25) brightness(1.08) hue-rotate(-18deg)', actores: ['cap5_grulla'], fijos: ['lumi_escucha', 'nube_feliz'], t: 'Al amanecer llegó una grulla de papel con un mensaje.' },
    { img: 'cap5_telar_roto', pan: [0, -6], filtro: 'sepia(.35) saturate(1.25) brightness(1.08) hue-rotate(-18deg)', q: 'Eryndor', actores: ['cap5_grulla'], fijos: ['cap3_eryndor_miedo', 'lumi_escucha', 'nube_preocupado'], t: 'Es de la tierra vecina. Allá también están desapareciendo los hilos.' },
    { img: 'cap5_telar_roto', pan: [0, -10], filtro: 'sepia(.35) saturate(1.25) brightness(1.08) hue-rotate(-18deg)', q: 'Lumi', actores: ['cap5_grulla'], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Entonces nuestro viaje no termina aquí.' }
  ] },
  // ---------- LLEGADA A LA TIERRA VECINA (14 dic 2026): Yesli quiere que el juego siga después del Cap. V en «ese país vecino,
  //   que es más grande» (3 capítulos más, VI–VIII, 12 niveles cada uno, historia abierta). Ella eligió cómo se ve: «ríos de cinta,
  //   jardines bordados, nieve de algodón» (tela bordada, no papel). Sus 3 dibujos de ChatGPT del 14 dic: el puente de hilo dorado
  //   (historia/tv_puente), la tierra vista desde arriba con los hilos grises (historia/tv_vista) y el mapa con los 3 círculos
  //   (menus/mapa_tierra_vecina). Se ve justo después de '5fin2' y desde el letrero «Tierra vecina» del mapa del mundo.
  //   Nombre: «Tierra del Tapiz» (Yesli eligió la propuesta de Claude, 14 dic: «dale coge ese»).
  //   29 dic 2026 (Yesli aprobó la historia de la tierra vecina: «Me gusta así»): la Tierra del Tapiz tiene 8 lugares y cada uno guarda
  //   un hilo maestro; el puente baja junto a la gran carpa (Capítulo I del Tapiz) y el aprendiz llegó primero. Usa su mapa de 8 lugares.
  vecina: { titulo: 'Tierra del Tapiz', romano: 'I', cinta: 'Más allá del cielo', grande: 'Tierra del Tapiz', boton: 'Ver el mapa', escenas: [
    { img: 'tv_puente', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'El hilo dorado de la grulla se tensó entre las nubes y se volvió un puente.' },
    { img: 'tv_puente', zoom: 1.35, origen: '85% 22%', pan: [-6, 4], q: 'Nube', fijos: ['lumi_asombro', 'nube_habla'], t: '¡Mira, Lumi! Al otro lado todo está hecho de tela.' },
    { img: 'menus/mapa_mundo8', antes: 'tv_puente', pan: [0, -10], fijos: ['lumi_asombro', 'nube_feliz'], t: 'Era la Tierra del Tapiz: ocho lugares cosidos entre sí. Cada uno guarda un hilo maestro que sostiene el tapiz.' },
    { img: 'fondos_altos/menus_mapa_mundo8', tam: [720, 1800], base: [0, -260], zoom: 1.25, origen: '64% 77%', pan: [4, -4], triste: 1, filtro: 'brightness(.8) saturate(.85)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'El puente bajó junto a una gran carpa de tela… pero sus cuerdas estaban cortadas.' },
    { img: 'tv_vista', pan: [4, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Hilo gris otra vez. El aprendiz llegó primero… y se está llevando los hilos maestros.' },
    { img: 'fondos_altos/menus_mapa_mundo8', tam: [720, 1800], base: [0, -260], zoom: 1.25, origen: '64% 77%', pan: [0, -8], q: 'Nube', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Entonces aquí también hay que coser. ¡Empecemos por la carpa!' }
  ] },
  // ---------- CAPÍTULO VI «Jardines bordados» (guion aprobado por Yesli el 17 dic 2026: «si esta bien»). HISTORIAS[6] al entrar al
  //   capítulo (el jardín dormido y gris) y HISTORIAS['6fin'] al ganar el 6-12 (el jardín despierta, pero queda un círculo cortado
  //   y el aprendiz se va por los ríos de cinta, hacia el Cap. VII). Solo Lumi, Nube y el aprendiz (sus dibujos del Cap. V).
  //   FONDOS de Yesli (17 dic 2026): sus dos jardines, cada uno dormido (gris) y florecido (preparar_fondos_cap6.py): el jardín
  //   flotante (llegada y huida río abajo) y las ruinas con el templete (los cortes, el corazón del jardín y el círculo). Son
  //   apaisados: `base` elige qué parte se ve, y cada coreografía llama vista6(c, -2 × base[0]) para dibujar en px de pantalla.
  //   El círculo cortado no está en sus dibujos: lo dibuja circulo6() sobre el césped.
  6: { titulo: 'Jardines bordados', romano: 'VI', escenas: [
    { img: 'cap6_flotante_gris', tam: [1434, 1280], base: [-178.5, 0], pan: [-14, -6], triste: 1, filtro: 'brightness(.92)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Al otro lado del Arco de Cristal había un jardín bordado. Las flores estaban cerradas y grises.' },
    { img: 'cap6_flotante_gris', tam: [1434, 1280], base: [-178.5, 0], zoom: 1.2, origen: '278px 450px', pan: [6, -4], triste: 1, filtro: 'brightness(.9)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… las flores están dormidas. Alguien les sacó el color hilo por hilo.' },
    { img: 'cap6_ruinas_gris', tam: [1731, 1280], base: [-100, 0], pan: [-8, 4], triste: 1, filtro: 'brightness(.88)', q: 'Lumi', actores: ['cap5_tijera'], fijos: ['lumi_asombro'], t: 'Mira estos cortes en los tallos. Son de tijera… y este hilo gris ya lo conozco.' },
    { img: 'cap6_ruinas_gris', tam: [1731, 1280], base: [-440, 0], pan: [10, -6], triste: 1, filtro: 'brightness(.82)', q: 'Nube', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: '¿El aprendiz también pasó por aquí?' },
    { img: 'cap6_ruinas_gris', tam: [1731, 1280], base: [-252.5, 0], pan: [0, -10], filtro: 'brightness(.95)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Si despertamos las flores, el jardín nos dirá por dónde se fue. ¡A coser!' }
  ] },
  '6fin': { titulo: 'Jardines bordados', romano: 'VI', cinta: 'Capítulo VI', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'cap6_ruinas_flor', antes: 'cap6_ruinas_gris', tam: [1731, 1280], base: [-252.5, 0], pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'En el corazón del jardín, Lumi cosió la última flor y el color subió por los tallos.' },
    { img: 'cap6_ruinas_flor', tam: [1731, 1280], base: [-440, 0], pan: [-10, -6], q: 'Nube', fijos: ['lumi_sentada_feliz', 'nube_habla'], t: '¡Despertaron todas!' },
    { img: 'cap6_ruinas_flor', tam: [1731, 1280], base: [-252.5, 0], zoom: 1.2, origen: '432px 480px', pan: [0, 4], triste: 1, filtro: 'brightness(.88) saturate(.9)', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Pero en el centro quedó un círculo sin flores, cortado de un tijeretazo.' },
    { img: 'cap6_ruinas_flor', tam: [1731, 1280], base: [-252.5, 0], pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Coser flores no detiene nada. Esta tierra tiene más hilos que la tuya, y me los voy a llevar todos.' },
    { img: 'cap6_flotante_flor', tam: [1434, 1280], base: [-178.5, 0], pan: [-16, -6], triste: 1, filtro: 'brightness(.85) saturate(.9)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va río abajo, por los ríos de cinta!' },
    { img: 'cap6_flotante_flor', tam: [1434, 1280], base: [-178.5, 0], pan: [-10, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Entonces lo seguimos. Lo que él corte, lo volvemos a coser.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO VII «Ríos de cinta» y VIII «Nieve de algodón» (29 dic 2026, Yesli: «Me gusta así» al
  //   esquema de la historia de la tierra vecina). Solo Lumi, Nube y el aprendiz. Fondos: el fondo de los niveles de cada capítulo
  //   (arboles/kit_7_1_fondo y kit_8_1_fondo, sus dibujos). VII: el río arrastra hilos grises; al final él corta el puente detrás
  //   de Lumi y se va a las montañas. VIII: él teje su telar gris en la cima; Lumi lo rompe, pero él escapa con el hilo gris.
  7: { titulo: 'Ríos de cinta', romano: 'VII', escenas: [
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.55) brightness(.9)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'Río abajo, las cintas del agua arrastraban hilos grises.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.6) brightness(.9)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el río se está llevando el color de los molinos.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], filtro: 'saturate(.75)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Él va río abajo. Si seguimos los hilos grises, lo alcanzamos.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], q: 'Nube', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: '¡Vamos por los puentes de botón!' }
  ] },
  '7fin': { titulo: 'Ríos de cinta', romano: 'VII', cinta: 'Capítulo VII', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi cosió la última cinta y el río volvió a brillar.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Siempre llegas tarde, costurera.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.7) saturate(.8)', actores: ['cap5_aprendiz_huye', 'cap5_tijera'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Con un tijeretazo, él cortó el puente detrás de Lumi.' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -8], triste: 1, filtro: 'brightness(.85) saturate(.9)', q: 'Nube', fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se fue hacia las montañas nevadas!' },
    { img: 'arboles/kit_7_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Allá lo encontraremos. No voy a dejar que se lleve otro hilo.' }
  ] },
  8: { titulo: 'Nieve de algodón', romano: 'VIII', escenas: [
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.4) brightness(.85)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En las montañas, la nieve de algodón caía gris.' },
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -6], triste: 1, filtro: 'saturate(.45) brightness(.85)', q: 'Lumi', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Escucha… es el ruido de un telar.' },
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -4], triste: 1, filtro: 'saturate(.5) brightness(.8)', q: 'Nube', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Está tejiendo con todos los hilos que robó.' },
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.8)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Subamos. Esta vez lo detenemos.' }
  ] },
  '8fin': { titulo: 'Nieve de algodón', romano: 'VIII', cinta: 'Capítulo VIII', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'cap5_telar', pan: [0, -6], triste: 1, filtro: 'grayscale(.9) brightness(.85)', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En la cima estaba el telar gris del aprendiz.' },
    { img: 'cap5_telar', pan: [0, -4], triste: 1, filtro: 'grayscale(.9) brightness(.75)', q: 'El aprendiz', actores: ['cap5_aprendiz_ataque'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Con estos hilos tejeré un cielo nuevo… sin costureras.' },
    { img: 'cap5_telar_roto', antes: 'cap5_telar', pan: [0, -8], filtro: 'grayscale(.9) brightness(.9)', actores: ['cap5_aprendiz_golpe'], fijos: ['cap5_lumi_alto'], t: 'Lumi clavó su aguja dorada y el telar gris se rompió en mil hebras.' },
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -6], triste: 1, filtro: 'brightness(.7) saturate(.8)', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Pero entre la nieve, él escapó con el hilo gris.' },
    { img: 'arboles/kit_8_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.05) brightness(1.02)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Se fue otra vez. Entonces lo seguiremos… siempre.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO I «La Gran Carpa» (capítulo interno 9; 29 dic 2026, Yesli dio «Visto bueno» a la historia
  //   de la tierra vecina y «Así está bien» al arte). Solo Lumi, Nube y el aprendiz; los animales del circo no hablan. Fondo: el de los
  //   niveles de la carpa (arboles/kit_9_1_fondo, su dibujo). Al final él se lleva el hilo maestro de la carpa hacia el Valle de Ovillos.
  9: { titulo: 'La Gran Carpa', romano: 'I', escenas: [
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.45) brightness(.88)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'La música de la Gran Carpa sonaba desafinada.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.5) brightness(.88)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Los animales del circo tienen puntadas grises… El aprendiz pasó por aquí.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], triste: 1, filtro: 'saturate(.6) brightness(.85)', q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Escucha… algo ruge detrás del telón.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.85)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Cosamos la carpa. Cada animal que remendemos volverá a sonreír.' }
  ] },
  '9fin': { titulo: 'La Gran Carpa', romano: 'I', cinta: 'Capítulo I', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi remendó al león, y la carpa volvió a llenarse de música.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [4, -6], triste: 1, filtro: 'saturate(.8) brightness(.92)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el hilo maestro de la carpa ya no está.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Llegas tarde otra vez. Con este hilo voy a deshacer todos los ovillos del valle.' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va hacia el Valle de Ovillos!' },
    { img: 'arboles/kit_9_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lo seguiremos. Ningún hilo se queda suelto.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO II «Valle de Ovillos» (capítulo interno 10; 29 dic 2026, Yesli dio «Visto bueno» al arte).
  //   Solo Lumi, Nube y el aprendiz; los animales del valle no hablan. Fondo: el de los niveles del valle (arboles/kit_10_1_fondo,
  //   su dibujo). Al final él se lleva el segundo hilo maestro hacia el Taller de Costura (Capítulo III del Tapiz).
  10: { titulo: 'Valle de Ovillos', romano: 'II', escenas: [
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.45) brightness(.88)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En el Valle de Ovillos, los ovillos se estaban destejiendo solos.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.5) brightness(.88)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Las ovejas y los pájaros tienen puntadas grises… El aprendiz pasó por aquí.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], triste: 1, filtro: 'saturate(.6) brightness(.85)', q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Escucha… algo bala muy fuerte detrás de las colinas.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.85)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Tejamos el valle otra vez. Cada animal que remendemos volverá a estar contento.' }
  ] },
  '10fin': { titulo: 'Valle de Ovillos', romano: 'II', cinta: 'Capítulo II', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi remendó al carnero, y los ovillos volvieron a enrollarse.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [4, -6], triste: 1, filtro: 'saturate(.8) brightness(.92)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el hilo maestro del valle tampoco está.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Ya tengo dos hilos maestros. El siguiente me espera en el Taller de Costura.' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va hacia el Taller de Costura!' },
    { img: 'arboles/kit_10_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Esta vez lo alcanzaremos. Vamos al taller.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO III «Taller de Costura» (capítulo interno 11; 29 dic 2026, Yesli dio «Visto bueno» al arte).
  //   Solo Lumi, Nube y el aprendiz; las cosas del taller no hablan. Fondo: el de los niveles del taller (arboles/kit_11_1_fondo,
  //   su dibujo). Al final él se lleva el tercer hilo maestro hacia la Puerta de Nubes (Capítulo IV del Tapiz).
  11: { titulo: 'Taller de Costura', romano: 'III', escenas: [
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.45) brightness(.88)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En el Taller de Costura, las máquinas cosían solas… pero con hilo gris.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.5) brightness(.88)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Los carretes y las cintas métricas tienen puntadas grises… El aprendiz pasó por aquí.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], triste: 1, filtro: 'saturate(.6) brightness(.85)', q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Escucha… algo da saltos muy fuertes al fondo del taller.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.85)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Cosamos el taller otra vez. Cada cosa que remendemos volverá a su lugar.' }
  ] },
  '11fin': { titulo: 'Taller de Costura', romano: 'III', cinta: 'Capítulo III', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi remendó al maniquí, y las máquinas volvieron a coser con hilo dorado.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [4, -6], triste: 1, filtro: 'saturate(.8) brightness(.92)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el hilo maestro del taller tampoco está.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Ya tengo tres hilos maestros. El siguiente me espera detrás de la Puerta de Nubes.' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va hacia la Puerta de Nubes!' },
    { img: 'arboles/kit_11_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Ya casi lo alcanzamos. Vamos a la Puerta de Nubes.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO IV «Puerta de Nubes» (capítulo interno 12; 29 dic 2026, arte de su ChatGPT).
  //   Solo Lumi, Nube y el aprendiz; las criaturas del cielo no hablan. Fondo: el de los niveles de las nubes (arboles/kit_12_1_fondo,
  //   su dibujo). Al final él se lleva el cuarto hilo maestro hacia el Arco de Cristal (Capítulo V del Tapiz).
  12: { titulo: 'Puerta de Nubes', romano: 'IV', escenas: [
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.45) brightness(.88)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En la Puerta de Nubes, las nubes se estaban deshilachando y el viento soplaba gris.' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.5) brightness(.88)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Los globos y los molinillos tienen puntadas grises… El aprendiz pasó por aquí.' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], triste: 1, filtro: 'saturate(.6) brightness(.85)', q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: 'Escucha… ¿eso fue un trueno detrás de la puerta?' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.85)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Cosamos el cielo otra vez. Cada nube que remendemos volverá a brillar.' }
  ] },
  '12fin': { titulo: 'Puerta de Nubes', romano: 'IV', cinta: 'Capítulo IV', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi remendó a la nube de tormenta, y el cielo volvió a brillar.' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [4, -6], triste: 1, filtro: 'saturate(.8) brightness(.92)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el hilo maestro de la puerta tampoco está.' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Ya tengo cuatro hilos maestros. El siguiente me espera en el Arco de Cristal.' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Se va hacia el Arco de Cristal!' },
    { img: 'arboles/kit_12_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'No lo dejaremos escapar. Vamos al Arco de Cristal.' }
  ] },
  // ---------- TIERRA DEL TAPIZ · CAPÍTULO V «Arco de Cristal» (capítulo interno 13; 30 dic 2026, arte de su ChatGPT).
  //   Solo Lumi, Nube y el aprendiz; las criaturas de cristal no hablan. Fondo: el de los niveles de los cristales (arboles/kit_13_1_fondo,
  //   su dibujo). Al final él se lleva el quinto hilo maestro y cruza el arco hacia los Jardines bordados (Capítulo VI del Tapiz).
  13: { titulo: 'Arco de Cristal', romano: 'V', escenas: [
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], triste: 1, filtro: 'saturate(.45) brightness(.88)', fijos: ['lumi_espalda_aguja', 'nube_preocupado'], t: 'En el Arco de Cristal, los cristales habían perdido su brillo y sonaban tristes.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [6, -4], triste: 1, filtro: 'saturate(.5) brightness(.88)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Las mariposas y las tortugas tienen puntadas grises… El aprendiz pasó por aquí.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-6, -6], triste: 1, filtro: 'saturate(.6) brightness(.85)', q: 'Lumi', fijos: ['lumi_asombro', 'nube_preocupado'], t: '¿Oyes ese crujido? Algo grande se mueve junto al arco.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'saturate(.85)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Cosamos cada cristal. Cuando brillen otra vez, el arco nos dejará pasar.' }
  ] },
  '13fin': { titulo: 'Arco de Cristal', romano: 'V', cinta: 'Capítulo V', grande: 'Continuará…', boton: 'Continuar', escenas: [
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'Lumi remendó al gólem de cristal, y todo el arco volvió a brillar.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [4, -6], triste: 1, filtro: 'saturate(.8) brightness(.92)', q: 'Nube', fijos: ['lumi_escucha', 'nube_preocupado'], t: 'Lumi… el hilo maestro del arco tampoco está.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'El aprendiz', actores: ['cap5_aprendiz_listo'], fijos: ['lumi_espalda_aguja'], t: 'Ya tengo cinco hilos maestros. Al otro lado del arco hay un jardín que me espera.' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [-8, -4], triste: 1, filtro: 'brightness(.75) saturate(.8)', q: 'Nube', actores: ['cap5_aprendiz_huye'], fijos: ['lumi_asombro', 'nube_preocupado'], t: '¡Cruzó el Arco de Cristal!' },
    { img: 'arboles/kit_13_1_fondo', tam: [720, 1226], zoom: 1.08, origen: '50% 0%', pan: [0, -10], filtro: 'sepia(.15) saturate(1.1) brightness(1.04)', q: 'Lumi', fijos: ['lumi_espalda_aguja', 'nube_feliz'], t: 'No lo dejaremos escapar. Vamos tras él, al otro lado del arco.' }
  ] }
};
const historiaVista = cap => !!(Save.data && (Save.data.historias || {})[cap]);
// la primera vez que se entra a un capítulo con historia, se ve antes; luego sigue lo que iba a pasar
function conHistoria(cap, luego) { if (HISTORIAS[cap] && !historiaVista(cap)) verHistoria(cap, luego); else luego(); }

function verHistoria(cap, alTerminar) {
  const H = HISTORIAS[cap]; if (!H || document.getElementById('hist_capa')) { if (alTerminar) alTerminar(); return; }
  try { Musica.callar(true); } catch (e) {}   // la historia trae su propia cajita: la música del juego se calla
  try { (Save.data.historias = Save.data.historias || {})[cap] = true; Save.save(); } catch (e) {}
  const A = k => (window.ASSETS || {})[k] || '', fondo = k => A(k.includes('/') ? k : 'historia/' + k), cap1 = String(cap) === '1';
  const E = H.escenas.map(e => Object.assign({}, e, { t: T(e.t), q: e.q ? T(e.q) : '' }));
  const R = Math.random, TAU = Math.PI * 2;

  // ---------- estilos (una sola vez) ----------
  if (!document.getElementById('hist_css')) {
    const st = document.createElement('style'); st.id = 'hist_css';
    st.textContent = `
@font-face{font-family:HCuento;src:url(__F_NUNITO__) format('woff2');font-weight:700}
@font-face{font-family:HTitulo;src:url(__F_FREDOKA__) format('woff2');font-weight:600}
#hist_capa{position:fixed;z-index:50;overflow:hidden;background:#1b1430;opacity:0;transition:opacity .5s;touch-action:none}
#hist_capa.on{opacity:1}
/* PANTALLA COMPLETA (24 dic 2026; Yesli: nada borroso arriba y abajo): en celulares largos el marco mide todo el alto (360 × HP) y la escena se
   agranda Z veces hasta llenarlo, recortando un poco a los lados. El panel y los botones se corren SUBE hacia abajo. Ver ajustar() y pon() */
#hist_marco{position:absolute;left:0;top:0;width:360px;height:640px;overflow:hidden;transform-origin:0 0;user-select:none;-webkit-user-select:none;cursor:pointer;font-family:HCuento,sans-serif}
#hist_capas{position:absolute;left:0;top:0;width:360px;height:640px;transform-origin:0 0}
/* MEMORIA GRÁFICA (24 dic 2026, video de un teléfono de prueba: el fondo se iba y volvía por pedazos): solo la escena que se ve —y la que se
   despide durante el fundido— está puesta; las demás van con display:none y su lienzo en 0 × 0. Con opacity:0 el teléfono las guardaba todas
   (el Capítulo I sumaba 41 pantallas de dibujo a la vez). Ver poner() y herramientas/pruebas/historia_memoria.js */
#hist_marco .esc{position:absolute;inset:0;opacity:0;overflow:hidden;display:none}
#hist_marco .cam{position:absolute;inset:0;transform-origin:50% 35%;will-change:transform}
#hist_marco .cam img{position:absolute;left:0;top:0;width:100%;display:block}
#hist_marco .fijo{position:absolute;inset:0;pointer-events:none}
#hist_marco .cam .pj,#hist_marco .fijo .pj{position:absolute;left:0;top:0;width:auto;transform-origin:50% 100%;filter:drop-shadow(0 5px 5px rgba(40,10,50,.45));will-change:transform,opacity;opacity:0}
#hist_marco .pj.alguien{filter:brightness(.88) drop-shadow(0 0 9px rgba(60,10,90,.85))}
#hist_marco .cam canvas{position:absolute;left:0;top:0;width:360px;height:640px;pointer-events:none}
#hist_marco .toma{position:absolute;left:0;top:0;width:360px;height:640px;overflow:hidden;pointer-events:none;transform-origin:50% 0;
  -webkit-mask-image:linear-gradient(to bottom,#000 0,#000 430px,transparent 482px);mask-image:linear-gradient(to bottom,#000 0,#000 430px,transparent 482px)}
#hist_marco .tira{position:absolute;left:0;top:0;height:480px;will-change:transform}
#hist_marco .tira img{height:480px;width:auto;display:block}
#hist_marco .chispa{position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:radial-gradient(rgba(255,235,150,.95),rgba(255,200,80,0) 68%);mix-blend-mode:screen;opacity:0}
#hist_marco .velo{-webkit-mask-image:linear-gradient(to bottom,transparent 0%,transparent var(--m),#000 calc(var(--m) + 18%));mask-image:linear-gradient(to bottom,transparent 0%,transparent var(--m),#000 calc(var(--m) + 18%))}
#hist_panel{position:absolute;left:5px;width:350px;top:458px;height:156px;box-sizing:border-box;border-style:solid;border-width:55px 50px 45px 30px;
  border-image:url(${A('ui/dialogo')}) 110 100 90 60 fill / 55px 50px 45px 30px stretch;filter:drop-shadow(0 6px 8px rgba(30,5,40,.55));
  transform:translateY(12px);opacity:0;transition:transform .45s cubic-bezier(.2,1.5,.4,1),opacity .3s}
#hist_panel.on{transform:none;opacity:1}
#hist_linea{position:absolute;left:-6px;right:-3px;top:-15px;bottom:-9px;display:flex;align-items:center;justify-content:center;text-align:center;color:#4a2412;font:700 14.6px/1.28 HCuento,sans-serif}
#hist_txt span{opacity:0;animation:histAparece .25s forwards}
@keyframes histAparece{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
#hist_quien{position:absolute;left:10px;top:-48px;width:100px;height:23px;display:flex;align-items:center;justify-content:center;color:#6b2f8c;font:600 15px HTitulo,sans-serif}
#hist_quien.pop{animation:histPop .35s cubic-bezier(.2,1.8,.4,1)}
@keyframes histPop{from{transform:scale(.3)}to{transform:none}}
#hist_sigue{position:absolute;right:-22px;bottom:-8px;width:20px;opacity:0;animation:histLat 1s infinite}
@keyframes histLat{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
#hist_marco .boton{position:absolute;top:10px;z-index:5;transition:transform .1s}
#hist_marco .boton:active{transform:scale(.92)}
#hist_saltar{right:8px;width:128px;height:30px;background:url(${A('ui/boton_ancho')}) center/100% 100% no-repeat;display:flex;align-items:center;justify-content:center;color:#6b2f8c;font:600 14px HTitulo,sans-serif;filter:drop-shadow(0 3px 3px rgba(30,5,40,.5))}
#hist_saltar:active{background-image:url(${A('ui/boton_ancho_apretado')});color:#fff}
#hist_sonido{left:8px;width:36px;height:33px;background:url(${A('ui/icono_sonido_si')}) center/contain no-repeat;filter:drop-shadow(0 3px 3px rgba(30,5,40,.5))}
#hist_sonido.no{background-image:url(${A('ui/icono_sonido_no')})}
#hist_puntos{position:absolute;left:0;right:0;top:620px;text-align:center;z-index:5}
#hist_puntos i{display:inline-block;width:8px;height:8px;margin:0 3px;border-radius:50%;background:#7b4b98;border:1.5px dashed #c79ae0;box-sizing:border-box;transition:all .4s}
#hist_puntos i.on{background:#ffd36b;border-color:#fff3cf;width:18px;border-radius:5px}
#hist_puntos.muchos i{width:6px;height:6px;margin:0 2px}
#hist_puntos.muchos i.on{width:11px}
#hist_costura{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
#hist_titulo{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;z-index:6;text-align:center;background:rgba(30,10,45,.5)}
#hist_titulo .cinta{width:300px;height:70px;background:url(${A('ui/premio_cinta')}) center/100% 100% no-repeat;display:flex;align-items:center;justify-content:center;padding-bottom:8px;box-sizing:border-box;
  color:#fff3cf;font:600 21px HTitulo,sans-serif;letter-spacing:2px;text-shadow:0 2px 0 #4a1660;filter:drop-shadow(0 5px 6px rgba(20,0,30,.5))}
#hist_titulo .grande{font:600 36px/1.1 HTitulo,sans-serif;color:#fff6e6;margin-top:10px;max-width:330px;text-shadow:0 3px 0 #6b2f8c,0 -2px 0 #6b2f8c,2px 0 0 #6b2f8c,-2px 0 0 #6b2f8c,0 6px 10px rgba(0,0,0,.5)}
#hist_titulo .todo{display:flex;flex-direction:column;align-items:center;transform:scale(.2) rotate(-8deg);opacity:0;transition:all .8s cubic-bezier(.2,1.6,.4,1)}
#hist_titulo.on .todo{transform:none;opacity:1}
#hist_titulo .btn{margin-top:28px;width:210px;height:46px;background:url(${A('ui/boton_ancho')}) center/100% 100% no-repeat;display:flex;align-items:center;justify-content:center;color:#6b2f8c;font:600 18px HTitulo,sans-serif;
  filter:drop-shadow(0 4px 4px rgba(20,0,30,.5));animation:histLat 1.4s infinite;opacity:0;transition:opacity .5s 1.2s}
#hist_titulo.on .btn{opacity:1}`;
    document.head.appendChild(st);
  }

  // ---------- la capa encima del lienzo del juego ----------
  const capa = document.createElement('div'); capa.id = 'hist_capa';
  capa.innerHTML = `<div id="hist_marco"><div id="hist_capas"></div>
    <div id="hist_panel"><div id="hist_quien"></div><div id="hist_linea"><div id="hist_txt"></div></div><img id="hist_sigue" src="${A('ui/icono_seguir')}"></div>
    <canvas id="hist_costura" width="720" height="1280" style="display:none"></canvas>
    <div id="hist_sonido" class="boton"></div><div id="hist_saltar" class="boton"></div><div id="hist_puntos"></div>
    <div id="hist_titulo"><div class="todo"><div class="cinta"></div><div class="grande"></div></div><div class="btn"></div></div></div>`;
  document.body.appendChild(capa);
  // los toques en la historia no deben llegar al juego (Phaser escucha el «soltar» en toda la ventana y apretaría el botón de abajo)
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(ev => capa.addEventListener(ev, e => e.stopPropagation()));
  const $ = id => document.getElementById('hist_' + id), marco = $('marco');
  $('saltar').textContent = T('Saltar ▸▸');
  capa.querySelector('.cinta').textContent = T(H.cinta || 'Capítulo ' + H.romano).toUpperCase();
  capa.querySelector('.grande').textContent = T(H.grande || H.titulo);
  capa.querySelector('#hist_titulo .btn').textContent = T(H.boton || '¡A coser!');
  const juego = window.__g, lienzoJuego = (juego && juego.canvas) || document.querySelector('canvas');
  let Z = 1, SUBE = 0;
  function ajustar() {   // la capa calza justo encima del lienzo del juego (mismo tamaño y lugar)
    const r = lienzoJuego ? lienzoJuego.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const k = Math.min(r.width / 360, r.height / 640);
    Object.assign(capa.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const HP = Math.max(640, r.height / k); Z = HP / 640; SUBE = Math.round((HP - 640) * .82);   // queda un respiro abajo para la barra del teléfono
    marco.style.height = HP + 'px'; marco.style.transform = `translate(${(r.width - 360 * k) / 2}px,${(r.height - HP * k) / 2}px) scale(${k})`;
    // TABLETAS (26 dic 2026): si la pantalla es más ancha que el juego, las escenas se agrandan hasta llenar el ancho (sin franjas a los
    // lados); el texto, los botones y los puntos siguen en los 360 del centro. Se recorta un poco arriba y abajo (abajo va el panel).
    const WP = r.width / k, ancho = WP > 361;
    if (ancho) Z = Math.max(Z, WP / 360);
    marco.style.overflow = ancho ? 'visible' : '';
    $('capas').style.transform = ancho ? `translate(${180 * (1 - Z)}px,${-Math.round((640 * Z - HP) * 0.4)}px) scale(${Z})` : Z > 1 ? `translateX(${180 * (1 - Z)}px) scale(${Z})` : '';
    $('panel').style.top = 458 + SUBE + 'px'; $('puntos').style.top = 620 + SUBE + 'px';
    $('saltar').style.top = $('sonido').style.top = 10 + Math.round((HP - 640) * .2) + 'px';
    capa.querySelectorAll('.toma').forEach(tomaAlta);
  }
  const tomaAlta = tm => tm.style.transform = Z > 1 ? `scale(${Math.max(1, (482 + SUBE) / (482 * Z))})` : '';   // la toma llega hasta detrás del panel
  addEventListener('resize', ajustar);
  ajustar();
  requestAnimationFrame(() => capa.classList.add('on'));
  try { if (juego && juego.loop) setTimeout(() => { if (document.getElementById('hist_capa')) { juego.loop.sleep(); if (vivo && lienzoJuego) lienzoJuego.style.visibility = 'hidden'; } }, 550); } catch (e) {}   // el juego descansa mientras tanto

  // ---------- escenas ----------
  const ES = E.map((e, i) => {
    const d = document.createElement('div'); d.className = 'esc';
    const cam = document.createElement('div'); cam.className = 'cam'; cam.innerHTML = `<img src="${fondo(e.img)}">`;
    const [W, Hh] = e.tam || [720, 1280]; if (e.tam) cam.firstChild.style.width = W / 2 + 'px'; if (e.filtro) cam.firstChild.style.filter = e.filtro;
    if (e.origen) cam.style.transformOrigin = e.origen;
    if (e.antes) { const v = document.createElement('img'); v.src = fondo(e.antes); v.style.width = W / 2 + 'px'; cam.appendChild(v); d.antes = v; }
    if (cap1 && i === 1) { const v = document.createElement('img'); v.src = A('historia/' + E[0].img); v.className = 'velo'; cam.appendChild(v); d.velo = v; }
    d.pj = {}; (e.actores || []).forEach(k => { const src = A('historia/' + k); if (!src) return;   // «alguien» sin dibujo aún → sombra provisional
      const im = document.createElement('img'); im.src = src; im.className = 'pj' + (k.startsWith('alguien') ? ' alguien' : ''); cam.appendChild(im); d.pj[k] = im; });
    const cv = document.createElement('canvas'); cv.width = cv.height = 0; d.lienzo = [cv, W, Hh]; if (e.tam) { cv.style.width = W / 2 + 'px'; cv.style.height = Hh / 2 + 'px'; } cam.appendChild(cv);
    d.appendChild(cam);
    if (e.fijos) { const fj = document.createElement('div'); fj.className = 'fijo';   // personajes quietos respecto a la pantalla
      e.fijos.forEach(k => { const src = A('historia/' + k); if (!src) return; const im = document.createElement('img'); im.src = src; im.className = 'pj'; fj.appendChild(im); d.pj[k] = im; });
      d.appendChild(fj); }
    const tom = e.toma || e.cierre;
    if (tom && A('historia/' + tom.img)) { const tm = document.createElement('div'); tm.className = 'toma'; if (e.cierre) tm.style.display = 'none';
      tm.innerHTML = `<div class="tira"><img src="${A('historia/' + tom.img)}">${tom.chispa ? `<div class="chispa" style="left:${tom.chispa[0]}px;top:${tom.chispa[1]}px"></div>` : ''}</div>`;
      tomaAlta(tm); d.appendChild(tm); d.toma = tm; d.tira = tm.firstChild; d.chispa = tm.querySelector('.chispa'); }
    $('capas').appendChild(d); d.cam = cam; d.ctx = cv.getContext('2d'); return d;
  });
  const quitar = d => { d.style.display = 'none'; d.lienzo[0].width = d.lienzo[0].height = 0; };          // suelta su memoria
  function poner(i) { const d = ES[i], [cv, W, Hh] = d.lienzo; if (cv.width !== W) { cv.width = W; cv.height = Hh; } d.style.display = 'block'; void d.offsetWidth; }
  const listos = (i, ms) => Promise.race([Promise.all([...(ES[i] || { querySelectorAll: () => [] }).querySelectorAll('img')].map(im => im.decode ? im.decode().catch(() => {}) : 0)), new Promise(ok => setTimeout(ok, ms))]);   // dibujos ya abiertos antes de mostrarlos
  E.forEach(() => $('puntos').appendChild(document.createElement('i'))); if (E.length > 12) $('puntos').classList.add('muchos');
  const CARRETE = new Image(); CARRETE.src = A('collectibles/carrete_hilo');   // el carrete dorado del juego

  // ---------- sonido: cajita de música con eco (sintetizado, sin archivos), con los volúmenes de Ajustes ----------
  let AC = null, mute = false, musica = null, MUS, FX, ECO;
  try {
    Sfx.init(); AC = Sfx.ctx;
    const aj = Save.aj(), vm = (aj.musica ?? 80) / 100, ve = (aj.efectos ?? 100) / 100;
    MUS = AC.createGain(); MUS.gain.value = 0; MUS.gain.setTargetAtTime(.9 * vm, AC.currentTime, .3); MUS.connect(AC.destination);
    FX = AC.createGain(); FX.gain.value = Sfx.on === false ? 0 : .9 * ve; FX.connect(AC.destination);
    ECO = AC.createConvolver(); const L = Math.floor(AC.sampleRate * 2.6), ir = AC.createBuffer(2, L, AC.sampleRate);   // sala con eco suave
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < L; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
    ECO.buffer = ir;
  } catch (e) { AC = null; }
  const ecoDe = bus => { if (!bus.eco) { bus.eco = AC.createGain(); bus.eco.gain.value = .45; ECO.connect(bus.eco); bus.eco.connect(bus); } return bus.eco; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function salida(g, eco = .6, bus = FX) { const s = AC.createGain(); s.gain.value = .8; g.connect(s).connect(bus); const e = AC.createGain(); e.gain.value = eco; g.connect(e).connect(ECO); ecoDe(bus); }
  function cajita(m, cuando, vol = .07, dur = 2.2, bus = FX) {   // nota de cajita: fundamental + armónicos que se apagan rápido
    if (!AC) return; const t = cuando, g = AC.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); salida(g, .7, bus);
    [[1, 1], [2.01, .35], [3, .12], [4.2, .06]].forEach(([k, v]) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'sine'; o.frequency.value = hz(m) * k;
      gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(.0001, t + dur / (k * k * .6 + .4)); o.connect(gg).connect(g); o.start(t); o.stop(t + dur); });
  }
  function colchon(m, cuando, dur, vol = .022) {
    if (!AC) return; const t = cuando, g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.linearRampToValueAtTime(0, t + dur); f.connect(g); salida(g, .9, MUS);
    [0, 7, 12].forEach(iv => { const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m + iv); o.detune.value = (R() - .5) * 8; o.connect(f); o.start(t); o.stop(t + dur + .1); });
  }
  function ruidoSuave(dur, vol, f1, f2, tipo = 'bandpass', cuando = 0, eco = .3) {
    if (!AC || mute) return; const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
    const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime + cuando; s.buffer = b; fl.type = tipo; fl.Q.value = .8;
    fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + dur * .5); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(fl).connect(g); salida(g, eco); s.start(t);
  }
  const nota = (m, cuando = 0, vol = .06, dur = 1.2) => { if (AC && !mute) cajita(m, AC.currentTime + cuando, vol, dur); };
  const sTic = () => ruidoSuave(.035, .035, 3200, 2600, 'bandpass', 0, .1);                  // toquecito de tela al escribir
  const sTela = () => ruidoSuave(1.1, .16, 350, 1400, 'lowpass', 0, .4);                      // la tela que pasa
  const sPuntada = () => { ruidoSuave(.07, .07, 5000, 3500, 'highpass', 0, .15); ruidoSuave(.12, .05, 900, 600, 'bandpass', .05, .1); };   // la aguja entra y sale
  const sBrillo = () => { if (!AC || mute) return; const t = AC.currentTime; [84, 88, 91, 96].forEach((m, j) => cajita(m, t + j * .09, .045, 2.5)); };
  const sRompe = () => { if (!AC || mute) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle';   // hilo que se revienta
    o.frequency.setValueAtTime(660, t); o.frequency.exponentialRampToValueAtTime(140, t + .25); g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
    o.connect(g); salida(g, .5); o.start(t); o.stop(t + .35); ruidoSuave(.15, .08, 2500, 1200, 'bandpass', 0, .2); };
  const sTijera = () => { ruidoSuave(.05, .09, 6500, 4200, 'highpass', 0, .2); ruidoSuave(.06, .07, 5200, 3800, 'highpass', .09, .2); };   // ris-ras de tijera
  const sVuelo = () => ruidoSuave(.9, .1, 300, 1800, 'bandpass', 0, .5);                       // algo que sale volando
  const sFrena = () => ruidoSuave(.25, .12, 600, 200, 'lowpass');
  // canción de cuna propia en 3/4: [nota midi, tiempos]; en las escenas de la noche va más lenta, más grave y en menor
  const MELODIA = [[76, 1], [79, 1], [84, 1], [83, 2], [81, 1], [77, 1], [81, 1], [84, 1], [83, 3], [76, 1], [79, 1], [84, 1], [88, 2], [84, 1], [81, 1], [79, 1], [77, 1], [74, 1], [79, 2]];
  const ACORDES = [[48, 0], [45, 3], [41, 6], [43, 9], [48, 12], [45, 15], [41, 18], [43, 21]];          // C Am F G (bajo, tiempo)
  const ACORDES_TRISTES = [[45, 0], [41, 3], [38, 6], [40, 9], [45, 12], [41, 15], [38, 18], [40, 21]];  // Am F Dm E
  if (AC) { let prox = AC.currentTime + .3;
    musica = setInterval(() => { if (prox > AC.currentTime + 1.5) return; const triste = !!(E[n] && E[n].triste), tb = 60 / (triste ? 62 : 80), baja = triste ? -12 : 0;
      if (!mute) { let tt = 0; MELODIA.forEach(([m, d]) => { cajita(m + baja, prox + tt * tb, triste ? .055 : .065, 2.4, MUS); tt += d; });
        (triste ? ACORDES_TRISTES : ACORDES).forEach(([m, b]) => { cajita(m + 12, prox + b * tb, .04, 3, MUS); colchon(m + (triste ? 0 : 12), prox + b * tb, 3 * tb); }); }
      prox += 24 * tb; }, 300); }
  $('sonido').onclick = ev => { ev.stopPropagation(); mute = !mute; $('sonido').classList.toggle('no', mute);
    if (AC) [MUS, FX].forEach(b => b.gain.setTargetAtTime(mute ? 0 : b === MUS ? .9 * (Save.aj().musica ?? 80) / 100 : .9 * (Save.aj().efectos ?? 100) / 100, AC.currentTime, .1)); };

  // ---------- utilidades de dibujo ----------
  function curva(pts, paso = 6) {   // Catmull-Rom → puntos densos
    const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(2, Math.round(L / paso));
      for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } }
    out.push(pts[pts.length - 1]); return out;
  }
  function brillo(c, x, y, r, col, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function destello(c, x, y, s, a) { c.strokeStyle = `rgba(255,250,215,${a})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); brillo(c, x, y, s * .8, '255,230,150', a); }
  function hilo(c, ps, k, a, ancho = 5) { const m = Math.max(1, Math.floor(ps.length * k)); c.save(); c.strokeStyle = `rgba(255,214,110,${a})`; c.lineWidth = ancho; c.lineCap = 'round'; c.setLineDash([12, 8]);
    c.shadowColor = 'rgba(255,200,80,.9)'; c.shadowBlur = 14; c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < m; i++) c.lineTo(...ps[i]); c.stroke(); c.restore(); return ps[m - 1]; }
  function aguja(c, x, y, ang) { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#eef0f8'; c.strokeStyle = '#8a8aa0'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(26, 0); c.lineTo(-18, -4); c.lineTo(-22, 0); c.lineTo(-18, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a8aa0'; c.fillRect(-17, -1.2, 7, 2.4); c.restore(); }
  function carrete(c, x, y, h, rot, a) { if (!CARRETE.complete || !CARRETE.naturalWidth || a <= 0) return; const w = h * CARRETE.naturalWidth / CARRETE.naturalHeight;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.drawImage(CARRETE, -w / 2, -h / 2, w, h); c.restore(); }
  // SOMBRA PROVISIONAL de «alguien» (hasta que Yesli lo dibuje): capa con capucha, sin cara, hilos deshilachados abajo y
  // unas tijeras enormes. (x, y) = punta de las tijeras; abre = 0..1 (tijeras cerradas..abiertas); lado = 1 mira a la izquierda.
  function sombra(c, x, y, abre, a, lado = 1, t = 0) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(lado, 1);
    const bx = 70, by = -150;   // el cuerpo queda arriba a la derecha de la punta
    brillo(c, bx, by + 20, 160, '60,10,90', .45);
    c.fillStyle = 'rgba(22,10,34,.92)'; c.beginPath();
    c.moveTo(bx, by - 120); c.bezierCurveTo(bx + 60, by - 118, bx + 70, by - 40, bx + 62, by + 10);
    c.bezierCurveTo(bx + 80, by + 80, bx + 95, by + 140, bx + 80, by + 190);
    for (let i = 0; i <= 8; i++) { const fx = bx + 80 - i * 22, fy = by + 190 + (i % 2 ? 16 : 0) + 6 * Math.sin(t / 300 + i); c.lineTo(fx, fy); }   // borde deshilachado
    c.bezierCurveTo(bx - 110, by + 120, bx - 80, by + 40, bx - 52, by + 6);
    c.bezierCurveTo(bx - 62, by - 50, bx - 50, by - 118, bx, by - 120); c.fill();
    c.fillStyle = 'rgba(8,2,14,.95)'; c.beginPath(); c.ellipse(bx - 6, by - 52, 30, 36, 0, 0, TAU); c.fill();   // hueco de la capucha (sin cara)
    c.strokeStyle = 'rgba(150,120,190,.45)'; c.lineWidth = 2; c.setLineDash([6, 6]);                              // costura de la capa
    c.beginPath(); c.moveTo(bx - 40, by - 20); c.bezierCurveTo(bx - 70, by + 60, bx - 60, by + 140, bx - 70, by + 180); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(40,20,60,.8)'; c.lineWidth = 2; c.beginPath(); const hx = bx - 60 + i * 30; c.moveTo(hx, by + 196); c.quadraticCurveTo(hx + 8 * Math.sin(t / 250 + i), by + 220, hx - 4, by + 240); c.stroke(); }
    // brazo hacia las tijeras
    c.strokeStyle = 'rgba(22,10,34,.95)'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 30, by + 10); c.quadraticCurveTo(bx - 40, by + 80, 30, -30); c.stroke();
    // tijeras: dos hojas que giran en el tornillo
    const ang = .08 + .42 * abre; c.translate(36, -38);
    [ang, -ang].forEach((g, j) => { c.save(); c.rotate(Math.PI * .75 + g);
      c.fillStyle = 'rgba(205,210,225,.95)'; c.strokeStyle = 'rgba(80,80,110,.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -4); c.lineTo(78, j ? 3 : -3); c.lineTo(0, 6); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 6; c.strokeStyle = 'rgba(70,40,90,.95)'; c.beginPath(); c.ellipse(-26, 0, 15, 10, 0, 0, TAU); c.stroke(); c.restore(); });
    c.fillStyle = '#c9a83a'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
    c.restore();
  }
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  let P = [];
  const part = o => P.push(Object.assign({ v: 0, max: 120, vx: 0, vy: 0, s: 3, c: '255,215,110', g: 0 }, o));
  function moverParticulas(c) {
    P = P.filter(p => { p.v++; p.vy += p.g; p.x += p.vx + (p.ondea ? Math.sin((p.v + p.f) / 18) * 1.3 : 0); p.y += p.vy; p.a = (p.a || 0) + (p.giro || 0);
      const al = Math.min(1, p.v / 20, (p.max - p.v) / 25); if (al <= 0 || p.y > c.canvas.height - 400) return false;
      if (p.tipo === 'hoja') { c.save(); c.globalAlpha = al; c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = `rgb(${p.c})`; c.beginPath(); c.ellipse(0, 0, p.s, p.s / 2.3, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(-p.s, 0); c.lineTo(p.s, 0); c.stroke(); c.restore(); }
      else if (p.tipo === 'astilla') { c.save(); c.globalAlpha = al; c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = '#9a5a2a'; c.fillRect(-p.s, -p.s / 3, p.s * 2, p.s / 1.5); c.restore(); }
      else if (p.tipo === 'destello') destello(c, p.x, p.y, p.s * (.6 + .4 * Math.sin(p.v / 6)), al);
      else brillo(c, p.x, p.y, p.s * 2.5, p.c, al);
      return true; });
  }
  // pon un personaje: x = centro, y = pies, h = alto (px de la imagen de 720), o = {flip, a, rot, sx, sy}
  // en pantalla larga los lados se recortan: el que está junto a un borde se corre hacia adentro lo justo para verse igual que antes.
  // «alguien» no se corre: sus tijeras tienen que caer sobre los hilos del fondo
  function adentro(k, x, w) { if (Z <= 1.01 || k.startsWith('alguien')) return x;
    const e = E[n]; if ((e.fijos || []).includes(k)) return 360 + (x - 360) / Z;   // quietos en la pantalla: la misma distancia entre ellos que siempre, para que ninguno tape a otro
    const s = e.zoom || 1, or = (e.origen || '50%').split(' ')[0], ox = or.endsWith('%') ? parseFloat(or) * 3.6 : parseFloat(or);
    const cx = (e.base ? e.base[0] : 0) + ox * (1 - s) + x / 2 * s, m = w / 4 * s, a = 180 * (1 - 1 / Z), g = v => v <= 0 ? a : v >= 3 * a ? 0 : a * (1 - v / (3 * a));
    return x + 2 * (g(cx - m) - g(360 - cx - m)) / s; }
  function pon(k, x, y, h, o = {}) { const im = ES[n].pj[k]; if (!im) return; const pr = (im.naturalWidth / im.naturalHeight) || .7; if (Z > 1.01 && (E[n].fijos || []).includes(k)) h /= Math.sqrt(Z); x = adentro(k, x, h * pr);
    // se mueve y crece solo con transform (tamaño fijo): cambiar width/left en cada cuadro obligaba a volver a pintar la pieza
    if (im.style.transformOrigin || !im.naturalWidth) im._h = h; else if (!im._h || h > im._h * 1.1 || h < im._h * .5) im._h = h;
    const H0 = im._h, w = H0 * pr, e = h / H0, ho = H0 + 'px'; if (im._p !== ho || !im.naturalWidth) { im._p = ho; im.style.width = w / 2 + 'px'; im.style.height = H0 / 2 + 'px'; }
    im.style.opacity = o.a === undefined ? 1 : o.a; im.style.transform = `translate(${(x - w / 2) / 2}px,${(y - H0) / 2}px) scale(${e * (o.flip ? -1 : 1) * (o.sx || 1)},${e * (o.sy || 1)}) rotate(${o.rot || 0}deg)`; }
  const ocultar = (...ks) => ks.forEach(k => { const im = ES[n].pj[k]; if (im) im.style.opacity = 0; });
  const dibujado = k => !!ES[n].pj[k];   // ¿ya está el dibujo de Yesli?
  const resp = (t, v = 1) => 1 + .018 * v * Math.sin(t / 420);                                                            // respiración
  const salto = (t, t1) => { const k = (t - t1) / 420; return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 28 : 0; };           // saltito al hablar
  const rebote = (t, t1) => { const k = (t - t1) / 500; return k > 0 && k < 1 ? Math.sin(k * Math.PI * 3) * (1 - k) * .12 : 0; };   // aplastar de peluche
  const interp = (W, t) => {   // recorrido por puntos [x, y, ms de llegada]; devuelve [x, y, índice del tramo]
    if (t <= W[0][2]) return [W[0][0], W[0][1], -1];
    for (let i = 1; i < W.length; i++) if (t <= W[i][2]) { const k = ease((t - W[i - 1][2]) / (W[i][2] - W[i - 1][2])); return [W[i - 1][0] + (W[i][0] - W[i - 1][0]) * k, W[i - 1][1] + (W[i][1] - W[i - 1][1]) * k, i - 1]; }
    const u = W[W.length - 1]; return [u[0], u[1], W.length - 1];
  };

  // ---------- coreografía de cada escena (coordenadas en la imagen de 720 px) ----------
  const HILOS1 = [[[150, 335], [215, 302], [300, 322], [372, 292]], [[238, 446], [315, 378], [440, 402], [570, 412]], [[315, 378], [345, 470], [380, 535], [445, 578]], [[380, 535], [470, 470], [570, 412]], [[465, 322], [530, 268], [580, 230]]].map(p => curva(p));
  const MOÑOS1 = [[215, 302], [315, 378], [570, 412], [380, 535], [580, 230]];
  const ESTRELLAS1 = [[182, 212], [545, 56], [620, 97], [375, 268]];
  // escena 2: «alguien» entra por la derecha y corta los hilos uno por uno (cada punto = un corte; se queda un momento)
  const CORTES2 = [[548, 292], [560, 410], [322, 402], [208, 322], [262, 452], [345, 526], [318, 598]];
  const RUTA2 = (() => { const W = [[860, 150, 0], [760, 220, 900]]; let t = 1500; CORTES2.forEach(p => { W.push([p[0], p[1], t]); W.push([p[0], p[1], t + 380]); t += 1050; }); W.push([-200, 520, t + 900]); return W; })();
  // escena 3: los carretes que estaban en cada isla se levantan y salen volando a todas partes; «alguien» se va con algunos
  const ISLAS3 = [[110, 370], [240, 350], [290, 470], [420, 255], [620, 190], [610, 375], [525, 480]];
  const DESTINO3 = [[-120, 120], [180, -160], [-140, 640], [420, -180], [860, 40], [870, 520], [760, -140]];
  const ISLAS8 = [[110, 370], [240, 350], [290, 470], [420, 255], [620, 190], [610, 375], [525, 480]];
  const CAMINO8 = curva([[475, 570], [545, 560], [585, 500], [540, 445], [460, 420], [410, 360], [420, 300]]);
  const DIRIGE1 = [
    (c, t, d) => {   // 1 · armonía: los hilos se cosen solos y la luz corre por ellos
      brillo(c, 375, 108, 150, '255,235,160', .25 + .12 * Math.sin(t / 700));
      HILOS1.forEach((ps, i) => { const ini = 600 + i * 700, k = ease((t - ini) / 900); if (k <= 0) return;
        const pt = hilo(c, ps, k, .95);
        if (k < 1) { const q = ps[Math.max(0, Math.floor(ps.length * k) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d['p' + i]) { d['p' + i] = 1; sPuntada(); } }
        else for (let j = 0; j < 2; j++) { const f = ((t / 2600 + i * .23 + j * .5) % 1), q = ps[Math.floor(f * (ps.length - 1))]; brillo(c, q[0], q[1], 16, '255,240,180', .9); } });
      MOÑOS1.forEach((m, i) => { if (t <= 600 + i * 700 + 900) return;
        if (!d['m' + i]) { d['m' + i] = 1; sBrillo(); for (let j = 0; j < 10; j++) part({ x: m[0], y: m[1], vx: (R() - .5) * 4, vy: (R() - .5) * 4, max: 40, s: 3 }); }
        brillo(c, m[0], m[1], 34 + 6 * Math.sin(t / 400 + i), '255,220,120', .55); });
      ESTRELLAS1.forEach((s, i) => destello(c, s[0], s[1], 14 + 8 * Math.sin(t / 500 + i * 1.7), .5 + .5 * Math.sin(t / 500 + i * 1.7)));
      if (R() < .25) part({ x: R() * 720, y: R() * 760, vy: -.3 - R() * .4, vx: (R() - .5) * .3, s: 2 + R() * 3, max: 140, tipo: R() < .3 ? 'destello' : '' });
    },
    (c, t, d) => {   // 2 · la noche: llega «alguien» con unas tijeras enormes y corta las costuras una por una; el color se apaga
      pon('nube_nubecita_dormida', 175, 250 + 8 * Math.sin(t / 900), 165, { a: ease((t - 300) / 1200) * .95, rot: 3 * Math.sin(t / 1300) });
      const m = -20 + 140 * ease((t - 1400) / (RUTA2[RUTA2.length - 2][2] - 1400)); ES[1].velo.style.setProperty('--m', m + '%'); ES[1].velo.style.display = m >= 118 ? 'none' : '';
      const [x, y, tramo] = interp(RUTA2, t), quieto = tramo >= 2 && tramo % 2 === 0, cerca = tramo >= 1 && tramo % 2 === 1;   // tramos pares (desde el 2) = cortando
      const abre = quieto ? .5 + .5 * Math.cos((t % 380) / 380 * TAU) : cerca ? .9 : .3;
      const a = ease(t / 900) * (t > RUTA2[RUTA2.length - 2][2] ? 1 - ease((t - RUTA2[RUTA2.length - 2][2]) / 900) : 1);
      if (dibujado('alguien_llega')) {   // con el dibujo de Yesli: «llega» mientras viaja, «corta» al cortar
        const cortando = quieto && dibujado('alguien_corta');
        // el punto de corte (x, y) cae entre las hojas de las tijeras: en «corta» está a +85 px del centro y 58 px sobre los pies
        const bam = cortando ? 1 + .04 * Math.sin((t % 380) / 380 * TAU) : 1;
        pon(cortando ? 'alguien_corta' : 'alguien_llega', x - 85, y + 58 + 6 * Math.sin(t / 300), 280, { a, rot: cortando ? -3 : 3 * Math.sin(t / 600), sx: bam }); ocultar(cortando ? 'alguien_llega' : 'alguien_corta');
      } else sombra(c, x, y, abre, a * .92, 1, t);
      CORTES2.forEach((r, i) => { const tr = RUTA2[2 + i * 2][2] + 190; if (t < tr) {   // el hilo aún entero, brillando
          brillo(c, r[0], r[1], 22, '255,215,110', .55 + .2 * Math.sin(t / 300 + i)); return; }
        if (!d['r' + i]) { d['r' + i] = 1; sTijera(); setTimeout(sRompe, 70); ES[1].sacudir = performance.now();
          for (let j = 0; j < 16; j++) part({ x: r[0], y: r[1], vx: (R() - .5) * 7, vy: (R() - .8) * 6, g: .15, max: 50, s: 2 + R() * 2 });
          for (let j = 0; j < 2; j++) part({ x: r[0], y: r[1], vx: (R() - .5) * 1.5, vy: .5, g: .02, max: 200, s: 9, tipo: 'hoja', c: '190,170,200', giro: .04 }); }
        brillo(c, r[0], r[1], 40 * (1 - ease((t - tr) / 900)), '255,210,120', .9 * (1 - ease((t - tr) / 900))); });
      if (R() < .05) part({ x: R() * 720, y: -10, vx: (R() - .5), vy: .8 + R(), max: 600, s: 8 + R() * 5, tipo: 'hoja', c: '170,150,185', giro: .03, ondea: 1, f: R() * 99 });
    },
    (c, t, d) => {   // 3 · los carretes dorados se levantan de cada isla y salen volando a todas partes; «alguien» se va con algunos
      const sale = 900;
      ISLAS3.forEach((s, i) => { const t1 = sale + i * 260, k = ease((t - t1) / 1700), dx = DESTINO3[i][0] - s[0], dy = DESTINO3[i][1] - s[1];
        const x = s[0] + dx * k + Math.sin(k * Math.PI) * 60 * (i % 2 ? 1 : -1), y = s[1] - 40 * ease((t - t1 + 500) / 500) + dy * k;
        if (t > t1 - 500 && !d['s' + i]) { d['s' + i] = 1; nota([88, 86, 84, 81, 79, 76, 74][i], 0, .045); }
        if (t > t1 && !d['v' + i]) { d['v' + i] = 1; sVuelo(); }
        if (k < 1) { brillo(c, x, y, 46, '255,210,100', .55 * (1 - k * .5)); carrete(c, x, y, 58, t / 260 + i, 1);
          if (k > 0 && R() < .7) part({ x, y, vx: (R() - .5) * .8, vy: (R() - .5) * .8, s: 2 + R() * 2, max: 45, tipo: R() < .3 ? 'destello' : '' }); }
        if (k > 0) brillo(c, s[0], s[1], 50, '120,100,150', .18 * k);   // donde estaba el carrete queda un hueco apagado
      });
      const ti = 600, kh = ease((t - ti) / 5600), hx = 150 + 830 * kh, hy = 620 - 560 * kh;   // «alguien» corre hacia arriba a la derecha con el saco
      const ah = ease((t - 200) / 700) * (1 - ease((t - 5500) / 900));
      if (dibujado('alguien_huye')) pon('alguien_huye', hx, hy + 140 - Math.abs(Math.sin(t / 140)) * 18, 280, { a: ah, rot: -4 + 4 * Math.sin(t / 140) });   // trotecito
      else { sombra(c, hx, hy, .15, ah * .9, 1, t); [0, 1, 2].forEach(j => carrete(c, hx + 120 + j * 26, hy - 110 + 18 * Math.sin(t / 300 + j), 40, t / 400 + j, ah)); }
      if (R() < .08) part({ x: R() * 720, y: -10, vx: (R() - .5), vy: .8 + R(), max: 600, s: 8 + R() * 5, tipo: 'hoja', c: '150,135,165', giro: .03, ondea: 1, f: R() * 99 });
    },
    (c, t, d) => {   // 4 · amanece en el cuarto de Lumi: bosteza, despierta y Nube entra por la ventana
      const despierta = 2900;
      if (t < despierta) { const est = Math.max(0, Math.sin(Math.min(1, t / despierta) * Math.PI)); pon('lumi_bostezo', 175, 650, 330 * (1 + .05 * est), { a: ease(t / 600), sy: 1 + .03 * est }); ocultar('lumi_sentada_feliz'); }
      else { const r = rebote(t, despierta); pon('lumi_sentada_feliz', 169, 650, 330, { sx: 1 + r, sy: (1 - r) * resp(t) }); ocultar('lumi_bostezo'); if (!d.lv) { d.lv = 1; nota(81, 0, .05); nota(86, .08, .05); } }
      const tn = 3600; if (t > tn) { const k = ease((t - tn) / 1300); pon('nube_feliz', 560 - 60 * (1 - k), 220 + 300 * k + 10 * Math.sin(t / 500), 90 + 150 * k, { flip: 1, a: k, rot: -8 * (1 - k) }); }
      const sol = ease(t / 2500);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const w = .5 + .5 * Math.sin(t / 900 + i * 1.3); c.fillStyle = `rgba(255,220,150,${(.06 + .05 * w) * sol})`; c.beginPath();
        const ox = 470 + i * 30, oy = 200 + i * 30; c.moveTo(ox, oy); c.lineTo(ox + 60, oy + 20); c.lineTo(120 + i * 70, 860); c.lineTo(20 + i * 70, 860); c.closePath(); c.fill(); }
      c.restore();
      brillo(c, 342, 108, 90, '255,225,120', (.45 + .15 * Math.sin(t / 350)) * sol); brillo(c, 252, 195, 55, '255,220,120', (.35 + .2 * Math.sin(t / 260)) * sol);
      brillo(c, 612, 440, 50, '255,215,100', .3 * sol + .15 * Math.sin(t / 500));
      if (R() < .4) part({ x: 150 + R() * 400, y: 300 + R() * 500, vx: -.15 + R() * .3, vy: -.15 - R() * .15, s: 1.5 + R() * 2.5, max: 200, c: '255,245,210' });
    },
    (c, t, d) => {   // 5 · el puente roto: Tilo llega corriendo y avisa, viento, astillas
      const llega = 1500;
      if (t < llega) { const k = Math.max(0, (t - 250) / (llega - 250)); pon('tilo_corre', -160 + 340 * ease(k), 880 - Math.abs(Math.sin(t / 110)) * 26, 330, { rot: -4 + 4 * Math.sin(t / 110) }); ocultar('tilo_senala'); }
      else { const r = rebote(t, llega); pon('tilo_senala', 180, 880 - salto(t, tHabla), 330, { sx: 1 + r, sy: (1 - r) * resp(t, 1.5) }); ocultar('tilo_corre'); if (!d.fr) { d.fr = 1; sFrena(); } }
      pon('lumi_escucha', 590, 885, 320, { flip: 1, a: ease((t - 200) / 700), sy: resp(t) });
      pon('nube_preocupado', 455, 620 + 12 * Math.sin(t / 450), 175, { flip: 1, a: ease((t - 600) / 800), rot: 4 * Math.sin(t / 700) });
      if (t > 300 && !d.s) { d.s = 1; ES[4].sacudir = performance.now(); sRompe(); }
      if (R() < .12) part({ x: -20, y: R() * 800, vx: 3 + R() * 3, vy: .5 + R(), max: 300, s: 8 + R() * 6, tipo: 'hoja', c: R() < .5 ? '170,200,80' : '190,90,200', giro: .08, ondea: 1, f: R() * 99 });
      if (R() < .06) part({ x: 420 + R() * 110, y: 720 + R() * 60, vx: (R() - .5) * .6, vy: .5, g: .08, max: 90, s: 4 + R() * 4, tipo: 'astilla', giro: .1 });
      for (let i = 0; i < 3; i++) { const y = (t / 6 + i * 90) % 380; brillo(c, 398, 400 + y, 10, '220,240,255', .6); }
    },
    (c, t, d) => {   // 6 · Lumi decide: de cerca junto al puente, piensa… y salta decidida cuando habla; Nube la anima
      const decide = Math.min(tHabla + 250, 1e9);
      if (t < decide) { pon('lumi_escucha', 560, 890, 330, { flip: 1, a: ease(t / 600), sy: resp(t) }); ocultar('lumi_asombro'); }
      else { const r = rebote(t, decide); pon('lumi_asombro', 560, 890 - salto(t, decide), 330, { sx: 1 + r, sy: (1 - r) * resp(t) }); ocultar('lumi_escucha');
        if (!d.dec) { d.dec = 1; sBrillo(); for (let j = 0; j < 24; j++) part({ x: 560 + (R() - .5) * 140, y: 640 + (R() - .5) * 160, vx: (R() - .5) * 4, vy: -1 - R() * 3, g: .05, max: 60, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); } }
      const kn = ease((t - 500) / 900); pon('nube_feliz', 380, 660 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { a: kn, rot: 5 * Math.sin(t / 600) });
      if (R() < .06) part({ x: -20, y: R() * 800, vx: 2 + R() * 2, vy: .3 + R() * .5, max: 300, s: 8 + R() * 6, tipo: 'hoja', c: R() < .5 ? '170,200,80' : '190,90,200', giro: .06, ondea: 1, f: R() * 99 });
    },
    (c, t, d) => {   // 7 · el primer carrete: brilla sobre las hojas de papel; Tilo lo señala; Lumi se asombra
      const k = ease((t - 300) / 700); pon('lumi_asombro', 140, 885 + 40 * (1 - k), 320, { a: k, sy: resp(t) });
      const kt = ease((t - 700) / 700); pon('tilo_senala', 600, 905 + 40 * (1 - kt), 290, { flip: 1, a: kt, sy: resp(t, 1.5) });
      const k2 = ease((t - 1100) / 900); pon('nube_feliz', 615, 430 - 60 * (1 - k2) + 12 * Math.sin(t / 480), 170, { flip: 1, a: k2, rot: 5 * Math.sin(t / 600) });
      const cx = 380, cy = 470, pul = .5 + .5 * Math.sin(t / 380);
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(cx, cy); c.rotate(t / 4000);
      for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.fillStyle = `rgba(255,215,120,${.05 + .04 * pul})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -420); c.lineTo(30, -420); c.closePath(); c.fill(); }
      c.restore();
      brillo(c, cx, cy, 190, '255,210,100', .3 + .2 * pul);
      for (let j = 0; j < 3; j++) { const a = t / 700 + j * TAU / 3, x = cx + Math.cos(a) * 230, y = cy + Math.sin(a) * 70; brillo(c, x, y, 22, '255,240,170', Math.sin(a) > 0 ? 1 : .45);
        if (R() < .3) part({ x, y, vx: (R() - .5), vy: -.5 - R(), s: 2 + R() * 2, max: 50 }); }
      if (t > 200 && !d.b) { d.b = 1; sBrillo(); }
      brillo(c, 100, 215, 80, '255,220,120', .35 + .15 * Math.sin(t / 300)); brillo(c, 622, 372, 60, '255,220,120', .3 + .15 * Math.sin(t / 330));
      if (R() < .3) part({ x: 250 + R() * 260, y: 350 + R() * 250, vy: -.6 - R() * .8, vx: (R() - .5) * .4, s: 2 + R() * 2, max: 90, tipo: R() < .3 ? 'destello' : '' });
    },
    (c, t, d) => {   // 8 · la misión: las islas se encienden una a una (allí esperan los hilos) y la aguja de Lumi cose el camino
      pon('lumi_espalda_aguja', 350, 890, 400, { a: ease(t / 900), sy: resp(t) });
      const kn = ease((t - 600) / 900); pon('nube_habla', 175, 590 - salto(t, tHabla) + 12 * Math.sin(t / 450) + 80 * (1 - kn), 215, { a: kn, rot: 4 * Math.sin(t / 650) });
      brillo(c, 172, 228, 90, '255,220,120', .45 + .15 * Math.sin(t / 320));
      ISLAS8.forEach((s, i) => { const ti = 700 + i * 450; if (t < ti) return; const k = ease((t - ti) / 500);
        if (!d['i' + i]) { d['i' + i] = 1; nota([84, 86, 88, 91, 93, 96][i % 6], 0, .05); for (let j = 0; j < 8; j++) part({ x: s[0], y: s[1], vx: (R() - .5) * 3, vy: -R() * 3, max: 45, s: 2.5 }); }
        brillo(c, s[0], s[1], 60 + 10 * Math.sin(t / 500 + i), '255,235,160', .35 * k + .1 * Math.sin(t / 500 + i)); destello(c, s[0], s[1] - 30, 10 * k, .8 * k); });
      const k = ease((t - 700 - ISLAS8.length * 450) / 1800);
      if (k > 0) { const pt = hilo(c, CAMINO8, k, .95, 6); if (k < 1) { const q = CAMINO8[Math.max(0, Math.floor(CAMINO8.length * k) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d.c) { d.c = 1; sPuntada(); } } }
      if (R() < .2) part({ x: R() * 720, y: R() * 760, vy: -.3, vx: .2, s: 2 + R() * 2, max: 140 });
    }
  ];

  // ---------- CAPÍTULO II: coreografía (coordenadas en la imagen de cada escena; los «fijos» en la pantalla de 720 × 1280) ----------
  const sViento = () => ruidoSuave(2.4, .1, 180, 650, 'lowpass', 0, .5);   // ráfaga de viento
  const COPAS2 = [[160, 900], [570, 900], [550, 370], [170, 300]];   // Manzano, Cerezo, Cocotero, Fruto Celestial (en cap2_gris / cap2_color)
  const NOMBRES2 = [.22, .37, .51, .66];   // en qué parte del texto de Eryndor se nombra cada árbol (fracción del texto)
  const HILO2 = [[COPAS2[0], [365, 960], COPAS2[1]], [COPAS2[1], [640, 640], COPAS2[2]], [COPAS2[2], [360, 250], COPAS2[3]]].map(p => curva(p));
  const hojaGris = (x, y, vx = (R() - .5)) => part({ x, y, vx, vy: .6 + R() * .8, max: 500, s: 8 + R() * 5, tipo: 'hoja', c: R() < .5 ? '165,155,175' : '140,130,150', giro: .03, ondea: 1, f: R() * 99 });
  const luciernaga = (x, y, max = 90, c = '255,235,120') => part({ x, y, vx: (R() - .5) * .5, vy: -.15 - R() * .3, s: 2.5 + R() * 2, max, c });
  function lluvia(c, t, a = .18) { c.save(); c.strokeStyle = `rgba(200,210,235,${a})`; c.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) { const x = (i * 97 + t * .05) % 780 - 30, y = (i * 173 + t * .9) % 980 - 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 24); c.stroke(); } c.restore(); }
  function rafagas(c, t, y0, dir = -1) { c.save(); c.lineCap = 'round';   // líneas de viento que cruzan
    for (let i = 0; i < 4; i++) { const f = ((t / 2400 + i * .27) % 1), x = dir < 0 ? 900 - f * 1200 : -300 + f * 1200, y = y0 + i * 150 + 20 * Math.sin(t / 700 + i);
      c.strokeStyle = `rgba(255,255,255,${.22 * Math.sin(f * Math.PI)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 18, x + 140, y + 18, x + 220, y); c.stroke(); }
    c.restore(); }
  const DIRIGE2 = [
    (c, t, d) => {   // 1 · el viaje: Lumi en la grulla (IMG_22735, dibujo corregido de Yesli) y Nube al lado cruzan el cielo hacia la isla, con estela de destellos y viento
      // 24 dic 2026 (Yesli): el dibujo de antes traía otra niña con gorro de bruja y a Nube como nubecita
      if (!d.v) { d.v = 1; sViento(); }
      const K = ease(t / 5200), gx = 130 + 370 * K, gy = 590 - 70 * K + 16 * Math.sin(t / 420);
      rafagas(c, t, 140);
      brillo(c, 620, 610, 170, '220,200,255', .16 + .06 * Math.sin(t / 800));   // la isla lejana, apenas iluminada
      pon('cap2_lumi_grulla', gx, gy, 380, { a: ease(t / 500), rot: -5 + 3 * Math.sin(t / 560) });
      pon('nube_feliz', gx + 230, gy - 250 + 12 * Math.sin(t / 360), 150, { a: ease((t - 400) / 700), rot: 6 * Math.sin(t / 480) });
      if (R() < .5) part({ x: gx - 230 + R() * 80, y: gy - 150 + R() * 90, vx: -1.2 - R(), vy: (R() - .3) * .5, s: 2 + R() * 2, max: 70, tipo: R() < .35 ? 'destello' : '' });
      if (R() < .12) part({ x: 200 + R() * 400, y: 80 + R() * 300, vy: -.2, vx: -.3, s: 2 + R() * 2, max: 120, tipo: 'destello' });
    },
    (c, t, d) => {   // 2 · llegan a la isla apagada: hojas grises que caen, viento que cambia, llovizna y luciérnagas que se apagan
      const K = ease((t - 300) / 6200), x = -260 + 720 * K, h = 430 - 330 * K, y = 760 - 290 * K + 14 * Math.sin(t / 380) * (1 - .5 * K);
      pon('cap2_lumi_grulla', x, y, h, { a: ease(t / 500), rot: -4 + 3 * Math.sin(t / 520) });
      pon('nube_feliz', x - h * .62, y - h * .42 + 10 * Math.sin(t / 330), h * .42, { a: ease((t - 300) / 700), rot: 5 * Math.sin(t / 450) });
      const viento = Math.sin(t / 1300) > 0 ? 1 : -1; if (d.w !== viento) { if (d.w !== undefined) sViento(); d.w = viento; }
      rafagas(c, t, 200, viento > 0 ? 1 : -1);
      if (R() < .18) hojaGris(300 + R() * 620, 430 + R() * 120, viento * (1 + R()));
      if (R() < .06) luciernaga(300 + R() * 560, 470 + R() * 200, 45);
      lluvia(c, t, .14);
    },
    (c, t, d) => {   // 3 · Eryndor entra volando y nombra a los cuatro árboles guardianes: cada copa se enciende un momento
      const K = ease((t - 200) / 1400);
      pon('cap2_eryndor', 380 + 420 * (1 - K), 660 - salto(t, tHabla) * .5 + 14 * Math.sin(t / 480), 320, { a: K, rot: 3 * Math.sin(t / 600) + 8 * (1 - K) });
      if (t > 300 && !d.al) { d.al = 1; sVuelo(); }
      const len = (E[n].t || '').length * 38;
      COPAS2.forEach((p, i) => { const ti = tHabla + NOMBRES2[i] * len; if (t < ti) return; const k = ease((t - ti) / 600);
        if (!d['c' + i]) { d['c' + i] = 1; nota([79, 83, 86, 91][i], 0, .05); for (let j = 0; j < 12; j++) part({ x: p[0] + (R() - .5) * 160, y: p[1] + (R() - .5) * 100, vx: (R() - .5), vy: -.5 - R(), s: 2 + R() * 2, max: 60, tipo: R() < .4 ? 'destello' : '' }); }
        brillo(c, p[0], p[1], 120 + 10 * Math.sin(t / 500 + i), '255,215,120', (.22 + .08 * Math.sin(t / 400 + i)) * k); destello(c, p[0], p[1] - 20, 14 * k, .7 * k); });
      if (R() < .1) hojaGris(R() * 720, 80 + R() * 200);
    },
    (c, t, d) => {   // 4 · el charco de tinta con huellas: gotas de tinta que caen y hacen ondas; Nube se asusta
      pon('cap2_charco', 380, 905, 200, { a: ease(t / 700) });
      const kn = ease((t - 300) / 900); pon('nube_preocupado', 165 - 120 * (1 - kn), 780 - salto(t, tHabla) + 10 * Math.sin(t / 420), 270, { a: kn, rot: 3 * Math.sin(t / 230) });
      [[330, 845, 0], [450, 860, 900], [395, 830, 1700]].forEach(([x, y, f], i) => { const ciclo = 2600, u = ((t + f) % ciclo) / ciclo, caida = .45;
        if (u < caida) { const yy = 260 + (y - 260) * (u / caida) ** 2; c.fillStyle = 'rgba(80,40,120,.9)'; c.beginPath(); c.ellipse(x, yy, 6, 9, 0, 0, TAU); c.fill(); }
        else { const k = (u - caida) / (1 - caida); if (!d['g' + i] || d['g' + i] < Math.floor((t + f) / ciclo)) { d['g' + i] = Math.floor((t + f) / ciclo); nota(62 + i * 3, 0, .03, .8); }
          c.strokeStyle = `rgba(200,160,240,${.7 * (1 - k)})`; c.lineWidth = 3; [1, .6].forEach(m => { c.beginPath(); c.ellipse(x, y, 70 * k * m + 4, 20 * k * m + 2, 0, 0, TAU); c.stroke(); }); } });
      lluvia(c, t, .12);
      if (R() < .06) hojaGris(R() * 720, -10);
    },
    (c, t, d) => {   // 5 · de noche, el encapuchado, de espaldas en una rama alta del árbol de la izquierda; su emblema (estrella de 8 puntas
      //                   con el hilo roto, dibujo de Yesli del 11 dic 2026) brilla apenas y la capa ondea
      const h = 500, x = 255, y = 730, a = ease((t - 400) / 1600);
      pon('cap2_alguien_rama', x, y, h, { a, rot: .6 * Math.sin(t / 900), sx: 1 + .01 * Math.sin(t / 650) });
      brillo(c, x - .028 * h, y - .619 * h, 70, '255,190,90', .28 * a * (.7 + .3 * Math.sin(t / 520)));
      if (t > 600 && !d.v) { d.v = 1; sViento(); }
      if (t > tHabla + 200 && !d.h) { d.h = 1; ruidoSuave(1.6, .08, 120, 300, 'lowpass', 0, .7); }
      if (R() < .05) luciernaga(R() * 720, 300 + R() * 500, 70, '200,220,255');
      if (R() < .08) part({ x: 760, y: R() * 700, vx: -2 - R() * 2, vy: .5, max: 300, s: 8 + R() * 5, tipo: 'hoja', c: '110,90,150', giro: .05, ondea: 1, f: R() * 99 });
    },
    (c, t, d) => {   // 6 · Lumi mira el Manzano, aguja en mano, y decide subir; Nube la anima
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 430, 930 + 60 * (1 - ka), 440, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 430, 930 - salto(t, decide), 440, { sx: 1 + r, sy: (1 - r) * resp(t) });
        if (!d.dec) { d.dec = 1; sBrillo(); for (let j = 0; j < 30; j++) part({ x: 160 + (R() - .5) * 200, y: 900 + (R() - .5) * 140, vx: (R() - .5) * 3, vy: -1 - R() * 2, g: .03, max: 70, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 640, 470 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      brillo(c, COPAS2[0][0], COPAS2[0][1], 130, '255,215,120', .12 + .08 * Math.sin(t / 500) + (t > decide ? .15 : 0));   // el Manzano «llama»
      if (R() < .1) hojaGris(R() * 720, 600 + R() * 100);
    }
  ];
  const DIRIGE2F = [
    (c, t, d) => {   // 7 · el hilo dorado cose las cuatro copas una tras otra; el gris se va y vuelve el color; las luciérnagas se encienden
      const ini = 900, dur = 5400, k = ease((t - ini) / dur), tc = j => j === 0 ? ini : ini + dur * j / 3;   // tc = cuándo llega el hilo a cada copa
      HILO2.forEach((ps, s) => { const ks = Math.min(1, Math.max(0, k * 3 - s)); if (ks <= 0) return; const pt = hilo(c, ps, ks, .95, 6);
        if (ks < 1) { const q = ps[Math.max(0, Math.floor(ps.length * ks) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d['p' + s]) { d['p' + s] = 1; sPuntada(); } }
        else for (let j = 0; j < 2; j++) { const f = ((t / 2600 + s * .23 + j * .5) % 1), q = ps[Math.floor(f * (ps.length - 1))]; brillo(c, q[0], q[1], 16, '255,240,180', .9); } });
      let color = 0;
      COPAS2.forEach((p, j) => { const tj = tc(j); if (t < tj) return; const kj = ease((t - tj) / 1000); color += kj / 4;
        if (!d['c' + j]) { d['c' + j] = 1; sBrillo(); for (let i = 0; i < 26; i++) part({ x: p[0], y: p[1], vx: (R() - .5) * 6, vy: (R() - .5) * 5, max: 55, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); }
        brillo(c, p[0], p[1], 140, '255,225,140', .35 * kj * (1 - .5 * ease((t - tj - 1500) / 2000)) + .08); });
      if (ES[n].antes) ES[n].antes.style.opacity = 1 - color;
      if (color > .99 && R() < .6) luciernaga(R() * 720, 250 + R() * 900, 140);
      else if (R() < .1) hojaGris(R() * 720, 100 + R() * 300);
      pon('lumi_espalda_aguja', 370, 930 + 50 * (1 - ease(t / 900)), 330, { a: ease(t / 900), sy: resp(t) });
      const kn = ease((t - 500) / 900); pon('nube_feliz', 615, 700 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 180, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 8 · la pista: en una rama cuelga un pedazo de la capa con la estrella bordada; Nube lo señala
      const cp = ES[n].pj.cap2_capa_rama; if (cp && !d.o) { d.o = 1; cp.style.transformOrigin = '50% 33%'; }   // gira desde la rama
      const ka = ease((t - 300) / 1200);
      pon('cap2_capa_rama', 545, 640, 420, { a: ka, rot: 1.5 * Math.sin(t / 700) + .7 * Math.sin(t / 290) });
      if (cp) cp.style.filter = `drop-shadow(0 5px 5px rgba(40,10,50,.45)) drop-shadow(0 0 ${8 + 6 * Math.sin(t / 380)}px rgba(255,215,110,${.35 + .25 * Math.sin(t / 380)}))`;
      if (t > 600 && !d.b) { d.b = 1; sBrillo(); }
      const kn = ease((t - 700) / 900); pon('nube_habla', 175, 905 - salto(t, tHabla) + 12 * Math.sin(t / 450) + 80 * (1 - kn), 280, { a: kn, rot: 4 * Math.sin(t / 650) });
      if (R() < .3) luciernaga(R() * 720, 200 + R() * 900, 140);
      if (R() < .05) part({ x: -20, y: R() * 600, vx: 1.5 + R(), vy: .3, max: 400, s: 8 + R() * 5, tipo: 'hoja', c: R() < .5 ? '150,200,90' : '240,150,190', giro: .05, ondea: 1, f: R() * 99 });
    }
  ];
  // ---------- CAPÍTULO III: coordenadas de la cámara en px del fondo de ruinas (853 × 1280); los «fijos», en px de la pantalla de 720 ----------
  const FAROLES3 = [[158, 380], [700, 575], [781, 140], [800, 196]];               // faroles y ventanas de la torre
  const HILO3 = [curva([[158, 380], [300, 250], [470, 330], [600, 470], [700, 575]]), curva([[700, 575], [740, 420], [700, 300], [781, 140]])];
  const polvo3 = (x, y) => part({ x, y, vx: (R() - .5) * .4, vy: .35 + R() * .5, s: 1.5 + R() * 2, max: 260, c: R() < .5 ? '190,180,205' : '160,150,175' });
  function remolino(c, t, d, cx, cy, fuerza) {   // la rasgadura: pedacitos (piedra lila y chispas doradas) que giran y se van hacia adentro
    d.rem = d.rem || []; if (d.rem.length < 46 * fuerza && R() < .5) { const a = R() * TAU; d.rem.push({ a, r: 150 + R() * 170, s: 3 + R() * 5, oro: R() < .35, giro: R() * TAU }); }
    brillo(c, cx, cy, 120, '120,40,170', (.35 + .12 * Math.sin(t / 300)) * fuerza); brillo(c, cx, cy, 38, '255,150,230', (.5 + .25 * Math.sin(t / 170)) * fuerza);
    d.rem = d.rem.filter(q => { q.a += (.012 + 1.6 / Math.max(q.r, 20)) * fuerza; q.r -= (.45 + 30 / Math.max(q.r, 20)) * fuerza; q.giro += .08;
      if (q.r < 8) return false; const k = Math.min(1, q.r / 60), x = cx + Math.cos(q.a) * q.r, y = cy + Math.sin(q.a) * q.r * .62;
      c.save(); c.globalAlpha = .9 * k; c.translate(x, y); c.rotate(q.giro);
      if (q.oro) { c.restore(); destello(c, x, y, q.s * k, .8 * k); return true; }
      c.fillStyle = '#b98ad6'; c.strokeStyle = '#6d3f8f'; c.lineWidth = 1; c.beginPath(); c.moveTo(-q.s * k, -q.s * .6 * k); c.lineTo(q.s * k, -q.s * .3 * k); c.lineTo(q.s * .5 * k, q.s * .7 * k); c.lineTo(-q.s * .7 * k, q.s * .5 * k); c.closePath(); c.fill(); c.stroke(); c.restore(); return true; });
  }
  const DIRIGE3 = [
    (c, t, d) => {   // 1 · la grulla llega volando a las ruinas grises; polvo de piedra que cae; Nube se preocupa
      if (!d.v) { d.v = 1; sViento(); }
      const K = ease((t - 300) / 6000), x = -200 + 720 * K, h = 430 - 290 * K, y = 820 - 300 * K + 14 * Math.sin(t / 380) * (1 - .5 * K);
      pon('cap2_lumi_grulla', x, y, h, { a: ease(t / 500), rot: -4 + 3 * Math.sin(t / 520) });
      pon('nube_feliz', x - h * .62, y - h * .42 - salto(t, tHabla) * .5 + 10 * Math.sin(t / 330), h * .42, { a: ease((t - 300) / 700), rot: 5 * Math.sin(t / 450) });
      rafagas(c, t, 180);
      if (R() < .25) polvo3(R() * 853, R() * 500);
      FAROLES3.forEach((p, i) => brillo(c, p[0], p[1], 40, '230,220,255', .06 + .04 * Math.sin(t / 260 + i * 2)));   // los faroles casi apagados
    },
    (c, t, d) => {   // 2 · Eryndor entra volando y cuenta de los tejedores; un hilo dorado viejo se dibuja apenas en el arco y se apaga
      const K = ease((t - 200) / 1400);
      pon('cap2_eryndor', 380 + 420 * (1 - K), 680 - salto(t, tHabla) * .5 + 14 * Math.sin(t / 480), 320, { a: K, rot: 3 * Math.sin(t / 600) + 8 * (1 - K) });
      if (t > 300 && !d.al) { d.al = 1; sVuelo(); }
      if (t > tHabla) { const k = (t - tHabla) / 4200, a = k < 1 ? Math.sin(k * Math.PI) * .55 : 0; if (a > 0) hilo(c, HILO3[0], Math.min(1, k * 1.4), a, 4); }
      if (R() < .2) polvo3(R() * 853, R() * 400);
    },
    (c, t, d) => {   // 3 · la puerta de piedra con la estrella de 8 puntas y el hilo roto: la estrella late con luz dorada; Nube la señala
      const pu = ES[n].pj.cap3_puerta, ka = ease((t - 200) / 1100), x = 426, y = 900, h = 580;
      pon('cap3_puerta', x, y + 30 * (1 - ka), h, { a: ka });
      if (pu) pu.style.filter = `drop-shadow(0 6px 8px rgba(30,10,50,.5))`;
      const lat = t > tHabla ? .35 + .25 * Math.sin(t / 260) : .12;
      brillo(c, x, y - .48 * h, 170, '255,200,100', lat * ka); if (t > tHabla && !d.b) { d.b = 1; sBrillo(); }
      const kn = ease((t - 600) / 900); pon('nube_habla', 590, 600 - salto(t, tHabla) + 12 * Math.sin(t / 450) + 60 * (1 - kn), 210, { flip: 1, a: kn, rot: 4 * Math.sin(t / 650) });
      if (R() < .2) polvo3(200 + R() * 450, 300 + R() * 200);
    },
    (c, t, d) => {   // 4 · de noche, el encapuchado en lo alto de la torre con el carrete gris; su emblema brilla apenas, hebras grises se le escapan
      const h = 1040, x = 470, y = 1330, a = ease((t - 400) / 1600);
      pon('cap3_alguien_torre', x, y, h, { a, rot: .5 * Math.sin(t / 900), sx: 1 + .008 * Math.sin(t / 650) });
      brillo(c, x - .03 * h, y - .66 * h, 80, '255,190,90', .3 * a * (.7 + .3 * Math.sin(t / 520)));                     // la estrella de 8 puntas
      if (t > 600 && !d.v) { d.v = 1; sViento(); }
      if (t > tHabla + 200 && !d.h) { d.h = 1; ruidoSuave(1.6, .08, 120, 300, 'lowpass', 0, .7); }
      if (R() < .25 * a) part({ x: x + .2 * h + (R() - .5) * 40, y: y - .72 * h + (R() - .5) * 60, vx: -.6 - R(), vy: -.2 + R() * .3, s: 2 + R() * 2, max: 140, c: '185,185,200' });   // hebras del hilo gris
      if (R() < .06) part({ x: 900, y: R() * 700, vx: -2 - R() * 2, vy: .4, max: 300, s: 3 + R() * 2, c: '150,140,175' });
    },
    (c, t, d) => {   // 5 · Lumi mira la torre más alta, aguja en mano, y decide subir; Nube la anima; la torre «llama»
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 400, 930 + 60 * (1 - ka), 440, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 400, 930 - salto(t, decide), 440, { sx: 1 + r, sy: (1 - r) * resp(t) });
        if (!d.dec) { d.dec = 1; sBrillo(); for (let j = 0; j < 30; j++) part({ x: 520 + (R() - .5) * 200, y: 900 + (R() - .5) * 140, vx: (R() - .5) * 3, vy: -1 - R() * 2, g: .03, max: 70, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 160, 640 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      FAROLES3.slice(2).forEach((p, i) => brillo(c, p[0], p[1], 70, '255,215,120', .12 + .08 * Math.sin(t / 500 + i) + (t > decide ? .18 : 0)));
      if (R() < .12) polvo3(R() * 853, 200 + R() * 600);
    }
  ];
  // miedo: Lumi (pose dada) y Nube preocupada tiemblan ante la rasgadura; al susto (tSusto) Lumi salta hacia atrás, la cámara se sacude,
  //   a Nube le salen gotitas de sudor y el viento las jala hacia el mapa. Fijos en px de la pantalla de 720.
  function miedo(c, t, d, cx, cy, tSusto, lumi, lx, ly, lh, yaAsustada) {
    const kl = ease(t / 700), asust = yaAsustada || t > tSusto, temb = asust ? 2.2 * Math.sin(t / 28) : 0;
    if (!yaAsustada && t > tSusto && !d.sus) { d.sus = 1; ES[n].sacudir = performance.now(); sRompe(); }
    if (asust && (!d.sac || t - d.sac > 2600)) { d.sac = t; ES[n].sacudir = performance.now(); }
    const brinco = yaAsustada ? 0 : salto(t, tSusto) * 1.3, atras = asust ? -14 * ease((t - tSusto) / 400) : 0;
    pon(lumi, lx + atras + temb, ly - brinco + 40 * (1 - kl), lh, { a: kl, rot: (asust ? -5 : 0) + .8 * temb, sy: resp(t) });
    const kn = ease((t - 300) / 800), tn = asust ? 2.6 * Math.sin(t / 24 + 1) : 0;
    pon('nube_preocupado', 590 + tn, 900 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 230, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    if (asust && R() < .06) part({ x: 640 + R() * 40, y: 700 + R() * 30, vx: .6, vy: -1.4, g: .06, s: 3, max: 40, c: '140,200,255' });   // gotitas de sudor de Nube (en la cámara)
    if (asust) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const f = (t / 1300 + i / 6) % 1, an = i * 1.1 + t / 3000, r = 420 * (1 - f);   // viento que va hacia la rasgadura
      c.strokeStyle = `rgba(230,200,255,${.3 * Math.sin(f * Math.PI)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .7); c.lineTo(cx + Math.cos(an) * (r - 60), cy + Math.sin(an) * (r - 60) * .7); c.stroke(); } c.restore(); }
  }
  const DIRIGE3F = [
    (c, t, d) => {   // 6 · el hilo dorado cose del farol de la izquierda a la torre; el gris se va y los faroles se encienden uno a uno
      const ini = 900, dur = 5000, k = ease((t - ini) / dur);
      HILO3.forEach((ps, s) => { const ks = Math.min(1, Math.max(0, k * 2 - s)); if (ks <= 0) return; const pt = hilo(c, ps, ks, .95, 6);
        if (ks < 1) { const q = ps[Math.max(0, Math.floor(ps.length * ks) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d['p' + s]) { d['p' + s] = 1; sPuntada(); } }
        else for (let j = 0; j < 2; j++) { const f = ((t / 2600 + s * .23 + j * .5) % 1), q = ps[Math.floor(f * (ps.length - 1))]; brillo(c, q[0], q[1], 16, '255,240,180', .9); } });
      let color = 0;
      FAROLES3.forEach((p, j) => { const tj = ini + dur * [0, .5, .85, 1][j]; if (t < tj) return; const kj = ease((t - tj) / 900); color += kj / 4;
        if (!d['f' + j]) { d['f' + j] = 1; sBrillo(); for (let i = 0; i < 22; i++) part({ x: p[0], y: p[1], vx: (R() - .5) * 5, vy: (R() - .5) * 4, max: 55, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); }
        brillo(c, p[0], p[1], 110, '255,225,140', (.4 + .06 * Math.sin(t / 300 + j)) * kj); });
      if (ES[n].antes) ES[n].antes.style.opacity = 1 - color;
      if (color > .99 && R() < .5) luciernaga(R() * 853, 150 + R() * 800, 140);
      else if (R() < .1) polvo3(R() * 853, R() * 300);
      pon('lumi_espalda_aguja', 370, 930 + 50 * (1 - ease(t / 900)), 330, { a: ease(t / 900), sy: resp(t) });
      const kn = ease((t - 500) / 900); pon('nube_feliz', 600, 700 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 180, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 7 · Lumi ve el mapa: la rasgadura se traga piedras y chispas; Lumi se asusta (salta hacia atrás y tiembla), Nube tiembla
      const ka = ease((t - 200) / 1000), x = 426, y = 700, h = 460, cx = x - 6, cy = y - .34 * h;
      pon('cap3_mapa', x, y + 40 * (1 - ka), h, { a: ka, rot: -2 * (1 - ka) + .6 * Math.sin(t / 900) });
      if (t > 1000) remolino(c, t, d, cx, cy, ease((t - 1000) / 1500) * 1.2);
      if (t > 1000 && !d.v) { d.v = 1; ruidoSuave(2.6, .09, 90, 260, 'lowpass', 0, .8); }
      const tSusto = Math.max(tHabla + 700, 2200);   // primero Lumi, de espaldas, mira el mapa; al asustarse se voltea (pose de asombro)
      if (t < tSusto) { ocultar('lumi_asombro'); pon('lumi_espalda_aguja', 330, 1000 + 40 * (1 - ease(t / 700)), 400, { a: ease(t / 700), sy: resp(t) }); }
      else { ocultar('lumi_espalda_aguja'); miedo(c, t, d, cx, cy, tSusto, 'lumi_asombro', 150, 960, 330); }
      if (t < tSusto) { const kn = ease((t - 300) / 800); pon('nube_preocupado', 590, 900 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 230, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) }); }
    },
    (c, t, d) => {   // 8 · Nube, temblando, teme por la aldea; la rasgadura tira más y todo se sacude
      const x = 426, y = 700, h = 460, cx = x - 6, cy = y - .34 * h;
      pon('cap3_mapa', x, y, h, { rot: .6 * Math.sin(t / 900) });
      remolino(c, t, d, cx, cy, 1.3);
      if (!d.v) { d.v = 1; ruidoSuave(3, .1, 80, 230, 'lowpass', 0, .8); }
      miedo(c, t, d, cx, cy, 600, 'lumi_escucha', 150, 960, 320, 1);
    },
    (c, t, d) => {   // 9 · Eryndor llega volando, preocupado, y explica la rasgadura; Lumi y Nube tiemblan; al final un hilo dorado va hacia la rasgadura
      const x = 426, y = 760, h = 520, cx = x - 6, cy = y - .34 * h;
      { const ke = ease((t - 150) / 1300), aleteo = t < 1450 ? 6 * Math.sin(t / 60) : 0, tre = t > 1450 ? 1.4 * Math.sin(t / 30) : 0;   // entra desde arriba a la izquierda y queda flotando, tembloroso
        pon('cap3_eryndor_miedo', 150 - 230 * (1 - ke) + tre, 480 - 180 * (1 - ke) + 9 * Math.sin(t / 380) - salto(t, tHabla) * .6, 300, { a: Math.min(1, ke * 1.6), rot: -8 * (1 - ke) + aleteo * .5 + tre, sy: resp(t) });
        if (t > 150 && !d.vu) { d.vu = 1; sVuelo(); } }
      pon('cap3_mapa', x, y, h, { rot: .6 * Math.sin(t / 900) });
      remolino(c, t, d, cx, cy, 1.3 + .4 * ease(t / 4000));
      if (!d.v) { d.v = 1; ruidoSuave(3.2, .1, 80, 220, 'lowpass', 0, .8); }
      miedo(c, t, d, cx, cy, 600, 'lumi_escucha', 130, 1000, 300, 1);
      if (t > tHabla + 2500) { const k = ease((t - tHabla - 2500) / 3000), ps = curva([[120, 420], [260, 470], [cx - 40, cy - 30]]), pt = hilo(c, ps, k, .9, 5);
        if (k < 1) { const q = ps[Math.max(0, Math.floor(ps.length * k) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d.p) { d.p = 1; sPuntada(); } } }
    }
  ];
  // ---------- Capítulo IV: la fisura (fondo de 752×1280; coordenadas del fondo). GRIETA4 va de abajo hacia arriba, por donde Lumi cose.
  const GRIETA4 = curva([[156, 900], [203, 861], [258, 783], [313, 689], [329, 595], [344, 501], [368, 407], [423, 336], [438, 258], [548, 133], [618, 0]]);
  const GRIETA4P = [[156, 900], [258, 783], [313, 689], [344, 501], [368, 407], [438, 258], [548, 133]];
  function grieta4(c, t, f) {   // la grieta rosa late; pedacitos lilas se van hacia adentro desde los lados
    GRIETA4P.forEach((p, i) => brillo(c, p[0], p[1], 80 * f, '255,120,210', (.16 + .1 * Math.sin(t / 240 + i * .9)) * Math.min(1, f)));
    if (R() < .3 * f) { const p = GRIETA4P[Math.floor(R() * GRIETA4P.length)], l = R() < .5 ? -1 : 1;
      part({ x: p[0] + l * (140 + R() * 180), y: p[1] + (R() - .5) * 140, vx: -l * (1.2 + R() * 1.6) * f, vy: (R() - .5) * .6, max: 100, s: 2 + R() * 2, c: R() < .5 ? '205,165,235' : '150,140,175' }); }
  }
  function puntadas4(c, ps, k, a) {   // las puntadas en cruz que quedan sobre la grieta ya cosida
    const m = Math.floor(ps.length * k); c.save(); c.strokeStyle = `rgba(255,214,110,${a})`; c.lineWidth = 4; c.lineCap = 'round'; c.shadowColor = 'rgba(255,200,80,.8)'; c.shadowBlur = 8;
    for (let i = 6; i < m; i += 9) { const p = ps[i], q = ps[i - 3], an = Math.atan2(p[1] - q[1], p[0] - q[0]) + Math.PI / 2, dx = Math.cos(an) * 16, dy = Math.sin(an) * 16;
      c.beginPath(); c.moveTo(p[0] - dx, p[1] - dy); c.lineTo(p[0] + dx, p[1] + dy); c.stroke(); }
    c.restore();
  }
  const DIRIGE4 = [
    (c, t, d) => {   // 1 · el cielo partido en dos: la grieta late y se traga pedacitos; Lumi de espaldas, aguja en mano; Nube preocupada
      if (!d.v) { d.v = 1; ruidoSuave(2.6, .08, 90, 260, 'lowpass', 0, .8); }
      grieta4(c, t, 1);
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 300, 1000 + 50 * (1 - kl), 420, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_preocupado', 570, 880 - salto(t, tHabla) * .6 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 220, { flip: 1, a: kn, rot: 3 * Math.sin(t / 260) });
    },
    (c, t, d) => {   // 2 · Eryndor llega preocupado; mientras habla, la grieta se abre un poco más y todo se sacude
      const ke = ease((t - 150) / 1300), aleteo = t < 1450 ? 6 * Math.sin(t / 60) : 0;
      pon('cap3_eryndor_miedo', 200 - 260 * (1 - ke), 600 - 180 * (1 - ke) + 9 * Math.sin(t / 380) - salto(t, tHabla) * .6, 330, { a: Math.min(1, ke * 1.6), rot: -8 * (1 - ke) + aleteo * .5, sy: resp(t) });
      if (t > 150 && !d.vu) { d.vu = 1; sVuelo(); }
      const ab = Math.max(tHabla + 1200, 2800), f = 1 + .7 * ease((t - ab) / 1500);
      grieta4(c, t, f);
      if (t > ab && !d.ab) { d.ab = 1; ES[n].sacudir = performance.now(); sRompe(); ruidoSuave(2.4, .1, 80, 230, 'lowpass', 0, .8); }
      if (R() < .2) polvo3(R() * 752, R() * 300);
    },
    (c, t, d) => {   // 3 · el encapuchado sale de la sombra y corta el hilo dorado: ojos que brillan, chispas y hebras grises; todo se sacude
      const h = 900, x = 380, y = 1220, a = ease((t - 300) / 1500);
      pon('cap4_alguien_corta', x, y, h, { a, rot: .4 * Math.sin(t / 900), sx: 1 + .006 * Math.sin(t / 700) });
      const ey = y - .833 * h, ojo = (.35 + .2 * Math.sin(t / 300)) * a;
      brillo(c, x - .03 * h, ey, 24, '255,200,80', ojo); brillo(c, x + .03 * h, ey, 24, '255,200,80', ojo);
      const sx = x + .097 * h, sy = y - .545 * h, tc = Math.max(tHabla + 900, 2600);
      brillo(c, sx, sy, 90, '255,200,90', (.2 + .15 * Math.sin(t / 120)) * a);
      if (R() < .25 * a) part({ x: sx, y: sy, vx: (R() - .5) * 4, vy: -1 - R() * 2, g: .08, max: 40, s: 2 + R() * 2, tipo: 'destello' });
      if (t > 600 && !d.v) { d.v = 1; sViento(); }
      if (t > tc - 250 && !d.ti) { d.ti = 1; sTijera(); }
      if (t > tc && !d.c) { d.c = 1; sRompe(); ES[n].sacudir = performance.now();
        for (let j = 0; j < 40; j++) part({ x: sx, y: sy, vx: (R() - .5) * 8, vy: (R() - .5) * 6, g: .05, max: 70, s: 2 + R() * 3, tipo: R() < .5 ? 'destello' : '' });
        for (let j = 0; j < 16; j++) part({ x: sx, y: sy, vx: (R() < .5 ? -1 : 1) * (2 + R() * 3), vy: -.5 + R(), g: .02, max: 120, s: 2, c: '185,185,200' }); }
      if (R() < .06) part({ x: R() * 752, y: R() * 500, vx: -1.5 - R(), vy: .3, max: 260, s: 3, c: '150,140,175' });
    },
    (c, t, d) => {   // 4 · un dedal cae del cielo, rebota y su estrella brilla; Lumi se asombra, Nube pregunta
      const x = 376, piso = 760, h = 300, t0 = 400, k = Math.min(1, Math.max(0, (t - t0) / 700));
      let y, rot;
      if (t < t0 + 700) { y = -80 + (piso + 80) * k * k; rot = 200 * k; }
      else { const tb = t - t0 - 700, amp = 70 * Math.exp(-tb / 350); y = piso - Math.abs(Math.sin(tb / 110)) * amp; rot = 8 * Math.exp(-tb / 400) * Math.sin(tb / 90);
        if (!d.g) { d.g = 1; sPuntada(); for (let j = 0; j < 18; j++) part({ x: x + (R() - .5) * 160, y: piso - 10, vx: (R() - .5) * 3, vy: -.5 - R() * 1.5, g: .05, max: 60, s: 2 + R() * 2, c: '200,190,215' }); } }
      pon('cap4_dedal', x, y, h, { a: t < t0 ? 0 : 1, rot });
      if (t > t0 + 1500) { const kb = ease((t - t0 - 1500) / 900); brillo(c, x, y - .57 * h, 120, '255,205,110', (.3 + .15 * Math.sin(t / 220)) * kb);
        if (!d.b) { d.b = 1; sBrillo(); } if (R() < .15) part({ x: x + (R() - .5) * 80, y: y - .57 * h + (R() - .5) * 80, vy: -.4, max: 50, s: 2, tipo: 'destello' }); }
      const kl = ease((t - 200) / 800); pon('lumi_asombro', 170, 1000 + 40 * (1 - kl), 330, { a: kl, sy: resp(t) });
      const kn = ease((t - 600) / 900); pon('nube_habla', 570, 620 - salto(t, tHabla) + 12 * Math.sin(t / 450) + 60 * (1 - kn), 210, { flip: 1, a: kn, rot: 4 * Math.sin(t / 650) });
    },
    (c, t, d) => {   // 5 · Lumi decide coser la fisura: rebota, Nube la anima y la primera puntada dorada entra por abajo de la grieta
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 380, 1000 + 60 * (1 - ka), 440, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 380, 1000 - salto(t, decide), 440, { sx: 1 + r, sy: (1 - r) * resp(t) });
        if (!d.dec) { d.dec = 1; sBrillo(); for (let j = 0; j < 30; j++) part({ x: 376 + (R() - .5) * 200, y: 860 + (R() - .5) * 140, vx: (R() - .5) * 3, vy: -1 - R() * 2, g: .03, max: 70, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 150, 640 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      grieta4(c, t, .8);
      if (t > decide + 300) { const k = .22 * ease((t - decide - 300) / 2500), pt = hilo(c, GRIETA4, k, .95, 6); puntadas4(c, GRIETA4, k, .9);
        if (k < .21) { const q = GRIETA4[Math.max(0, Math.floor(GRIETA4.length * k) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0])); if (!d.p) { d.p = 1; sPuntada(); } } }
    }
  ];
  const DIRIGE4F = [
    (c, t, d) => {   // 6 · la aguja cose la grieta de abajo hacia arriba; el gris se va y el cielo cosido aparece
      const ini = 900, dur = 5000, k = ease((t - ini) / dur);
      if (k > 0) { const pt = hilo(c, GRIETA4, k, .95, 6); puntadas4(c, GRIETA4, k, .95);
        if (k < 1) { const q = GRIETA4[Math.max(0, Math.floor(GRIETA4.length * k) - 3)]; aguja(c, pt[0], pt[1], Math.atan2(pt[1] - q[1], pt[0] - q[0]));
          const s = Math.floor(k * 12); if (s !== d.s) { d.s = s; sPuntada(); for (let j = 0; j < 8; j++) part({ x: pt[0], y: pt[1], vx: (R() - .5) * 4, vy: (R() - .5) * 3, max: 45, s: 2, tipo: 'destello' }); } }
        else for (let j = 0; j < 3; j++) { const f = (t / 2600 + j / 3) % 1, q = GRIETA4[Math.floor(f * (GRIETA4.length - 1))]; brillo(c, q[0], q[1], 18, '255,240,180', .9); } }
      if (ES[n].antes) ES[n].antes.style.opacity = 1 - k;
      if (k >= 1 && !d.fin) { d.fin = 1; sBrillo(); }
      if (k > .99 && R() < .4) luciernaga(R() * 752, 150 + R() * 800, 140);
      pon('lumi_espalda_aguja', 330, 1000 + 50 * (1 - ease(t / 900)), 330, { a: ease(t / 900), sy: resp(t) });
      const kn = ease((t - 500) / 900); pon('nube_feliz', 600, 700 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 180, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 7 · el encapuchado aparece arriba con el carrete gris; el viento le rasga la capucha; Lumi y Nube tiemblan
      const h = 700, x = 376, y = 960, a = ease((t - 300) / 1400), vi = Math.sin(t / 140) * .5 + Math.sin(t / 61) * .5;
      pon('cap4_alguien_rasgada', x, y, h, { a, rot: .8 * vi, sx: 1 + .01 * vi });
      rafagas(c, t, 160, 1);
      if (t > 300 && !d.v) { d.v = 1; sViento(); }
      const cx = x + .137 * h, cy = y - .37 * h;
      brillo(c, cx, cy, 70, '200,200,220', (.18 + .08 * Math.sin(t / 300)) * a);
      if (R() < .3 * a) part({ x: cx + (R() - .5) * 40, y: cy + (R() - .5) * 50, vx: 1 + R() * 1.5, vy: -.3 + R() * .5, max: 140, s: 2 + R() * 2, c: '185,185,200' });   // hebras del hilo gris
      if (t > tHabla + 1400 && !d.s) { d.s = 1; ES[n].sacudir = performance.now(); ruidoSuave(1.8, .09, 100, 280, 'lowpass', 0, .7); }
      const asust = t > tHabla, temb = asust ? 2 * Math.sin(t / 28) : 0, kl = ease(t / 700);
      pon('lumi_asombro', 130 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, rot: .8 * temb, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = asust ? 2.4 * Math.sin(t / 24 + 1) : 0;
      pon('nube_preocupado', 600 + tn, 960 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 210, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 8 · Eryndor, preocupado, cuenta del Gran Telar; a lo lejos, arriba, una luz dorada y hebras grises que suben hacia ella
      const ke = ease((t - 150) / 1300), aleteo = t < 1450 ? 6 * Math.sin(t / 60) : 0, tre = t > 1450 ? 1.2 * Math.sin(t / 30) : 0;
      pon('cap3_eryndor_miedo', 190 - 240 * (1 - ke) + tre, 560 - 160 * (1 - ke) + 9 * Math.sin(t / 380) - salto(t, tHabla) * .6, 310, { a: Math.min(1, ke * 1.6), rot: -8 * (1 - ke) + aleteo * .5 + tre, sy: resp(t) });
      if (t > 150 && !d.vu) { d.vu = 1; sVuelo(); }
      brillo(c, 560, 60, 160, '255,215,130', (.25 + .1 * Math.sin(t / 500)) * ease(t / 1500));   // el Gran Telar, muy lejos
      if (R() < .15) part({ x: 200 + R() * 400, y: 700 + R() * 200, vx: .5 + R() * .5, vy: -1.6 - R(), max: 260, s: 2, c: '185,185,200' });
      const kl = ease((t - 300) / 800); pon('lumi_escucha', 430, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 500) / 800), tn = 1.6 * Math.sin(t / 26); pon('nube_preocupado', 630 + tn, 960 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 190, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 9 · Lumi decide ir al Gran Telar: rebota, un hilo dorado sale de su aguja hacia arriba; Nube feliz
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 380, 1000 + 60 * (1 - ka), 440, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 380, 1000 - salto(t, decide), 440, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 150, 640 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      brillo(c, 560, 40, 180, '255,215,130', .3 + .1 * Math.sin(t / 500));
      if (t > decide + 400) { const ps = curva([[410, 760], [440, 560], [520, 300], [560, 40]]), k = ease((t - decide - 400) / 3000); hilo(c, ps, k, .9, 5);
        if (R() < .3) { const q = ps[Math.floor(R() * Math.max(1, ps.length * k))]; part({ x: q[0], y: q[1], vy: -.5, max: 50, s: 2, tipo: 'destello' }); } }
    }
  ];
  // ---------- CAPÍTULO V: el Gran Telar (fondo cap5_telar, 720 × 1280): estrella ≈ (365, 50); hilos del telar entre x 272 y 452, de y 92 a 232 ----------
  const HILOS5 = Array.from({ length: 13 }, (_, i) => 272 + i * 15);
  function telar5(c, t, f = 1) {   // el corazón del telar late y suben chispitas doradas por sus hilos
    brillo(c, 365, 50, 140, '255,215,120', (.26 + .12 * Math.sin(t / 420)) * f);
    for (let i = 0; i < 5; i++) { const x = HILOS5[(i * 3 + Math.floor(t / 2400)) % 13], y = 232 - ((t / 7 + i * 41) % 140); brillo(c, x, y, 11, '255,235,170', .7 * f); }
  }
  const farol5 = (c, x, y, t, i = 0, a = 1, r = 70) => brillo(c, x, y, r, '255,200,110', a * (.42 + .1 * Math.sin(t / 130 + i * 2) + .06 * Math.sin(t / 47 + i)));   // farol que titila
  const titila5 = (c, ps, t) => ps.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t / 500 + i * 1.7)); if (k > .6) destello(c, x, y, 6 + 6 * k, (k - .6) * 2.2); });   // estrellas que parpadean
  function recuerdo(c, t) {   // el recuerdo: bordes oscuros de foto vieja que parpadean un poco y polvo dorado que flota
    const W = c.canvas.width, g = c.createRadialGradient(W / 2, 470, 180, W / 2, 470, 760);
    g.addColorStop(0, 'rgba(45,25,8,0)'); g.addColorStop(1, `rgba(45,25,8,${.6 + .04 * Math.sin(t / 70)})`); c.fillStyle = g; c.fillRect(0, 0, W, c.canvas.height);
    if (R() < .25) part({ x: R() * W, y: 120 + R() * 700, vx: (R() - .5) * .3, vy: -.25, max: 170, s: 1.5 + R() * 1.5, c: '255,220,160' });
  }
  // un tejedor del cielo: silueta con capucha y SIN cara (Yesli no quiere personajes nuevos); (x, y) = centro; la aguja brilla.
  //   chico = el aprendiz de niño, también en silueta: más bajito, sin aguja, con un carretito gris.
  function tejedor(c, x, y, s, a, t, i = 0, chico = false) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(58,34,14,.94)'; c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(26, -100, 30, -66, 24, -50); c.bezierCurveTo(44, -20, 52, 30, 44, 60);
    for (let k = 0; k <= 6; k++) c.lineTo(44 - k * 14.6, 60 + (k % 2 ? 7 : 0) + 3 * Math.sin(t / 300 + k + i));
    c.bezierCurveTo(-52, 30, -44, -20, -24, -50); c.bezierCurveTo(-30, -66, -26, -100, 0, -100); c.fill();
    c.fillStyle = 'rgba(18,9,3,.96)'; c.beginPath(); c.ellipse(3, -68, 14, 18, 0, 0, TAU); c.fill();   // el hueco de la capucha
    c.restore();
    if (chico) { c.fillStyle = `rgba(150,150,160,${a})`; c.beginPath(); c.arc(x + 30 * s, y + 10 * s, 9 * s, 0, TAU); c.fill(); return; }
    const ax = x + 40 * s, ay = y - 30 * s; brillo(c, ax, ay, 34 * s, '255,215,120', .75 * a); destello(c, ax, ay, 10 * s, .85 * a);
  }
  const ESTRELLA8 = (() => { const p = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 66 : 160, an = -Math.PI / 2 + i * Math.PI / 8, r2 = (i + 1) % 2 ? 66 : 160, an2 = -Math.PI / 2 + (i + 1) * Math.PI / 8;
    for (let k = 0; k < 10; k++) { const f = k / 10; p.push([Math.cos(an) * r * (1 - f) + Math.cos(an2) * r2 * f, Math.sin(an) * r * (1 - f) + Math.sin(an2) * r2 * f]); } } p.push(p[0]); return p; })();
  // la grulla de papel que trae el mensaje (mira a la izquierda): aletea; carta = un sobrecito con lacre colgando del pico
  function grulla(c, x, y, s, a, t, carta, quieta) {
    if (a <= 0) return; const al = quieta ? .15 : Math.sin(t / 110) * .9; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(-s, s);
    c.strokeStyle = '#b8a48a'; c.lineWidth = 2; c.lineJoin = 'round';
    const tri = (col, ...p) => { c.fillStyle = col; c.beginPath(); c.moveTo(...p[0]); p.slice(1).forEach(q => c.lineTo(...q)); c.closePath(); c.fill(); c.stroke(); };
    tri('#e9ddc6', [-6, -6], [20, -6], [-14, -6 - 70 * al]);                 // ala de atrás
    tri('#f6efe2', [-60, 0], [0, -12], [50, 6], [0, 18]);                     // cuerpo
    tri('#f6efe2', [44, 4], [70, -42], [78, -44], [58, 2]);                   // cuello
    tri('#efe4cf', [76, -46], [98, -38], [74, -36]);                          // cabeza
    tri('#efe4cf', [-58, 0], [-92, -36], [-46, -6]);                          // cola
    tri('#fffaf0', [-12, 4], [26, 4], [2, 4 - 82 * al]);                      // ala de delante
    if (carta) { c.strokeStyle = '#8a6a3a'; c.beginPath(); c.moveTo(94, -37); c.lineTo(96, -14); c.stroke(); c.fillStyle = '#f3e3c0'; c.fillRect(84, -14, 26, 18); c.strokeRect(84, -14, 26, 18);
      c.fillStyle = '#c0392b'; c.beginPath(); c.arc(97, -5, 4, 0, TAU); c.fill(); }
    c.restore();
  }
  function hebras5(c, x, y, a, haciaX = 1) {   // hebras del hilo gris que salen de su carrete
    if (R() < .3 * a) part({ x: x + (R() - .5) * 30, y: y + (R() - .5) * 40, vx: haciaX * (.6 + R()), vy: -.4 + R() * .5, max: 150, s: 2 + R() * 2, c: '185,185,200' });
  }
  function choque5(x, y) {   // aguja contra tijera: chispas doradas y grises
    for (let j = 0; j < 26; j++) part({ x, y, vx: (R() - .5) * 9, vy: (R() - .5) * 7, g: .06, max: 55, s: 2 + R() * 3, tipo: R() < .5 ? 'destello' : '', c: R() < .5 ? '255,215,110' : '190,190,205' });
  }
  const aprendiz = (k, x, y, h, t, o = {}) => pon(k, x, y, h, Object.assign({ flip: 1, sy: resp(t), rot: .6 * Math.sin(t / 700) }, o));   // mira a la izquierda, hacia Lumi
  const estrellaPecho = (c, x, y, a, t) => brillo(c, x, y, 40, '255,210,110', (.35 + .2 * Math.sin(t / 260)) * a);

  const DIRIGE5 = [
    (c, t, d) => {   // 1 · llegan al Gran Telar: el corazón dorado late; Lumi de espaldas, Nube le cuenta
      telar5(c, t, ease(t / 1500)); if (!d.v) { d.v = 1; nota(79, .3, .05, 2); nota(83, .7, .05, 2); }
      if (R() < .2) luciernaga(R() * 720, 250 + R() * 500, 140);
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 300, 1000 + 50 * (1 - kl), 430, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_habla', 560, 700 - salto(t, tHabla) + 12 * Math.sin(t / 450) + 60 * (1 - kn), 210, { flip: 1, a: kn, rot: 4 * Math.sin(t / 650) });
    },
    (c, t, d) => {   // 2 · Eryndor llega volando; la cámara sube al corazón del telar y los hilos brillan uno por uno
      const ke = ease((t - 150) / 1300), aleteo = t < 1450 ? 6 * Math.sin(t / 60) : 0;
      pon('cap3_eryndor_miedo', 200 - 260 * (1 - ke), 620 - 180 * (1 - ke) + 9 * Math.sin(t / 380) - salto(t, tHabla) * .6, 330, { a: Math.min(1, ke * 1.6), rot: -8 * (1 - ke) + aleteo * .5, sy: resp(t) });
      if (t > 150 && !d.vu) { d.vu = 1; sVuelo(); }
      telar5(c, t, 1.2); const i = Math.floor(t / 260) % 13; hilo(c, [[HILOS5[i], 92], [HILOS5[i], 232]], 1, .8, 4);
    },
    (c, t, d) => {   // 3 · detrás del telar se abre la rasgadura y lo jala todo; Lumi y Nube se asustan
      const f = .4 + .5 * ease((t - 600) / 2500); remolino(c, t, d, 365, 150, f); telar5(c, t, .8);
      if (t > 1400 && !d.s) { d.s = 1; ES[n].sacudir = performance.now(); sRompe(); ruidoSuave(2.2, .09, 80, 240, 'lowpass', 0, .8); }
      const asust = t > 1400, temb = asust ? 2 * Math.sin(t / 28) : 0, kl = ease(t / 700);
      pon('lumi_asombro', 170 + temb, 1000 + 40 * (1 - kl), 320, { a: kl, rot: .8 * temb, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = asust ? 2.4 * Math.sin(t / 24 + 1) : 0;
      pon('nube_preocupado', 560 + tn, 940 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 220, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 4 · él llega a lo alto del telar, con la capucha rasgada; el viento sopla y el hilo gris se deshilacha
      const h = 640, x = 380, y = 900, a = ease((t - 300) / 1500), vi = Math.sin(t / 140) * .5 + Math.sin(t / 61) * .5;
      pon('cap4_alguien_rasgada', x, y, h, { a, rot: .8 * vi, sx: 1 + .01 * vi });
      rafagas(c, t, 200, 1); telar5(c, t, .5); hebras5(c, x + .137 * h, y - .37 * h, a);
      if (t > 300 && !d.v) { d.v = 1; sViento(); }
      if (t > tHabla + 1500 && !d.s) { d.s = 1; ES[n].sacudir = performance.now(); ruidoSuave(1.8, .09, 100, 280, 'lowpass', 0, .7); }
    },
    (c, t, d) => {   // 5 · Lumi se decide: rebota y un hilo dorado sube desde su aguja hasta el corazón del telar
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 380, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 380, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 150, 660 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      telar5(c, t, 1);
      if (t > decide + 400) { const ps = curva([[420, 760], [470, 560], [420, 300], [365, 60]]), k = ease((t - decide - 400) / 3000); hilo(c, ps, k, .9, 5);
        if (R() < .3) { const q = ps[Math.floor(R() * Math.max(1, ps.length * k))]; part({ x: q[0], y: q[1], vy: -.5, max: 50, s: 2, tipo: 'destello' }); } }
    }
  ];
  const HILOS_R1 = [[[120, 330], [300, 250], [480, 300], [740, 220]], [[150, 520], [380, 430], [560, 470], [780, 400]], [[300, 250], [350, 360], [380, 430]], [[480, 300], [520, 400], [560, 470]]].map(p => curva(p));
  const DIRIGE5F = [
    (c, t, d) => {   // 6 · arriba del telar él la espera, de espaldas a la luz; Lumi y Nube llegan despacio
      const h = 460, x = 470, y = 640, a = ease((t - 600) / 1800), vi = Math.sin(t / 160);
      pon('cap4_alguien_rasgada', x, y, h, { a, rot: .7 * vi });
      telar5(c, t, .6); rafagas(c, t, 300, 1); hebras5(c, x + .137 * h, y - .37 * h, a);
      if (t > 600 && !d.v) { d.v = 1; sViento(); }
      const kl = ease(t / 1400); pon('lumi_espalda_aguja', 220, 1000 + 70 * (1 - kl), 400, { a: kl, sy: resp(t) });
      const kn = ease((t - 500) / 1200); pon('nube_preocupado', 90, 760 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 170, { a: kn, rot: 3 * Math.sin(t / 230) });
    },
    (c, t, d) => {   // 7 · «¿Quieres saber quién soy?»: un destello, cae la capucha rasgada y aparece él, sin capucha (dibujo de Yesli)
      const tc = Math.max(tHabla + 1700, 2600), k = ease((t - tc) / 600), vi = Math.sin(t / 140) * .5 + Math.sin(t / 61) * .5;
      pon('cap4_alguien_rasgada', 400, 900, 640, { a: ease((t - 200) / 1200) * (1 - k), rot: .8 * vi });
      pon('cap5_aprendiz_capucha', 400, 1010, 840, { a: k, sy: resp(t) });   // su dibujo: se quita la capucha
      rafagas(c, t, 220, 1); telar5(c, t, .5);
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      if (t > tc - 150 && !d.f) { d.f = 1; sBrillo(); ruidoSuave(1.4, .1, 300, 1400, 'bandpass', 0, .6); ES[n].sacudir = performance.now();
        for (let j = 0; j < 30; j++) part({ x: 420 + (R() - .5) * 200, y: 520 + (R() - .5) * 300, vx: (R() - .5) * 5, vy: -1 - R() * 3, g: .04, max: 70, s: 2 + R() * 3, tipo: R() < .5 ? 'destello' : '', c: '200,200,215' }); }
      const fl = 1 - ease((t - tc) / 900); if (t > tc - 150) brillo(c, 420, 560, 420, '255,250,235', .85 * fl);
      if (k > .5) estrellaPecho(c, 400 + .061 * 840, 1010 - .36 * 840, k, t);
    },
    (c, t, d) => {   // 8 · «Fui el último aprendiz…»: él, quieto, con la estrella rota que late; Lumi y Nube lo miran asombradas
      const k = ease(t / 900); aprendiz('cap5_aprendiz_listo', 470, 910, 700, t, { a: k });
      estrellaPecho(c, 470 - .059 * 700, 910 - .68 * 700, k, t); hebras5(c, 470 - .1 * 700, 910 - .45 * 700, k, -1); telar5(c, t, .4);
      const kl = ease((t - 300) / 800); pon('lumi_asombro', 150, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 600) / 800); pon('nube_preocupado', 300, 1000 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 160, { a: kn, rot: 3 * Math.sin(t / 230) });
    },
    // ----- el recuerdo -----
    (c, t, d) => {   // R1 · (dibujo de Yesli cap5_r1) los tejedores cosen el cielo: los faroles titilan, la estrella del castillo late y suben chispas del hilo
      if (!d.v) { d.v = 1; [72, 76, 79].forEach((m, j) => nota(m, j * .4, .04, 2.4)); }
      [[191, 107], [77, 145], [291, 589], [524, 788]].forEach(([x, y], i) => farol5(c, x, y, t, i));
      brillo(c, 530, 365, 120, '255,220,130', .3 + .14 * Math.sin(t / 420));
      brillo(c, 264, 941, 80, '255,210,110', .3 + .1 * Math.sin(t / 300));
      if (R() < .35) part({ x: 260 + (R() - .5) * 30, y: 735 + (R() - .5) * 30, vx: 1 + R() * 2, vy: (R() - .5) * .8, max: 90, s: 2 + R() * 2, tipo: 'destello' });
      titila5(c, [[444, 46], [280, 110], [610, 130], [350, 250]], t);
      recuerdo(c, t);
    },
    (c, t, d) => {   // R2 · (cap5_r2) el aprendiz más pequeño ordena los carretes: el farol titila, los carretes brillan y el dedal destella
      farol5(c, 330, 200, t);
      [[581, 428], [673, 597], [536, 941]].forEach(([x, y], i) => brillo(c, x, y, 90, '255,205,100', .22 + .12 * Math.sin(t / 380 + i * 2.1)));
      const g = (t % 2600) / 2600; if (t > 900) destello(c, 528, 704, 14 * Math.sin(g * Math.PI), .95 * Math.sin(g * Math.PI));
      if (t > 900 && !d.b) { d.b = 1; sBrillo(); }
      titila5(c, [[80, 120], [160, 60], [120, 230]], t);
      if (R() < .2) part({ x: 450 + R() * 250, y: 300 + R() * 700, vx: (R() - .5) * .3, vy: -.3, max: 160, s: 1.5 + R() * 1.5, c: '255,215,140' });
      recuerdo(c, t);
    },
    (c, t, d) => {   // R3 · (cap5_r3) de noche practica a escondidas: la islita en su mano brilla más con cada puntada
      farol5(c, 210, 214, t); brillo(c, 96, 972, 80, '255,210,110', .3 + .1 * Math.sin(t / 340));
      const k = ease((t - 600) / 6000); brillo(c, 459, 826, 90 + 60 * k, '255,215,120', (.2 + .3 * k) * (.85 + .15 * Math.sin(t / 260)));
      const p = Math.floor((t - 800) / 750); if (t > 800 && t < 7000 && p !== d.p) { d.p = p; sPuntada(); for (let i = 0; i < 4; i++) part({ x: 398, y: 780, vx: (R() - .5) * 2.5, vy: -R() * 2, max: 50, s: 2, tipo: 'destello' }); }
      if (k >= 1 && !d.b) { d.b = 1; sBrillo(); }
      if (R() < .1) luciernaga(459 + (R() - .5) * 260, 826 + (R() - .5) * 200, 110);
      titila5(c, [[460, 90], [560, 190], [610, 40]], t);
      recuerdo(c, t);
    },
    (c, t, d) => {   // R4 · (cap5_r4) el cielo cruje: la rasgadura de luz rosa late, sacude todo y se traga los pedacitos
      const tc = 1300, f = ease((t - tc) / 1800);
      [[650, 61], [560, 250], [459, 459], [340, 620], [230, 765]].forEach(([x, y], i) => brillo(c, x, y, 110, '255,120,215', (.18 + .14 * Math.sin(t / 200 + i)) * (.4 + .6 * f)));
      if (t > tc && !d.s) { d.s = 1; ES[n].sacudir = performance.now(); sRompe(); ruidoSuave(2.6, .11, 70, 220, 'lowpass', 0, .8); }
      if (t > tc) { remolino(c, t, d, 459, 459, .2 + .5 * f); if ((!d.sac || t - d.sac > 2200)) { d.sac = t; ES[n].sacudir = performance.now(); } }
      farol5(c, 99, 1086, t, 0, .7, 50); farol5(c, 329, 1071, t, 1, .7, 50);
      recuerdo(c, t);
    },
    (c, t, d) => {   // R5 · (cap5_r5) los tejedores se van hacia la luz; el niño estira la mano y los pedacitos de papel suben a la rasgadura
      if (t > 500 && !d.v) { d.v = 1; sVuelo(); }
      brillo(c, 536, 191, 150, '255,120,215', .3 + .14 * Math.sin(t / 240)); brillo(c, 536, 191, 50, '255,220,245', .4 + .2 * Math.sin(t / 150));
      [[115, 428], [650, 597], [474, 1018]].forEach(([x, y], i) => farol5(c, x, y, t, i, 1, 55));
      brillo(c, 405, 627, 60, '255,230,170', .18 + .1 * Math.sin(t / 500));
      d.pp = d.pp || []; if (d.pp.length < 14 && R() < .08) d.pp.push({ x: 80 + R() * 560, y: 1000 + R() * 200, k: 0, v: .0025 + R() * .002, g: R() * TAU });
      d.pp = d.pp.filter(q => { q.k += q.v; q.g += .06; if (q.k >= 1) return false; const x = q.x + (536 - q.x) * q.k * q.k, y = q.y + (191 - q.y) * q.k, s = 9 * (1 - q.k * .7);
        c.save(); c.globalAlpha = .85 * (1 - q.k); c.translate(x, y); c.rotate(q.g); c.fillStyle = '#f1dfe9'; c.strokeStyle = '#c99ab8'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-s, -s * .6); c.lineTo(s, -s * .4); c.lineTo(s * .7, s * .7); c.lineTo(-s * .8, s * .5); c.closePath(); c.fill(); c.stroke(); c.restore(); return true; });
      recuerdo(c, t);
    },
    (c, t, d) => {   // R6 · (cap5_r6) espera cada amanecer: la luz sube y baja, el farol titila y el brillo dorado del carrete se apaga poco a poco
      const dia = .5 + .5 * Math.sin(t / 700 - 1.5), img = ES[n].cam && ES[n].cam.firstChild; if (img) img.style.filter = `brightness(${.7 + .35 * dia}) saturate(${.8 + .2 * dia})`;
      brillo(c, 612, 635, 130, '255,220,150', .25 + .35 * dia);
      farol5(c, 207, 298, t, 0, 1 - .5 * dia);
      const k = ease((t - 800) / 7000); brillo(c, 321, 704, 110, '255,210,110', .45 * (1 - k));
      if (k > .2 && R() < .2 * k) part({ x: 321 + (R() - .5) * 120, y: 704 + (R() - .5) * 120, vx: (R() - .5) * .6, vy: .5, max: 120, s: 2, c: '170,170,180' });
      brillo(c, 597, 115, 70, '255,120,215', .15 + .1 * Math.sin(t / 260));
      recuerdo(c, t);
    },
    (c, t, d) => {   // R7 · (cap5_r7) las torres se caen: piedritas que caen y sacudidas; después, quieto, una lágrima le baja por la cara
      d.st = d.st || []; if (t < 3800 && R() < .22) d.st.push({ x: 66 + R() * 600, y: -30, vy: 2 + R() * 3, s: 5 + R() * 10, g: R() * TAU, vg: (R() - .5) * .2 });
      d.st = d.st.filter(p => { p.vy += .25; p.y += p.vy; p.g += p.vg; if (p.y > 1100) return false; c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.fillStyle = '#8b7d6b'; c.strokeStyle = '#4e4436'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-p.s, -p.s * .6); c.lineTo(p.s * .8, -p.s * .8); c.lineTo(p.s, p.s * .5); c.lineTo(-p.s * .5, p.s * .8); c.closePath(); c.fill(); c.stroke(); c.restore(); return true; });
      if (t < 3800 && (!d.sac || t - d.sac > 1100)) { d.sac = t; ES[n].sacudir = performance.now(); if (t > 300) sRompe(); }
      brillo(c, 650, 153, 80, '255,120,215', .18 + .14 * Math.sin(t / 180));
      if (t > 4500) { const g = ((t - 4500) % 3200) / 3200; if (g < .7) { const q = g / .7; c.save(); c.globalAlpha = .8 * Math.sin(q * Math.PI); c.fillStyle = 'rgba(200,225,255,.9)';
        c.beginPath(); c.ellipse(372, 706 + 60 * q, 4, 6, 0, 0, TAU); c.fill(); c.restore(); } }
      if (R() < .15) polvo3(R() * 720, R() * 500);
      recuerdo(c, t);
    },
    (c, t, d) => {   // R8 · (cap5_r8) toca la puerta y nadie abre: toc-toc-toc (dos veces), un anillo en la puerta y viento gris
      if (!d.v) { d.v = 1; sViento(); }
      d.toc = d.toc || []; [1200, 1650, 2100, 5400, 5850, 6300].forEach((tt, i) => { if (t > tt && !d.toc[i]) { d.toc[i] = 1; ruidoSuave(.09, .2, 200, 120, 'lowpass', 0, .1); ruidoSuave(.04, .08, 900, 600, 'bandpass', .01, .05); d['r' + i] = t; } });
      for (let i = 0; i < 6; i++) { const e = d['r' + i] ? (t - d['r' + i]) / 600 : 2; if (e < 1) { c.save(); c.globalAlpha = .6 * (1 - e); c.strokeStyle = 'rgba(235,225,240,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(540, 665, 14 + 40 * e, 0, TAU); c.stroke(); c.restore(); } }
      brillo(c, 230, 77, 70, '255,120,215', .15 + .12 * Math.sin(t / 220));
      if (R() < .25) part({ x: 740, y: 300 + R() * 800, vx: -2 - R() * 1.5, vy: .2, max: 260, s: 2, c: '175,170,185' });
      recuerdo(c, t);
    },
    (c, t, d) => {   // R9 · (cap5_r9) le cose el hilo gris roto a la estrella: la aguja va y viene, cada puntada suena y la estrella se apaga un poco
      const p = Math.floor((t - 600) / 900), g = ((t - 600) % 900) / 900;
      if (t > 600 && t < 8000) { if (p !== d.p) { d.p = p; sPuntada(); } const q = Math.sin(g * Math.PI); destello(c, 291 + (440 - 291) * q * .9, 666 + (765 - 666) * q * .9, 7, .9); }
      const k = ease((t - 600) / 7000); brillo(c, 440, 765, 110, '255,210,110', (.32 - .2 * k) + .06 * Math.sin(t / 300));
      brillo(c, 536, 69, 70, '255,120,215', .15 + .12 * Math.sin(t / 220));
      if (t > 6000 && !d.g) { d.g = 1; sTijera(); }
      recuerdo(c, t);
    },
    // ----- de vuelta en lo alto del telar -----
    (c, t, d) => {   // 12 · «Esperé años…»: él baja la mirada; hebras grises se van con el viento; Lumi escucha
      const k = ease(t / 900); aprendiz('cap5_aprendiz_listo', 470, 910, 700, t, { a: k, rot: 2 + .5 * Math.sin(t / 700) });
      estrellaPecho(c, 470 - .059 * 700, 910 - .68 * 700, k * .6, t); hebras5(c, 470 - .1 * 700, 910 - .45 * 700, k, -1);
      if (R() < .08) part({ x: 720, y: 200 + R() * 500, vx: -1.5 - R(), vy: .2, max: 300, s: 2, c: '170,170,185' });
      const kl = ease((t - 300) / 800); pon('lumi_escucha', 160, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 600) / 800); pon('nube_preocupado', 310, 1000 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 160, { a: kn, rot: 3 * Math.sin(t / 230) });
    },
    (c, t, d) => {   // 13 · Lumi le ofrece coser juntos: un hilo dorado sale de su aguja hacia él… y se queda en el aire
      const k = ease(t / 900); aprendiz('cap5_aprendiz_listo', 500, 910, 680, t, { a: k });
      estrellaPecho(c, 500 - .059 * 680, 910 - .68 * 680, k, t);
      const kl = ease((t - 200) / 900), paso = 30 * ease((t - tHabla) / 900);
      pon('cap5_lumi_ofrece', 170 + paso, 1005 + 50 * (1 - kl), 440, { a: kl, sy: resp(t) });   // su dibujo L1: de frente, le tiende la mano
      if (t > tHabla + 300) { const ps = curva([[345 + paso, 720], [385, 660], [410, 620], [430, 595]]), kh = .9 * ease((t - tHabla - 300) / 2500); hilo(c, ps, kh, .9, 5); if (!d.h) { d.h = 1; sBrillo(); }
        const pt = ps[Math.max(0, Math.floor(ps.length * kh) - 1)]; brillo(c, pt[0], pt[1], 26, '255,230,150', .8); }
      const kn = ease((t - 500) / 800); pon('nube_preocupado', 70, 500 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 150, { a: kn, rot: 3 * Math.sin(t / 230) });
    },
    (c, t, d) => {   // 13b · «¿Cómo puede una costurera de aldea…?»: él la mira de lado; su carrete gris suelta hebras; Lumi escucha
      const k = ease(t / 900); aprendiz('cap5_aprendiz_listo', 490, 910, 690, t, { a: k, rot: -1.5 + .5 * Math.sin(t / 700) });
      estrellaPecho(c, 490 - .059 * 690, 910 - .68 * 690, k * .5, t); hebras5(c, 490 - .1 * 690, 910 - .45 * 690, k, -1);
      const kl = ease((t - 300) / 800); pon('lumi_escucha', 170, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 600) / 800); pon('nube_preocupado', 320, 1000 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 160, { a: kn, rot: 3 * Math.sin(t / 230) });
    },
    (c, t, d) => {   // 13c · «El hilo dorado guarda su magia»: la aguja de Lumi se enciende; chispas doradas suben y las hebras grises de él se apagan
      const k = ease(t / 900); aprendiz('cap5_aprendiz_listo', 510, 910, 670, t, { a: k });
      hebras5(c, 510 - .1 * 670, 910 - .45 * 670, k * (1 - .7 * ease((t - tHabla) / 2500)), -1);
      const kl = ease((t - 200) / 900), r = t > tHabla ? rebote(t, tHabla) : 0; pon('lumi_espalda_aguja', 230, 1000 + 50 * (1 - kl), 410, { a: kl, sx: 1 + r, sy: (1 - r) * resp(t) });
      const ka = ease((t - tHabla) / 800); brillo(c, 270, 640, 90, '255,215,120', ka * (.45 + .15 * Math.sin(t / 180)));
      if (ka > 0 && R() < .35) part({ x: 260 + R() * 30, y: 650, vx: (R() - .5) * .8, vy: -1 - R(), max: 90, s: 2 + R() * 2, c: '255,215,120' });
      if (t > tHabla && !d.b) { d.b = 1; sBrillo(); }
      const kn = ease((t - 500) / 800); pon('nube_feliz', 90, 760 + 12 * Math.sin(t / 470) + 50 * (1 - kn), 170, { a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 14 · «No.»: levanta las tijeras, el viento gris se arremolina, el hilo dorado de Lumi se corta; todo se sacude
      const k = ease(t / 600), tc = Math.max(tHabla + 300, 1200);
      aprendiz('cap5_aprendiz_ataque', 480, 920, 720, t, { a: k, rot: 1.5 * Math.sin(t / 90) * ease((t - tc) / 400) });
      estrellaPecho(c, 480 + .063 * 720, 920 - .749 * 720, k, t);
      if (t > tc && !d.c) { d.c = 1; sTijera(); setTimeout(sRompe, 90); ES[n].sacudir = performance.now(); choque5(380, 600); }
      if (t > tc && (!d.sac || t - d.sac > 2400)) { d.sac = t; ES[n].sacudir = performance.now(); }
      if (t > tc) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const f = (t / 1100 + i / 7) % 1, an = i * .9 + t / 900, r = 120 + 260 * f;
        c.strokeStyle = `rgba(200,200,215,${.35 * Math.sin(f * Math.PI)})`; c.lineWidth = 4; c.beginPath(); c.arc(480, 600, r, an, an + .7); c.stroke(); } c.restore(); hebras5(c, 480, 560, 1, -1); }
      const asust = t > tc, temb = asust ? 2 * Math.sin(t / 28) : 0, kl = ease(t / 700);
      pon('lumi_asombro', 150 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, rot: .8 * temb, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = asust ? 2.4 * Math.sin(t / 24 + 1) : 0;
      pon('nube_preocupado', 300 + tn, 1000 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 160, { a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 15 · «No voy a permitir que lo destruyas»: Lumi rebota con la aguja en alto; dorado contra gris en el cielo
      const ka = ease(t / 900), decide = tHabla + 250;   // su dibujo L2: de frente, aguja en alto y la mano «¡alto!»
      if (t < decide) pon('cap5_lumi_alto', 250, 1000 + 60 * (1 - ka), 480, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('cap5_lumi_alto', 250, 1000 - salto(t, decide), 480, { sx: 1 + r, sy: (1 - r) * resp(t) });
        if (!d.dec) { d.dec = 1; sBrillo(); for (let j = 0; j < 30; j++) part({ x: 200 + (R() - .5) * 160, y: 580 + (R() - .5) * 140, vx: (R() - .5) * 3, vy: -1 - R() * 2, g: .03, max: 70, s: 2 + R() * 2, tipo: R() < .4 ? 'destello' : '' }); } }
      aprendiz('cap5_aprendiz_listo', 520, 640, 400, t, { a: ease((t - 300) / 900) });
      const kn = ease((t - 600) / 900); pon('nube_feliz', 75, 480 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 150, { a: kn, rot: 5 * Math.sin(t / 600) });
      brillo(c, 210, 580, 160, '255,215,120', .25 + .1 * Math.sin(t / 300)); brillo(c, 520, 420, 140, '180,180,200', .25 + .1 * Math.sin(t / 340));
      if (R() < .2) part({ x: 200 + (R() - .5) * 120, y: 560, vx: 1 + R(), vy: -1 - R(), max: 60, s: 2, tipo: 'destello' });
      hebras5(c, 520, 420, 1, -1);
    }
  ];
  const DIRIGE5F2 = [
    (c, t, d) => {   // 16 · la batalla: él se lanza una y otra vez; aguja contra tijera, chispas doradas y grises
      const tg = 5400, ciclo = t < tg ? (t % 1800) / 1800 : 0, emb = ciclo < .35 ? ease(ciclo / .35) : 1 - ease((ciclo - .35) / .65), x = 520 - 110 * emb;
      if (t < tg) aprendiz('cap5_aprendiz_salta', x, 900 - 40 * emb, 660, t, { flip: 0, a: ease(t / 500), rot: -6 * emb });   // su dibujo H2: salta hacia Lumi con las tijeras
      else { const e = ease((t - tg) / 700); pon('cap5_aprendiz_golpe', 470 + 130 * e, 860 - 90 * Math.sin(e * Math.PI) + 40 * e, 600, { flip: 1, rot: 10 * e });   // su dibujo: Lumi lo golpea
        if (!d.gg) { d.gg = 1; choque5(380, 600); ES[n].sacudir = performance.now(); sRompe(); sBrillo(); } }
      const kl = ease(t / 700), esq = ciclo > .3 && ciclo < .55 ? -25 : 0; pon('lumi_espalda_aguja', 220 + esq, 1000, 380, { a: kl, sy: resp(t), rot: esq ? -4 : 0 });
      const golpe = Math.floor(t / 1800); if (t > 600 && ciclo > .33 && d.g !== golpe) { d.g = golpe; choque5(330, 620); ES[n].sacudir = performance.now(); golpe % 2 ? sTijera() : sPuntada(); }
      brillo(c, 330, 620, 120, '255,215,120', .15 + .1 * Math.sin(t / 200)); rafagas(c, t, 300, -1);
    },
    (c, t, d) => {   // 17 · «¡Cuidado, Lumi!»: él lanza tijeritas grises; Lumi salta a un lado y Nube grita
      const k = ease(t / 500); aprendiz('cap5_aprendiz_lanza', 520, 900, 620, t, { a: k });
      const tl = 900, kv = (t - tl) / 900;
      if (kv > 0 && kv < 1) { c.save(); c.strokeStyle = 'rgba(210,210,225,.8)'; c.lineWidth = 3; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const y = 520 + i * 70, x = 330 - 330 * kv; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 6); c.stroke(); } c.restore(); if (!d.l) { d.l = 1; sTijera(); sViento(); } }
      const sal = t > tl + 300 ? salto(t, tl + 300) * 2.2 : 0, lado = -60 * ease((t - tl - 300) / 400), kl = ease(t / 600);
      pon('lumi_asombro', 220 + lado, 1000 - sal, 300, { a: kl, sy: resp(t), rot: lado ? -6 : 0 });
      const kn = ease((t - 200) / 600), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 90 + tn, 760 - salto(t, tHabla) + 10 * Math.sin(t / 420) + 50 * (1 - kn), 170, { a: kn, rot: 3 * Math.sin(t / 230) + tn });
      if (t > tl + 700 && !d.c) { d.c = 1; choque5(150, 560); ES[n].sacudir = performance.now(); }
    },
    (c, t, d) => {   // 18 · el tajo al Gran Telar: un corte blanco cruza los hilos; la mitad cae y se vuelve gris; la estrella titila
      const tc = 1500, kc = ease((t - tc) / 250);
      pon('cap5_aprendiz_salta', 200, 600, 440, { flip: 1, a: ease(t / 600) * (1 - ease((t - tc - 900) / 700)), sy: resp(t), rot: t > tc ? -10 * ease((t - tc) / 200) : 4 * Math.sin(t / 120) });
      const kr = ease((t - tc) / 700); if (ES[n].antes) ES[n].antes.style.opacity = 1 - kr;   // su dibujo H3: el telar queda roto
      brillo(c, 365, 50, 140, '255,215,120', t < tc ? .3 : .3 * (.5 + .5 * Math.sin(t / 60)) * (1 - .6 * ease((t - tc) / 3000)));
      if (kr < 1) HILOS5.forEach((x, i) => { const roto = i >= 3 && i <= 9, cy = 150 + (i % 3) * 14; c.save(); c.globalAlpha = 1 - kr; c.lineCap = 'round'; c.lineWidth = 4; c.setLineDash([10, 6]);
        if (!roto || t < tc) { c.strokeStyle = 'rgba(255,214,110,.85)'; c.beginPath(); c.moveTo(x, 92); c.lineTo(x, 232); c.stroke(); }
        else { const f = (t - tc) / 1000; c.strokeStyle = 'rgba(255,214,110,.85)'; c.beginPath(); c.moveTo(x, 92); c.lineTo(x + 3 * Math.sin(t / 150 + i), cy); c.stroke();
          const caida = 40 * f * f, gris = Math.min(1, f / 1.5); c.strokeStyle = `rgba(${255 - 70 * gris},${214 - 30 * gris},${110 + 90 * gris},${Math.max(0, .85 - f * .25)})`;
          c.beginPath(); c.moveTo(x + 6 * Math.sin(t / 120 + i), cy + 8 + caida); c.lineTo(x + 10 * Math.sin(t / 200 + i), 232 + caida); c.stroke(); }
        c.restore(); });
      if (t > tc - 120 && !d.ti) { d.ti = 1; sTijera(); }
      if (t > tc && !d.c) { d.c = 1; sRompe(); ES[n].sacudir = performance.now(); choque5(365, 160); }
      if (t > tc && t < tc + 500) { c.save(); c.strokeStyle = `rgba(255,255,255,${1 - ease((t - tc) / 500)})`; c.lineWidth = 10; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 20;
        c.beginPath(); c.moveTo(300 - 100 * (1 - kc), 120); c.lineTo(300 + 140 * kc, 200); c.stroke(); c.restore(); }
      if (t > tc && (!d.sac || t - d.sac > 1800)) { d.sac = t; ES[n].sacudir = performance.now(); }
    },
    (c, t, d) => {   // 19 · se va por la rasgadura con el hilo gris: se achica hacia la luz rosa, dejando una estela gris
      const tl = 2400, kf = ease((t - tl - 300) / 3800), x = 400 + (450 - 400) * kf, y = 1040 + (560 - 1040) * kf, h = 620 * (1 - .85 * kf);
      remolino(c, t, d, 440, 540, .8 + .6 * kf);
      pon('cap5_aprendiz_cansado', 480, 960, 420, { flip: 1, a: ease(t / 500) * (1 - ease((t - tl) / 400)), sy: 1 + .03 * Math.sin(t / 300) });   // su dibujo: cansado, en el suelo
      pon('cap5_aprendiz_huye', x, y, h, { a: ease((t - tl) / 400) * (1 - ease((kf - .85) / .15)), rot: 6 * kf, sy: resp(t) });   // su dibujo H4: de espaldas, con el hilo gris
      if (kf > 0 && kf < .95 && R() < .5) part({ x: x + .05 * h, y: y - .5 * h, vx: (R() - .5) * .6, vy: .6 + R(), max: 120, s: 2 + R() * 2, c: '185,185,200' });
      if (t > tl && !d.v) { d.v = 1; sViento(); sVuelo(); }
      if (kf > .97 && !d.f) { d.f = 1; sRompe(); ES[n].sacudir = performance.now(); }
      const temb = 2 * Math.sin(t / 28), kl = ease(t / 700); pon('lumi_asombro', 170 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, rot: .8 * temb, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 580 + tn, 960 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 200, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 20 · Lumi cose lo que puede (sobre el telar roto de Yesli, H3): puntadas doradas en las puntas rotas; unas vuelven a brillar, otras no
      const P = [[245, 560], [300, 640], [210, 470], [470, 520], [545, 610], [610, 440], [380, 470]], cosidas = 4, k = ease((t - 600) / 5000);
      P.forEach(([x, y], i) => { const ki = Math.max(0, Math.min(1, k * P.length - i));
        if (i < cosidas) { brillo(c, x, y, 50, '255,215,120', ki * (.5 + .15 * Math.sin(t / 200 + i))); if (ki > 0 && ki < 1) { aguja(c, x - 20 + 40 * ki, y - 10 * Math.sin(ki * Math.PI), -.3); } }
        else if (ki > 0) { brillo(c, x, y, 36, '190,190,205', .25 * ki); if (R() < .05) part({ x, y, vx: (R() - .5) * .5, vy: .5, max: 90, s: 2, c: '180,180,195' }); } });
      const s = Math.floor(k * 14); if (k > 0 && k < 1 && s !== d.s) { d.s = s; sPuntada(); }
      brillo(c, 360, 180, 140, '255,215,120', .15 + .12 * k);
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 330, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 500) / 900); pon('nube_preocupado', 590, 940 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 190, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) });
    },
    (c, t, d) => {   // 21 · amanece; una grulla de papel llega volando con un sobrecito
      brillo(c, 720, 520, 420, '255,190,120', .3 + .05 * Math.sin(t / 600));
      const k = ease((t - 600) / 3500), x = 820 + (430 - 820) * k, y = 300 + (560 - 300) * k + 14 * Math.sin(t / 300) * (1 - k);
      pon('cap5_grulla', x, y + 110, 220, { a: ease((t - 600) / 400), sy: k < 1 ? 1 + .08 * Math.sin(t / 90) : resp(t), rot: -4 * (1 - k) });   // su dibujo H5: la grulla con el mensaje
      if (t > 600 && !d.v) { d.v = 1; sVuelo(); [76, 79, 83].forEach((m, j) => nota(m, .8 + j * .3, .04, 2)); }
      if (k >= 1 && !d.l) { d.l = 1; sBrillo(); }
      const kl = ease((t - 200) / 800); pon('lumi_escucha', 190, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 600) / 900); pon('nube_feliz', 600, 960 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 22 · Eryndor lee el mensaje: en la tierra vecina también desaparecen los hilos (hebras grises lejos, a la derecha)
      const ke = ease((t - 150) / 1300), aleteo = t < 1450 ? 6 * Math.sin(t / 60) : 0;
      pon('cap3_eryndor_miedo', 190 - 240 * (1 - ke), 600 - 160 * (1 - ke) + 9 * Math.sin(t / 380) - salto(t, tHabla) * .6, 300, { a: Math.min(1, ke * 1.6), rot: -8 * (1 - ke) + aleteo * .5, sy: resp(t) });
      if (t > 150 && !d.vu) { d.vu = 1; sVuelo(); }
      pon('cap5_grulla', 470, 880 + 6 * Math.sin(t / 400), 190, { sy: resp(t) });
      brillo(c, 720, 520, 420, '255,190,120', .25);
      if (R() < .15) part({ x: 600 + R() * 120, y: 300 + R() * 300, vx: .8 + R(), vy: -.3, max: 200, s: 2, c: '170,170,185' });
      const kl = ease((t - 300) / 800); pon('lumi_escucha', 330, 1000 + 40 * (1 - kl), 280, { a: kl, sy: resp(t) });
      const kn = ease((t - 500) / 800), tn = 1.6 * Math.sin(t / 26); pon('nube_preocupado', 620 + tn, 960 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 180, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 23 · «Entonces nuestro viaje no termina aquí»: Lumi rebota; un hilo dorado va hacia la tierra vecina y la grulla lo sigue
      const ka = ease(t / 900), decide = tHabla + 250;
      if (t < decide) pon('lumi_espalda_aguja', 380, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 380, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 600) / 900); pon('nube_feliz', 150, 660 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { a: kn, rot: 5 * Math.sin(t / 600) });
      brillo(c, 720, 480, 420, '255,190,120', .32 + .05 * Math.sin(t / 600));
      if (t > decide + 400) { const ps = curva([[400, 760], [470, 600], [600, 500], [760, 470]]), k = ease((t - decide - 400) / 3000), pt = hilo(c, ps, k, .9, 5);
        pon('cap5_grulla', Math.min(pt[0], 650), pt[1] + 20, 120, { flip: 1, sy: 1 + .08 * Math.sin(t / 90) }); } else ocultar('cap5_grulla');
    }
  ];
  // LLEGADA A LA TIERRA VECINA (14 dic 2026): 5 escenas sobre los dibujos de Yesli (puente, tierra desde arriba). Coordenadas en la escala de 720.
  const DIRIGEV = [
    (c, t, d) => {   // V1 · el hilo de la grulla se vuelve puente: chispas doradas suben por las cuerdas hacia la tierra de tela
      if (!d.b) { d.b = 1; sBrillo(); }
      brillo(c, 190, 210, 220, '255,215,140', .25 + .05 * Math.sin(t / 600));
      if (R() < .35) { const k = R(); part({ x: 90 + 520 * k, y: 820 - 520 * k, vx: .6 + R() * .4, vy: -.5 - R() * .3, max: 160, s: 2 + R() * 2, c: '255,215,120' }); }
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 230 + 30 * ease(t / 6000), 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_feliz', 560, 900 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // V2 · «¡Mira, Lumi!»: Nube señala la tierra de tela al otro lado
      brillo(c, 600, 260, 200, '255,215,140', .2 + .06 * Math.sin(t / 500));
      if (R() < .25) part({ x: 420 + R() * 260, y: 380 + R() * 140, vx: (R() - .5) * .4, vy: -.4, max: 140, s: 2, c: '255,225,150' });
      const kl = ease(t / 800); pon('lumi_asombro', 200, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 200) / 700); pon('nube_habla', 540, 880 + 10 * Math.sin(t / 420) - salto(t, tHabla) * .5 + 50 * (1 - kn), 200, { flip: 1, a: kn, rot: 4 * Math.sin(t / 300) });
    },
    (c, t, d) => {   // V3 · la tierra vista desde arriba: el sol y hojitas doradas que flotan sobre los jardines
      if (!d.v) { d.v = 1; sViento(); }
      { const k = ease((t - 500) / 2200); if (ES[n].antes) ES[n].antes.style.opacity = 1 - k; }
      brillo(c, 200, 90, 260, '255,210,130', .3 + .05 * Math.sin(t / 700));
      if (R() < .2) part({ x: R() * 520, y: 300 + R() * 500, vx: .3 + R() * .3, vy: -.2, max: 220, s: 2 + R() * 2, c: '255,220,150' });
      const kl = ease(t / 900); pon('lumi_asombro', 220, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_feliz', 580, 940 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // V4 · los bordes grises: hebras que se sueltan y se van con el viento; Lumi aprieta la aguja, Nube tiembla
      if (!d.v) { d.v = 1; sViento(); }
      if (R() < .45) part({ x: 560 + R() * 160, y: 300 + R() * 600, vx: -.4 - R() * .6, vy: (R() - .5) * .3, max: 200, s: 2 + R() * 2, c: '180,178,190' });
      brillo(c, 640, 560, 260, '170,170,185', .18 + .06 * Math.sin(t / 300));
      const kl = ease(t / 800); pon('lumi_espalda_aguja', 150, 1000 + 50 * (1 - kl), 360, { a: kl, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 140 + tn, 600 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 170, { a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // V5 (29 dic) · «el aprendiz llegó primero»: hebras grises suben de los bordes; Lumi mira, Nube tiembla
      if (!d.v) { d.v = 1; sViento(); }
      if (R() < .5) part({ x: R() * 720, y: 1100 + R() * 80, vx: (R() - .5) * .5, vy: -.7 - R() * .5, max: 220, s: 2 + R() * 2, c: '180,178,190' });
      brillo(c, 360, 520, 300, '170,170,185', .16 + .05 * Math.sin(t / 400));
      const kl = ease(t / 800); pon('lumi_espalda_aguja', 260, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 570 + tn, 930 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 190, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // V5 · «¡Vamos!»: Lumi rebota y un hilo dorado baja del puente hacia los jardines
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 170, 1000 + 60 * (1 - ka), 400, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 170, 1000 - salto(t, decide), 400, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 400) / 900); pon('nube_feliz', 140, 600 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 180, { a: kn, rot: 5 * Math.sin(t / 600) });
      brillo(c, 460, 860, 200, '255,210,130', .22 + .06 * Math.sin(t / 500));
      if (t > decide + 300) hilo(c, curva([[200, 760], [280, 700], [360, 760], [420, 820], [460, 860]]), ease((t - decide - 300) / 2600), .9, 5);
    }
  ];
  // CAPÍTULO VI «Jardines bordados» (17 dic 2026). Coordenadas en px de la pantalla de 720 sobre los fondos de Yesli (ver vista6).
  // Hebras grises = el hilo del aprendiz.
  // los fondos del Cap. VI son apaisados y se ven corridos (base): el lienzo se corre igual para dibujar en px de la pantalla
  // (ox = -2 × base[0] de la escena); los actores (dentro de la cámara) se suman ox a mano. Los fijos ya van en px de pantalla.
  const vista6 = (c, ox) => c.setTransform(1, 0, 0, 1, ox, 0);
  const hebrasGrises = (p, x0, x1, y0, y1) => { if (R() < p) part({ x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0), vx: (R() - .5) * .5, vy: .3 + R() * .4, max: 200, s: 2 + R() * 2, c: '178,178,190' }); };
  // el círculo sin flores del centro del jardín: tela gris cortada, con el borde de puntadas rotas y hilos sueltos que se mecen
  function circulo6(c, t, a) {
    if (a <= 0) return; const x = 360, y = 960, rx = 150 * a, ry = 46 * a;
    c.save(); c.globalAlpha = Math.min(1, a); c.fillStyle = 'rgba(120,118,132,.75)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(205,205,215,.9)'; c.lineWidth = 3; c.setLineDash([12, 10]); c.lineDashOffset = -t / 80; c.beginPath(); c.ellipse(x, y, rx + 6, ry + 4, 0, .3, Math.PI * 2 - .4); c.stroke();
    c.setLineDash([]); c.lineCap = 'round'; c.strokeStyle = 'rgba(190,190,202,.85)'; c.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) { const ang = i * .9 + .2, bx = x + Math.cos(ang) * (rx + 6), by = y + Math.sin(ang) * (ry + 4), m = 6 * Math.sin(t / 380 + i);
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + m, by + 14, bx + m * 1.6, by + 26); c.stroke(); }
    c.restore();
  }
  // un río de cinta turquesa que baja de las lomas (camino del Cap. VII)
  function rioCinta(c, t, k) {
    if (k <= 0) return; c.save(); c.globalAlpha = Math.min(1, k); c.lineCap = 'round';
    const P = curva([[300, 1226], [380, 1120], [470, 1040], [560, 930], [640, 860], [720, 820]]), n = Math.max(2, Math.floor(P.length * Math.min(1, k)));
    [[34, 'rgba(70,180,175,.85)'], [24, 'rgba(120,220,210,.9)'], [3, 'rgba(255,255,255,.7)']].forEach(([w, col], j) => {
      c.strokeStyle = col; c.lineWidth = w; if (j === 2) { c.setLineDash([14, 12]); c.lineDashOffset = -t / 40; }
      c.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = P[i]; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); });
    c.restore();
  }
  const DIRIGE6 = [
    (c, t, d) => {   // 6·1 · el jardín dormido: caen hebras grises; Lumi llega de espaldas y Nube mira preocupada
      vista6(c, 357);
      if (!d.v) { d.v = 1; sViento(); }
      hebrasGrises(.35, 0, 720, 150, 650);
      brillo(c, 360, 160, 220, '200,200,210', .12 + .04 * Math.sin(t / 700));
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 300, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_preocupado', 560, 900 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: 3 * Math.sin(t / 300) });
    },
    (c, t, d) => {   // 6·2 · «las flores están dormidas»: una rosa intenta abrirse (brillo tibio) y se apaga otra vez
      vista6(c, 357);
      const lat = Math.max(0, Math.sin(t / 900)); brillo(c, 110, 900, 90, '255,190,200', .22 * lat);
      hebrasGrises(.25, 40, 300, 700, 1000);
      const kl = ease(t / 800); pon('lumi_escucha', 250, 1000 + 40 * (1 - kl), 320, { a: kl, sy: resp(t) });
      const kn = ease((t - 200) / 700), tn = 2 * Math.sin(t / 26); pon('nube_preocupado', 540 + tn, 880 + 10 * Math.sin(t / 420) - salto(t, tHabla) * .5 + 50 * (1 - kn), 200, { flip: 1, a: kn, rot: 3 * Math.sin(t / 240) + tn });
    },
    (c, t, d) => {   // 6·3 · los cortes: la sombra de unas tijeras pasa sobre los tallos (ris-ras) y quedan hilos grises colgando
      vista6(c, 200);
      const tc = 900, kc = ease((t - tc) / 1100);
      if (t > tc && t < tc + 1600) pon('cap5_tijera', 200 + 120 + 260 * kc, 780 + 40 * Math.sin(kc * Math.PI), 130, { a: .55 * (1 - ease((t - tc - 1100) / 500)), rot: -20 + 40 * kc });
      if (t > tc && !d.ti) { d.ti = 1; sTijera(); }
      if (t > tc + 700 && !d.ti2) { d.ti2 = 1; sTijera(); }
      c.save(); c.strokeStyle = 'rgba(185,185,198,.9)'; c.lineWidth = 3; c.lineCap = 'round';
      [[90, 840], [150, 870], [210, 850], [270, 880]].forEach(([x, y], i) => { const k = ease((t - tc - 300 * i) / 500); if (k <= 0) return; const m = 5 * Math.sin(t / 300 + i);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + m, y + 30 * k, x + 2 * m, y + 60 * k); c.stroke(); });
      c.restore();
      const kl = ease(t / 700); pon('lumi_asombro', 480, 1000 + 40 * (1 - kl), 330, { a: kl, sy: resp(t), flip: 1 });
    },
    (c, t, d) => {   // 6·4 · «¿llegó antes que nosotros?»: una ráfaga gris cruza las lomas; Nube tiembla
      vista6(c, 880);
      if (!d.v) { d.v = 1; sViento(); }
      const kr = (t % 3200) / 3200; brillo(c, 720 - 900 * kr, 760, 160, '170,170,185', .2 * Math.sin(kr * Math.PI));
      if (R() < .5) part({ x: 720 - 900 * kr + R() * 80, y: 700 + R() * 120, vx: -1.2 - R(), vy: (R() - .5) * .3, max: 140, s: 2 + R() * 2, c: '180,178,190' });
      const kl = ease(t / 800); pon('lumi_espalda_aguja', 260, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 560 + tn, 920 + 10 * Math.sin(t / 420) - salto(t, tHabla) * .5 + 50 * (1 - kn), 190, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 6·5 · «¡A coser!»: Lumi rebota y su hilo dorado llega a la primera rosa, que vuelve a tener color
      vista6(c, 505);
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 400) / 900); pon('nube_feliz', 580, 760 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 200, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
      if (t > decide + 300) { const kh = ease((t - decide - 300) / 2200); hilo(c, curva([[380, 760], [320, 760], [240, 800], [170, 850], [110, 900]]), kh, .9, 5);
        if (kh >= 1) { brillo(c, 110, 900, 110, '255,170,190', .35 + .1 * Math.sin(t / 300)); if (!d.f) { d.f = 1; sPuntada(); } if (R() < .3) part({ x: 110 + (R() - .5) * 80, y: 900 + (R() - .5) * 60, vx: (R() - .5) * .5, vy: -.5 - R() * .4, max: 120, s: 2 + R() * 2, c: '255,215,120' }); } }
    }
  ];
  const DIRIGE6F = [
    (c, t, d) => {   // 6F·1 · la última flor: el gris se va de abajo hacia arriba y suben chispas doradas de los tallos
      vista6(c, 505);
      const k = ease((t - 600) / 3200); if (ES[n].antes) ES[n].antes.style.opacity = 1 - k;
      if (t > 600 && !d.b) { d.b = 1; sBrillo(); }
      if (k > 0 && k < 1 && R() < .6) part({ x: R() * 720, y: 1150 - 700 * k + R() * 80, vx: (R() - .5) * .4, vy: -.6 - R() * .5, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,170,200' });
      const kl = ease(t / 900); pon('lumi_espalda_aguja', 300, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
      const kn = ease((t - 400) / 900); pon('nube_feliz', 560, 880 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: 5 * Math.sin(t / 600) });
    },
    (c, t, d) => {   // 6F·2 · «¡Despertaron todas!»: Nube salta de alegría y caen pétalos rosados y turquesa
      vista6(c, 880);
      if (R() < .4) part({ x: R() * 720, y: 100 + R() * 200, vx: (R() - .5) * .6, vy: .5 + R() * .5, max: 260, s: 3 + R() * 2, c: R() < .6 ? '255,170,200' : '140,225,215' });
      const kl = ease(t / 800); pon('lumi_sentada_feliz', 230, 1010 + 40 * (1 - kl), 280, { a: kl, sy: resp(t) });
      const kn = ease((t - 200) / 700); pon('nube_habla', 520, 860 - salto(t, tHabla) - 30 * Math.abs(Math.sin(t / 260)) + 50 * (1 - kn), 210, { flip: 1, a: kn, rot: 6 * Math.sin(t / 200) });
    },
    (c, t, d) => {   // 6F·3 · el círculo cortado en el centro: aparece con un ris-ras y una sacudida; Lumi y Nube lo miran
      vista6(c, 505);
      const tc = 1000; if (t > tc - 120 && !d.ti) { d.ti = 1; sTijera(); }
      if (t > tc && !d.c) { d.c = 1; ES[n].sacudir = performance.now(); sRompe(); }
      circulo6(c, t, ease((t - tc) / 500)); hebrasGrises(t > tc ? .3 : 0, 230, 490, 900, 1000);
      const kl = ease(t / 700), temb = t > tc ? 1.6 * Math.sin(t / 30) : 0; pon('lumi_asombro', 150 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 600 + tn, 860 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 180, { flip: 1, a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 6F·4 · el aprendiz aparece desde la derecha con su hilo gris y habla; el círculo sigue ahí
      vista6(c, 505);
      circulo6(c, t, 1); hebrasGrises(.25, 380, 720, 600, 1000);
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 505 + 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      brillo(c, 520, 700, 180, '170,170,185', .2 + .05 * Math.sin(t / 300));
      const kl = ease(t / 800); pon('lumi_espalda_aguja', 180, 1000 + 50 * (1 - kl), 380, { a: kl, sy: resp(t) });
    },
    (c, t, d) => {   // 6F·5 · se va río abajo: un río de cinta turquesa se dibuja y él se aleja por la orilla, cada vez más chico
      vista6(c, 357);
      circulo6(c, t, 1); rioCinta(c, t, ease(t / 1400));
      const tl = 900, kf = ease((t - tl) / 3600), x = 520 + 190 * kf, y = 1080 - 240 * kf, h = 560 * (1 - .8 * kf);
      pon('cap5_aprendiz_huye', 357 + x, y, h, { a: ease((t - tl) / 400) * (1 - ease((kf - .85) / .15)), rot: 4 * kf, sy: resp(t) });
      if (kf > 0 && kf < .95 && R() < .5) part({ x: x, y: y - .5 * h, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 120, s: 2 + R() * 2, c: '185,185,200' });
      if (t > tl && !d.v) { d.v = 1; sViento(); }
      const kl = ease(t / 700); pon('lumi_asombro', 150, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      const kn = ease((t - 300) / 800), tn = 2.4 * Math.sin(t / 24 + 1); pon('nube_preocupado', 300 + tn, 800 - salto(t, tHabla) * .5 + 10 * Math.sin(t / 420) + 50 * (1 - kn), 170, { a: kn, rot: 3 * Math.sin(t / 230) + tn });
    },
    (c, t, d) => {   // 6F·6 · «lo seguimos»: Lumi rebota y su hilo dorado sigue el río de cinta hacia las lomas
      vista6(c, 357);
      circulo6(c, t, 1); rioCinta(c, t, 1);
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 300, 1000 + 60 * (1 - ka), 430, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 300, 1000 - salto(t, decide), 430, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      const kn = ease((t - 400) / 900); pon('nube_feliz', 130, 780 + 12 * Math.sin(t / 470) + 60 * (1 - kn), 190, { a: kn, rot: 5 * Math.sin(t / 600) });
      if (t > decide + 300) hilo(c, curva([[320, 800], [420, 1000], [480, 1040], [560, 930], [640, 860], [720, 820]]), ease((t - decide - 300) / 2600), .9, 5);
      brillo(c, 640, 860, 140, '255,215,140', .15 + .06 * Math.sin(t / 500));
    }
  ];
  // TIERRA DEL TAPIZ · CAPÍTULOS VII y VIII (29 dic 2026). Fondos de los niveles (720 × 1226, zoom 1,08 desde arriba); coordenadas
  // en px de la pantalla de 720. Hebras grises = el hilo del aprendiz; copos = la nieve de algodón del VIII.
  const copos = (p, gris) => { if (R() < p) part({ x: R() * 760 - 20, y: -10, vx: (R() - .5) * .6, vy: .6 + R() * .6, max: 320, s: 2 + R() * 3, c: gris ? '190,190,200' : '255,255,255' }); };
  const entraLumi = (k, x, t, h = 380, y = 1000) => { const kl = ease(t / 900); pon(k, x, y + 50 * (1 - kl), h, { a: kl, sy: resp(t) }); };
  const entraNube = (k, x, y, t, temb) => { const kn = ease((t - 400) / 900), tn = temb ? 2.4 * Math.sin(t / 24 + 1) : 0;
    pon(k, x + tn, y + 12 * Math.sin(t / 470) - salto(t, tHabla) * .5 + 60 * (1 - kn), 190, { flip: 1, a: kn, rot: (temb ? 3 : 5) * Math.sin(t / (temb ? 230 : 600)) + tn }); };
  const DIRIGE7 = [
    (c, t, d) => {   // 7·1 · el río arrastra hebras grises de derecha a izquierda; Lumi llega de espaldas
      if (!d.v) { d.v = 1; sViento(); }
      if (R() < .45) part({ x: 740, y: 560 + R() * 420, vx: -1.2 - R() * .8, vy: (R() - .5) * .2, max: 260, s: 2 + R() * 2, c: '180,178,190' });
      entraLumi('lumi_espalda_aguja', 280, t); entraNube('nube_preocupado', 560, 900, t, 1);
    },
    (c, t, d) => {   // 7·2 · «se lleva el color de los molinos»: un brillo de color se apaga en lo alto
      const lat = Math.max(0, Math.sin(t / 900)); brillo(c, 200, 260, 160, '255,200,120', .25 * lat);
      hebrasGrises(.35, 0, 720, 500, 900);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 7·3 · «si seguimos los hilos grises»: un hilo gris lleva la mirada río abajo (hacia la izquierda)
      c.save(); c.strokeStyle = 'rgba(185,185,198,.85)'; c.lineWidth = 3; c.setLineDash([10, 8]); c.lineDashOffset = -t / 30;
      c.beginPath(); c.moveTo(720, 760); c.quadraticCurveTo(420, 620, 60, 700); c.stroke(); c.restore();
      entraLumi('lumi_espalda_aguja', 360, t); entraNube('nube_feliz', 590, 860, t);
    },
    (c, t, d) => {   // 7·4 · «¡Vamos!»: Lumi rebota y suben chispas doradas del agua
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: '255,215,120' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE7F = [
    (c, t, d) => {   // 7F·1 · la última cinta: chispas doradas y turquesa suben del río
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 1000 + R() * 120, vx: (R() - .5) * .4, vy: -.7 - R() * .5, max: 180, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '140,225,215' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 7F·2 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); brillo(c, 540, 700, 180, '170,170,185', .2 + .05 * Math.sin(t / 300));
      entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 7F·3 · el tijeretazo: la tijera cruza, sacudida, hebras que caen; él se va corriendo
      const tc = 900, kc = ease((t - tc) / 900);
      if (t > tc - 100 && !d.ti) { d.ti = 1; sTijera(); }
      if (t > tc + 500 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sRompe(); }
      if (t > tc && t < tc + 1300) pon('cap5_tijera', 260 + 300 * kc, 820 - 60 * Math.sin(kc * Math.PI), 140, { a: 1 - ease((t - tc - 900) / 400), rot: -30 + 60 * kc });
      hebrasGrises(t > tc + 500 ? .6 : 0, 200, 560, 760, 900);
      const kh = ease((t - 300) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      const kl = ease(t / 700), temb = t > tc + 500 ? 1.6 * Math.sin(t / 30) : 0; pon('lumi_asombro', 170 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      entraNube('nube_preocupado', 360, 860, t, 1);
    },
    (c, t, d) => {   // 7F·4 · «¡Se fue hacia las montañas!»: un brillo frío arriba a la derecha
      brillo(c, 620, 160, 200, '200,220,255', .25 + .08 * Math.sin(t / 500)); hebrasGrises(.25, 500, 720, 100, 400);
      entraLumi('lumi_asombro', 220, t, 300); entraNube('nube_preocupado', 540, 860, t, 1);
    },
    (c, t, d) => {   // 7F·5 · «Allá lo encontraremos»: Lumi rebota y su hilo dorado sube hacia las montañas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 150, 720, t);
      if (t > decide + 300) hilo(c, curva([[380, 760], [440, 600], [520, 440], [580, 300], [620, 180]]), ease((t - decide - 300) / 2600), .9, 5);
    }
  ];
  const DIRIGE8 = [
    (c, t, d) => {   // 8·1 · nieve gris que cae; Lumi llega de espaldas
      if (!d.v) { d.v = 1; sViento(); } copos(.6, 1);
      entraLumi('lumi_espalda_aguja', 280, t); entraNube('nube_preocupado', 560, 900, t, 1);
    },
    (c, t, d) => {   // 8·2 · «es el ruido de un telar»: un latido gris arriba (tac, tac) y la nieve tiembla
      copos(.5, 1); const lat = Math.max(0, Math.sin(t / 380)); brillo(c, 360, 180, 220, '170,170,185', .25 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 8·3 · «tejiendo con los hilos que robó»: hebras grises suben hacia la cima
      copos(.4, 1); if (R() < .5) part({ x: R() * 720, y: 1100, vx: (R() - .5) * .3, vy: -1 - R() * .6, max: 260, s: 2 + R() * 2, c: '180,178,190' });
      entraLumi('lumi_asombro', 220, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 8·4 · «Subamos»: Lumi rebota, la nieve vuelve a ser blanca y su hilo dorado sube a la cima
      copos(.5, 0); const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
      if (t > decide + 300) hilo(c, curva([[380, 760], [400, 600], [380, 440], [360, 300], [360, 160]]), ease((t - decide - 300) / 2600), .9, 5);
    }
  ];
  const DIRIGE8F = [
    (c, t, d) => {   // 8F·1 · el telar gris en la cima: el aprendiz de espaldas a la derecha, latido gris
      copos(.5, 1); brillo(c, 520, 500, 240, '170,170,185', .2 + .08 * Math.max(0, Math.sin(t / 380)));
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      entraLumi('lumi_espalda_aguja', 180, t); entraNube('nube_preocupado', 340, 700, t, 1);
    },
    (c, t, d) => {   // 8F·2 · «un cielo nuevo, sin costureras»: él amenaza con las tijeras; hebras grises giran
      copos(.4, 1); hebrasGrises(.5, 380, 720, 300, 1000); if (t > 200 && !d.v) { d.v = 1; sViento(); }
      aprendiz('cap5_aprendiz_ataque', 560, 1000, 600, t, { a: ease(t / 600) });
      const kl = ease(t / 700), temb = 1.2 * Math.sin(t / 30); pon('lumi_asombro', 170 + temb, 1000 + 40 * (1 - kl), 300, { a: kl, sy: resp(t) });
      entraNube('nube_preocupado', 330, 860, t, 1);
    },
    (c, t, d) => {   // 8F·3 · la aguja dorada: destello, sacudida y el telar se deshace en hebras
      const tg = 1000; if (t > tg && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sRompe(); sBrillo(); }
      if (ES[n].antes) ES[n].antes.style.opacity = t > tg ? 1 - ease((t - tg) / 600) : 1;
      if (t > tg) brillo(c, 420, 640, 260, '255,215,120', .5 * (1 - ease((t - tg) / 1400)));
      hebrasGrises(t > tg ? .8 : 0, 200, 720, 300, 900); copos(.4, t < tg);
      aprendiz('cap5_aprendiz_golpe', 580, 1000, 560, t, { a: 1 });
      const kl = ease(t / 700); pon('cap5_lumi_alto', 230, 1000 + 40 * (1 - kl), 460, { a: kl, sy: resp(t) });
    },
    (c, t, d) => {   // 8F·4 · él escapa entre la nieve con el hilo gris
      copos(.7, 1); const kh = ease((t - 300) / 4200);
      aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000 - 60 * kh, 560, t, { a: 1 - ease((t - 7000) / 700) });
      if (R() < .4) part({ x: 500 + 110 * kh, y: 800 - 60 * kh + R() * 100, vx: .4, vy: (R() - .5) * .3, max: 160, s: 2 + R() * 2, c: '180,178,190' });
      entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 8F·5 · «Entonces lo seguiremos… siempre»: la nieve blanca otra vez; Lumi de espaldas mira lejos
      copos(.5, 0); brillo(c, 560, 220, 220, '255,225,170', .22 + .05 * Math.sin(t / 600));
      entraLumi('lumi_espalda_aguja', 330, t, 420); entraNube('nube_feliz', 580, 820, t);
    }
  ];
  // TAPIZ 1 «La Gran Carpa» (capítulo interno 9): la carpa desafinada, el rugido detrás del telón, y al final el aprendiz con el hilo maestro
  const DIRIGE9 = [
    (c, t, d) => {   // 9·1 · música desafinada: hebras grises cruzan entre los banderines; Lumi llega de espaldas
      hebrasGrises(.3, 0, 720, 120, 520); entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_preocupado', 570, 900, t, 1);
    },
    (c, t, d) => {   // 9·2 · «puntadas grises»: un brillo gris palpita sobre la carpa
      brillo(c, 170, 560, 170, '170,170,185', .22 + .06 * Math.sin(t / 300)); hebrasGrises(.25, 0, 400, 500, 800);
      entraLumi('lumi_escucha', 260, t, 320); entraNube('nube_preocupado', 550, 880, t, 1);
    },
    (c, t, d) => {   // 9·3 · el rugido: la pantalla tiembla un poco
      if (t > 600 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sViento(); }
      entraLumi('lumi_asombro', 300, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 9·4 · «¡Cosamos la carpa!»: Lumi rebota y suben chispas doradas y rosadas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,160,200' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE9F = [
    (c, t, d) => {   // 9F·1 · la carpa vuelve a sonar: confeti dorado y rosado
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 300 + R() * 200, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 220, s: 2 + R() * 3, c: R() < .5 ? '255,215,120' : '255,150,200' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 9F·2 · «el hilo maestro ya no está»: un hueco de brillo que se apaga
      const lat = Math.max(0, Math.cos(t / 700)); brillo(c, 360, 420, 150, '255,215,120', .3 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 9F·3 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 9F·4 · se va corriendo hacia el valle (a la derecha)
      const kh = ease((t - 200) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      hebrasGrises(.3, 400, 720, 700, 1000); entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 9F·5 · «Lo seguiremos»: Lumi rebota
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE10 = [
    (c, t, d) => {   // 10·1 · el valle se desteje: hebras grises cruzan las colinas; Lumi llega de espaldas
      hebrasGrises(.3, 0, 720, 120, 520); entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_preocupado', 570, 900, t, 1);
    },
    (c, t, d) => {   // 10·2 · «puntadas grises»: un brillo gris palpita sobre las colinas
      brillo(c, 170, 560, 170, '170,170,185', .22 + .06 * Math.sin(t / 300)); hebrasGrises(.25, 0, 400, 500, 800);
      entraLumi('lumi_escucha', 260, t, 320); entraNube('nube_preocupado', 550, 880, t, 1);
    },
    (c, t, d) => {   // 10·3 · el balido del carnero: la pantalla tiembla un poco
      if (t > 600 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sViento(); }
      entraLumi('lumi_asombro', 300, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 10·4 · «¡Tejamos el valle!»: Lumi rebota y suben chispas doradas y rosadas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,160,200' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE10F = [
    (c, t, d) => {   // 10F·1 · los ovillos se enrollan otra vez: confeti dorado y menta
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 300 + R() * 200, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 220, s: 2 + R() * 3, c: R() < .5 ? '255,215,120' : '160,230,200' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 10F·2 · «el hilo maestro ya no está»: un hueco de brillo que se apaga
      const lat = Math.max(0, Math.cos(t / 700)); brillo(c, 360, 420, 150, '255,215,120', .3 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 10F·3 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 10F·4 · se va corriendo hacia el taller (a la derecha)
      const kh = ease((t - 200) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      hebrasGrises(.3, 400, 720, 700, 1000); entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 10F·5 · «Esta vez lo alcanzaremos»: Lumi rebota
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE11 = [
    (c, t, d) => {   // 11·1 · el taller cose con hilo gris: hebras grises cruzan la mesa; Lumi llega de espaldas
      hebrasGrises(.3, 0, 720, 120, 520); entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_preocupado', 570, 900, t, 1);
    },
    (c, t, d) => {   // 11·2 · «puntadas grises»: un brillo gris palpita sobre las colinas de tela
      brillo(c, 170, 560, 170, '170,170,185', .22 + .06 * Math.sin(t / 300)); hebrasGrises(.25, 0, 400, 500, 800);
      entraLumi('lumi_escucha', 260, t, 320); entraNube('nube_preocupado', 550, 880, t, 1);
    },
    (c, t, d) => {   // 11·3 · los saltos del maniquí: la pantalla tiembla un poco
      if (t > 600 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sViento(); }
      entraLumi('lumi_asombro', 300, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 11·4 · «¡Cosamos el taller!»: Lumi rebota y suben chispas doradas y rosadas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,160,200' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE11F = [
    (c, t, d) => {   // 11F·1 · las máquinas cosen con hilo dorado: confeti dorado y lila
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 300 + R() * 200, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 220, s: 2 + R() * 3, c: R() < .5 ? '255,215,120' : '215,170,240' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 11F·2 · «el hilo maestro ya no está»: un hueco de brillo que se apaga
      const lat = Math.max(0, Math.cos(t / 700)); brillo(c, 360, 420, 150, '255,215,120', .3 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 11F·3 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 11F·4 · se va corriendo hacia la Puerta de Nubes (a la derecha)
      const kh = ease((t - 200) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      hebrasGrises(.3, 400, 720, 700, 1000); entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 11F·5 · «Ya casi lo alcanzamos»: Lumi rebota
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE12 = [
    (c, t, d) => {   // 12·1 · el cielo se deshilacha: hebras grises cruzan las nubes; Lumi llega de espaldas
      hebrasGrises(.3, 0, 720, 120, 520); entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_preocupado', 570, 900, t, 1);
    },
    (c, t, d) => {   // 12·2 · «puntadas grises»: un brillo gris palpita sobre las nubes
      brillo(c, 170, 560, 170, '170,170,185', .22 + .06 * Math.sin(t / 300)); hebrasGrises(.25, 0, 400, 500, 800);
      entraLumi('lumi_escucha', 260, t, 320); entraNube('nube_preocupado', 550, 880, t, 1);
    },
    (c, t, d) => {   // 12·3 · el trueno detrás de la puerta: la pantalla tiembla un poco
      if (t > 600 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sViento(); }
      entraLumi('lumi_asombro', 300, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 12·4 · «¡Cosamos el cielo!»: Lumi rebota y suben chispas doradas y rosadas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,160,200' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE12F = [
    (c, t, d) => {   // 12F·1 · el cielo vuelve a brillar: confeti dorado y celeste
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 300 + R() * 200, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 220, s: 2 + R() * 3, c: R() < .5 ? '255,215,120' : '170,215,245' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 12F·2 · «el hilo maestro ya no está»: un hueco de brillo que se apaga
      const lat = Math.max(0, Math.cos(t / 700)); brillo(c, 360, 420, 150, '255,215,120', .3 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 12F·3 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 12F·4 · se va corriendo hacia el Arco de Cristal (a la derecha)
      const kh = ease((t - 200) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      hebrasGrises(.3, 400, 720, 700, 1000); entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 12F·5 · «No lo dejaremos escapar»: Lumi rebota
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE13 = [
    (c, t, d) => {   // 13·1 · los cristales sin brillo: hebras grises cruzan la cueva; Lumi llega de espaldas
      hebrasGrises(.3, 0, 720, 120, 520); entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_preocupado', 570, 900, t, 1);
    },
    (c, t, d) => {   // 13·2 · «puntadas grises»: un brillo gris palpita sobre los cristales
      brillo(c, 170, 560, 170, '170,170,185', .22 + .06 * Math.sin(t / 300)); hebrasGrises(.25, 0, 400, 500, 800);
      entraLumi('lumi_escucha', 260, t, 320); entraNube('nube_preocupado', 550, 880, t, 1);
    },
    (c, t, d) => {   // 13·3 · el crujido junto al arco: la pantalla tiembla un poco
      if (t > 600 && !d.r) { d.r = 1; ES[n].sacudir = performance.now(); sViento(); }
      entraLumi('lumi_asombro', 300, t, 300); entraNube('nube_preocupado', 560, 880, t, 1);
    },
    (c, t, d) => {   // 13·4 · «¡Cosamos cada cristal!»: Lumi rebota y suben chispas doradas y rosadas
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      if (R() < .3) part({ x: R() * 720, y: 900 + R() * 200, vx: (R() - .5) * .4, vy: -.6 - R() * .4, max: 160, s: 2 + R() * 2, c: R() < .5 ? '255,215,120' : '255,160,200' });
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE13F = [
    (c, t, d) => {   // 13F·1 · el arco vuelve a brillar: confeti dorado y celeste
      if (!d.b) { d.b = 1; sBrillo(); }
      if (R() < .5) part({ x: R() * 720, y: 300 + R() * 200, vx: (R() - .5) * .6, vy: .4 + R() * .6, max: 220, s: 2 + R() * 3, c: R() < .5 ? '255,215,120' : '170,215,245' });
      entraLumi('lumi_espalda_aguja', 300, t); entraNube('nube_feliz', 560, 880, t);
    },
    (c, t, d) => {   // 13F·2 · «el hilo maestro ya no está»: un hueco de brillo que se apaga
      const lat = Math.max(0, Math.cos(t / 700)); brillo(c, 360, 420, 150, '255,215,120', .3 * lat);
      entraLumi('lumi_escucha', 250, t, 320); entraNube('nube_preocupado', 540, 880, t, 1);
    },
    (c, t, d) => {   // 13F·3 · el aprendiz aparece a la derecha con su hilo gris
      const ka = ease((t - 200) / 900); aprendiz('cap5_aprendiz_listo', 560 + 80 * (1 - ka), 1000, 580, t, { a: ka });
      if (t > 200 && !d.v) { d.v = 1; sViento(); }
      hebrasGrises(.25, 380, 720, 600, 1000); entraLumi('lumi_espalda_aguja', 180, t);
    },
    (c, t, d) => {   // 13F·4 · cruza el Arco de Cristal (a la derecha)
      const kh = ease((t - 200) / 4000); aprendiz('cap5_aprendiz_huye', 500 + 110 * kh, 1000, 560, t, { a: 1 - ease((t - 7000) / 700) });
      hebrasGrises(.3, 400, 720, 700, 1000); entraLumi('lumi_asombro', 200, t, 300); entraNube('nube_preocupado', 380, 860, t, 1);
    },
    (c, t, d) => {   // 13F·5 · «No lo dejaremos escapar»: Lumi rebota
      const decide = tHabla + 250, ka = ease(t / 900);
      if (t < decide) pon('lumi_espalda_aguja', 360, 1000 + 60 * (1 - ka), 450, { a: ka, sy: resp(t) });
      else { const r = rebote(t, decide); pon('lumi_espalda_aguja', 360, 1000 - salto(t, decide), 450, { sx: 1 + r, sy: (1 - r) * resp(t) }); if (!d.dec) { d.dec = 1; sBrillo(); } }
      entraNube('nube_feliz', 590, 780, t);
    }
  ];
  const DIRIGE = cap1 ? DIRIGE1 : String(cap) === '2' ? DIRIGE2 : String(cap) === '2fin' ? DIRIGE2F : String(cap) === '3' ? DIRIGE3 : String(cap) === '3fin' ? DIRIGE3F : String(cap) === '4' ? DIRIGE4 : String(cap) === '4fin' ? DIRIGE4F : String(cap) === '5' ? DIRIGE5 : String(cap) === '5fin' ? DIRIGE5F : String(cap) === '5fin2' ? DIRIGE5F2 : String(cap) === 'vecina' ? DIRIGEV : String(cap) === '6' ? DIRIGE6 : String(cap) === '6fin' ? DIRIGE6F : String(cap) === '7' ? DIRIGE7 : String(cap) === '7fin' ? DIRIGE7F : String(cap) === '8' ? DIRIGE8 : String(cap) === '8fin' ? DIRIGE8F : String(cap) === '9' ? DIRIGE9 : String(cap) === '9fin' ? DIRIGE9F : String(cap) === '10' ? DIRIGE10 : String(cap) === '10fin' ? DIRIGE10F : String(cap) === '11' ? DIRIGE11 : String(cap) === '11fin' ? DIRIGE11F : String(cap) === '12' ? DIRIGE12 : String(cap) === '12fin' ? DIRIGE12F : String(cap) === '13' ? DIRIGE13 : String(cap) === '13fin' ? DIRIGE13F : [];

  // ---------- tomas anchas: quieta 1,7 s → paneo suave 3,6 s (con un poco de acercamiento) → quieta → se desvanece en 0,8 s ----------
  function toma(m, es, t, cierre) {
    if (cierre && t >= m.fin && !datos.cierreFin) { datos.cierreFin = 1; final(); }   // el cierre se queda de fondo del título
    if (!cierre && t >= m.fin) { if (es.toma.style.display !== 'none') es.toma.style.display = 'none'; return; }
    es.toma.style.display = '';
    const kp = ease((t - 1700) / 3600), x = m.de + (m.a - m.de) * kp, z = 1 + .06 * ease(t / (m.fin - 800));
    es.tira.style.transformOrigin = `${180 - x}px 240px`;
    es.tira.style.transform = `translateX(${x}px) scale(${z})`;
    es.toma.style.opacity = cierre ? ease(t / 800) : 1 - ease((t - (m.fin - 800)) / 800);
    if (es.chispa) { const kb = t < 1000 ? 0 : 1 - ease((t - 1000) / 1100);
      es.chispa.style.opacity = Math.min(1, 1.2 * kb + .3 + .15 * Math.sin(t / 260));
      es.chispa.style.transform = `scale(${.7 + .9 * kb})`;
      if (t > 1000 && !datos.tTij) { datos.tTij = 1; sTijera(); setTimeout(sRompe, 70); }
      if (t > 3200 && !datos.tVue) { datos.tVue = 1; sVuelo(); } }
    else { if (t > 800 && !datos.tNot) { datos.tNot = 1; [76, 79, 83].forEach((n, j) => nota(n, j * .35, .045, 2.2)); }
      if (t > 4300 && !datos.tBri) { datos.tBri = 1; sBrillo(); } }
  }

  // ---------- cámara y bucle ----------
  let n = -1, t0 = 0, datos = {}, tHabla = 1e9, vivo = true;
  function frame(now) {
    if (!vivo) return;
    if (n >= 0 && n < E.length) { const e = E[n], es = ES[n], tr = now - t0, fin = es.toma && e.toma ? e.toma.fin : 0, t = Math.max(0, tr - fin), k = ease(t / 10000);
      if (es.toma && e.toma) toma(e.toma, es, tr);
      if (es.toma && e.cierre && datos.cierre) toma(e.cierre, es, now - datos.cierre, true);
      let tx = (e.base ? e.base[0] : 0) + e.pan[0] * k, ty = (e.base ? e.base[1] : 0) + e.pan[1] * k; const s = (e.zoom || 1) * (1 + .07 * k + .004 * Math.sin(t / 1600));
      if (es.sacudir && now - es.sacudir < 350) { const f = 1 - (now - es.sacudir) / 350; tx += Math.sin(now / 18) * 5 * f; ty += Math.cos(now / 23) * 3 * f; }
      es.cam.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
      if (cap1 && n === 3) es.cam.style.filter = `brightness(${.55 + .45 * ease(t / 2500)}) saturate(${.7 + .3 * ease(t / 2500)})`;   // amanece
      if (cap1 && n === 2) es.cam.style.filter = `brightness(${1 - .25 * ease((t - 1500) / 4000)}) saturate(${1 - .45 * ease((t - 1500) / 4000)})`;   // el cielo pierde el color
      const c = es.ctx; c.clearRect(0, 0, c.canvas.width, c.canvas.height); (DIRIGE[n] || (() => {}))(c, t, datos); moverParticulas(c); }
    requestAnimationFrame(frame);
  }

  // ---------- entre escenas: fundido con chispitas doradas (antes: una tela de lienzo que pasaba ondeando y la aguja bordaba una estrella) ----------
  const cs = $('costura').getContext('2d');
  let _lienzo = null; const LIENZO = () => _lienzo || (_lienzo = (() => { const c = document.createElement('canvas'); c.width = 900; c.height = 1280; const g = c.getContext('2d');
    g.fillStyle = '#efd9b4'; g.fillRect(0, 0, 900, 1280);
    for (let y = 0; y < 1280; y += 2 + R() * 2) { g.fillStyle = `rgba(${R() < .5 ? '120,80,40' : '255,250,235'},${.015 + R() * .035})`; g.fillRect(0, y, 900, 1 + R()); }   // hilos de la trama
    for (let x = 0; x < 900; x += 2 + R() * 2) { g.fillStyle = `rgba(${R() < .5 ? '120,80,40' : '255,250,235'},${.012 + R() * .03})`; g.fillRect(x, 0, 1 + R(), 1280); }  // hilos de la urdimbre
    for (let i = 0; i < 60; i++) { const x = R() * 900, y = R() * 1280, r = 40 + R() * 160, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${R() < .5 ? '150,105,55' : '255,248,225'},.035)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(110,70,30,${R() * .12})`; g.fillRect(R() * 900, R() * 1280, 1 + R() * 2, 1); }   // motas del tejido
    return c; })());   // se hace solo si se usa costuraTela(): eran 4,6 MB de más
  const ESTRELLA = (() => { const p = []; for (let i = 0; i <= 10; i++) { const r = i % 2 ? 52 : 120, a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return curva(p, 5); })();
  const onda = (y, t, s) => 22 * Math.sin(y / 95 + t * 9 * s) + 9 * Math.sin(y / 37 - t * 6);
  const borde = (x0, t, s) => { const ps = []; for (let y = -20; y <= 1300; y += 16) ps.push([x0 + onda(y, t, s), y]); return ps; };
  // Yesli (13 dic 2026, opción E de la página de efectos): ya no pasa la tela clara con la estrella (se veía todo blanco);
  //   una escena se funde en la otra mientras suben chispitas doradas. La tela de antes queda en costuraTela() por si se quiere volver.
  function costura(alCerrar) { return new Promise(res => { const TT = 1300, ini = performance.now(), CH = []; $('costura').style.display = '';
    ES.forEach(d => d.style.transition = 'opacity .95s ease-in-out'); alCerrar(); setTimeout(sBrillo, 250);
    (function paso(now) { if (!vivo) return res(); const k = Math.min(1, (now - ini) / TT); cs.clearRect(0, 0, 720, 1280);
      if (k < .8) for (let i = 0; i < 3; i++) CH.push({ x: R() * 720, y: 1290, vx: (R() - .5) * 1.2, vy: -4 - R() * 6, v: 1, s: 2 + R() * 3 });
      CH.forEach(q => { q.x += q.vx; q.y += q.vy; q.v -= .016; });
      for (const q of CH) if (q.v > 0) { cs.fillStyle = `rgba(255,214,110,${q.v})`; cs.beginPath(); cs.arc(q.x, q.y, q.s, 0, 7); cs.fill();
        if (q.s > 4) { cs.fillStyle = `rgba(255,240,190,${q.v * .5})`; cs.beginPath(); cs.arc(q.x, q.y, q.s * 2.2, 0, 7); cs.fill(); } }
      if (k < 1) requestAnimationFrame(paso); else { cs.clearRect(0, 0, 720, 1280); $('costura').style.display = 'none'; ES.forEach((d, j) => { d.style.transition = ''; if (j !== n) quitar(d); }); res(); } })(ini); }); }
  function costuraTela(alCerrar) { sTela(); $('costura').style.display = ''; return new Promise(res => { const TT = 1400, ini = performance.now(); let hecho = false, pun = 0;
    (function paso(now) { if (!vivo) return res(); const k = Math.min(1, (now - ini) / TT), tt = (now - ini) / 1000; cs.clearRect(0, 0, 720, 1280);
      let L = -80, Rr = 2200, off = 0;
      if (k < .38) { const e = 1 - Math.pow(1 - k / .38, 3); L = 820 - 900 * e; off = L + 80; }            // entra desde la derecha
      else if (k > .66) { const e = Math.pow((k - .66) / .34, 2.2); Rr = 800 - 900 * e; off = Rr - 800; }  // sale por la izquierda
      const bl = borde(L, tt, 1), br = borde(Math.min(Rr, 2200), tt, -1);
      cs.save(); cs.beginPath(); cs.moveTo(...bl[0]); bl.forEach(p => cs.lineTo(...p)); br.slice().reverse().forEach(p => cs.lineTo(...p)); cs.closePath();
      cs.shadowColor = 'rgba(30,5,40,.55)'; cs.shadowBlur = 40; cs.shadowOffsetX = k < .5 ? -14 : 14; cs.fillStyle = '#efd9b4'; cs.fill(); cs.shadowColor = 'transparent';
      cs.clip(); cs.drawImage(LIENZO(), off - 90, 0);
      for (let x = -60; x < 800; x += 30) { const v = Math.sin((x - off) / 70 + tt * 3); cs.fillStyle = v > 0 ? `rgba(255,250,235,${.10 * v})` : `rgba(90,50,20,${-.10 * v})`; cs.fillRect(x, 0, 30, 1280); }   // pliegues
      [[bl, 1], [br, -1]].forEach(([ps, s]) => { if (ps[0][0] > 1500 || ps[0][0] < -140) return;   // dobladillo cosido
        cs.strokeStyle = 'rgba(90,50,20,.35)'; cs.lineWidth = 3; cs.setLineDash([]); cs.beginPath(); ps.forEach((p, i) => i ? cs.lineTo(p[0] + 8 * s, p[1]) : cs.moveTo(p[0] + 8 * s, p[1])); cs.stroke();
        cs.strokeStyle = '#e9a82a'; cs.lineWidth = 5; cs.setLineDash([16, 10]); cs.beginPath(); ps.forEach((p, i) => i ? cs.lineTo(p[0] + 22 * s, p[1]) : cs.moveTo(p[0] + 22 * s, p[1])); cs.stroke(); });
      const ke = (k - .3) / .36;
      if (ke > 0) { const m = Math.max(1, Math.floor(ESTRELLA.length * Math.min(1, ke)));
        cs.translate(360 + off, 560); cs.strokeStyle = '#e9a82a'; cs.lineWidth = 7; cs.lineCap = 'round'; cs.setLineDash([14, 9]); cs.shadowColor = 'rgba(255,200,80,.8)'; cs.shadowBlur = ke >= 1 ? 18 : 6;
        cs.beginPath(); cs.moveTo(...ESTRELLA[0]); for (let i = 1; i < m; i++) cs.lineTo(...ESTRELLA[i]); cs.stroke(); cs.shadowColor = 'transparent'; cs.setLineDash([]);
        if (ke < 1) { const p = ESTRELLA[m - 1], q = ESTRELLA[Math.max(0, m - 4)]; aguja(cs, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0])); const np = Math.floor(ke * 10); if (np > pun) { pun = np; sPuntada(); } }
        else if (!hecho) sBrillo(); }
      cs.restore();
      if (k >= .6 && !hecho) { hecho = true; alCerrar(); }
      if (k < 1) requestAnimationFrame(paso); else { cs.clearRect(0, 0, 720, 1280); res(); } })(ini); }); }

  // ---------- texto letra a letra (la letra se achica sola si el texto, o su traducción, no cabe en el panel) ----------
  const linea = $('txt'), caja = $('linea'), quien = $('quien'), sigue = $('sigue'); let timerTxt, escribiendo = false, ocupado = false;
  function medirLetra(texto) { let f = 14.6; linea.style.visibility = 'hidden'; linea.textContent = texto;
    while (f > 11.5) { caja.style.fontSize = f + 'px'; if (linea.offsetHeight <= caja.clientHeight - 2) break; f -= .4; }
    linea.textContent = ''; linea.style.visibility = ''; }
  function escribir(e) { tHabla = performance.now() - t0; clearInterval(timerTxt); escribiendo = true; let i = 0; sigue.style.opacity = 0;
    $('panel').classList.add('on'); medirLetra(e.t); quien.textContent = e.q || '✦ ✦ ✦'; quien.classList.remove('pop'); void quien.offsetWidth; quien.classList.add('pop');
    timerTxt = setInterval(() => { const ch = e.t[i], sp = document.createElement('span'); sp.textContent = ch; linea.appendChild(sp); if (i % 3 === 0 && ch !== ' ') sTic();
      i++; if (i >= e.t.length) terminar(); }, 38); }
  function terminar() { clearInterval(timerTxt); if (!escribiendo) return; escribiendo = false;
    [...E[n].t.slice(linea.children.length)].forEach(ch => { const sp = document.createElement('span'); sp.textContent = ch; linea.appendChild(sp); });
    linea.querySelectorAll('span').forEach(s => { s.style.animation = 'none'; s.style.opacity = 1; }); sigue.style.opacity = 1; }
  async function ir(i) { if (ocupado) return; ocupado = true; await listos(i, i === 0 ? 500 : 900); if (!vivo) return;
    const cambio = () => { ES.forEach((d, j) => { if (j !== i && j !== n) quitar(d); }); poner(i); ES.forEach((d, j) => d.style.opacity = j === i ? 1 : 0); n = i; t0 = performance.now(); datos = {}; tHabla = 1e9; P = []; linea.innerHTML = ''; quien.textContent = '';
      $('panel').classList.remove('on'); sigue.style.opacity = 0; [...$('puntos').children].forEach((p, j) => p.className = j <= i ? 'on' : ''); };
    if (i === 0) { cambio(); ES[0].style.opacity = 0; ES[0].style.transition = 'opacity 1.4s'; requestAnimationFrame(() => ES[0].style.opacity = 1); }
    else await costura(cambio);
    if (vivo) listos(i + 1, 9000);   // la que sigue se va abriendo mientras se lee esta
    setTimeout(() => { if (vivo) { escribir(E[i]); ocupado = false; } }, i === 0 ? 1000 : 300); }
  function cierre() { datos.cierre = performance.now(); $('panel').classList.remove('on'); sigue.style.opacity = 0; }   // la toma del final de la última escena
  function final() { terminar(); const t = $('titulo'); if (t.classList.contains('on')) return;
    $('panel').classList.remove('on'); $('saltar').style.display = 'none'; t.style.display = 'flex'; requestAnimationFrame(() => t.classList.add('on'));
    [79, 83, 86, 91].forEach((m, j) => nota(m, j * .12, .07, 1.6));
    for (let i = 0; i < 70; i++) part({ x: 360 + (R() - .5) * 300, y: 520, vx: (R() - .5) * 6, vy: -2 - R() * 5, g: .08, max: 90, s: 2 + R() * 3, tipo: R() < .3 ? 'destello' : '' }); }
  function cerrar() { if (!vivo) return; vivo = false; clearInterval(timerTxt); clearInterval(musica);
    try { Musica.callar(false); } catch (e) {}
    try { if (AC) [MUS, FX].forEach(b => b.gain.setTargetAtTime(0, AC.currentTime, .15)); setTimeout(() => { try { MUS.disconnect(); FX.disconnect(); } catch (e) {} }, 900); } catch (e) {}
    try { if (juego && juego.loop) juego.loop.wake(); } catch (e) {}
    if (lienzoJuego) lienzoJuego.style.visibility = '';
    removeEventListener('resize', ajustar); capa.classList.remove('on');
    setTimeout(() => { capa.remove(); if (alTerminar) alTerminar(); }, 500); }
  marco.addEventListener('pointerup', ev => {
    if (!vivo) return;
    if (ev.target.id === 'hist_saltar') return final();
    if (ev.target.id === 'hist_sonido') return;
    if ($('titulo').classList.contains('on')) return cerrar();
    if (ocupado || n < 0) return;
    if (escribiendo) return terminar();
    if (n < E.length - 1) ir(n + 1); else if (ES[n].toma && E[n].cierre && !datos.cierre) cierre(); else final(); });
  $('sonido').onpointerup = ev => ev.stopPropagation();
  window.__historia = { ir: i => { ocupado = false; ir(i); }, terminar, final, cierre, escena: () => n };   // para las pruebas automáticas
  requestAnimationFrame(frame); ir(0);
}

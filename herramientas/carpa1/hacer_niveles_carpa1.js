// TIERRA DEL TAPIZ, CAPÍTULO 1 «La Gran Carpa» — los 12 niveles (29 dic 2026, Yesli dio «Visto bueno» a la historia y «Así está bien» al arte).
// Copia de herramientas/nieve8/hacer_niveles8.js con lo propio del circo: tambores que rebotan (Lumi los cose), cuerdas para trepar,
// cuerdas flojas que se sueltan al pisarlas, pelotas de circo que llevan de un lado al otro y enemigos que no salen en otro capítulo
// (foca malabarista, mono de calcetín y el león de peluche en el 1-12). Internamente es el capítulo 9 (CAP9, claves carpa1_N).
// Escribe el bloque <carpa1-niveles> en index.html. Lo revisa herramientas/carpa1/revisar_carpa1.js.
// Uso: node herramientas/carpa1/hacer_niveles_carpa1.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
const NOMBRES = ['La Entrada del Circo', 'Banderines al Viento', 'El Tambor Dormido', 'La Cuerda Floja', 'Pelotas Saltarinas', 'Malabares de Fieltro',
  'El Trapecio de Hilo', 'La Pista de Estrellas', 'Carpas de Colores', 'El Gran Desfile', 'La Huida del León', 'El Rugido del León'];
const MINIS = {
  estrellas: n => ({ tipo: 'estrellas', lado: 7, objeto: 'cofre', alto: 34, titulo: 'Las Estrellas de la Pista', tiempo: 280,
    texto: 'Cose una estrella en cada fila, en cada columna y en cada retazo de color. Dos estrellas nunca se tocan, ni en diagonal. Un toque cose una estrella, otro pone un puntito de «aquí no» y otro la quita.' }),
  barcos: n => ({ tipo: 'barcos', lado: 7, flota: [4, 3, 2, 2, 1, 1, 1], objeto: 'cofre', alto: 34, titulo: 'Los Carritos Escondidos', tiempo: 290,
    texto: 'En la pista se esconden 7 carritos de circo: uno de 4, uno de 3, dos de 2 y tres de 1. Los números dicen cuántos trocitos de carrito hay en cada fila y columna. Dos carritos nunca se tocan, ni en diagonal. Un toque pone carrito, otro pone pasto y otro lo borra.' }),
  torres: n => ({ tipo: 'torres', lado: 5, quitar: 6, dadas: 2, objeto: 'baul', arte: 'baul_carretes', alto: 38, titulo: 'Las Torres de Cajas', tiempo: 280,
    texto: 'Pon torres del 1 al 5 sin repetir en fila ni en columna. El número del borde dice cuántas se ven desde ahí: las altas tapan a las bajas.' }),
  farolillos: n => ({ tipo: 'farolillos', lado: 7, piedras: 10, numeros: 0.75, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Los Focos del Circo', tiempo: 260,
    texto: 'Alumbra todas las casillas. Cada farol alumbra su fila y su columna hasta una piedra, sin tocar a otro farol. El número pide esos faroles pegados.' }),
  edredon: n => ({ tipo: 'edredon', lado: 6, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Botones del Telón', tiempo: 240,
    texto: 'Cose un botón en cada fila, columna y retazo de color. No se tocan ni en diagonal. Un toque lo cose, otro marca «aquí no» y otro lo quita.' }),
  dedales: n => ({ tipo: 'dedales', lado: 7, carretes: 9, objeto: 'caja', arte: 'caja_costura', alto: 30, titulo: 'Los Gorritos de Payaso', tiempo: 270,
    texto: 'Pon un dedal pegado a cada carrete. Los dedales no se tocan ni en diagonal. Los números dicen cuántos van en cada fila y columna. Otro toque marca «aquí no».' }),
  islas: n => ({ tipo: 'islas', lado: 7, islas: 13, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Hilos entre Carpas', tiempo: 300,
    texto: 'Toca dos islas en línea recta para unirlas con hilo; otro toque pone dos y otro los quita. El número dice cuántos hilos salen. No se cruzan y todas quedan unidas.' }),
  polillas: n => ({ tipo: 'polillas', ancho: 8, altoT: 8, polillas: 11, vidas: 3, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Las Polillas del Telón', tiempo: 240,
    texto: 'Hay 11 polillas dormidas en el telón. Cada número dice cuántas tiene alrededor. Destapa las casillas sin polilla y marca con «Alfiler» las que sí tienen.' }),
  nudos: n => ({ tipo: 'nudos', toques: 5, objeto: 'cofre', alto: 34, titulo: 'La Cuerda Anudada', tiempo: 240,
    texto: 'Cada nudo tira de sus vecinos: al tocar uno cambian él y los unidos por la cuerda. ¡Desátalos todos!' }),
  galeras: n => ({ tipo: 'galeras', rondas: n <= 4 ? [3, 5, 7] : n <= 8 ? [4, 6, 8] : [5, 7, 9], objeto: 'cofre', alto: 34, titulo: 'Las Tres Galeras', tiempo: 200,
    texto: 'El mago esconde la pelota debajo de un sombrero y los revuelve. Síguela con la vista y toca el sombrero que la tiene.' }),
  aro: n => ({ tipo: 'aro', meta: n <= 4 ? 4 : n <= 8 ? 5 : 6, velocidad: 70 + n * 4, hueco: Math.max(16, 24 - Math.floor(n / 3)), objeto: 'caja', arte: 'caja_costura', alto: 30, titulo: 'Tiro al Aro', tiempo: 200,
    texto: 'El aro va y viene. Toca «¡Lanzar!» para tirar la pelota hacia arriba: tiene que pasar justo por el aro.' }),
  banderines: n => ({ tipo: 'banderines', rondas: n <= 4 ? [3, 4, 5] : n <= 8 ? [3, 4, 5, 6] : [4, 5, 6, 7], objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Banderines de Memoria', tiempo: 220,
    texto: 'Los banderines se mecen en un orden. Míralos bien y tócalos en el mismo orden. Cada ronda se agrega uno más.' }),
  tubos: n => ({ tipo: 'tubos', objeto: 'caja', arte: 'caja_costura', alto: 30, titulo: 'Tubos de Colores', tiempo: 240,
    texto: 'Toca las piezas para girarlas hasta que la cremallera vaya de la flecha de la izquierda a la de la derecha.' }),
};
// 3 minijuegos por nivel, distintos de nivel a nivel
// 3 minijuegos en el 1-4, 4 en el 5-8 y 5 en el 9-12, distintos de nivel a nivel
// (galeras, aro y banderines: los minijuegos propios del circo, en casi todos los niveles)
const RUEDA = [['galeras', 'tubos', 'nudos'], ['aro', 'estrellas', 'tubos'], ['banderines', 'nudos', 'dedales'], ['galeras', 'edredon', 'islas'],
  ['aro', 'torres', 'farolillos', 'nudos'], ['banderines', 'polillas', 'barcos', 'edredon'], ['galeras', 'dedales', 'estrellas', 'islas'], ['aro', 'farolillos', 'torres', 'barcos'],
  ['banderines', 'islas', 'edredon', 'polillas', 'tubos'], ['galeras', 'aro', 'barcos', 'dedales', 'farolillos'], ['banderines', 'estrellas', 'polillas', 'torres', 'islas'], ['galeras', 'aro', 'banderines', 'barcos', 'dedales']];
// enemigos: cada uno en sus propios niveles (Yesli: «no quiero que los repitas»)
const ENEMIGO = (n, i) => n <= 4 ? 'foca' : n <= 8 ? 'mono' : ((n === 11 ? Math.floor(i / 2) : i) % 2 ? 'foca' : 'mono');   // del 9 en adelante, los dos
const NOMBRE_EN = { foca: 'Remienda a las {n} focas malabaristas', mono: 'Remienda a los {n} monos de calcetín' };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const W = 1080, X0 = 20, X1 = 1060, PISO = 280, BASE = 4400;

function nivel(n, sal = 0) {
  const R = rng(9100 + n * 101 + sal * 7919), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
  const F = n === 12 ? 4 : n <= 3 ? 5 : n <= 6 ? 6 : n <= 9 ? 7 : 8;   // pisos con islas (sin contar el de la puerta)
  const top = i => BASE - PISO * i, TOPF = top(F);
  // 1) huecos por donde se sube a cada piso (lado del que llega la subida): alternan, a veces al medio
  const huecos = [null]; let lado = R() < 0.5 ? 'I' : 'D';
  for (let i = 1; i <= F; i++) {
    const prev = huecos[i - 1] && huecos[i - 1].lado;
    let l = (i >= 2 && i < F && prev !== 'M' && R() < 0.28) ? 'M' : (prev === 'I' ? 'D' : prev === 'D' ? 'I' : lado);
    if (l === 'M' && prev === 'M') l = 'I';
    const HW = ri(96, 120); let h;
    if (l === 'I') h = { lado: l, a: X0, b: X0 + HW };          // pegado a la pared: así no queda una islita sola del otro lado
    else if (l === 'D') h = { lado: l, a: X1 - HW, b: X1 };
    else { const c = ri(430, 650); h = { lado: l, a: c - Math.round(HW * 0.6), b: c + Math.round(HW * 0.6) }; }
    huecos.push(h);
  }
  const ritmo = [], islands = [], ledges = [], descosidos = [], moviles = [], hongos = [], escaleras = [], criaturas = [], items = [], deco = [], coins = [], leaves = [], controles = [], acertijos = [], carambanos = [];
  const subidas = [];   // por piso i (0..F-1): cómo se sube al piso i+1
  const ocupado = [];   // por piso: x ocupadas (para no encimar cosas)
  // 2) islas de cada piso: el ancho menos el hueco de su subida, y una separación más que se cruza de otra forma
  const pisos = [];
  for (let i = 0; i < F; i++) {
    const T = top(i), h = huecos[i];
    let segs = h ? [[X0, h.a], [h.b, X1]].filter(([a, b]) => b - a >= 60) : [[X0, X1]];
    const cruces = [];
    if (h && h.lado === 'M') cruces.push({ tipo: 'pelota', a: h.a, b: h.b });   // el hueco del medio se cruza en una pelota de circo
    // la siguiente subida sale de este piso: su x tiene que quedar sobre una isla de este piso
    const hs = huecos[i + 1]; const cx = Math.round((hs.a + hs.b) / 2);
    const usaNube = i === 0 || (i % 2 === 1) !== (n % 2 === 0);
    // separación extra en el tramo más ancho, lejos de la subida
    const ancho = segs.slice().sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
    const tipos = n <= 2 ? ['salto', 'pelota'] : n <= 5 ? ['salto', 'pelota', 'ritmo', 'cuerda', 'repisas'] : ['pelota', 'ritmo', 'cuerda', 'salto', 'ritmo', 'repisas'];
    let tipo = pick(tipos); if (i === 0 && tipo === 'cuerda' && n < 4) tipo = 'salto';
    if (n === 12 && i === F - 1) tipo = 'ninguno';   // 1-12: el piso del león queda entero
    const G = tipo === 'salto' ? ri(52, 68) : tipo === 'cuerda' ? ri(130, 160) : tipo === 'pelota' ? ri(140, 170) : tipo === 'ritmo' ? ri(160, 176) : 150;
    if (tipo !== 'ninguno' && ancho[1] - ancho[0] > G + 340) {
      let g0 = null;
      for (let k = 0; k < 30 && g0 === null; k++) {
        const c = ri(ancho[0] + 150 + G / 2, ancho[1] - 150 - G / 2), a = Math.round(c - G / 2), b = a + G;
        const lejos = cx < a - 60 || cx > b + 60;
        const espacioSub = segs.some(([p, q]) => (p <= cx - 45 && cx + 45 <= q));   // la subida no debe quedar sin piso
        if (lejos) g0 = a;
      }
      if (g0 !== null) {
        const a = g0, b = g0 + G;
        segs = segs.flatMap(([p, q]) => p < a && b < q ? [[p, a], [b, q]] : [[p, q]]);
        cruces.push({ tipo, a, b });
      }
    }
    pisos.push({ T, segs, cruces, cx, usaNube, h });
  }
  // 3) armar cada piso
  let nId = 0;
  pisos.forEach((P, i) => {
    const { T, segs, cruces } = P, oc = [];
    const segsOrd = segs.slice().sort((a, b) => a[0] - b[0]);
    segsOrd.forEach(([a, b], k) => islands.push({ id: 'P' + i + String.fromCharCode(65 + k), x: a, top: T, w: b - a, h: 64, grp: i === 0 ? 'aldea' : 'main' }));
    cruces.forEach(c => {
      if (c.tipo === 'pelota') { const w = 64; moviles.push({ x: c.a + 6, top: T, w, dx: (c.b - c.a) - w - 12, dy: 0, periodo: ri(3300, 4300), arte: 'a/carpa/pelota' }); }
      if (c.tipo === 'repisas') { const p1 = c.a + 28, p2 = c.b - 28 - 40; descosidos.push({ x: p1, top: T, w: 40, img: 'a/arboles/kit_9_1_repisa' }, { x: p2, top: T, w: 40, img: 'a/arboles/kit_9_1_repisa' }); }
      if (c.tipo === 'ritmo') ritmo.push({ x: c.a + 26, top: T, w: 46, fase: 0 }, { x: c.b - 26 - 46, top: T, w: 46, fase: 0.5 });   // al ritmo del tambor: una sale cuando la otra se esconde
      if (c.tipo === 'cuerda') descosidos.push({ x: c.a, top: T, w: c.b - c.a, img: 'a/carpa/cuerda_floja', cuerda: true });   // cuerda floja: se suelta al pisarla
      oc.push([c.a - 10, c.b + 10]);
    });
    // subida al piso siguiente
    const hs = huecos[i + 1];
    if (i < F - 1 || true) {
      if (P.usaNube) { hongos.push({ x: P.cx, top: T, alto: 330, w: 46, coser: true }); oc.push([P.cx - 40, P.cx + 40]); subidas.push({ tipo: 'nube', x: P.cx }); }
      else {
        // la cinta va 18 u afuera del borde de la isla de arriba que da al hueco
        const ex = hs.lado === 'D' || (hs.lado === 'M' && R() < 0.5) ? hs.a + 18 : hs.b - 18;
        escaleras.push({ x: ex, y0: top(i + 1), y1: T, arte: 'a/carpa/cuerda_trepar' }); oc.push([ex - 35, ex + 35]); subidas.push({ tipo: 'cinta', x: ex });
      }
    }
    ocupado.push(oc);
  });
  // la subida tiene que pisar isla (si quedó sobre una separación, se corre)
  const sobreIsla = (x, T, m) => islands.some(s => s.top === T && x >= s.x + m && x <= s.x + s.w - m);
  // 4) piso de la puerta: dos islitas con la gran grieta entre ellas (como en el VI), del lado contrario al hueco de llegada
  const hF = huecos[F], izq = hF.lado === 'D';   // si se llega por la derecha, la puerta queda a la izquierda
  let J, K;
  if (izq) { J = { id: 'J', x: hF.a - 135 - 4 > 500 ? hF.a - 139 : hF.a - 139, top: TOPF, w: 135, h: 70, grp: 'main' }; K = { id: 'K', x: J.x - 130 - 130, top: TOPF, w: 130, h: 70, grp: 'main' }; }
  else { J = { id: 'J', x: hF.b + 4, top: TOPF, w: 135, h: 70, grp: 'main' }; K = { id: 'K', x: J.x + 135 + 130, top: TOPF, w: 130, h: 70, grp: 'main' }; }
  // la última subida llega a J: si es cinta, pegada al borde de J; si es nube, al lado
  const ult = subidas[F - 1];
  if (ult.tipo === 'cinta') { const e = escaleras[escaleras.length - 1]; e.x = izq ? J.x + J.w + 18 : J.x - 18; ult.x = e.x; }
  else { const h = hongos[hongos.length - 1]; h.x = izq ? J.x + J.w + 50 : J.x - 50; ult.x = h.x; }
  islands.push(J, K);
  const gL = izq ? K.x + K.w : J.x + J.w, gR = izq ? J.x : K.x;
  const anchors = [{ id: 'a1', x: gL - 4, y: TOPF - 4 }, { id: 'a2', x: gR + 4, y: TOPF - 4 }];
  const door = { x: K.x + K.w / 2 + (izq ? -10 : 10), y: TOPF };
  const rep = izq ? { x: K.x - 60 - 40, top: TOPF - 45, w: 40, grp: 'main' } : { x: K.x + K.w + 60, top: TOPF - 45, w: 40, grp: 'main' };
  if (rep.x < 10) rep.x = K.x + K.w + 60; if (rep.x + 40 > 1070) rep.x = K.x - 100;
  ledges.push(rep); items.push({ type: 'heart', x: rep.x + 20, y: rep.top - 22 });
  return { n, F, TOPF, ritmo, islands, ledges, descosidos, moviles, hongos, escaleras, criaturas, items, deco, coins, leaves, controles, acertijos, carambanos, subidas, ocupado, pisos, anchors, door, J, K, izq, R, ri, pick, sobreIsla, top };
}

// coloca lo demás (enemigos, minijuegos, monedas, secretos, carámbanos) en un nivel ya armado
function completar(V) {
  const { n, F, TOPF, islands, R, ri, pick, top } = V;
  const libre = (x, T, ancho) => {
    const i = Math.round((BASE - T) / PISO); const oc = (V.ocupado[i] || []);
    if (oc.some(([a, b]) => x + ancho > a && x - ancho < b)) return false;
    return V.islands.some(s => s.top === T && x - ancho >= s.x + 8 && x + ancho <= s.x + s.w - 8);
  };
  const marca = (x, T, ancho) => { const i = Math.round((BASE - T) / PISO); (V.ocupado[i] = V.ocupado[i] || []).push([x - ancho, x + ancho]); };
  const buscar = (T, ancho, pref) => { const cand = []; for (let x = X0 + ancho + 10; x <= X1 - ancho - 10; x += 10) if (libre(x, T, ancho)) cand.push(x);
    if (!cand.length) return null; if (pref === 'izq') return cand[0]; if (pref === 'der') return cand[cand.length - 1]; return cand[Math.floor(R() * cand.length)]; };
  // salida de Lumi y el carrete de control de cada piso
  const s0 = buscar(top(0), 20, 'der'); V.spawn = { x: s0, y: top(0) }; marca(s0, top(0), 30);
  for (let i = 0; i < F; i++) { const x = i === 0 ? s0 - 10 : buscar(top(i), 14); if (x !== null) { V.controles.push({ x, y: top(i) }); marca(x, top(i), 22); } }
  V.controles.push({ x: V.J.x + V.J.w / 2, y: TOPF });
  // minijuegos: 3, en pisos distintos
  const lista = RUEDA[n - 1], pisosM = lista.map((_, k) => Math.min(F - 1, Math.round(k * (F - 1) / Math.max(1, lista.length - 1))));
  lista.forEach((t, k) => { const T = top(pisosM[k]); const x = buscar(T, 26); if (x === null) throw new Error(`T1-${n}: no cabe el minijuego ${t}`);
    marca(x, T, 34); V.acertijos.push(Object.assign({ id: t }, MINIS[t](n), { fondo: 'carpa', semilla: 900 + n * 13 + k * 5, x, y: T, premio: [['crystal', 0, -40], ['coin', -18, -26], ['coin', 18, -26]] })); });
  // enemigos: en las islas anchas, uno por piso desde el 2.º (y más arriba en los últimos niveles)
  for (let i = 1; i < F; i++) {
    if ((n <= 2 || n === 11) && i % 2 === 0) continue;
    if (n === 12 && i === F - 1) continue;   // ese piso es del león
    const tipoE = ENEMIGO(n, i);
    const T = top(i), anchoE = tipoE === 'foca' ? 30 : 70; const x = buscar(T, anchoE); if (x === null) continue;
    const vida = 90 + n * 6 + i * 6, c = tipoE === 'foca' ? { tipo: 'foca', x, desde: x - 20, hasta: x + 20 } : { tipo: 'mono', x, desde: x - 65, hasta: x + 65 };
    Object.assign(c, { vida, suelo: T, monedasX: [x - 40, x + 40] });
    const isl = V.islands.find(s => s.top === T && x >= s.x && x <= s.x + s.w); const rx = isl.x + 30 < x - anchoE ? isl.x + 30 : isl.x + isl.w - 30;
    c.regreso = { x: rx, y: T - 15 }; V.criaturas.push(c); marca(x, T, anchoE + 10);
  }
  // 8-12: el dragón de escarcha espera arriba, en el piso de la puerta; no deja pasar hasta remendarlo
  // 1-12: el león de peluche corre de punta a punta en la isla más ancha del piso de abajo de la puerta; no deja pasar hasta remendarlo
  if (n === 12) { const T = top(F - 1), isl = V.islands.filter(s => s.top === T).sort((a, b) => b.w - a.w)[0];
    const desde = isl.x + 50, hasta = isl.x + isl.w - 50; if (hasta - desde < 300) throw new Error('T1-12: la pista del león es muy corta');
    V.criaturas.push({ tipo: 'leon', x: Math.round((desde + hasta) / 2), desde, hasta, vida: 420, suelo: T, arena: true, monedasX: [desde + 40, hasta - 40], regreso: { x: isl.x + 24, y: T - 15 } }); }
  // SECRETOS: una repisa escondida sobre un hueco, un poco más alta que la isla: hay que saltar hacia el vacío para verla,
  // y tiene una moneda grande (cuenta como secreto) y monedas alrededor
  let sec = null;
  for (let i = 1; i < F - 1 && !sec; i++) { const T = top(i), is = V.islands.filter(s => s.top === T).sort((a, b) => a.x - b.x);
    for (let k = 0; k < is.length && !sec; k++) for (const d of [1, -1]) {
      const borde = d > 0 ? is[k].x + is[k].w : is[k].x, vecina = is[k + d]; const hueco = vecina ? (d > 0 ? vecina.x - borde : borde - (vecina.x + vecina.w)) : (d > 0 ? 1060 - borde : borde - 20);
      if (hueco < 95) continue; const x = d > 0 ? borde + 28 : borde - 28 - 40;
      if (V.escaleras.some(e => e.x > x - 30 && e.x < x + 70)) continue;
      sec = { x, top: T - 62, w: 40, grp: 'main', secreto: true }; break; } }
  if (sec) { V.ledges.push(sec); V.items.push({ type: 'crystal', x: sec.x + 20, y: sec.top - 24 }); [-26, 26].forEach(dx => V.coins.push([sec.x + 20 + dx, sec.top - 40])); }
  // TELONES SECRETOS (Yesli los escogió): sobre una isla, un telón cerrado esconde un diamante y monedas; al pasar detrás, se abre
  V.telones = [];
  const nT = n === 1 ? 0 : n <= 5 ? 1 : 2;
  for (let k = 0, i = 1 + (n % 2); k < nT && i < F; i += 2) { const x = buscar(top(i), 34, k % 2 ? 'izq' : 'der'); if (x === null) continue;
    marca(x, top(i), 44); V.telones.push({ x, top: top(i) }); V.items.push({ type: 'crystal', x, y: top(i) - 26 }); [-18, 18].forEach(dx => V.coins.push([x + dx, top(i) - 56])); k++; }
  V.secrets = V.items.length;
  // monedas: filas sobre las islas, sin encima de las nubes, cintas ni minijuegos
  V.islands.forEach(s => { for (let x = s.x + 26; x <= s.x + s.w - 26; x += 52) { const i = Math.round((BASE - s.top) / PISO);
    if ((V.ocupado[i] || []).some(([a, b]) => x > a + 6 && x < b - 6) && !V.criaturas.some(c => c.suelo === s.top && x >= c.desde && x <= c.hasta)) continue;
    V.coins.push([x, s.top - 22]); } });
  V.moviles.forEach(m => [0.3, 0.7].forEach(f => V.coins.push([Math.round(m.x + m.w / 2 + m.dx * f), m.top - 34])));
  V.hongos.forEach(h => [90, 160, 230].forEach(dy => V.coins.push([h.x, h.top - dy])));
  // hojas doradas: una por piso, en la punta de una isla
  for (let i = 0; i < F; i++) { const ss = V.islands.filter(s => s.top === top(i)); const s = ss[i % 2 ? ss.length - 1 : 0]; V.leaves.push([i % 2 ? s.x + s.w - 20 : s.x + 20, top(i) - 22]); }
  V.leaves.push([V.J.x + V.J.w / 2, TOPF - 22]);
  // adornos: carpitas, estrellas y aros sobre las islas
  V.islands.forEach((s, k) => { if (s.w < 150) return; const x = s.x + (k % 2 ? s.w - 40 : 40), q = ['carpita', 'estrella_chica', 'aro'][k % 3];
    V.deco.push({ k: q, x, y: s.top - { carpita: 22, estrella_chica: 12, aro: 18 }[q], ancho: { carpita: 42, estrella_chica: 22, aro: 30 }[q], depth: 9.5, carpeta: 'carpa', piso: s.top }); });
  // quitar monedas repetidas o dentro de cosas
  const vistas = new Set(); V.coins = V.coins.filter(([x, y]) => { const k = Math.round(x / 8) + ',' + Math.round(y / 8); if (vistas.has(k)) return false; vistas.add(k); return true; });
}

function armar(V) {
  const n = V.n, id = 'carpa1_' + n, nom = NOMBRES[n - 1], J = s => JSON.stringify(s);
  const cuenta = t => V.criaturas.filter(c => c.tipo === t).length;
  const tasks = [];
  ['foca', 'mono'].forEach(t => { if (cuenta(t)) tasks.push({ id: 'enemigos_' + t, text: NOMBRE_EN[t].replace('{n}', cuenta(t)), ev: 'remendar:' + t, of: cuenta(t) }); });
  if (n === 12) tasks.push({ id: 'leon', text: 'Remienda al león de peluche', ev: 'remendar:leon' });
  if (V.hongos.length) tasks.push({ id: 'tambores', text: `Cose los ${V.hongos.length} tambores dormidos`, ev: 'flor', of: V.hongos.length });
  if (V.escaleras.length) tasks.push({ id: 'cuerdas', text: `Trepa las ${V.escaleras.length} cuerdas`, ev: 'escalera', of: V.escaleras.length });
  if (V.moviles.length) tasks.push({ id: 'pelotas', text: `Cruza en ${V.moviles.length} pelotas de circo`, ev: 'pelota', of: V.moviles.length });
  V.acertijos.forEach(A => tasks.push({ id: A.id, text: `Resuelve «${A.titulo}»`, ev: 'acertijo:' + A.id }));
  tasks.push({ id: 'grieta', text: 'Cose la gran grieta de la carpa', ev: 'sew:main' }, { id: 'puerta', text: 'Cruza la puerta dorada', ev: 'door' });
  const L = {
    id, key: id, cap: 9, name: nom, world: 'Tierra del Tapiz · 1 La Gran Carpa',
    worldW: W, worldH: 4500, camTop: V.TOPF - 310, gray: 0.5, sewMode: 'energia', acertijosObligatorios: true, next: n < 12 ? 'carpa1_' + (n + 1) : null, secrets: V.secrets,
    fondo: 'bosque2', kit: 'kit_9_1', tierra: 'tapiz', carpa: true, npcs: [],
    quest: { id, title: nom, reward: { monedas: 50 + n * 6, cristales: n === 12 ? 3 : n % 4 === 0 ? 2 : 1 }, tasks },
    threadRegen: 26, spawn: V.spawn, islands: V.islands, ledges: V.ledges, descosidos: V.descosidos, moviles: V.moviles, hongos: V.hongos, escaleras: V.escaleras,
    compuertas: [], palancas: [], estatuas: [], puas: [], ritmo: V.ritmo, telones: V.telones,
    ...(n === 7 || n === 10 ? { oscuro: 0.86, apagon: true } : {}), ...(n === 11 ? { huida: { vel: 20, tope: V.TOPF + 40 } } : {}), controles: V.controles, anchors: V.anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door: V.door,
    acertijo: { tipo: 'puntada', puntadas: 12 + Math.floor(n / 2), velocidad: 190 + n * 5, ancho: 34 - Math.floor(n / 2), semilla: 980 + n, titulo: 'Puntada a Tiempo',
      texto: `La aguja corre por la costura. Toca «¡Puntada!» cuando esté sobre la marca dorada. Si fallas, se descose una. ¡Haz ${12 + Math.floor(n / 2)} puntadas!` },
    acertijos: V.acertijos, criaturas: V.criaturas, items: V.items, deco: V.deco, coins: V.coins, leaves: V.leaves, lanterns: []
  };
  return L;
}
const revisarC = require('./revisar_carpa1.js');
function revisar(V) { const f = revisarC(armar(V)); if (f.length) throw new Error(f.join('\n')); }
const texto = V => `const LEVEL_CARPA1_${V.n} = ${JSON.stringify(armar(V))};`;

const out = [];
for (let n = 1; n <= 12; n++) { let V, intento = 0, ult; for (;;) { try { V = nivel(n, intento); completar(V); revisar(V); break; } catch (e) { ult = e; if (++intento > 80) { console.log(`T1-${n}:`, e.message); process.exit(1); } } }
  const cu = t => V.criaturas.filter(c => c.tipo === t).length;
  console.log(`T1-${n} «${NOMBRES[n - 1]}»: semilla ${intento}, ${V.islands.length} islas, ${V.hongos.length} tambores, ${V.escaleras.length} cuerdas, ${V.moviles.length} pelotas, ${V.descosidos.filter(d => d.cuerda).length} cuerdas flojas, focas ${cu('foca')}, monos ${cu('mono')}${cu('leon') ? ', león' : ''}, ${V.acertijos.length} minijuegos, ${V.ritmo.length / 2} pasos de tambor, ${V.telones.length} telones`);
  out.push(texto(V)); }
const bloque = `// <carpa1-niveles>\n// TIERRA DEL TAPIZ · 1 «La Gran Carpa» (capítulo interno 9). GENERADO por herramientas/carpa1/hacer_niveles_carpa1.js: no editar a mano.\n${out.join('\n')}\nconst CAP9 = [${[...Array(12)].map((_, i) => 'LEVEL_CARPA1_' + (i + 1)).join(', ')}];\n// </carpa1-niveles>`;
let src = fs.readFileSync(RUTA, 'utf8');
if (src.includes('// <carpa1-niveles>')) src = src.replace(/\/\/ <carpa1-niveles>[\s\S]*?\/\/ <\/carpa1-niveles>/, () => bloque);
else src = src.replace('// </cap8-niveles>\n', () => '// </cap8-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, src); console.log('12 niveles de La Gran Carpa escritos');

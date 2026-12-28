// CAPÍTULO VIII «Nieve de algodón» — los 12 niveles, cada uno con su propio recorrido (27 dic 2026, Yesli: «Me gustan, ármalo»;
// en el VII se reusaron los caminos del VI dados vuelta y aquí NO: cada nivel sale de su propia semilla).
// Ideas de juego que Yesli dejó escoger («Tú hazlo»): hielo que resbala, carámbanos que caen, nubes de algodón que rebotan,
// témpanos que cruzan, secretos con premio a un lado de las nubes, enemigos propios que no se repiten y el dragón al final.
// Escribe el bloque <cap8-niveles> en index.html. Lo revisa herramientas/pruebas/geometria_nieve8.js.
// Uso: node herramientas/nieve8/hacer_niveles8.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
const NOMBRES = ['El Primer Copo', 'La Ladera de Algodón', 'Pinos de Fieltro', 'El Lago Helado', 'Témpanos a la Deriva', 'La Cueva de Carámbanos',
  'Cascada Congelada', 'El Bosque de Escarcha', 'Aurora de Cintas', 'La Cumbre Blanca', 'El Viento del Norte', 'El Nido del Dragón'];
const MINIS = {
  estrellas: n => ({ tipo: 'estrellas', lado: 7, objeto: 'cofre', alto: 34, titulo: 'Las Estrellas de Escarcha', tiempo: 280,
    texto: 'Cose una estrella en cada fila, en cada columna y en cada retazo de color. Dos estrellas nunca se tocan, ni en diagonal. Un toque cose una estrella, otro pone un puntito de «aquí no» y otro la quita.' }),
  barcos: n => ({ tipo: 'barcos', lado: 7, flota: [4, 3, 2, 2, 1, 1, 1], objeto: 'cofre', alto: 34, titulo: 'Los Trineos Escondidos', tiempo: 290,
    texto: 'En la nieve se esconden 7 trineos: uno de 4, uno de 3, dos de 2 y tres de 1. Los números dicen cuántos trocitos de trineo hay en cada fila y columna. Dos trineos nunca se tocan, ni en diagonal. Un toque pone trineo, otro pone nieve y otro lo borra.' }),
  torres: n => ({ tipo: 'torres', lado: 5, quitar: 6, dadas: 2, objeto: 'baul', arte: 'baul_carretes', alto: 38, titulo: 'Las Torres de Hielo', tiempo: 280,
    texto: 'Pon torres del 1 al 5 sin repetir en fila ni en columna. El número del borde dice cuántas se ven desde ahí: las altas tapan a las bajas.' }),
  farolillos: n => ({ tipo: 'farolillos', lado: 7, piedras: 10, numeros: 0.75, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Los Faroles de la Nevada', tiempo: 260,
    texto: 'Alumbra todas las casillas. Cada farol alumbra su fila y su columna hasta una piedra, sin tocar a otro farol. El número pide esos faroles pegados.' }),
  edredon: n => ({ tipo: 'edredon', lado: 6, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Botones de la Manta', tiempo: 240,
    texto: 'Cose un botón en cada fila, columna y retazo de color. No se tocan ni en diagonal. Un toque lo cose, otro marca «aquí no» y otro lo quita.' }),
  dedales: n => ({ tipo: 'dedales', lado: 7, carretes: 9, objeto: 'caja', arte: 'caja_costura', alto: 30, titulo: 'Los Gorritos de Lana', tiempo: 270,
    texto: 'Pon un dedal pegado a cada carrete. Los dedales no se tocan ni en diagonal. Los números dicen cuántos van en cada fila y columna. Otro toque marca «aquí no».' }),
  islas: n => ({ tipo: 'islas', lado: 7, islas: 13, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Hilos entre Témpanos', tiempo: 300,
    texto: 'Toca dos islas en línea recta para unirlas con hilo; otro toque pone dos y otro los quita. El número dice cuántos hilos salen. No se cruzan y todas quedan unidas.' }),
  polillas: n => ({ tipo: 'polillas', ancho: 8, altoT: 8, polillas: 11, vidas: 3, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Los Copos Dormidos', tiempo: 240,
    texto: 'Hay 11 polillas dormidas bajo la nieve. Cada número dice cuántas tiene alrededor. Destapa las casillas sin polilla y marca con «Alfiler» las que sí tienen.' }),
  nudos: n => ({ tipo: 'nudos', toques: 5, objeto: 'cofre', alto: 34, titulo: 'La Bufanda Anudada', tiempo: 240,
    texto: 'Cada nudo tira de sus vecinos: al tocar uno cambian él y los unidos por la cuerda. ¡Desátalos todos!' }),
  tubos: n => ({ tipo: 'tubos', objeto: 'caja', arte: 'caja_costura', alto: 30, titulo: 'Tubos de Escarcha', tiempo: 240,
    texto: 'Toca las piezas para girarlas hasta que la cremallera vaya de la flecha de la izquierda a la de la derecha.' }),
};
// 3 minijuegos por nivel, distintos de nivel a nivel
const RUEDA = [['nudos', 'tubos', 'estrellas'], ['edredon', 'nudos', 'torres'], ['tubos', 'dedales', 'polillas'], ['estrellas', 'islas', 'nudos'],
  ['torres', 'farolillos', 'tubos'], ['polillas', 'barcos', 'edredon'], ['dedales', 'estrellas', 'islas'], ['farolillos', 'torres', 'barcos'],
  ['islas', 'edredon', 'polillas'], ['barcos', 'dedales', 'farolillos'], ['estrellas', 'polillas', 'torres'], ['islas', 'barcos', 'dedales']];
// enemigos: cada uno en sus propios niveles (Yesli: «no quiero que los repitas»)
const ENEMIGO = n => n <= 4 ? 'muneco' : n <= 8 ? 'pinguino' : n <= 11 ? 'buho' : null;
const NOMBRE_EN = { muneco: ['muñecos de nieve', 'Remienda a los {n} muñecos de nieve'], pinguino: ['pingüinos', 'Remienda a los {n} pingüinos patinadores'], buho: ['búhos', 'Remienda a los {n} búhos de escarcha'] };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const W = 1080, X0 = 20, X1 = 1060, PISO = 280, BASE = 4400;

function nivel(n, sal = 0) {
  const R = rng(8000 + n * 97 + sal * 7919), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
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
  const islands = [], ledges = [], descosidos = [], moviles = [], hongos = [], escaleras = [], criaturas = [], items = [], deco = [], coins = [], leaves = [], controles = [], acertijos = [], carambanos = [];
  const subidas = [];   // por piso i (0..F-1): cómo se sube al piso i+1
  const ocupado = [];   // por piso: x ocupadas (para no encimar cosas)
  // 2) islas de cada piso: el ancho menos el hueco de su subida, y una separación más que se cruza de otra forma
  const pisos = [];
  for (let i = 0; i < F; i++) {
    const T = top(i), h = huecos[i];
    let segs = h ? [[X0, h.a], [h.b, X1]].filter(([a, b]) => b - a >= 60) : [[X0, X1]];
    const cruces = [];
    if (h && h.lado === 'M') cruces.push({ tipo: 'tempano', a: h.a, b: h.b });   // el hueco del medio se cruza en un témpano
    // la siguiente subida sale de este piso: su x tiene que quedar sobre una isla de este piso
    const hs = huecos[i + 1]; const cx = Math.round((hs.a + hs.b) / 2);
    const usaNube = i === 0 || (i % 2 === 1) !== (n % 2 === 0);
    // separación extra en el tramo más ancho, lejos de la subida
    const ancho = segs.slice().sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
    const tipos = n <= 2 ? ['salto', 'tempano'] : n <= 5 ? ['salto', 'tempano', 'repisas', 'hielo'] : ['tempano', 'repisas', 'hielo', 'salto', 'hielo'];
    let tipo = pick(tipos); if (i === 0 && tipo === 'hielo' && n < 4) tipo = 'salto';
    const G = tipo === 'salto' ? ri(52, 68) : tipo === 'hielo' ? ri(48, 58) : tipo === 'tempano' ? ri(140, 170) : 150;
    if (ancho[1] - ancho[0] > G + 340) {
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
    const hieloSeg = cruces.find(c => c.tipo === 'hielo');
    segsOrd.forEach(([a, b], k) => {
      const isl = { id: 'P' + i + String.fromCharCode(65 + k), x: a, top: T, w: b - a, h: 64, grp: i === 0 ? 'aldea' : 'main' };
      if (hieloSeg && a === hieloSeg.b && b - a <= 340) isl.hielo = true;
      islands.push(isl);
    });
    // si el tramo de hielo quedó muy largo, el hielo va en el de la izquierda del corte
    if (hieloSeg && !islands.some(s => s.top === T && s.hielo)) { const s = islands.find(s => s.top === T && s.x + s.w === hieloSeg.a); if (s) s.hielo = true; }
    cruces.forEach(c => {
      if (c.tipo === 'tempano') { const w = 70; moviles.push({ x: c.a + 6, top: T, w, dx: (c.b - c.a) - w - 12, dy: 0, periodo: ri(3300, 4300), arte: 'a/nieve/tempano' }); }
      if (c.tipo === 'repisas') { const p1 = c.a + 28, p2 = c.b - 28 - 40; descosidos.push({ x: p1, top: T, w: 40, img: 'a/arboles/kit_8_1_repisa' }, { x: p2, top: T, w: 40, img: 'a/arboles/kit_8_1_repisa' }); }
      oc.push([c.a - 10, c.b + 10]);
    });
    // subida al piso siguiente
    const hs = huecos[i + 1];
    if (i < F - 1 || true) {
      if (P.usaNube) { hongos.push({ x: P.cx, top: T, alto: 330, w: 40, coser: true }); oc.push([P.cx - 40, P.cx + 40]); subidas.push({ tipo: 'nube', x: P.cx }); }
      else {
        // la cinta va 18 u afuera del borde de la isla de arriba que da al hueco
        const ex = hs.lado === 'D' || (hs.lado === 'M' && R() < 0.5) ? hs.a + 18 : hs.b - 18;
        escaleras.push({ x: ex, y0: top(i + 1), y1: T, arte: 'a/nieve/cinta_aurora' }); oc.push([ex - 35, ex + 35]); subidas.push({ tipo: 'cinta', x: ex });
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
  return { n, F, TOPF, islands, ledges, descosidos, moviles, hongos, escaleras, criaturas, items, deco, coins, leaves, controles, acertijos, carambanos, subidas, ocupado, pisos, anchors, door, J, K, izq, R, ri, pick, sobreIsla, top };
}

// coloca lo demás (enemigos, minijuegos, monedas, secretos, carámbanos) en un nivel ya armado
function completar(V) {
  const { n, F, TOPF, islands, R, ri, pick, top } = V, tipoE = ENEMIGO(n);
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
  const pisosM = [0, Math.max(1, Math.floor(F / 2) - 1), F - 1]; const lista = RUEDA[n - 1];
  lista.forEach((t, k) => { const T = top(pisosM[k]); const x = buscar(T, 26); if (x === null) throw new Error(`8-${n}: no cabe el minijuego ${t}`);
    marca(x, T, 34); V.acertijos.push(Object.assign({ id: t }, MINIS[t](n), { semilla: 800 + n * 13 + k * 5, x, y: T, premio: [['crystal', 0, -40], ['coin', -18, -26], ['coin', 18, -26]] })); });
  // enemigos: en las islas anchas, uno por piso desde el 2.º (y más arriba en los últimos niveles)
  if (tipoE) for (let i = 1; i < F; i++) {
    if (tipoE !== 'buho' && n <= 2 && i % 2 === 0) continue;
    const T = top(i), anchoE = tipoE === 'muneco' ? 30 : 80; const x = buscar(T, anchoE); if (x === null) continue;
    const vida = 90 + n * 6 + i * 6, c = tipoE === 'muneco' ? { tipo: 'muneco', x, desde: x - 20, hasta: x + 20 } : tipoE === 'pinguino' ? { tipo: 'pinguino', x, desde: x - 75, hasta: x + 75 } : { tipo: 'buho', x, y: T - 70, desde: x - 80, hasta: x + 80 };
    Object.assign(c, { vida, suelo: T, monedasX: [x - 40, x + 40] });
    const isl = V.islands.find(s => s.top === T && x >= s.x && x <= s.x + s.w); const rx = isl.x + 30 < x - anchoE ? isl.x + 30 : isl.x + isl.w - 30;
    c.regreso = { x: rx, y: T - 15 }; V.criaturas.push(c); marca(x, T, anchoE + 10);
  }
  // 8-12: el dragón de escarcha espera arriba, en el piso de la puerta; no deja pasar hasta remendarlo
  if (n === 12) { const cx = (Math.min(V.J.x, V.K.x) + Math.max(V.J.x + V.J.w, V.K.x + V.K.w)) / 2;
    V.criaturas.push({ tipo: 'dragon', x: Math.round(cx), y: TOPF - 150, desde: 120, hasta: 960, vida: 520, suelo: TOPF, arena: true, monedasX: [Math.min(V.J.x, V.K.x) + 20, Math.max(V.J.x, V.K.x) + 100], regreso: { x: V.J.x + 40, y: TOPF - 15 } }); }
  // carámbanos: cuelgan bajo las islas y caen cuando Lumi pasa por debajo (desde el 8-3)
  if (n >= 3) for (let i = 0; i < F - 1; i++) {
    if (R() < (n >= 7 ? 0.25 : 0.5)) continue;
    const T = top(i), arriba = V.islands.filter(s => s.top === top(i + 1) && s.w >= 160);
    if (!arriba.length) continue; const s = pick(arriba);
    for (let t = 0; t < 12; t++) { const x = ri(s.x + 50, s.x + s.w - 50); if (libre(x, T, 30) && !V.hongos.some(h => Math.abs(h.x - x) < 60) && !V.escaleras.some(e => Math.abs(e.x - x) < 60)) { V.carambanos.push({ x, y: top(i + 1) + 34, suelo: T }); marca(x, T, 30); break; } }
  }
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
  // adornos: pinitos y copos sobre las islas
  V.islands.forEach((s, k) => { if (s.w < 150) return; const x = s.x + (k % 2 ? s.w - 40 : 40); V.deco.push({ k: k % 3 === 0 ? 'copo' : 'pino', x, y: s.top - (k % 3 === 0 ? 14 : 18), ancho: k % 3 === 0 ? 24 : 34, depth: 9.5, carpeta: 'nieve', piso: s.top }); });
  // quitar monedas repetidas o dentro de cosas
  const vistas = new Set(); V.coins = V.coins.filter(([x, y]) => { const k = Math.round(x / 8) + ',' + Math.round(y / 8); if (vistas.has(k)) return false; vistas.add(k); return true; });
}

function armar(V) {
  const n = V.n, id = 'nieve8_' + n, nom = NOMBRES[n - 1], tipoE = ENEMIGO(n), J = s => JSON.stringify(s);
  const cuenta = t => V.criaturas.filter(c => c.tipo === t).length;
  const tasks = [];
  if (tipoE && cuenta(tipoE)) tasks.push({ id: 'enemigos', text: NOMBRE_EN[tipoE][1].replace('{n}', cuenta(tipoE)), ev: 'remendar:' + tipoE, of: cuenta(tipoE) });
  if (n === 12) tasks.push({ id: 'dragon', text: 'Remienda al dragón de escarcha', ev: 'remendar:dragon' });
  if (V.hongos.length) tasks.push({ id: 'nubes', text: `Cose las ${V.hongos.length} nubes de algodón`, ev: 'flor', of: V.hongos.length });
  if (V.escaleras.length) tasks.push({ id: 'cintas', text: `Trepa las ${V.escaleras.length} cintas de aurora`, ev: 'escalera', of: V.escaleras.length });
  if (V.moviles.length) tasks.push({ id: 'tempanos', text: `Cruza en ${V.moviles.length} témpanos de hielo`, ev: 'tempano', of: V.moviles.length });
  V.acertijos.forEach(A => tasks.push({ id: A.id, text: `Resuelve «${A.titulo}»`, ev: 'acertijo:' + A.id }));
  tasks.push({ id: 'grieta', text: 'Cose la gran grieta de hielo', ev: 'sew:main' }, { id: 'puerta', text: 'Cruza la puerta dorada', ev: 'door' });
  const L = {
    id, key: id, cap: 8, name: nom, world: 'Capítulo VIII · Nieve de algodón',
    worldW: W, worldH: 4500, camTop: V.TOPF - 310, gray: 0.5, sewMode: 'energia', acertijosObligatorios: true, next: n < 12 ? 'nieve8_' + (n + 1) : null, secrets: V.secrets,
    fondo: 'bosque2', kit: 'kit_8_1', tierra: 'tapiz', nieve: true, npcs: [],
    quest: { id, title: nom, reward: { monedas: 60 + n * 6, cristales: n === 12 ? 3 : n % 4 === 0 ? 2 : 1 }, tasks },
    threadRegen: 26, spawn: V.spawn, islands: V.islands, ledges: V.ledges, descosidos: V.descosidos, moviles: V.moviles, hongos: V.hongos, escaleras: V.escaleras,
    compuertas: [], palancas: [], estatuas: [], puas: [], carambanos: V.carambanos, controles: V.controles, anchors: V.anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door: V.door,
    acertijo: { tipo: 'puntada', puntadas: 12 + Math.floor(n / 2), velocidad: 190 + n * 5, ancho: 34 - Math.floor(n / 2), semilla: 880 + n, titulo: 'Puntada a Tiempo',
      texto: `La aguja corre por la costura. Toca «¡Puntada!» cuando esté sobre la marca dorada. Si fallas, se descose una. ¡Haz ${12 + Math.floor(n / 2)} puntadas!` },
    acertijos: V.acertijos, criaturas: V.criaturas, items: V.items, deco: V.deco, coins: V.coins, leaves: V.leaves, lanterns: []
  };
  return L;
}
const revisar8 = require('./revisar8.js');
function revisar(V) { const f = revisar8(armar(V)); if (f.length) throw new Error(f.join('\n')); }
const texto = V => `const LEVEL_NIEVE8_${V.n} = ${JSON.stringify(armar(V))};`;

const out = [];
for (let n = 1; n <= 12; n++) { let V, intento = 0, ult; for (;;) { try { V = nivel(n, intento); completar(V); revisar(V); break; } catch (e) { ult = e; if (++intento > 60) { console.log(`8-${n}:`, e.message); process.exit(1); } } } console.log(`8-${n} «${NOMBRES[n - 1]}»: semilla ${intento}, ${V.islands.length} islas, ${V.hongos.length} nubes, ${V.escaleras.length} cintas, ${V.moviles.length} témpanos, ${V.descosidos.length / 2} repisas, ${V.islands.filter(i => i.hielo).length} de hielo, ${V.carambanos.length} carámbanos, ${V.criaturas.length} enemigos, secreto: ${V.ledges.some(l => l.secreto)}`); out.push(texto(V)); }
const bloque = `// <cap8-niveles>\n// CAPÍTULO VIII «Nieve de algodón» (Tierra del Tapiz). GENERADO por herramientas/nieve8/hacer_niveles8.js: no editar a mano.\n${out.join('\n')}\nconst CAP8 = [${[...Array(12)].map((_, i) => 'LEVEL_NIEVE8_' + (i + 1)).join(', ')}];\n// </cap8-niveles>`;
let src = fs.readFileSync(RUTA, 'utf8');
if (src.includes('// <cap8-niveles>')) src = src.replace(/\/\/ <cap8-niveles>[\s\S]*?\/\/ <\/cap8-niveles>/, bloque);
else src = src.replace(/(const CAP7 = CAP6\.map\(\(L, i\) => nivelRio7\(L, i \+ 1\)\);\n)/, `$1${bloque}\n`);
fs.writeFileSync(RUTA, src); console.log('12 niveles del Cap. VIII escritos');

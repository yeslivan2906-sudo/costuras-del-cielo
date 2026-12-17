// REVISIÓN SIN NAVEGADOR de los niveles-torre del Capítulo III con compuertas y palancas (3-6 «La Torre de las Palancas»,
// 3-7 «Los Puentes del Torreón», 3-8 «La Escalera del Búho»,
// 3-9 «Las Ocho Torres», 3-10 «La Torre del Telar», 3-11 «El Torreón de los Diez Pisos», 3-12 «La Cima del Torreón»;
// del Capítulo IV: 4-1 «El Borde de la Fisura» …; y del Capítulo V: 5-1 «El Primer Hilo de Estrellas» … 5-12 «El Gran Bastidor»): lee el nivel de index.html, comprueba que cada cosa está sobre su
// isla y que la torre se puede subir con la física del juego (saltos, hongos, caídas y las tres compuertas con sus palancas).
// Hace un recorrido de "a dónde se puede llegar" abriendo cada compuerta solo cuando su palanca ya está al alcance, y comprueba
// que las compuertas de verdad cierran el paso (que no se puedan rodear). No juega el nivel.
// Uso: node herramientas/pruebas/geometria_torres.js <3_6 | 3_7 | … | 4_1 | …> [index.html]
const fs = require('fs'), NV = process.argv[2] || '3_6', src = fs.readFileSync(process.argv[3] || __dirname + '/../../index.html', 'utf8');
const variante = (() => { const b = src.match(/\/\/ <variantes-nivel>([\s\S]*?)\/\/ <\/variantes-nivel>/); if (!b) return () => {};
  const [f, T] = new Function(b[1] + '; return [variarNivel, VARIANTES_NIVEL];')(); return L => { if (T[L.id]) f(L, T[L.id]); }; })();
const PRE = n => n.startsWith('5_') ? 'TEJIDO' : n.startsWith('4_') ? 'FISURA' : 'RUINAS', pre = n => PRE(n).toLowerCase();
const t = src.match(new RegExp('const LEVEL_' + PRE(NV) + NV + ' = (\\{[\\s\\S]*?\\n\\});'))[1], L = new Function('return ' + t)(); variante(L);
// 17 dic 2026: el obstáculo propio de su capítulo (bloque <obstaculos-capitulo>): péndulos, corrientes de nubes o ráfagas
const OB = (() => { const b = src.match(/\/\/ <obstaculos-capitulo>([\s\S]*?)\/\/ <\/obstaculos-capitulo>/); if (!b) return null;
  return new Function(b[1] + '; return [ponerObstaculos, OBSTACULOS_CAP];')(); })();
if (OB && OB[1][L.id]) OB[0](L, OB[1][L.id]);   // 16 dic 2026: la variante de plataformas de index.html (bloque <variantes-nivel>)
// lo que tiene que quedar detrás de cada compuerta, y cuántos minijuegos lleva el nivel (con la Puntada de la puerta)
// 14 dic 2026: en 3-9 a 3-11 y 4-7 a 4-12 el Tetris de la compuerta 1 se cambió por otro minijuego (más variedad, pedido de Yesli).
const CONF = { '3_6': { detras: { g1: ['luces', 'frascos'], g2: ['botones'], g3: ['tubos'] }, total: 8, antes: '3_5' },
               '3_7': { detras: { g1: ['tetris'], g2: ['botones'], g3: ['unhilo', 'picross', 'nudos'] }, total: 9, antes: '3_6' },
               '3_8': { detras: { g1: ['luces'], g2: ['botones'], g3: ['unhilo', 'espejos', 'tubos'], g4: ['alternos'] }, total: 10, antes: '3_7' },
               '3_9': { detras: { g1: ['sudoku'], g2: ['botones'], g3: ['unhilo', 'espejos', 'nudos'], g4: ['alternos'], g5: ['saquitos'] }, total: 11, antes: '3_8' },
               '3_10': { detras: { g1: ['cuco'], g2: ['botones'], g3: ['unhilo', 'espejos', 'nudos'], g4: ['alternos'], g5: ['saquitos'], g6: ['atascados'] }, total: 12, antes: '3_9' },
               '3_11': { detras: { g1: ['caja'], g2: ['botones'], g3: ['unhilo', 'espejos', 'nudos'], g4: ['alternos'], g5: ['saquitos'], g6: ['atascados'], g7: ['enfila'] }, total: 13, antes: '3_10' },
               '3_12': { detras: { g1: ['tetris'], g2: ['botones'], g3: ['unhilo', 'espejos', 'nudos'], g4: ['alternos'], g5: ['saquitos'], g6: ['atascados'], g7: ['enfila'], g8: ['trazo'] }, total: 14, antes: '3_11' },
               '4_1': { detras: { g1: ['polillas'], g2: ['luces'] }, total: 4, antes: null, cap: 'CAP4' },
               '4_2': { detras: { g1: ['tetris'], g2: ['farolillos'], g3: ['nudos'] }, total: 5, antes: '4_1' },
               '4_3': { detras: { g1: ['polillas'], g2: ['farolillos'], g3: ['espejos'], g4: ['edredon'] }, total: 6, antes: '4_2' },
               '4_4': { detras: { g1: ['tetris'], g2: ['polillas'], g3: ['farolillos'], g4: ['edredon'], g5: ['torres'] }, total: 7, antes: '4_3' },
               '4_5': { detras: { g1: ['polillas'], g2: ['farolillos'], g3: ['edredon'], g4: ['torres'], g5: ['espejos'], g6: ['dedales'] }, total: 8, antes: '4_4' },
               '4_6': { detras: { g1: ['tetris'], g2: ['edredon'], g3: ['farolillos'], g4: ['torres'], g5: ['dedales'], g6: ['frascos'], g7: ['islas'] }, total: 9, antes: '4_5' },
               '4_7': { detras: { g1: ['nudos'], g2: ['edredon'], g3: ['polillas'], g4: ['farolillos'], g5: ['torres'], g6: ['dedales'], g7: ['islas'], g8: ['retazos'] }, total: 10, antes: '4_6' },
               '4_8': { detras: { g1: ['unhilo'], g2: ['edredon'], g3: ['polillas', 'farolillos'], g4: ['torres'], g5: ['dedales'], g6: ['islas'], g7: ['retazos'], g8: ['parches'] }, total: 11, antes: '4_7' },
               '4_9': { detras: { g1: ['botones'], g2: ['edredon'], g3: ['farolillos', 'torres'], g4: ['dedales'], g5: ['islas'], g6: ['retazos'], g7: ['parches'], g8: ['borde'] }, total: 12, antes: '4_8' },
               '4_10': { detras: { g1: ['alternos'], g2: ['edredon'], g3: ['farolillos', 'torres', 'dedales'], g4: ['islas'], g5: ['retazos'], g6: ['parches'], g7: ['borde'], g8: ['sumas'] }, total: 13, antes: '4_9' },
               '4_11': { detras: { g1: ['carretes'], g2: ['edredon'], g3: ['torres', 'dedales', 'islas'], g4: ['retazos'], g5: ['parches'], g6: ['borde'], g7: ['sumas'], g8: ['tinta'] }, total: 14, antes: '4_10' },
               '4_12': { detras: { g1: ['atascados'], g2: ['edredon'], g3: ['dedales', 'islas', 'retazos'], g4: ['parches'], g5: ['borde'], g6: ['sumas'], g7: ['tinta'], g8: ['mayores'] }, total: 15, antes: '4_11' },
               '5_1': { detras: { g1: ['polillas'], g2: ['farolillos'], g3: ['estrellas'] }, total: 5, antes: null, cap: 'CAP5' },
               '5_2': { detras: { g1: ['polillas'], g2: ['estrellas'], g3: ['farolillos'], g4: ['barcos'] }, total: 6, antes: '5_1', cap: 'CAP5' },
               '5_3': { detras: { g1: ['polillas'], g2: ['estrellas'], g3: ['barcos'], g4: ['farolillos'], g5: ['agujas'] }, total: 7, antes: '5_2', cap: 'CAP5' },
               '5_4': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas'], g4: ['torres'], g5: ['polillas'], g6: ['pares'] }, total: 8, antes: '5_3', cap: 'CAP5' },
               '5_5': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas'], g4: ['pares'], g5: ['dedales'], g6: ['torres'], g7: ['hilonum'] }, total: 9, antes: '5_4', cap: 'CAP5' },
               '5_6': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas'], g4: ['pares'], g5: ['hilonum'], g6: ['dedales'], g7: ['islas'], g8: ['cruz'] }, total: 10, antes: '5_5', cap: 'CAP5'  },
               '5_7': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas', 'pares'], g4: ['hilonum'], g5: ['cruz'], g6: ['islas'], g7: ['dedales'], g8: ['cuentas'] }, total: 11, antes: '5_6', cap: 'CAP5'  },
               '5_8': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas', 'pares'], g4: ['hilonum'], g5: ['cruz'], g6: ['cuentas'], g7: ['islas'], g8: ['retcont'] }, total: 12, antes: '5_7', cap: 'CAP5'  },
               '5_9': { detras: { g1: ['estrellas'], g2: ['barcos'], g3: ['agujas', 'pares', 'dedales'], g4: ['hilonum'], g5: ['cruz'], g6: ['cuentas'], g7: ['retcont'], g8: ['vista'] }, total: 13, antes: '5_8', cap: 'CAP5'  },
               '5_10': { detras: { g1: ['barcos'], g2: ['agujas'], g3: ['pares', 'dedales', 'hilonum'], g4: ['cruz'], g5: ['cuentas'], g6: ['retcont'], g7: ['vista'], g8: ['cajitas'] }, total: 14, antes: '5_9', cap: 'CAP5'  },
               '5_11': { detras: { g1: ['agujas'], g2: ['pares'], g3: ['dedales', 'hilonum', 'cruz'], g4: ['cuentas'], g5: ['retcont'], g6: ['vista'], g7: ['cajitas'], g8: ['perlas'] }, total: 15, antes: '5_10', cap: 'CAP5' },
               '5_12': { detras: { g1: ['pares'], g2: ['dedales'], g3: ['hilonum', 'cruz', 'cuentas'], g4: ['retcont'], g5: ['vista'], g6: ['cajitas'], g7: ['perlas'], g8: ['byn'] }, total: 16, antes: '5_11', cap: 'CAP5' } }[NV];
console.log('nivel ' + NV.replace('_', '-') + ' «' + L.name + '»');
const fallos = []; const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const PHYS = { gravity: 1000, speed: 120, jump: 400 }, alto = PHYS.jump ** 2 / (2 * PHYS.gravity), alcance = PHYS.speed * 2 * PHYS.jump / PHYS.gravity;
console.log(`física: salto ≈ ${Math.round(alto)} u de alto y ≈ ${Math.round(alcance)} u de largo en plano`);
const pisos = [...L.islands.map(i => ({ ...i, tipo: 'isla' })), ...(L.ledges || []).map((l, k) => ({ ...l, id: 'repisa' + (k + 1), tipo: 'repisa' })),
  ...(L.descosidos || []).map((d, k) => ({ ...d, id: (d.puente ? 'puente' : 'desmorona') + (k + 1), tipo: d.puente ? 'puente' : 'desmorona' }))];
const sobre = (x, y) => pisos.find(p => Math.abs(p.top - y) < 1 && x >= p.x && x <= p.x + p.w);
const en = (n, x, y, solo) => { const p = sobre(x, y); ok(!!p && (!solo || p.tipo === solo), `${n} está sobre ${p ? p.id : 'NADA'}`, { x, y }); return p; };
en('Lumi al empezar', L.spawn.x, L.spawn.y, 'isla'); en('la puerta', L.door.x, L.door.y, 'isla');
L.acertijos.forEach(A => en(`el minijuego «${A.titulo}»`, A.x, A.y, 'isla'));
L.controles.forEach((c, k) => en(`el carrete de control ${k + 1}`, c.x, c.y, 'isla'));
L.compuertas.forEach(g => en(`la compuerta ${g.id}`, g.x, g.y, 'isla')); L.palancas.forEach(p => en(`la palanca de ${p.abre}`, p.x, p.y, 'isla'));
L.puas.forEach((c, k) => en(`las espinas ${k + 1}`, c.x, c.y, 'isla'));
L.criaturas.forEach((c, k) => { const p = sobre(c.desde, c.suelo), q = sobre(c.hasta, c.suelo); ok(p && q && p === q && p.tipo === 'isla', `la ardilla ${k + 1} camina sobre una sola isla`, { isla: p && p.id });
  ok(!L.hongos.some(h => h.top === c.suelo && h.x + 22 > c.desde && h.x - 22 < c.hasta), `la ardilla ${k + 1} no pisa un hongo`);
  ok(!L.compuertas.some(g => g.y === c.suelo && g.x > c.desde - 10 && g.x < c.hasta + 10), `la ardilla ${k + 1} no cruza una compuerta`); en(`el regreso de la ardilla ${k + 1}`, c.regreso.x, c.regreso.y + 15, 'isla'); });
L.estatuas.forEach((c, k) => { en(`la estatua búho ${k + 1}`, c.x, c.y, 'isla'); const a = c.x + c.dir * 14, b = a + c.dir * c.largo;
  L.controles.forEach((q, j) => ok(!(q.y === c.y && q.x > Math.min(a, b) - 12 && q.x < Math.max(a, b) + 12), `el control ${j + 1} queda fuera del rayo del búho ${k + 1}`)); });
// nada encima de un hongo (estorbaría al rebotar) ni de una compuerta
const cosas = [...L.acertijos.map(A => [A.titulo, A.x, A.y]), ...L.controles.map((c, k) => ['control ' + (k + 1), c.x, c.y]), ...L.palancas.map(p => ['palanca ' + p.abre, p.x, p.y]), ...L.puas.map((p, k) => ['espinas ' + (k + 1), p.x, p.y]), ['puerta', L.door.x, L.door.y]];
L.hongos.forEach((h, k) => cosas.forEach(([n, x, y]) => { if (y === h.top && Math.abs(x - h.x) < 34) ok(false, `${n} está pegado al hongo ${k + 1}`); }));
L.compuertas.forEach(g => cosas.forEach(([n, x, y]) => { if (y === g.y && Math.abs(x - g.x) < 22) ok(false, `${n} está pegado a la compuerta ${g.id}`); }));
// hongos: cielo libre encima
L.hongos.forEach((h, k) => { en(`el hongo ${k + 1}`, h.x, h.top, 'isla'); const techo = pisos.filter(i => i.tipo !== 'puente' && i.top < h.top && i.top > h.top - h.alto - 40 && h.x + 22 > i.x && h.x - 22 < i.x + i.w);
  ok(!techo.length, `el hongo ${k + 1} tiene el cielo libre`, techo.map(i => i.id)); });

// ---------- RECORRIDO: tramos de piso (las compuertas parten una isla en dos) ----------
const tramos = []; pisos.forEach(p => { const cortes = L.compuertas.filter(g => g.y === p.top && g.x > p.x && g.x < p.x + p.w).sort((a, b) => a.x - b.x);
  let x0 = p.x; cortes.forEach(g => { tramos.push({ p, x0, x1: g.x, der: g.id }); x0 = g.x; }); tramos.push({ p, x0, x1: p.x + p.w });
  for (let k = 1; k < tramos.length; k++) if (tramos[k].p === p && tramos[k - 1].p === p) tramos[k].izq = tramos[k - 1].der; });
tramos.forEach((q, k) => q.n = q.p.id + (tramos.filter(r => r.p === q.p).length > 1 ? '·' + tramos.filter(r => r.p === q.p).indexOf(q) : ''));
const tramoEn = (x, y) => tramos.find(q => Math.abs(q.p.top - y) < 1 && x >= q.x0 - 0.01 && x <= q.x1 + 0.01);
const W = L.worldW, MEDIO = 9;   // media anchura del cuerpo de Lumi
// caer desde x por debajo de y: la primera superficie que toca (o el hongo que la lanza)
const caer = (x, y) => { const bajo = pisos.filter(p => p.top > y && x >= p.x - 4 && x <= p.x + p.w + 4).sort((a, b) => a.top - b.top)[0]; if (!bajo) return null;
  const h = L.hongos.find(h => h.top === bajo.top && Math.abs(h.x - x) < 22); if (h) return { hongo: h };
  return { tramo: tramoEn(Math.min(Math.max(x, bajo.x), bajo.x + bajo.w), bajo.top) }; };
const destinosHongo = h => tramos.filter(q => q.p.top < h.top && q.p.top >= h.top - h.alto + 20 && Math.min(Math.abs(q.x0 - h.x), Math.abs(q.x1 - h.x), (h.x > q.x0 && h.x < q.x1) ? 0 : 1e9) < alcance - 10);
// una compuerta cerrada (cortina de hilos muy alta) corta cualquier salto que pase por encima de ella
const cierra = (q, r, abiertas) => L.compuertas.some(g => !abiertas.has(g.id) && g.x > Math.min(q.x1, r.x1) - 0.5 && g.x < Math.max(q.x0, r.x0) + 0.5 &&
  g.y >= Math.min(q.p.top, r.p.top) - 1 && g.y - g.alto <= Math.max(q.p.top, r.p.top));
let grieta = true;
const vecinos = (q, abiertas) => { const out = [];
  if (q.der && abiertas.has(q.der)) out.push(tramos.find(r => r.p === q.p && r.izq === q.der));
  if (q.izq && abiertas.has(q.izq)) out.push(tramos.find(r => r.p === q.p && r.der === q.izq));
  tramos.forEach(r => { if (r === q || r.p === q.p) return; const sube = q.p.top - r.p.top;   // saltos a otro piso o a otra isla
    const hueco = r.x0 >= q.x1 ? r.x0 - q.x1 : q.x0 >= r.x1 ? q.x0 - r.x1 : 0;
    if (cierra(q, r, abiertas)) return;
    if (sube >= 0 && sube < alto - 12 && hueco < alcance - 8 - sube * 0.3 && !(hueco === 0 && sube > 0 && r.x0 < q.x1 && r.x1 > q.x0 && sube > 30)) out.push(r);
    else if (sube < 0 && hueco > 0 && hueco < alcance - 8) out.push(r); });   // saltar hacia abajo a una isla que no queda justo debajo
  if (grieta && (q.p.id === 'J' || q.p.id === 'K')) out.push(tramos.find(r => r.p.id === (q.p.id === 'J' ? 'K' : 'J')));   // la gran grieta, ya cosida
  L.hongos.forEach(h => { if (h.top === q.p.top && h.x > q.x0 && h.x < q.x1) destinosHongo(h).forEach(r => out.push(r)); });
  // corrientes de nubes: quien entra caminando a la columna sube hasta su tope (flota con los pies en «hasta») y de ahí se
  // corre a un lado y cae al primer piso que está justo debajo de ese tope (a ≤ 40 u de la columna)
  (L.corrientes || []).forEach(c => { if (q.p.top > c.desde + 2 || q.p.top < c.hasta || q.x1 < c.x || q.x0 > c.x + c.w) return;
    tramos.forEach(r => { if (r.p.top >= c.hasta && r.p.top <= c.hasta + 60 && r.x0 < c.x + c.w + 40 && r.x1 > c.x - 40 && !cierra(q, r, abiertas)) out.push(r); }); });
  // dejarse caer por un borde libre (cualquier punto hasta 60 u más allá: en el aire se puede dirigir)
  const borde = (x, dir) => { if (x <= 20 || x >= W - 20) return; if (tramos.some(r => r !== q && r.p.top === q.p.top && (dir > 0 ? Math.abs(r.x0 - x) < 1 : Math.abs(r.x1 - x) < 1))) return;
    for (let d = MEDIO + 1; d <= 60; d += 2) { const c = caer(x + dir * d, q.p.top); if (!c) continue; if (c.hongo) destinosHongo(c.hongo).forEach(r => out.push(r)); else out.push(c.tramo);
      if (tramos.some(r => r !== q && r.p.top === q.p.top && x + dir * (d + MEDIO) > r.x0 && x + dir * (d + MEDIO) < r.x1)) break; } };
  if (!q.izq) borde(q.x0, -1); if (!q.der) borde(q.x1, 1);
  return out.filter(Boolean); };
const alcanzable = abiertas => { const ini = tramoEn(L.spawn.x, L.spawn.y), vis = new Set([ini]), cola = [ini];
  while (cola.length) { const q = cola.shift(); vecinos(q, abiertas).forEach(r => { if (!vis.has(r)) { vis.add(r); cola.push(r); } }); } return vis; };
const llega = (vis, x, y) => vis.has(tramoEn(x, y));
const camino = (abiertas, meta) => { const ini = tramoEn(L.spawn.x, L.spawn.y), de = new Map([[ini, null]]), cola = [ini];
  while (cola.length) { const q = cola.shift(); if (q === meta) break; vecinos(q, abiertas).forEach(r => { if (!de.has(r)) { de.set(r, q); cola.push(r); } }); }
  const c = []; for (let q = meta; q; q = de.get(q)) c.unshift(q.n); return de.has(meta) ? c : null; };
const abiertas = new Set(), orden = []; let vis = alcanzable(abiertas);
const antes = {};   // qué se alcanza antes de abrir cada compuerta
for (let k = 0; k < 12; k++) { const p = L.palancas.find(p => !abiertas.has(p.abre) && llega(vis, p.x, p.y)); if (!p) break; antes[p.abre] = vis; abiertas.add(p.abre); orden.push(p.abre); vis = alcanzable(abiertas); }
ok(orden.length === L.palancas.length, 'todas las palancas se alcanzan, en este orden', orden);
ok(llega(vis, L.door.x, L.door.y), 'con las compuertas abiertas se llega a la puerta');
L.acertijos.forEach(A => ok(llega(vis, A.x, A.y), `se llega al minijuego «${A.titulo}»`));
L.criaturas.forEach((c, k) => ok(llega(vis, (c.desde + c.hasta) / 2, c.suelo), `se llega a la ardilla ${k + 1}`));
ok(llega(vis, L.ledges[0].x + 10, L.ledges[0].top), 'se llega a la repisa secreta del corazón');
// las compuertas cierran de verdad: lo que está detrás no se alcanza antes de abrirlas
const detras = CONF.detras;
Object.entries(detras).forEach(([g, ids]) => ids.forEach(id => { const A = L.acertijos.find(A => A.id === id), c = !antes[g] || !llega(antes[g], A.x, A.y);
  ok(c, `«${A.titulo}» queda detrás de la compuerta ${g}`, c ? undefined : camino(new Set(orden.slice(0, orden.indexOf(g))), tramoEn(A.x, A.y))); }));
ok(antes.g1 && !llega(antes.g1, L.door.x, L.door.y), 'la puerta no se alcanza sin abrir las compuertas');
// la gran grieta: la puerta no se alcanza sin coserla (la isla de la puerta no se toca desde abajo ni de un salto)
const K = L.islands.find(i => i.id === 'K'), Kt = tramoEn(K.x + 5, K.top), J = L.islands.find(i => i.id === 'J');
const huecoJK = K.x > J.x ? K.x - (J.x + J.w) : J.x - (K.x + K.w);
ok(huecoJK >= alcance - 8, 'de J a la puerta no se llega de un salto: hay que coser la gran grieta', { hueco: huecoJK });
grieta = false; ok(!alcanzable(abiertas).has(Kt), 'a la isla de la puerta solo se llega por la gran grieta'); grieta = true;
const bJ = K.x > J.x ? J.x + J.w - 4 : J.x + 4, bK = K.x > J.x ? K.x + 4 : K.x + K.w - 4;
ok(Math.abs(L.anchors[0].x - bJ) < 2 && Math.abs(L.anchors[1].x - bK) < 2, 'los anclajes de la grieta están en los bordes de J y K');
// monedas y hojas: ninguna metida dentro de una isla
[...L.coins, ...L.leaves].forEach(([x, y]) => { const i = L.islands.find(i => x > i.x + 2 && x < i.x + i.w - 2 && y > i.top + 2 && y < i.top + i.h); if (i) ok(false, 'moneda u hoja dentro de la isla ' + i.id, [x, y]); });
ok(true, `${L.coins.length} monedas y ${L.leaves.length} hojas fuera de las islas`);
// misión y registro
L.quest.tasks.filter(q => /^acertijo:/.test(q.ev)).forEach(q => ok(L.acertijos.some(A => 'acertijo:' + A.id === q.ev), `la tarea «${q.text}» tiene su minijuego`));
ok(L.acertijos.every(A => L.quest.tasks.some(q => q.ev === 'acertijo:' + A.id)), 'cada minijuego tiene su tarea');
const juego = src.match(/const juego = \{([\s\S]*?)\}\[A\.tipo\]/)[1];
[...L.acertijos, L.acertijo].forEach(A => ok(new RegExp('\\b' + A.tipo + ': \\(\\) =>').test(juego), `el minijuego «${A.tipo}» existe`));
ok(L.acertijos.length + 1 === CONF.total, `son ${CONF.total} minijuegos contando la Puntada de la puerta (uno más que el nivel anterior)`);
ok(L.criaturas.length === L.quest.tasks.find(q => q.id === 'ardillas').of, 'hay tantas ardillas como pide la misión');
ok(L.palancas.length === L.quest.tasks.find(q => q.id === 'palancas').of, 'hay tantas palancas como pide la misión');
const B_ = pre(NV) + NV, LB = 'LEVEL_' + PRE(NV) + NV;
if (CONF.antes) { const A_ = pre(CONF.antes) + CONF.antes, LA = 'LEVEL_' + PRE(CONF.antes) + CONF.antes;
  ok(src.includes(`${B_}: ${LB}`) && new RegExp(B_ + ': \\[\\d+, \\d+\\]').test(src) && new RegExp(LA + ', ' + LB + '[,\\]]').test(src) && src.includes(`next: '${B_}'`), `el nivel está en el capítulo, en LEVELS, en RELOJ y el anterior lleva a él`); }
else ok(src.includes(`${B_}: ${LB}`) && new RegExp(B_ + ': \\[\\d+, \\d+\\]').test(src) && new RegExp('const ' + CONF.cap + ' = \\[' + LB + '[,\\]]').test(src), `el nivel abre su capítulo y está en LEVELS y en RELOJ`);
// puentes de cuerda: de borde a borde, que se crucen andando antes de romperse (0,9 s)
L.descosidos.filter(d => d.puente).forEach((d, k) => { const izq = L.islands.find(i => i.top === d.top && Math.abs(i.x + i.w - d.x) < 1), der = L.islands.find(i => i.top === d.top && Math.abs(i.x - (d.x + d.w)) < 1);
  ok(!!izq && !!der, `el puente de cuerda ${k + 1} va de ${izq && izq.id} a ${der && der.id}`); ok(d.w / PHYS.speed < 0.9, `el puente ${k + 1} se cruza andando antes de romperse`, { segundos: +(d.w / PHYS.speed).toFixed(2) }); });
const qp = L.quest.tasks.find(q => q.id === 'puentes'); if (qp) ok(L.descosidos.filter(d => d.puente).length === qp.of, 'hay tantos puentes de cuerda como pide la misión');
console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);

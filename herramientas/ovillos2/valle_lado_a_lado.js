// TIERRA DEL TAPIZ, CAPÍTULO 2 «Valle de Ovillos»: el 2-1 se cruza DE LADO A LADO, colina tras colina (30 dic 2026, Yesli: el cap 2
// del Tapiz «tiene cosas similares» al 1; «que cap tenga forma de pasarlo diferente»; vio la idea y dijo «ok»). La Gran Carpa se sube
// piso por piso; el valle se camina de izquierda a derecha: ovillos que ruedan cuesta abajo hacia Lumi, un ovillo azul que cruza el
// barranco, un ovillo rosado que la lanza a la colina alta, la gran grieta cosida como puente de lana, la bufanda para trepar a la
// última colina y la puerta al final del valle. Los mismos minijuegos, enemigos (ovejas) y premios que tenía el 2-1.
// Escribe el bloque <ovillos2-lado> en index.html (después de </ovillos2-niveles>; cambia LEVEL_OVILLOS2_1 en su sitio).
// 30 dic 2026, Yesli vio el 2-1 y dijo «Sí, haz los otros 11»: del 2-2 al 2-12 se arman igual, de lado a lado, con la función
// hacer(n) de abajo a partir de una lista de colinas (qué lleva cada una y cómo se pasa a la siguiente). Los minijuegos, los enemigos
// (cuántos y de qué tipo), los premios y el carnero del 2-12 son los mismos que tenían. Deja la ruta de cada nivel en valle_rutas.json
// para el robot que los juega (herramientas/ovillos2/robot_valle.mjs).
// Uso: node herramientas/ovillos2/valle_lado_a_lado.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const viejo = JSON.parse(html.match(/const LEVEL_OVILLOS2_1 = (\{.*?\});\n/)[1]);
const I = (id, x, top, w, grp = 'main') => ({ id, x, top, w, h: 64, grp });
const islands = [
  I('A', 20, 1400, 360, 'aldea'),   // la entrada del valle (minijuego de los ovillos)
  I('B', 440, 1340, 320),           // colina 1: ovillo que rueda hacia Lumi
  I('C', 820, 1280, 340),           // colina 2: otro ovillo que rueda
  I('D', 1406, 1280, 300),          // al otro lado del barranco (ovillo azul) con la oveja y el ovillo rosado
  I('E', 1745, 1000, 255),          // la colina alta (minijuego de los nudos)
  I('F', 2160, 1000, 290),          // al otro lado de la gran grieta: puente de lana cosido
  I('G', 2500, 1100, 260),          // bajada (minijuego de un solo hilo) y pie de la bufanda
  I('K', 2763, 820, 457)            // la última colina, con la puerta al final del valle
];
const door = { x: 3080, y: 820 };
const moviles = [{ x: 1166, top: 1280, w: 64, dx: 170, dy: 0, periodo: 4200, arte: 'a/ovillos/ovillo_pelota' }];
const hongos = [{ x: 1660, top: 1280, alto: 330, w: 46, coser: true }];
const escaleras = [{ x: 2745, y0: 820, y1: 1100, arte: 'a/ovillos/bufanda_trepar' }];
// ruedan de derecha a izquierda (cuesta abajo, hacia Lumi que sube) y caen por el borde de su colina
const ovillos = [{ x0: 740, x1: 444, y: 1340, vel: 70, cada: 3800, retraso: 1800, arte: 'a/ovillos/ovillo_chico' },
                 { x0: 1140, x1: 824, y: 1280, vel: 80, cada: 3200, retraso: 900, arte: 'a/ovillos/ovillo_chico' }];
const anchors = [{ id: 'a1', x: 1996, y: 996 }, { id: 'a2', x: 2164, y: 996 }];
const ledges = [{ x: 2900, top: 765, w: 40, grp: 'main' }, { x: 2108, top: 938, w: 40, grp: 'main', secreto: true }];
const items = [{ type: 'heart', x: 2920, y: 743 }, { type: 'crystal', x: 2128, y: 914 }];
const A = viejo.acertijos.map(a => ({ ...a }));
const pon = (id, x, y) => Object.assign(A.find(a => a.id === id), { x, y });
pon('ovillos', 260, 1400); pon('nudos', 1880, 1000); pon('unhilo', 2600, 1100);
const vO = viejo.criaturas.map(c => c.vida);
const criaturas = [
  { tipo: 'oveja', x: 1545, desde: 1470, hasta: 1620, vida: vO[0], suelo: 1280, monedasX: [1505, 1585], regreso: { x: 1430, y: 1265 } },
  { tipo: 'oveja', x: 2330, desde: 2255, hasta: 2405, vida: vO[1], suelo: 1000, monedasX: [2290, 2370], regreso: { x: 2190, y: 985 } }
];
const controles = [{ x: 120, y: 1400 }, { x: 700, y: 1340 }, { x: 900, y: 1280 }, { x: 1440, y: 1280 }, { x: 1760, y: 1000 }, { x: 2420, y: 1000 }, { x: 2540, y: 1100 }, { x: 2860, y: 820 }];
const coins = [];
const fila = (x0, x1, y, paso = 40) => { for (let x = x0; x <= x1; x += paso) coins.push([x, y]); };
fila(60, 360, 1378); fila(470, 730, 1318); fila(850, 1130, 1258); fila(1440, 1690, 1258, 50); fila(1760, 1980, 978);
fila(2190, 2430, 978); fila(2520, 2740, 1078); fila(2800, 3200, 798);
[[1220, 1246], [1300, 1246]].forEach(c => coins.push(c));                    // sobre el ovillo azul
[1190, 1120, 1050].forEach(y => coins.push([1660, y]));                        // el salto del ovillo rosado
[2040, 2080, 2120].forEach(x => coins.push([x, 970]));                          // sobre la grieta (se cogen al cruzar)
[1050, 1000, 950].forEach(y => coins.push([2745, y]));                          // la bufanda
[[2102, 898], [2154, 898]].forEach(c => coins.push(c));                    // junto al secreto
const leaves = [[40, 1378], [740, 1318], [1180 - 40, 1258], [1690, 1258], [1980, 978], [2440, 978], [3200, 798]];
const deco = [
  { k: 'casita', x: 60, y: 1378, ancho: 42, depth: 9.5, carpeta: 'ovillos', piso: 1400 }, { k: 'pompon', x: 360, y: 1391, ancho: 18, depth: 9.5, carpeta: 'ovillos', piso: 1400 },
  { k: 'ovillo_chico', x: 470, y: 1328, ancho: 26, depth: 9.5, carpeta: 'ovillos', piso: 1340 }, { k: 'casita', x: 1960, y: 978, ancho: 42, depth: 9.5, carpeta: 'ovillos', piso: 1000 },
  { k: 'pompon', x: 2190, y: 991, ancho: 18, depth: 9.5, carpeta: 'ovillos', piso: 1000 }, { k: 'casita', x: 2480 + 250, y: 1078, ancho: 42, depth: 9.5, carpeta: 'ovillos', piso: 1100 },
  { k: 'ovillo_chico', x: 3190, y: 808, ancho: 26, depth: 9.5, carpeta: 'ovillos', piso: 820 }
];
const T = viejo.quest.tasks.map(t => ({ ...t }));
const tarea = (id, c) => Object.assign(T.find(t => t.id === id), c);
tarea('trampolines', { text: 'Cose el ovillo dormido', of: 1 }); tarea('bufandas', { text: 'Trepa la bufanda', of: 1 });
tarea('ovillos_azules', { text: 'Cruza el barranco en el ovillo rodante', of: 1 });
T.splice(T.findIndex(t => t.id === 'ovillos'), 0, { id: 'cuesta', text: 'Salta 3 ovillos que ruedan cuesta abajo', ev: 'ovillo', of: 3 });
const nuevo = { ...viejo, worldW: 3240, worldH: 1500, camTop: 470, ladoALado: true, spawn: { x: 60, y: 1400 }, islands, ledges, descosidos: [], moviles, hongos, escaleras, ovillos,
  controles, anchors, door, acertijos: A, criaturas, items, deco, coins, leaves, quest: { ...viejo.quest, tasks: T } };
// revisión con la física del juego (la misma del Tapiz 2) + lo propio de este nivel
// (se quitan las tres reglas que suponen un nivel que sube piso por piso de 1080 de ancho; abajo van las de este nivel)
const f = require('./revisar_ovillos2.js')(nuevo).filter(m => !/fuera del mundo|no se sube|desde la nube/.test(m));
if (islands.some(i => i.x < 10 || i.x + i.w > nuevo.worldW - 10)) f.push('hay islas fuera del mundo');
hongos.forEach(h => { const E = islands.find(i => i.top < h.top && i.top >= h.top - h.alto + 20 && i.x - h.x > 22 && i.x - h.x < 96 - 6); if (!E) f.push('desde el ovillo rosado no se llega a la colina alta'); });
const PH = { g: 1000, v: 120, j: 400 }, ALTO = PH.j ** 2 / (2 * PH.g), ALC = PH.v * 2 * PH.j / PH.g;
// subir o bajar de una colina a la siguiente saltando
for (let k = 1; k < islands.length; k++) { const a = islands[k - 1], b = islands[k], hueco = b.x - (a.x + a.w), sube = a.top - b.top;
  const otra = moviles.some(m => m.x >= a.x + a.w && m.x + m.dx + m.w <= b.x) || anchors.some(x => Math.abs(x.x - (a.x + a.w - 4)) < 2) || hongos.some(h => h.x > a.x && h.x < a.x + a.w && b.top < a.top) || escaleras.some(e => e.x > a.x && e.x < a.x + a.w && e.y0 === b.top);
  if (!otra && !(hueco < ALC - 30 && sube < ALTO - 15)) f.push(`de ${a.id} a ${b.id} (hueco ${hueco}, sube ${sube}) no se pasa`); }
ovillos.forEach((o, k) => { const i = islands.find(i => i.top === o.y && o.x0 < i.x + i.w && o.x0 > i.x); if (!i || o.x1 < i.x) f.push(`ovillo ${k + 1} fuera de su colina`); });
if (f.length) { console.log('FALLOS 2-1:\n' + f.join('\n')); process.exit(1); }
const NIVELES = { 1: nuevo }, RUTAS = {};

// ───────── del 2-2 al 2-12 ─────────
// Cada colina: [lo que lleva, cómo se pasa a la siguiente]. Lo que lleva: M minijuego, O oveja, P pájaro tejedor, R ovillos que ruedan
// cuesta abajo, C el carnero lila (2-12; no deja pasar a la puerta hasta remendarlo). Cómo se pasa: 's±N' saltando (N: cuánto más
// baja (+) o sube (−) la otra colina), 'b' bajando, 'az' en el ovillo azul que cruza el barranco, 'ro' con el ovillo rosado que Lumi
// cose y la lanza a una colina alta, 'bu' trepando la bufanda, 'gr' cosiendo la gran grieta (una por nivel), 'pu' por el puente de lana
// que se suelta al pisarlo, 're' por dos repisitas que se caen. La última colina (la de la puerta) se pone sola.
const PLAN = {
  2: [['M', 's-30'], ['R', 's-30'], ['', 'az'], ['O', 'ro'], ['M', 'gr'], ['', 'b'], ['R', 'az'], ['O', 'bu'], ['M', 's+40']],
  3: [['M', 's-30'], ['O', 're'], ['', 'ro'], ['M', 's-30'], ['O', 'b'], ['R', 'gr'], ['O', 'ro'], ['M', 're'], ['O', 'b'], ['', 'ro']],
  4: [['M', 'pu'], ['O', 's-30'], ['R', 'pu'], ['O', 'ro'], ['M', 'pu'], ['O', 'b'], ['', 'az'], ['O', 'gr'], ['R', 'bu'], ['MO', 's-30']],
  5: [['M', 'az'], ['R', 's-30'], ['P', 'az'], ['R', 'ro'], ['MP', 'az'], ['R', 'gr'], ['P', 'b'], ['R', 'az'], ['MP', 'bu'], ['R', 'pu'], ['MP', 's-30']],
  6: [['M', 's-30'], ['P', 'bu'], ['M', 're'], ['P', 'b'], ['R', 'bu'], ['MP', 'pu'], ['', 'b'], ['P', 'gr'], ['R', 'bu'], ['MP', 's+30']],
  7: [['M', 'pu'], ['P', 're'], ['R', 'pu'], ['MP', 'ro'], ['P', 'pu'], ['R', 'b'], ['MP', 're'], ['P', 'gr'], ['', 'bu'], ['MP', 's-30']],
  8: [['M', 'az'], ['P', 'ro'], ['R', 'pu'], ['MP', 're'], ['P', 'b'], ['R', 'az'], ['MP', 'bu'], ['P', 'gr'], ['R', 'ro'], ['MP', 's+30']],
  9: [['M', 's-30'], ['O', 'pu'], ['MP', 'ro'], ['R', 're'], ['MO', 'b'], ['P', 'az'], ['R', 'bu'], ['MO', 'gr'], ['P', 'pu'], ['M', 'bu']],
  10: [['M', 's-30'], ['O', 'az'], ['MP', 'ro'], ['R', 'pu'], ['MO', 'b'], ['P', 're'], ['O', 'bu'], ['M', 'gr'], ['P', 'az'], ['O', 'ro'], ['M', 's-30']],
  11: [['M', 's-30'], ['R', 's-30'], ['P', 'ro'], ['M', 'pu'], ['R', 's-30'], ['O', 'ro'], ['M', 'b'], ['R', 'gr'], ['MP', 'b'], ['R', 'ro'], ['MO', 's+30']],
  12: [['M', 's-30'], ['R', 'az'], ['MO', 'ro'], ['R', 'pu'], ['MP', 'bu'], ['M', 'gr'], ['', 'b'], ['R', 're'], ['M', 's-30'], ['C', 's-30']]
};
const HUECO = { az: 246, ro: 39, bu: 3, gr: 160, pu: 130, re: 150, b: 34 };
function hacer(n) {
  const v = JSON.parse(html.match(new RegExp('const LEVEL_OVILLOS2_' + n + ' = (\\{.*?\\});\\n'))[1]);
  const plan = PLAN[n], fall = [];
  const islands = [], ledges = [], descosidos = [], moviles = [], hongos = [], escaleras = [], ovillos = [], criaturas = [], controles = [], coins = [], leaves = [], deco = [], ruta = [];
  const fila = (x0, x1, y, paso = 40) => { for (let x = x0; x <= x1; x += paso) coins.push([x, y]); };
  const vidas = { oveja: v.criaturas.filter(c => c.tipo === 'oveja').map(c => c.vida), pajaro: v.criaturas.filter(c => c.tipo === 'pajaro').map(c => c.vida), carnero: v.criaturas.filter(c => c.tipo === 'carnero').map(c => c.vida) };
  const minis = v.acertijos.map(a => ({ ...a })); let km = 0;
  const ids = 'ABCDEFGHIJLMNOPQ';
  let x = 20, top = 1400;
  // 1) colinas: ancho según lo que llevan
  plan.forEach(([c, t], k) => {
    let w = 220 + (c.includes('M') ? 110 : 0) + (/[OP]/.test(c) ? 180 : 0) + (t === 'ro' ? 80 : t === 'bu' ? 40 : 0) + ((k * 37 + n * 13) % 5) * 10;
    if (c === 'R') w = Math.max(w, 330 + (t === 'ro' || t === 'bu' ? 90 : 0));
    if (c === 'C') w = 660;
    if (k === 0) w = Math.max(w, 360);
    islands.push({ id: ids[k], x, top, w, h: 64, grp: k === 0 ? 'aldea' : 'main' });
    const a = islands[k]; x = a.x + a.w;
    if (t[0] === 's') { const d = +t.slice(1); x += 56 + (n % 3) * 4; top += d; }
    else { x += HUECO[t]; top += t === 'b' ? 140 : (t === 'ro' || t === 'bu') ? -280 : 0; }
  });
  const K = { id: 'K', x, top, w: 460, h: 64, grp: 'main' }; islands.push(K);
  // 2) lo de cada colina y cada paso
  const anchors = [];
  plan.forEach(([c, t], k) => {
    const a = islands[k], b = islands[k + 1], fin = a.x + a.w, T = a.top;
    controles.push({ x: k === 0 ? a.x + 100 : a.x + 30, y: T });
    if (c.includes('M')) { const A = minis[km++]; if (!A) fall.push(`2-${n}: sobran minijuegos en el plan`); else Object.assign(A, { x: a.x + (k === 0 ? 250 : 120), y: T }); }
    const finE = fin - (t === 'ro' ? 110 : t === 'bu' ? 60 : 40);
    for (const tipo of ['O', 'P']) if (c.includes(tipo)) { const nom = tipo === 'O' ? 'oveja' : 'pajaro', vida = vidas[nom].shift(); if (vida === undefined) { fall.push(`2-${n}: sobra un ${nom}`); continue; }
      const desde = finE - 150, hasta = finE, cx = (desde + hasta) / 2;
      criaturas.push(Object.assign({ tipo: nom, x: cx }, tipo === 'P' ? { y: T - 70 } : {}, { desde, hasta, vida, suelo: T, monedasX: [cx - 40, cx + 40], regreso: { x: a.x + 30, y: T - 15 } })); }
    if (c === 'C') { const desde = a.x + 50, hasta = fin - 50; criaturas.push({ tipo: 'carnero', x: (desde + hasta) / 2, desde, hasta, vida: vidas.carnero.shift(), suelo: T, arena: true, monedasX: [desde + 40, hasta - 40], regreso: { x: a.x + 24, y: T - 15 } }); }
    if (c === 'R') ovillos.push({ x0: (t === 'ro' || t === 'bu') ? fin - 120 : fin - 20, x1: a.x + 4, y: T, vel: 66 + n * 2, cada: Math.max(2600, 3900 - n * 90), retraso: 900 + (k % 3) * 600, arte: 'a/ovillos/ovillo_chico' });
    fila(a.x + 40, fin - 40, T - 22);
    leaves.push([fin - 20, T - 22]);
    if (!c.includes('M') && c !== 'R') deco.push({ k: 'casita', x: a.x + 60, y: T - 22, ancho: 42, depth: 9.5, carpeta: 'ovillos', piso: T });
    else deco.push({ k: k % 2 ? 'pompon' : 'ovillo_chico', x: a.x + 16, y: T - (k % 2 ? 9 : 12), ancho: k % 2 ? 18 : 26, depth: 9.5, carpeta: 'ovillos', piso: T });
    const paso = { t, a: { x: a.x, w: a.w, top: a.top }, b: { x: b.x, w: b.w, top: b.top } };
    const hueco = b.x - fin, sube = a.top - b.top;
    if (t[0] === 's') { if (!(hueco < ALC - 30 && sube < ALTO - 15)) fall.push(`2-${n}: de ${a.id} a ${b.id} (hueco ${hueco}, sube ${sube}) no se pasa`); }
    else if (t === 'b') { if (sube > -60 || hueco > 60) fall.push(`2-${n}: la bajada de ${a.id} a ${b.id} está mal`); }
    else if (t === 'az') { moviles.push({ x: fin + 6, top: T, w: 64, dx: hueco - 76, dy: 0, periodo: 4200 - n * 40, arte: 'a/ovillos/ovillo_pelota' }); [fin + 60, fin + 140].forEach(cx => coins.push([cx, T - 34])); }
    else if (t === 'ro') { const hx = fin - 46; hongos.push({ x: hx, top: T, alto: 330, w: 46, coser: true }); paso.hx = hx; [T - 90, T - 160, T - 230].forEach(y => coins.push([hx, y])); }
    else if (t === 'bu') { const ex = fin - 15; escaleras.push({ x: ex, y0: b.top, y1: T, arte: 'a/ovillos/bufanda_trepar' }); paso.ex = ex; [T - 70, T - 140, T - 210].forEach(y => coins.push([ex, y])); }
    else if (t === 'gr') { if (anchors.length) fall.push(`2-${n}: más de una gran grieta`); anchors.push({ id: 'a1', x: fin - 4, y: T - 4 }, { id: 'a2', x: b.x + 4, y: T - 4 }); [fin + 40, fin + 80, fin + 120].forEach(cx => coins.push([cx, T - 30]));
      const sx = b.x - 52; ledges.push({ x: sx, top: T - 62, w: 40, grp: 'main', secreto: true }); coins.push([sx - 6, T - 102], [sx + 46, T - 102]); paso.secreto = sx; }
    else if (t === 'pu') { descosidos.push({ x: fin, top: T, w: hueco, img: 'a/ovillos/puente_lana', cuerda: true }); [fin + 45, fin + 95].forEach(cx => coins.push([cx, T - 24])); }
    else if (t === 're') { const p1 = fin + 28, p2 = b.x - 28 - 40; descosidos.push({ x: p1, top: T, w: 40, img: 'a/arboles/kit_10_1_repisa' }, { x: p2, top: T, w: 40, img: 'a/arboles/kit_10_1_repisa' }); paso.re = [p1, p2]; [p1, p2].forEach(px => coins.push([px + 20, T - 22])); }
    ruta.push(paso);
  });
  if (km !== minis.length) fall.push(`2-${n}: faltan minijuegos en el plan (${km} de ${minis.length})`);
  Object.entries(vidas).forEach(([nom, l]) => { if (l.length) fall.push(`2-${n}: faltan ${l.length} ${nom}`); });
  if (anchors.length !== 2) fall.push(`2-${n}: no tiene gran grieta`);
  // la colina de la puerta: repisa del corazón, puerta al final del valle
  const door = { x: K.x + 317, y: K.top };
  ledges.push({ x: K.x + 137, top: K.top - 55, w: 40, grp: 'main' });
  controles.push({ x: K.x + 40, y: K.top });
  fila(K.x + 40, K.x + K.w - 20, K.top - 22); leaves.push([K.x + K.w - 20, K.top - 22]);
  deco.push({ k: 'ovillo_chico', x: K.x + K.w - 30, y: K.top - 12, ancho: 26, depth: 9.5, carpeta: 'ovillos', piso: K.top });
  const items = [{ type: 'heart', x: K.x + 157, y: K.top - 77 }, { type: 'crystal', x: ledges[0].x + 20, y: ledges[0].top - 24 }];
  ruta.push({ t: 'puerta', a: { x: K.x, w: K.w, top: K.top }, corazon: K.x + 157, puerta: door.x });
  // misión: lo que cuenta es lo que hay
  const cuenta = { trampolines: hongos.length, bufandas: escaleras.length, ovillos_azules: moviles.length };
  const texto = { trampolines: q => q === 1 ? 'Cose el ovillo dormido' : `Cose los ${q} ovillos dormidos`, bufandas: q => q === 1 ? 'Trepa la bufanda' : `Trepa las ${q} bufandas`,
    ovillos_azules: q => q === 1 ? 'Cruza el barranco en el ovillo rodante' : `Cruza ${q} barrancos en los ovillos rodantes` };
  let tasks = [];
  v.quest.tasks.forEach(t => { if (t.id in cuenta) return; tasks.push({ ...t }); });
  const iA = tasks.findIndex(t => t.ev.startsWith('acertijo:'));
  const extra = ['trampolines', 'bufandas', 'ovillos_azules'].filter(id => cuenta[id]).map(id => ({ id, text: texto[id](cuenta[id]), ev: { trampolines: 'flor', bufandas: 'escalera', ovillos_azules: 'pelota' }[id], of: cuenta[id] }));
  if (ovillos.length) extra.push({ id: 'cuesta', text: `Salta ${ovillos.length + 1} ovillos que ruedan cuesta abajo`, ev: 'ovillo', of: ovillos.length + 1 });
  tasks.splice(iA, 0, ...extra);
  const tops = [...islands.map(i => i.top), ...ledges.map(l => l.top)];
  const L = { ...v, worldW: K.x + K.w + 20, worldH: Math.max(...tops) + 100, camTop: Math.max(0, Math.min(...tops) - 300), ladoALado: true, spawn: { x: islands[0].x + 40, y: islands[0].top },
    islands, ledges, descosidos, moviles, hongos, escaleras, ovillos, controles, anchors, door, acertijos: minis, criaturas, items, deco, coins, leaves, quest: { ...v.quest, tasks } };
  const r = require('./revisar_ovillos2.js')(L).filter(m => !/fuera del mundo|no se sube|desde la nube|no se pasa/.test(m));
  hongos.forEach((h, k) => { const E = islands.find(i => i.top === h.top - 280 && i.x - h.x > 22 && i.x - h.x < 90); if (!E) r.push(`2-${n}: desde el ovillo rosado ${k + 1} no se llega a la colina alta`); });
  ovillos.forEach((o, k) => { const i = islands.find(i => i.top === o.y && o.x0 < i.x + i.w && o.x0 > i.x); if (!i || o.x1 < i.x) r.push(`2-${n}: ovillo ${k + 1} fuera de su colina`); });
  if (Math.min(...tops) < 380) r.push(`2-${n}: sube demasiado (${Math.min(...tops)})`);
  if (islands.some(i => i.x < 10 || i.x + i.w > L.worldW - 10)) r.push(`2-${n}: islas fuera del mundo`);
  fall.push(...r);
  if (fall.length) { console.log('FALLOS:\n' + fall.join('\n')); process.exit(1); }
  RUTAS['ovillos2_' + n] = ruta; NIVELES[n] = L;
  console.log(`2-${n}: ${islands.length} colinas, ancho ${L.worldW}, alto ${L.worldH}, ${criaturas.length} enemigos, ${minis.length} minijuegos, ${hongos.length} rosados, ${escaleras.length} bufandas, ${moviles.length} azules, ${descosidos.length} puentes/repisas, ${ovillos.length} cuestas, ${coins.length} monedas`);
}
for (let n = 2; n <= 12; n++) hacer(n);
const bloque = `// <ovillos2-lado>\n// Lo escribe herramientas/ovillos2/valle_lado_a_lado.js (no editar a mano): el Valle de Ovillos de lado a lado, colina tras colina.\n` +
  Object.entries(NIVELES).map(([n, L]) => `Object.assign(LEVEL_OVILLOS2_${n}, ${JSON.stringify(L)});`).join('\n') + `\n// </ovillos2-lado>`;
if (html.includes('// <ovillos2-lado>')) html = html.replace(/\/\/ <ovillos2-lado>[\s\S]*?\/\/ <\/ovillos2-lado>/, () => bloque);
else html = html.replace('// </ovillos2-niveles>\n', '// </ovillos2-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/valle_rutas.json', JSON.stringify(RUTAS));
console.log('Valle de Ovillos de lado a lado: listo');

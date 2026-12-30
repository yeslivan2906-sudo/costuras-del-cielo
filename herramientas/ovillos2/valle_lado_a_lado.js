// TIERRA DEL TAPIZ, CAPÍTULO 2 «Valle de Ovillos»: el 2-1 se cruza DE LADO A LADO, colina tras colina (30 dic 2026, Yesli: el cap 2
// del Tapiz «tiene cosas similares» al 1; «que cap tenga forma de pasarlo diferente»; vio la idea y dijo «ok»). La Gran Carpa se sube
// piso por piso; el valle se camina de izquierda a derecha: ovillos que ruedan cuesta abajo hacia Lumi, un ovillo azul que cruza el
// barranco, un ovillo rosado que la lanza a la colina alta, la gran grieta cosida como puente de lana, la bufanda para trepar a la
// última colina y la puerta al final del valle. Los mismos minijuegos, enemigos (ovejas) y premios que tenía el 2-1.
// Escribe el bloque <ovillos2-lado> en index.html (después de </ovillos2-niveles>; cambia LEVEL_OVILLOS2_1 en su sitio).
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
if (f.length) { console.log('FALLOS:\n' + f.join('\n')); process.exit(1); }
const bloque = `// <ovillos2-lado>\n// Lo escribe herramientas/ovillos2/valle_lado_a_lado.js (no editar a mano): el 2-1 del Valle de Ovillos de lado a lado.\n` +
  `Object.assign(LEVEL_OVILLOS2_1, ${JSON.stringify(nuevo)});\n// </ovillos2-lado>`;
if (html.includes('// <ovillos2-lado>')) html = html.replace(/\/\/ <ovillos2-lado>[\s\S]*?\/\/ <\/ovillos2-lado>/, bloque);
else html = html.replace('// </ovillos2-niveles>\n', '// </ovillos2-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, html); console.log('ovillos2_1 de lado a lado: listo,', islands.length, 'colinas,', coins.length, 'monedas');

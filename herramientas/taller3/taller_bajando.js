// TIERRA DEL TAPIZ, CAPÍTULO 3 «Taller de Costura»: el taller se juega BAJANDO (30 dic 2026, Yesli eligió «Sigue con el Taller» después de
// ver la propuesta «bajar desde arriba de la mesa de costura hasta la puerta abajo»). PRUEBA del 3-1 para la foto: no va al juego sin su visto bueno.
// Lumi empieza arriba, en la mesa de costura, y baja piso por piso dejándose caer por los huecos (alternan de lado), por telas que se
// sueltan al pararse encima, esquivando carretes que ruedan y los carretes de hilo; abajo, la gran grieta separa la puerta.
// Escribe el bloque <taller3-bajando> en index.html y la ruta en taller_rutas.json.  Uso: node herramientas/taller3/taller_bajando.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const X0 = 20, X1 = 1060, TOP0 = 1000, FILA = 250;
// cada fila va de una pared hacia la otra en tres escalones de tela que bajan; al final Lumi se deja caer a la fila de abajo,
// que vuelve en sentido contrario. En cada fila: minijuego en el primer escalón, enemigos en los otros, carretes que ruedan
// hacia ella en las filas sin minijuego, y cada tres filas un hueco ancho con una tela que se suelta en medio.
let semilla = 1; const rng = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ent = (a, b) => Math.round(a + rng() * (b - a));
function hacer(n) {
  semilla = 31000 + n * 977;
  const v = JSON.parse(html.match(new RegExp('const LEVEL_TALLER3_' + n + ' = (\\{.*?\\});\\n'))[1]);
  const islands = [], descosidos = [], ovillos = [], criaturas = [], controles = [], acertijos = [], coins = [], leaves = [], deco = [], ledges = [], items = [], ruta = [];
  const minis = v.acertijos.map(a => ({ ...a })), jefe = v.criaturas.find(c => c.arena), enem = v.criaturas.filter(c => !c.arena);
  const FILAS = Math.min(8, Math.max(6, minis.length + 2)), telaCada = n <= 4 ? 3 : 2, telaDesde = n % 2;
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 40) coins.push([x, y]); };
  const filas = [];
  for (let i = 0; i < FILAS; i++) filas.push({ M: i < minis.length ? minis[i] : null, tela: i % telaCada === telaDesde % telaCada && i > 0, C: [] });
  // enemigos: primero un hueco en cada fila (segundo escalón; en filas con tela, el primero si no hay minijuego), luego el tercero
  const huecos = [];
  filas.forEach((f, i) => { if (!f.tela) huecos.push([i, 1]); else if (!f.M) huecos.push([i, 0]); });
  filas.forEach((f, i) => { if (!f.tela) huecos.push([i, 2]); });
  enem.forEach((c, k) => { const h = huecos[k % huecos.length]; filas[h[0]].C.push({ c, en: h[1] }); });
  let llegaX = X0 + 40;
  filas.forEach((f, i) => {
    const T = TOP0 + i * FILA, d = i % 2 ? -1 : 1, B = ent(30, 42), G = [ent(62, 80), f.tela ? 200 : ent(62, 80)];
    const w1 = ent(270, 320), resto = ent(860, 905) - w1 - G[0] - G[1], w2 = Math.round(resto * (0.45 + rng() * 0.1)), ws = [w1, w2, resto - w2];
    let u = 0; const pz = ws.map((w, k) => { const p = { u, w, top: T + k * B }; u += w + (G[k] || 0); return p; });
    const X = (uu) => d > 0 ? X0 + uu : X1 - uu;
    pz.forEach((p, k) => { const a = X(p.u), b = X(p.u + p.w); p.x = Math.min(a, b); p.fin = d > 0 ? p.x + p.w : p.x;
      islands.push({ id: 'F' + i + 'P' + k, x: p.x, top: p.top, w: p.w, h: 64, grp: i === 0 ? 'aldea' : 'main' });
      fila(p.x + 30, p.x + p.w - 30, p.top - 22); });
    const p1 = pz[0], enP = (p, fr) => Math.round(p.x + p.w * (d > 0 ? fr : 1 - fr));
    controles.push({ x: llegaX, y: T });
    const lleg = Math.abs(llegaX - X(0));   // dónde cae Lumi, medido desde la pared de entrada: el minijuego va un poco más adelante
    if (f.M) { Object.assign(f.M, { x: Math.round(X(Math.min(p1.w - 45, lleg + 75))), y: T }); acertijos.push(f.M); }
    else if (!f.C.some(c => c.en === 0)) ovillos.push({ x0: p1.fin - d * 12, x1: X(4), y: T, vel: 66 + n * 2, cada: 3900 - n * 60, retraso: 1500, arte: 'a/costura/carrete_pelota' });
    f.C.forEach(({ c, en }) => { const p = pz[en], cx = en === 0 ? Math.round(X(Math.max(lleg + 130, p.w * 0.66))) : enP(p, 0.5), r = Math.min(en === 0 ? 55 : 75, Math.round(p.w / 2 - 25));
      criaturas.push({ ...c, x: cx, desde: cx - r, hasta: cx + r, suelo: p.top, monedasX: [cx - 40, cx + 40], regreso: { x: llegaX, y: T - 15 } }); });
    deco.push({ k: ['maquina', 'dedal', 'alfiletero_chico'][(i + n) % 3], x: X(26), y: T - [18, 9, 12][(i + n) % 3], ancho: [40, 18, 30][(i + n) % 3], depth: 9.5, carpeta: 'costura', piso: T });
    if (i % 2 === 0) leaves.push([enP(pz[2], 0.5), pz[2].top - 60]);
    ruta.push({ t: 's', desde: pz[0].fin, d, llega: pz[1].top });
    if (f.tela) { const tx = X(pz[1].u + pz[1].w + 70); descosidos.push({ x: d > 0 ? tx : tx - 60, top: pz[1].top, w: 60, img: 'a/arboles/kit_11_1_repisa' });
      ruta.push({ t: 'tela', desde: pz[1].fin, d, llega: pz[2].top }); }
    else ruta.push({ t: 's', desde: pz[1].fin, d, llega: pz[2].top });
    llegaX = pz[2].fin + d * 30; [40, 90, 140].forEach(dy => coins.push([llegaX, pz[2].top + dy]));
    ruta.push({ t: 'cae', desde: pz[2].fin, d, llega: T + FILA });
  });
  // abajo: la gran grieta separa la puerta (en el 12, el maniquí lila espera en la isla de la puerta)
  const TF = TOP0 + FILAS * FILA, d = FILAS % 2 ? -1 : 1, X = (uu) => d > 0 ? X0 + uu : X1 - uu;
  const kA = jefe ? 460 : 600;
  const J = { id: 'J', x: Math.min(X(0), X(300)), top: TF, w: 300, h: 64, grp: 'main' }, K = { id: 'K', x: Math.min(X(kA), X(1040)), top: TF, w: 1040 - kA, h: 64, grp: 'main' };
  islands.push(J, K); controles.push({ x: llegaX, y: TF });
  const g0 = d > 0 ? J.x + J.w : J.x, g1 = d > 0 ? K.x : K.x + K.w;
  const anchors = [{ id: 'a1', x: g0 - d * 4, y: TF - 4 }, { id: 'a2', x: g1 + d * 4, y: TF - 4 }];
  const door = { x: Math.round(X(960)), y: TF };
  fila(J.x + 30, J.x + J.w - 30, TF - 22); fila(K.x + 30, K.x + K.w - 30, TF - 22);
  const sx = Math.round(d > 0 ? g1 + 28 : g1 - 68); ledges.push({ x: sx, top: TF - 62, w: 40, grp: 'main', secreto: true });
  const hx = Math.round(X(jefe ? 640 : 760) - 20); ledges.push({ x: hx, top: TF - 55, w: 40, grp: 'main' });
  items.push({ type: 'heart', x: hx + 20, y: TF - 77 }, { type: 'crystal', x: sx + 20, y: TF - 86 });
  if (jefe) { const cx = Math.round(K.x + K.w / 2); criaturas.push({ ...jefe, x: cx, desde: K.x + 40, hasta: K.x + K.w - 40, suelo: TF, monedasX: [K.x + 60, K.x + K.w - 60], regreso: { x: llegaX, y: TF - 15 } }); }
  ruta.push({ t: 'gr', top: TF, desde: g0, hasta: g1, dir: d, secreto: sx }, { t: 'puerta', corazon: hx + 20, puerta: door.x });
  const T0 = v.quest.tasks.filter(t => !['trampolines', 'cintas', 'carretes'].includes(t.id)).map(t => ({ ...t }));
  const iA = T0.findIndex(t => t.ev.startsWith('acertijo:'));
  if (ovillos.length) T0.splice(iA, 0, { id: 'ruedan', text: `Salta ${ovillos.length + 1} carretes que ruedan`, ev: 'ovillo', of: ovillos.length + 1 });
  const L = { ...v, worldH: TF + 100, camTop: TOP0 - 330, bajada: true, spawn: { x: X0 + 40, y: TOP0 }, islands, ledges, descosidos, moviles: [], hongos: [], escaleras: [], ovillos,
    controles, anchors, door, acertijos, criaturas, items, deco, coins, leaves, quest: { ...v.quest, tasks: T0 } };
  // revisión: nada se tapa, todos los minijuegos y enemigos puestos
  if (acertijos.length !== minis.length || criaturas.length !== v.criaturas.length) throw new Error('nivel ' + n + ': faltan minis o enemigos');
  return { L, ruta };
}
const NIV = {}; for (let n = 1; n <= 12; n++) NIV[n] = hacer(n);
const bloque = `// <taller3-bajando>\n// Lo escribe herramientas/taller3/taller_bajando.js (no editar a mano): el Taller de Costura bajando.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(LEVEL_TALLER3_${n}, ${JSON.stringify(o.L)});`).join('\n') + `\n// </taller3-bajando>`;
if (html.includes('// <taller3-bajando>')) html = html.replace(/\/\/ <taller3-bajando>[\s\S]*?\/\/ <\/taller3-bajando>/, () => bloque);
else html = html.replace('// </taller3-niveles>\n', () => '// </taller3-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/taller_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['taller3_' + n, o.ruta]))));
console.log('Taller bajando: listo', Object.keys(NIV));

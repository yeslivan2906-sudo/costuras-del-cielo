// TIERRA DEL TAPIZ, CAPÍTULO 3 «Taller de Costura»: el taller se juega BAJANDO (30 dic 2026, Yesli eligió «Sigue con el Taller» después de
// ver la propuesta «bajar desde arriba de la mesa de costura hasta la puerta abajo»). PRUEBA del 3-1 para la foto: no va al juego sin su visto bueno.
// Lumi empieza arriba, en la mesa de costura, y baja piso por piso dejándose caer por los huecos (alternan de lado), por telas que se
// sueltan al pararse encima, esquivando carretes que ruedan y los carretes de hilo; abajo, la gran grieta separa la puerta.
// Escribe el bloque <taller3-bajando> en index.html y la ruta en taller_rutas.json.  Uso: node herramientas/taller3/taller_bajando.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
let html = fs.readFileSync(RUTA, 'utf8');
const X0 = 20, X1 = 1060, TOP0 = 1000, FILA = 250, BAJA = 35, GAP = 70;
// cada fila va de una pared hacia la otra en tres escalones de tela que bajan; al final Lumi se deja caer a la fila de abajo,
// que vuelve en sentido contrario. Qué lleva: M minijuego, C carrete de hilo (enemigo), R carrete que rueda hacia ella, T telas que se sueltan
const PLAN = { 1: ['M', 'RT', 'MC', 'R', 'C', 'MT'] };
function hacer(n) {
  const v = JSON.parse(html.match(new RegExp('const LEVEL_TALLER3_' + n + ' = (\\{.*?\\});\\n'))[1]);
  const plan = PLAN[n], islands = [], descosidos = [], ovillos = [], criaturas = [], controles = [], acertijos = [], coins = [], leaves = [], deco = [], ledges = [], items = [], ruta = [];
  const minis = v.acertijos.map(a => ({ ...a })), vidas = v.criaturas.map(c => c.vida); let km = 0, ke = 0;
  const fila = (x0, x1, y) => { for (let x = x0; x <= x1; x += 40) coins.push([x, y]); };
  let llegaX = X0 + 40;
  plan.forEach((c, i) => {
    const T = TOP0 + i * FILA, d = i % 2 ? -1 : 1, tela = c.includes('T');
    const ws = tela ? [300, 165, 165] : [300, 230, 230], gs = tela ? [GAP, 200] : [GAP, GAP];
    let u = 0; const pz = ws.map((w, k) => { const p = { u, w, top: T + k * BAJA }; u += w + (gs[k] || 0); return p; });
    const X = (uu) => d > 0 ? X0 + uu : X1 - uu;                       // distancia desde la pared de entrada → x
    pz.forEach((p, k) => { const a = X(p.u), b = X(p.u + p.w); p.x = Math.min(a, b); p.fin = d > 0 ? p.x + p.w : p.x;
      islands.push({ id: 'F' + i + 'P' + k, x: p.x, top: p.top, w: p.w, h: 64, grp: i === 0 ? 'aldea' : 'main' });
      fila(p.x + 30, p.x + p.w - 30, p.top - 22); });
    const p1 = pz[0], enP = (p, f) => Math.round(p.x + p.w * (d > 0 ? f : 1 - f));
    controles.push({ x: llegaX, y: T });
    if (c.includes('M')) { const a = minis[km++]; Object.assign(a, { x: enP(p1, 0.42), y: T }); acertijos.push(a); }
    if (c.includes('R')) ovillos.push({ x0: p1.fin - d * 12, x1: X(4), y: T, vel: 70, cada: 3800, retraso: 1500, arte: 'a/costura/carrete_pelota' });
    if (c.includes('C')) { const p = pz[1], cx = enP(p, 0.5); criaturas.push({ tipo: 'carrete', x: cx, desde: cx - 75, hasta: cx + 75, vida: vidas[ke++] || 110, suelo: p.top, monedasX: [cx - 40, cx + 40], regreso: { x: llegaX, y: T - 15 } }); }
    deco.push({ k: ['maquina', 'dedal', 'alfiletero_chico'][i % 3], x: X(26), y: T - [18, 9, 12][i % 3], ancho: [40, 18, 30][i % 3], depth: 9.5, carpeta: 'costura', piso: T });
    leaves.push([enP(pz[2], 0.5), pz[2].top - 60]);
    ruta.push({ t: 's', desde: pz[0].fin, d, llega: pz[1].top });
    if (tela) { const tx = X(pz[1].u + pz[1].w + 70); const x = d > 0 ? tx : tx - 60; descosidos.push({ x, top: pz[1].top, w: 60, img: 'a/arboles/kit_11_1_repisa' });
      ruta.push({ t: 'tela', desde: pz[1].fin, d, llega: pz[2].top }); }
    else ruta.push({ t: 's', desde: pz[1].fin, d, llega: pz[2].top });
    llegaX = pz[2].fin + d * 30; [40, 90, 140].forEach(dy => coins.push([llegaX, pz[2].top + dy]));   // monedas en la caída
    ruta.push({ t: 'cae', desde: pz[2].fin, d, llega: T + FILA });
  });
  // abajo: la gran grieta separa la puerta (si cae, vuelve al último control)
  const TF = TOP0 + plan.length * FILA, d = plan.length % 2 ? -1 : 1, X = (uu) => d > 0 ? X0 + uu : X1 - uu;
  const J = { id: 'J', x: Math.min(X(0), X(360)), top: TF, w: 360, h: 64, grp: 'main' }, K = { id: 'K', x: Math.min(X(600), X(940)), top: TF, w: 340, h: 64, grp: 'main' };
  islands.push(J, K); controles.push({ x: llegaX, y: TF });
  const g0 = d > 0 ? J.x + J.w : J.x, g1 = d > 0 ? K.x : K.x + K.w;
  const anchors = [{ id: 'a1', x: g0 - d * 4, y: TF - 4 }, { id: 'a2', x: g1 + d * 4, y: TF - 4 }];
  const door = { x: Math.round(X(860)), y: TF };
  fila(J.x + 30, J.x + J.w - 30, TF - 22); fila(K.x + 30, K.x + K.w - 30, TF - 22);
  const sx = Math.round(d > 0 ? g1 + 28 : g1 - 68); ledges.push({ x: sx, top: TF - 62, w: 40, grp: 'main', secreto: true });
  const hx = Math.round(X(720) - 20); ledges.push({ x: hx, top: TF - 55, w: 40, grp: 'main' });
  items.push({ type: 'heart', x: hx + 20, y: TF - 77 }, { type: 'crystal', x: sx + 20, y: TF - 86 });
  ruta.push({ t: 'gr', top: TF, desde: g0, hasta: g1, dir: d, secreto: sx }, { t: 'puerta', corazon: hx + 20, puerta: door.x });
  const T0 = v.quest.tasks.filter(t => !['trampolines', 'cintas', 'carretes'].includes(t.id)).map(t => ({ ...t }));
  const iA = T0.findIndex(t => t.ev.startsWith('acertijo:'));
  if (ovillos.length) T0.splice(iA, 0, { id: 'ruedan', text: `Salta ${ovillos.length + 1} carretes que ruedan`, ev: 'ovillo', of: ovillos.length + 1 });
  const ec = T0.find(t => t.id === 'enemigos_carrete'); if (ec) { ec.of = criaturas.length; ec.text = `Remienda a los ${criaturas.length} carretes de hilo`; }
  const L = { ...v, worldH: TF + 100, camTop: TOP0 - 330, bajada: true, spawn: { x: X0 + 40, y: TOP0 }, islands, ledges, descosidos, moviles: [], hongos: [], escaleras: [], ovillos,
    controles, anchors, door, acertijos, criaturas, items, deco, coins, leaves, quest: { ...v.quest, tasks: T0 } };
  return { L, ruta };
}
const NIV = { 1: hacer(1) };
const bloque = `// <taller3-bajando>\n// Lo escribe herramientas/taller3/taller_bajando.js (no editar a mano): el Taller de Costura bajando.\n` +
  Object.entries(NIV).map(([n, o]) => `Object.assign(LEVEL_TALLER3_${n}, ${JSON.stringify(o.L)});`).join('\n') + `\n// </taller3-bajando>`;
if (html.includes('// <taller3-bajando>')) html = html.replace(/\/\/ <taller3-bajando>[\s\S]*?\/\/ <\/taller3-bajando>/, () => bloque);
else html = html.replace('// </taller3-niveles>\n', () => '// </taller3-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, html); fs.writeFileSync(__dirname + '/taller_rutas.json', JSON.stringify(Object.fromEntries(Object.entries(NIV).map(([n, o]) => ['taller3_' + n, o.ruta]))));
console.log('Taller bajando: listo', Object.keys(NIV));

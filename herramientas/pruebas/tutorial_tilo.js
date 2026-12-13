// Prueba sin navegador del tutorial de Tilo en el nivel 1-1 (TUTORIAL-TILO-INICIO … FIN en index.html):
// recorre las 8 paradas con una escena falsa (los diálogos y los caminos terminan al instante) y comprueba que Tilo
// avanza solo cuando Lumi practica lo que le explicó, que las barreras se quitan, que cada punto de su camino está
// sobre una isla o tablón del 1-1 y que todos los textos nuevos tienen inglés y portugués.
// Uso: node herramientas/pruebas/tutorial_tilo.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const a = html.indexOf('// TUTORIAL-TILO-INICIO'), b = html.indexOf('// TUTORIAL-TILO-FIN');
ok(a > 0 && b > a, 'no está el bloque del tutorial');
const S = 2, s = v => v * S;
global.S = S; global.s = s; global.Sfx = { tap() {} }; global.PRUEBA_NIVEL = () => null;
global.Save = { data: {}, aj: () => ({ tutoriales: true }) };
const Tut = eval('(class {\n' + html.slice(html.indexOf('\n', a) + 1, b) + '\n})');

// el nivel 1-1
const i0 = html.indexOf('const LEVEL_ALDEA'), i1 = html.indexOf('\n};', i0);
const L = eval('(' + html.slice(html.indexOf('{', i0), i1 + 2) + ')');
const pis = [...L.islands, ...L.ledges].map(p => ({ x0: p.x, x1: p.x + p.w, y: p.top }));
const sobre = (x, y) => (y === 440 && x >= 897 && x <= 1063) || pis.some(p => x >= p.x0 - 2 && x <= p.x1 + 2 && Math.abs(p.y - y) <= 2);

// escena falsa
const dichos = [];
const img = () => ({ active: true, height: 520, setTexture() { return this; }, setFlipX() { return this; }, setPosition() { return this; }, setScale() { return this; }, setVisible(v) { this.vis = v; return this; }, destroy() { this.active = false; } });
const g = Object.assign(new Tut(), {
  L, talking: false, paused: false, won: false, leaves: 0, spools: 0, acertijoResuelto: false, saltos: 0, hintFlags: {},
  quest: { tasks: [{ id: 'tilo', shown: true }, { id: 'hilo', shown: false }] }, eventos: [],
  npcs: [{ id: 'tilo', x: 345, y: 600, o: img(), bub: img() }],
  criaturas: [{ c: { tipo: 'lobo' }, vivo: true }],
  player: { x: s(70), y: s(575) },
  time: { now: 0, delayedCall(ms, f) { f(); } }, textures: { exists: () => true }, sparks: { explode() {} },
  tweens: { killTweensOf() {}, add(cfg) { cfg.targets.k = 1; if (cfg.onUpdate) cfg.onUpdate(); cfg.onComplete(); } },
  events: { on() {}, off() {} },
  add: { zone: () => ({ vivo: true, destroy() { this.vivo = false; } }) },
  physics: { add: { existing() {}, collider() {} } },
  talk(lineas, fin) { dichos.push(lineas); lineas.forEach(l => ok(Array.isArray(l) && ['Tilo', 'Lumi', 'Nube'].includes(l[0]) && l[1], 'línea de diálogo rara')); if (fin) fin(); },
  hint(t) { dichos.push([['hint', t]]); }, questEvent(e) { this.eventos.push(e); }
});
g.crearTutorial();
const T = g.tut; ok(T && T.paradas.length === 8, 'no hay 8 paradas');
ok(T.barreras[0] && T.barreras[1], 'faltan las barreras');
// caminos sobre el suelo y saltos que Tilo puede dar
let px = 200, py = 600;
T.paradas.forEach((P, i) => (P.camino || []).forEach(([x, y]) => {
  ok(sobre(x, y), `parada ${i + 1}: el punto ${x},${y} no está sobre una isla o tablón`);
  ok(py - y <= 70, `parada ${i + 1}: salto muy alto hasta ${x},${y}`); px = x; py = y; }));
const lumiJunto = () => { g.player.x = s(T.n.x - 20); g.player.y = s(T.n.y - 25); };
const tick = (n = 3) => { for (let k = 0; k < n; k++) { g.time.now += 100; g.tutTick(); } };

tick(); ok(T.i === 0 && T.estado === 'inicio', 'empezó antes de tiempo');
T.estado = 'espera'; tick();   // lo que hace el delayedCall de 1,9 s
ok(T.estado === 'practica' && T.i === 0, 'la parada 1 no habló sola');
ok(g.eventos.includes('talk:tilo') && g.quest.tasks.every(t => t.shown), 'la misión no se mostró');
tick(); ok(T.i === 0, 'avanzó sin saltar');
g.saltos++; tick(); ok(T.i === 1 && T.barreras[0] === undefined, 'saltar no la pasó a la parada 2');
ok(T.n.x === 440, 'Tilo no caminó a la parada 2');
tick(); ok(T.estado === 'espera', 'habló sin que Lumi llegara');
lumiJunto(); tick(); ok(T.estado === 'practica', 'la parada 2 no habló al llegar Lumi');
g.leaves = 1; tick(); ok(T.i === 2 && !T.barreras[1], 'la hoja no la pasó a la parada 3');
lumiJunto(); tick(); ok(T.estado === 'practica' && T.i === 2, 'parada 3');
g.time.now += 16000; tick(1); ok(dichos.at(-1)[0][0] === 'hint', 'no dio la pista a los 15 s');
g.tutPocion = true; tick(); ok(T.i === 3, 'la poción no la pasó a la parada 4');
g.spools = 1; lumiJunto(); tick(); ok(T.i === 4, 'parada 4 ya hecha: no siguió');   // ya tenía el carrete
lumiJunto(); tick(); ok(T.estado === 'practica' && T.i === 4 && g.crackT > 0 && g.crackT !== Infinity, 'parada 5');
L.links[0].done = true; tick(); ok(T.i === 5, 'coser no la pasó a la parada 6');
lumiJunto(); tick(); ok(T.estado === 'practica', 'parada 6');
g.criaturas[0].vivo = false; tick(); ok(T.i === 6, 'remendar al lobo no la pasó a la parada 7');
lumiJunto(); tick(); ok(T.estado === 'practica', 'parada 7');
g.acertijoResuelto = true; tick(1); ok(T.i === 7, 'el telar no la pasó a la parada 8');
tick(); ok(T.fin, 'no terminó');
const fin = dichos.flat().map(l => l[1]);
ok(fin.some(t => /cruza la puerta/.test(t)), 'falta la despedida');

// traducciones
const tsv = fs.readFileSync(path.join(R, 'herramientas', 'idiomas', 'traducciones.tsv'), 'utf8').split('\n').map(l => l.split('\t'));
const tr = new Map(tsv.filter(c => c.length >= 3).map(c => [c[0], c]));
const textos = new Set();
T.paradas.forEach(P => { [P.dice(), P.ya || [], P.bien].forEach(ls => ls.forEach(l => textos.add(l[1]))); if (P.pista) textos.add(P.pista); });
textos.forEach(t => ok(tr.has(t) && tr.get(t)[1] && tr.get(t)[2], 'sin traducción: ' + t));
console.log(fallas ? fallas + ' fallas' : 'TODO CORRECTO');
process.exit(fallas ? 1 : 0);

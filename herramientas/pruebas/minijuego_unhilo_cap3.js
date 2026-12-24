// LA COSTURA DE UN SOLO HILO (minijuego nuevo del 3-7): prueba el generador con muchas semillas (cada tablero trae un camino
// que pasa una vez por cada casilla libre, de la salida a la meta) y abre el minijuego del 3-7 con un Phaser de mentira para
// resolverlo dos veces solo con la pista, comprobar los tres avisos y que la pista corta un hilo que se salió del camino.
// No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_unhilo_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// UNHILO-INICIO'), src.indexOf('// UNHILO-FIN'));
const metodo = src.slice(src.indexOf('  // LA COSTURA DE UN SOLO HILO (nuevo'), src.indexOf('  // LOS CARRETES ALTERNADOS (nuevo'));
const i37 = src.indexOf('const LEVEL_RUINAS3_7'), nivel = src.slice(i37, src.indexOf('\nconst ', i37 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, unhiloGenerar, unhiloListo, unhiloVecinos };`)();
let mal = 0, maxI = 0, peor = 0;
console.log('— Generador —');
for (const [w, nb] of [[5, 2], [6, 3], [6, 4], [7, 4]]) for (let sd = 1; sd <= 200; sd++) { const t0 = Date.now(), P = N.unhiloGenerar({ ancho: w, altoT: w, bloques: nb, semilla: sd }); peor = Math.max(peor, Date.now() - t0);
  if (!P) { mal++; console.log('sin tablero', w, nb, sd); continue; } maxI = Math.max(maxI, P.intento);
  if (!N.unhiloListo(P, P.sol)) { mal++; console.log('la solución no vale', w, nb, sd); }
  if (P.bloques.size !== nb) { mal++; console.log('número de piedras', w, nb, sd); }
  if ([...P.bloques].some(c => N.unhiloVecinos(w, w, c).some(v => P.bloques.has(v)))) { mal++; console.log('piedras pegadas', w, nb, sd); }
  if (N.unhiloVecinos(w, w, P.ini).includes(P.fin)) { mal++; console.log('salida y meta pegadas', w, nb, sd); } }
console.log('generador', mal ? 'PROBLEMAS ' + mal : 'bien', '· más intentos', maxI, '· el más lento', peor, 'ms');
console.log('— Minijuego del 3-7 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
const A = sacar('unhilo'), escena = { add: proxy(), tweens: proxy(), input: { on() {}, off() {} }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
let exitos = 0; const fallos = [];
const M = { A, D: 340, sf: o => o, msg: proxy(), zona: { cx: 180, cy: 330, lado: 216 }, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
try {
  const t0 = Date.now(); N.obj.miniUnHilo.call(escena, M); const tA = Date.now() - t0;
  const P = N.unhiloGenerar(A), w = P.w, libres = w * P.h - P.bloques.size;
  let k = 0; while (!M.resuelto && k < 200) { M.pista(); k++; }
  const r1 = M.resuelto && k === libres - 1;
  M.resuelto = false; M.reiniciar();
  // los tres avisos: una piedra, una casilla que no está al lado y la aguja antes de tiempo
  const u = M.camino.at(-1), piedra = [...P.bloques][0], lejos = [...Array(w * P.h).keys()].find(c => c !== u && !P.bloques.has(c) && !N.unhiloVecinos(w, P.h, u).includes(c) && c !== P.fin);
  M.paso(piedra, true); M.paso(lejos, true);
  M.camino = [P.ini]; let fin3 = false;
  // camino de la solución hasta una casilla vecina de la meta (que no sea la penúltima) para probar el aviso de la aguja
  for (let j = 1; j < P.sol.length - 2; j++) { M.paso(P.sol[j], true); if (N.unhiloVecinos(w, P.h, P.sol[j]).includes(P.fin)) { M.paso(P.fin, true); fin3 = true; break; } }
  const avisos = fallos.length === (fin3 ? 3 : 2) && fallos[0].includes('piedra') && fallos[1].includes('sin saltar') && (!fin3 || fallos[2].includes('aguja'));
  console.log('avisos:', avisos ? 'bien' : 'MAL', fallos, fin3 ? '' : '(la solución no pasa junto a la meta antes del final)'); if (!avisos) mal++; fallos.length = 0;
  // tocar una casilla del hilo lo corta hasta ahí
  const largo = M.camino.length; M.paso(M.camino[2], true); const corta = M.camino.length === 3;
  console.log('cortar el hilo:', corta ? 'bien' : 'MAL', largo, '→', M.camino.length); if (!corta) mal++;
  // un hilo que se salió del camino: la pista lo corta y después lo termina
  M.reiniciar(); const otro = N.unhiloVecinos(w, P.h, P.ini).find(v => !P.bloques.has(v) && v !== P.sol[1]);
  if (otro !== undefined && otro !== P.fin) M.paso(otro, true);
  let k2 = 0; while (!M.resuelto && k2 < 200) { M.pista(); k2++; }
  console.log('abre en', tA, 'ms ·', k, 'pasos con la pista ·', r1 && exitos === 2 ? 'resuelto 2 veces' : 'NO RESUELTO', fallos.length ? 'fallos: ' + fallos.join(' | ') : '', '·', P.bloques.size, 'piedras en', w + '×' + P.h);
  if (!r1 || exitos !== 2 || fallos.length) mal++;
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

// EL BORDADO DE UN TRAZO (minijuego nuevo del 3-12): prueba que el generador da dibujos que se pueden bordar de un trazo
// (unidos, con 0 o 2 botones impares, sin diagonales que se crucen), que la pista los borda enteros y que deshace cuando el
// camino ya no tiene salida; y abre el minijuego del 3-12 con un Phaser de mentira: tocar, arrastrar, deshacer, avisos y
// ganarlo dos veces con la pista. No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_trazo_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// TRAZO-INICIO'), src.indexOf('// TRAZO-FIN'));
const metodo = src.slice(src.indexOf('  // EL BORDADO DE UN TRAZO (nuevo'), src.indexOf('  // LAS POLILLAS ESCONDIDAS (nuevo'));
const i312 = src.indexOf('const LEVEL_RUINAS3_12'), nivel = src.slice(i312, src.indexOf('\nconst ', i312 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, trzClave, trzGrados, trzSePuede, trzCruce, trzGenerar, trzPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.trzSePuede(['0-1', '1-2', '0-2'], 0) && N.trzSePuede(['0-1', '1-2'], 0) && !N.trzSePuede(['0-1', '1-2'], 1), 'un triángulo se borda desde cualquier botón; una línea, solo desde una punta');
bien(!N.trzSePuede(['0-1', '2-3'], 0), 'dos dibujos sueltos no se bordan de un trazo');
bien(!N.trzSePuede(['0-1', '0-2', '0-3'], 0), 'un botón con tres hilos y otros tres impares no se puede');
bien(N.trzCruce(5, 0, 6) === '1-5' && N.trzCruce(5, 0, 1) === null, 'la diagonal 0-6 se cruza con la 1-5; las rectas no se cruzan');
console.log('— Generador y pista —');
for (const [lado, hilos, cruces, sem] of [[4, 12, 3, 31], [5, 18, 5, 3121], [5, 22, 6, 312], [5, 24, 7, 33]]) {
  const t0 = Date.now(), g = N.trzGenerar({ lado, hilos, cruces, semilla: sem }), ms = Date.now() - t0;
  const cruzan = g.E.some(k => { const [a, b] = k.split('-').map(Number), x = N.trzCruce(g.n, a, b); return x && g.E.includes(x); });
  const hechos = new Set(), cam = []; for (let k = 0; k < 300 && hechos.size < g.E.length; k++) { const p = N.trzPista(g.E, hechos, cam); if (p.empezar != null) cam.push(p.empezar); else if (p.ir != null) { hechos.add(N.trzClave(cam.at(-1), p.ir)); cam.push(p.ir); } else break; }
  bien(g.E.length === hilos && g.cruces >= cruces && N.trzSePuede(g.E) && !cruzan && hechos.size === hilos && ms < 300, `${lado}×${lado}, ${hilos} hilos, semilla ${sem}: ${g.cruces} botones de 3 o más hilos, la pista lo borda entero (${ms} ms)`); }
// un camino sin salida: la pista deshace
const g5 = N.trzGenerar({ lado: 5, hilos: 22, cruces: 6, semilla: 312 }); let atasco = null;
for (let t = 0; t < 200 && !atasco; t++) { const r = N.rndSemilla(t + 1), h = new Set(), c = [+Object.keys(N.trzGrados(g5.E))[Math.floor(r() * 5)]];
  for (let k = 0; k < 40; k++) { const v = c.at(-1), op = g5.E.filter(q => !h.has(q) && q.split('-').map(Number).includes(v)); if (!op.length) break; const q = op[Math.floor(r() * op.length)]; h.add(q); const [a, b] = q.split('-').map(Number); c.push(a === v ? b : a); }
  if (h.size < g5.E.length) atasco = { h, c }; }
bien(atasco && N.trzPista(g5.E, atasco.h, atasco.c).deshacer, 'si el camino ya no puede acabar, la pista dice deshacer');
console.log('— Minijuego del 3-12 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('trazo'), on = {}, escena = { add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const fallos = [];
  const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
  escena.mini = M;
  const t0 = Date.now(); N.obj.miniTrazo.call(escena, M); const tA = Date.now() - t0;
  const g = N.trzGenerar({ lado: A.lado, hilos: A.hilos, cruces: A.cruces, semilla: A.semilla }), n = g.n, esp = Math.min(56, 220 / (n - 1)), x0 = 180 - esp * (n - 1) / 2, y0 = 318 - esp * (n - 1) / 2;
  const pt = v => ({ x: x0 + (v % n) * esp, y: y0 + Math.floor(v / n) * esp });
  bien(tA < 300 && g.E.length === A.hilos, `abre en ${tA} ms con ${g.E.length} hilos`);
  // tocar la salida y arrastrar por dos hilos
  const ini = N.trzPista(g.E, new Set(), []).empezar; on.pointerdown(pt(ini)); on.pointerup(pt(ini));
  const a = N.trzPista(g.E, M.hechos, M.camino).ir; on.pointerdown(pt(ini)); on.pointermove({ ...pt(a), isDown: true });
  const b = N.trzPista(g.E, M.hechos, M.camino).ir; on.pointermove({ ...pt(b), isDown: true }); on.pointerup(pt(b));
  bien(M.hechos.size === 2 && M.camino.join() === [ini, a, b].join(), 'tocar la salida y arrastrar borda dos hilos');
  on.pointerdown(pt(a)); on.pointerup(pt(a)); bien(M.hechos.size === 1 && M.camino.at(-1) === a, 'tocar el botón anterior deshace el último hilo');
  // un botón sin hilo con el de ahora
  const lejos = Object.keys(N.trzGrados(g.E)).map(Number).find(v => v !== a && !g.E.includes(N.trzClave(a, v)));
  on.pointerdown(pt(lejos)); on.pointerup(pt(lejos)); bien(fallos.some(f => f.includes('no hay hilo')) && M.hechos.size === 1, 'tocar un botón sin hilo avisa y no borda nada');
  on.pointerdown({ x: 5, y: 5 }); on.pointerup({ x: 5, y: 5 }); bien(M.hechos.size === 1, 'tocar fuera de los botones no hace nada');
  M.reiniciar(); let k = 0; while (!M.resuelto && k < 300) { M.pista(); k++; }
  bien(M.resuelto && M.hechos.size === g.E.length, `la pista lo borda entero (${k} toques)`);
  // desde un camino sin salida, la pista deshace hasta poder acabar
  M.resuelto = false; M.reiniciar(); const r = N.rndSemilla(5); M.paso(+Object.keys(N.trzGrados(g.E))[0], true);
  for (let j = 0; j < 30; j++) { const v = M.camino.at(-1), op = g.E.filter(q => !M.hechos.has(q) && q.split('-').map(Number).includes(v)); if (!op.length) break; const [x, y] = op[Math.floor(r() * op.length)].split('-').map(Number); M.paso(x === v ? y : x, false); }
  k = 0; while (!M.resuelto && k < 400) { M.pista(); k++; }
  bien(exitos === 2, 'ganado 2 veces (la segunda desde un camino torcido)', exitos);
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

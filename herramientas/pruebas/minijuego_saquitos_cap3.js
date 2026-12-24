// LOS SAQUITOS DE BOTONES (minijuego nuevo del 3-9): prueba las reglas de deslizar y juntar, que con la pista se llega al
// saquito verde en muchas partidas, y abre el minijuego del 3-9 con un Phaser de mentira para ganarlo dos veces solo con la
// pista y comprobar que un tablero sin jugadas avisa y vuelve a empezar. No dibuja nada en pantalla.
// Uso: node herramientas/pruebas/minijuego_saquitos_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// SAQUITOS-INICIO'), src.indexOf('// SAQUITOS-FIN'));
const metodo = src.slice(src.indexOf('  // LOS SAQUITOS DE BOTONES (nuevo'), src.indexOf('  // LOS CARRETES ATASCADOS (nuevo'));
const i39 = src.indexOf('const LEVEL_RUINAS3_9'), nivel = src.slice(i39, src.indexOf('\nconst ', i39 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, saqMover, saqPuede, saqNacer, saqInicio, saqMax, saqPista };`)();
let mal = 0;
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), _ = null;
console.log('— Reglas —');
const casos = [   // [tablero 4×4, dirección, esperado]
  [[0, 0, _, _, _, _, _, _, _, _, _, _, _, _, _, _], 0, [1, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _]],
  [[0, 0, 0, 0, _, _, _, _, _, _, _, _, _, _, _, _], 0, [1, 1, _, _, _, _, _, _, _, _, _, _, _, _, _, _]],
  [[1, 0, 0, _, _, _, _, _, _, _, _, _, _, _, _, _], 1, [_, _, 1, 1, _, _, _, _, _, _, _, _, _, _, _, _]],
  [[1, 1, 2, _, _, _, _, _, _, _, _, _, _, _, _, _], 0, [2, 2, _, _, _, _, _, _, _, _, _, _, _, _, _, _]],
  [[0, _, _, _, 0, _, _, _, 1, _, _, _, 1, _, _, _], 3, [_, _, _, _, _, _, _, _, 1, _, _, _, 2, _, _, _]]];
casos.forEach(([G, d, e], k) => { const r = N.saqMover(G, 4, d).G; const b = igual(r, e); if (!b) mal++; console.log('caso', k + 1, b ? 'bien' : 'MAL ' + JSON.stringify(r)); });
if (N.saqMover([0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2], 4, 0).movido || N.saqPuede([0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2], 4)) { mal++; console.log('un tablero lleno sin parejas no debería moverse'); }
console.log('— La pista gana —');
for (const [n, meta] of [[4, 4], [4, 3], [3, 3]]) { let gana = 0, peor = 0;
  for (let sd = 1; sd <= 150; sd++) { const rnd = N.rndSemilla(sd); let G = N.saqInicio(n, rnd), k = 0;
    while (N.saqMax(G) < meta && N.saqPuede(G, n) && k < 1000) { G = N.saqMover(G, n, N.saqPista(G, n)).G; N.saqNacer(G, rnd); k++; }
    if (N.saqMax(G) >= meta) { gana++; peor = Math.max(peor, k); } }
  console.log(n + '×' + n, 'hasta el', ['beige', 'azul', 'morado', 'amarillo', 'verde'][meta], ':', gana, '/ 150 · como mucho', peor, 'jugadas'); if (gana < 148) mal++; }
console.log('— Minijuego del 3-9 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
const A = sacar('saquitos'), escena = { add: proxy(), tweens: proxy(), input: { on() {}, off() {}, keyboard: { on() {}, off() {} } }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
let exitos = 0; const fallos = [];
const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
escena.mini = M;
try {
  const t0 = Date.now(); N.obj.miniSaquitos.call(escena, M); const tA = Date.now() - t0;
  let k = 0; while (!M.resuelto && k < 400) { M.pista(); k++; } const r1 = M.resuelto;
  M.resuelto = false; M.reiniciar(); const inicio = M.G.filter(v => v != null).length;
  // sin jugadas: avisa y empieza otra vez (con el reloj de mentira pasa enseguida)
  // se busca un tablero con un hueco donde una jugada todavía mueve, pero después (con el saquito nuevo) ya no queda ninguna
  const n = A.lado, rb = N.rndSemilla(5); let tab = null, dir = -1;
  for (let k = 0; k < 20000 && !tab; k++) { const G = Array.from({ length: n * n }, () => Math.floor(rb() * 4)); G[Math.floor(rb() * n * n)] = null;
    for (let d = 0; d < 4 && !tab; d++) { const r = N.saqMover(G, n, d); if (!r.movido || r.junt.length) continue; const H = r.G.slice(); H[H.indexOf(null)] = 0; if (!N.saqPuede(H, n)) { tab = G; dir = d; } } }
  M.G = tab;
  M.mover(dir); const avisa = fallos.some(f => f.includes('Ya no caben')) && M.G.filter(v => v != null).length === 2 && !M.esperando;
  console.log('sin jugadas:', avisa ? 'avisa y vuelve a empezar' : 'MAL', fallos, M.G.filter(v => v != null).length); if (!avisa) mal++;
  let k2 = 0; while (!M.resuelto && k2 < 400) { M.pista(); k2++; }
  console.log('abre en', tA, 'ms · empieza con', inicio, 'saquitos ·', k, 'jugadas con la pista ·', r1 && exitos === 2 ? 'ganado 2 veces' : 'NO GANADO', exitos);
  if (!r1 || exitos !== 2 || inicio !== 2) mal++;
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

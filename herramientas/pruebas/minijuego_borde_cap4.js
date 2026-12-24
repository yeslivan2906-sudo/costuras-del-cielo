// LA COSTURA DEL BORDE (minijuego nuevo del 4-9): prueba las reglas (una sola costura cerrada, sin ramas, y los números de lados
// cosidos), que el generador da tableros de una sola solución y que la pista los termina quitando costuras y cruces mal puestas,
// y abre el minijuego del 4-9 con un Phaser de mentira: coser, marcar y quitar una raya con el dedo, los avisos y ganarlo con la
// pista. No dibuja nada. Uso: node herramientas/pruebas/minijuego_borde_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// BORDE-INICIO'), src.indexOf('// BORDE-FIN'));
const metodo = src.slice(src.indexOf('  // LA COSTURA DEL BORDE (nuevo'), src.indexOf('  // LAS SUMAS DEL COSTURERO (nuevo'));
const i49 = src.indexOf('const LEVEL_FISURA4_9'), nivel = src.slice(i49, src.indexOf('\nconst ', i49 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, ARTE4 = 'a/acertijos4/', TELA_C = 'a/acertijos4/casilla_lino', letraCrema = (M, t) => t, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, borRayas, borUnLazo, borCuenta, borGenerar, borEstado, borValido, borPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
const R2 = N.borRayas(2);
bien(R2.total === 12 && R2.caja.length === 4 && R2.punto.length === 9 && R2.punto[4].length === 4, 'un tablero de 2×2 tiene 12 rayas, 4 casillas y 9 puntitos');
const vuelta = new Set([0, 1, 4, 5, 6, 8, 9, 11]);   // el borde de fuera del 2×2
bien(N.borUnLazo(R2, vuelta), 'el borde de fuera es una sola costura cerrada');
bien(!N.borUnLazo(R2, new Set([...vuelta, 2])), 'con una rama de más ya no lo es');
bien(!N.borUnLazo(R2, new Set([0, 2, 6, 7, 5, 9, 11, 10].filter(x => x !== 10))), 'una costura abierta no vale');
const G2 = { n: 2, N: [2, 2, 2, 2] };
bien(N.borValido(G2, vuelta) && N.borCuenta(G2, 3) === 1, 'con cuatro doses solo vale el borde de fuera');
bien(N.borEstado(G2, new Set([...vuelta, 2])).choque.size === 1, 'una rama marca el puntito donde se abre');
console.log('— Generador y pista —');
for (const [lado, pistas, semilla] of [[4, 7, 41], [5, 10, 49], [5, 12, 50], [6, 14, 49], [6, 16, 50], [7, 20, 49]]) {
  const t0 = Date.now(), G = N.borGenerar({ lado, pistas, semilla }), ms = Date.now() - t0, R = G && N.borRayas(lado);
  const S = new Set(), X = new Set(); if (G) { S.add([...Array(R.total).keys()].find(e => !G.sol.has(e))); X.add([...G.sol][0]); } let k = 0;
  for (; G && k < 300 && !N.borValido(G, S); k++) { const r = N.borPista(G, S, X); if (!r) break; if (r.quitar != null) S.delete(r.quitar); else if (r.desmarcar != null) X.delete(r.desmarcar); else S.add(r.poner); }
  const np = G ? G.N.filter(v => v != null).length : 0;
  bien(G && N.borCuenta(G, 3) === 1 && N.borValido(G, G.sol) && N.borValido(G, S) && !X.size && np <= pistas + 2 && ms < 1500,
    `${lado}×${lado} con ${np} números, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 4-9 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('borde'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniBorde.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n, R = M.R;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con una tela de ${n}×${n} y ${G.N.filter(v => v != null).length} números`);
  const e0 = [...G.sol][0], [mx, my] = M.mitad(e0), pt = (x, y) => ({ x, y });
  on.pointerdown(pt(mx + 3, my - 2)); bien(M.S.has(e0), 'tocar cerca de una raya la cose');
  on.pointerdown(pt(mx, my)); bien(!M.S.has(e0) && M.X.has(e0), 'otro toque deja una crucecita');
  on.pointerdown(pt(mx, my)); bien(!M.X.has(e0), 'y otro la quita');
  const x0 = 180 - n * Math.min(40, 270 / n) / 2; on.pointerdown(pt(x0 - 60, my)); bien(!M.S.size && !M.X.size, 'tocar lejos del tablero no hace nada');
  // tres costuras en un mismo puntito
  const p = R.punto.findIndex(L => L.length === 4); R.punto[p].slice(0, 3).forEach(e => M.tocar(e, 'cose')); bien(/ramas/.test(msgs.at(-1)), 'tres costuras en un puntito avisan de la rama');
  M.reiniciar(); bien(!M.S.size && !M.X.size, 'empezar de nuevo lo deja limpio');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); M.tocar(e0, 'cruz'); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.borValido(G, M.S), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-9 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

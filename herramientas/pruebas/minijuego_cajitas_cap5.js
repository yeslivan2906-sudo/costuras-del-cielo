// LAS CAJITAS DE BOTONES (minijuego nuevo del 5-10): prueba las cuentas de las cajitas (+, ×, − y ÷), que las cajitas a medio
// llenar todavía pueden cerrar, que el generador da tableros de una sola solución con cada fila y columna sin repetir, que la
// pista borra lo mal puesto y pone lo que falta, y abre el minijuego del 5-10 con un Phaser de mentira: elegir botón, tocar,
// borrar, los avisos de repetido y de cajita roja, y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_cajitas_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// CAJITAS-INICIO'), src.indexOf('// CAJITAS-FIN'));
const i0 = src.indexOf('  // LAS CAJITAS DE BOTONES (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i510 = src.indexOf('const LEVEL_TEJIDO5_10'), nivel = src.slice(i510, src.indexOf('\nconst ', i510 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, cajCuenta, cajPuede, cajResolver, cajGenerar, cajEstado, cajValido, cajPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.cajCuenta('+', [1, 3, 4]) === 8 && N.cajCuenta('×', [2, 3, 4]) === 24 && N.cajCuenta('−', [2, 5]) === 3 && N.cajCuenta('÷', [2, 6]) === 3 && N.cajCuenta('', [4]) === 4, 'las cuatro cuentas y la cajita de una casilla');
bien(N.cajPuede({ op: '+', meta: 8 }, [5, 0], 5) && !N.cajPuede({ op: '+', meta: 8 }, [1, 0], 5) && !N.cajPuede({ op: '×', meta: 12 }, [5, 0], 5) && N.cajPuede({ op: '×', meta: 12 }, [3, 0], 5), 'una cajita a medio llenar sabe si todavía puede cerrar');
bien(!N.cajPuede({ op: '−', meta: 3 }, [3, 0], 5) && N.cajPuede({ op: '÷', meta: 2 }, [4, 0], 5) && !N.cajPuede({ op: '÷', meta: 2 }, [3, 0], 5), 'con − y ÷ también');
// 3×3: 1 2 3 / 2 3 1 / 3 1 2 con cajitas armadas a mano
const S3 = [1, 2, 3, 2, 3, 1, 3, 1, 2], G3 = { n: 3, sol: S3, cajas: [{ celdas: [0, 1], op: '+', meta: 3 }, { celdas: [2, 5], op: '÷', meta: 3 }, { celdas: [3, 6], op: '×', meta: 6 }, { celdas: [4], op: '', meta: 3 }, { celdas: [7, 8], op: '−', meta: 1 }] };
const S = N.cajResolver(G3, 3); bien(S.length === 1 && S[0].join() === S3.join(), 'ese tablero tiene una sola forma', S);
const e = N.cajEstado(G3, [1, 1, 0, 0, 0, 0, 0, 0, 0]); bien(e.rep.has(0) && e.rep.has(1), 'dos botones iguales en una fila se marcan');
bien(N.cajEstado(G3, [2, 2, 0, 0, 0, 0, 0, 0, 0]).malas.has(0) && N.cajEstado(G3, [2, 1, 0, 0, 0, 0, 0, 0, 0]).malas.size === 0, 'una cajita llena que no da su cuenta se pone roja');
bien(N.cajValido(G3, S3) && JSON.stringify(N.cajPista(G3, [2, 0, 0, 0, 0, 0, 0, 0, 0])) === '{"casilla":0,"v":0}', 'se gana con la solución y la pista borra lo mal puesto');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 60], [6, 60], [6, 61], [6, 62], [6, 63]]) {
  const t0 = Date.now(), G = N.cajGenerar({ lado, semilla, grande: 3 }), ms = Date.now() - t0, Sg = G && N.cajResolver(G, 3);
  const latino = G && [...Array(lado).keys()].every(k => new Set(G.sol.slice(k * lado, k * lado + lado)).size === lado && new Set(G.sol.filter((_, i) => i % lado === k)).size === lado);
  bien(latino && Sg.length === 1 && Sg[0].join() === G.sol.join() && G.cajas.every(K => N.cajCuenta(K.op, K.celdas.map(j => G.sol[j])) === K.meta) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: filas y columnas sin repetir, ${G && G.cajas.length} cajitas y una sola solución (${ms} ms)`); }
console.log('— Minijuego del 5-10 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('cajitas'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniCajitas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.V.every(v => !v) && M.sel === 1, `abre en ${tA} ms con un tablero de ${n}×${n} y ${G.cajas.length} cajitas`);
  const cel = Math.min(44, 276 / n), x0 = 180 - n * cel / 2, y0 = 262 - n * cel / 2, yp = y0 + n * cel + 34, bw = Math.min(40, 260 / n - 6), xp = k => 180 + (k - (n - 1) / 2) * (bw + 6);
  const pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  on.pointerdown({ x: xp(3), y: yp }); bien(M.sel === 4, 'tocar el botón del 4 lo elige');
  on.pointerdown(pt(0)); bien(M.V[0] === 4, 'tocar una casilla le pone ese botón'); on.pointerdown(pt(0)); bien(M.V[0] === 0, 'tocarla otra vez con el mismo botón lo borra');
  on.pointerdown(pt(0)); on.pointerdown(pt(1)); bien(msgs.at(-1) === 'Hay botones repetidos en una fila o una columna', 'avisa cuando se repite un botón en la fila');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.cajValido(G, M.V), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-10 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

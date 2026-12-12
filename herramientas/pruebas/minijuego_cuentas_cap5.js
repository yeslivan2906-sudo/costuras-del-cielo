// LAS CUENTAS DEL TELAR (minijuego nuevo del 5-7): prueba las sumas de filas y columnas (cada columna vale 1, 2, 3… y cada fila
// también), que el generador da telares de una sola solución, que la pista quita lo mal puesto y cose lo que falta, y abre el
// minijuego del 5-7 con un Phaser de mentira: tocar cambia la casilla, las casillas que ya vienen no se tocan, el aviso cuando una
// fila pasa de su número y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_cuentas_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// CUENTAS-INICIO'), src.indexOf('// CUENTAS-FIN'));
const i0 = src.indexOf('  // LAS CUENTAS DEL TELAR (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i57 = src.indexOf('const LEVEL_TEJIDO5_7'), nivel = src.slice(i57, src.indexOf('\nconst ', i57 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, cueValor, cueResolver, cueGenerar, cueEstado, cueValido, cuePista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.cueValor(0b101, 3) === 4 && N.cueValor(0b110, 3) === 5 && N.cueValor(0, 3) === 0, 'una fila suma lo que valen las columnas de sus cuentas (1, 2, 3…)');
// 3×3 con cuentas en (0,0), (1,2), (2,1) y (2,2): filas 1, 3, 5; columnas 1, 3, 5
const G3 = { n: 3, fil: [1, 3, 5], col: [1, 3, 5], fijo: new Map(), sol: [0b001, 0b100, 0b110] }, P3 = [1, 0, 0, 0, 0, 1, 0, 1, 1];
const e3 = N.cueEstado(G3, P3); bien(e3.F.join() === '1,3,5' && e3.K.join() === '1,3,5', 'las columnas suman lo que valen las filas de sus cuentas', e3);
bien(N.cueResolver(G3, 3).length === 1 && N.cueValido(G3, P3) && !N.cueValido(G3, [1, 0, 0, 0, 0, 1, 0, 1, 0]), 'ese telar tiene una sola forma y se gana con ella');
bien(N.cueValido(G3, P3.map(v => v || 2)), 'las marcas de vacía no cuentan como cuentas');
bien(JSON.stringify(N.cuePista(G3, [1, 1, 0, 0, 0, 0, 0, 0, 0])) === '{"casilla":1,"v":0}' && JSON.stringify(N.cuePista(G3, [1, 0, 0, 0, 0, 0, 0, 0, 0])) === '{"casilla":5,"v":1}', 'la pista quita primero lo mal puesto y luego cose lo que falta');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 57], [6, 57], [6, 58], [7, 57], [7, 58]]) {
  const t0 = Date.now(), G = N.cueGenerar({ lado, semilla }), ms = Date.now() - t0;
  const P = G && Array.from({ length: lado * lado }, (_, i) => G.sol[Math.floor(i / lado)] >> (i % lado) & 1), e = G && N.cueEstado(G, P);
  bien(G && e.F.every((v, f) => v === G.fil[f]) && e.K.every((v, c) => v === G.col[c]) && N.cueResolver(G, 3).length === 1 && [...G.fijo].every(([i, x]) => !!P[i] === x) && G.fijo.size <= lado && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: sumas bien hechas y una sola solución con ${G && G.fijo.size} casillas a la vista (${ms} ms)`); }
console.log('— Minijuego del 5-7 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('cuentas'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniCuentas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.P.every((v, i) => G.fijo.has(i) ? v === (G.fijo.get(i) ? 1 : 2) : v === 0), `abre en ${tA} ms con un telar de ${n}×${n} y ${G.fijo.size} casillas a la vista`);
  const cel = Math.min(38, 250 / n), x0 = 176 - n * cel / 2, y0 = 290 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = [...Array(n * n).keys()].find(i => !G.fijo.has(i));
  on.pointerdown(pt(libre)); bien(M.P[libre] === 1, 'un toque cose una cuenta'); on.pointerdown(pt(libre)); bien(M.P[libre] === 2, 'otro toque marca la casilla vacía'); on.pointerdown(pt(libre)); bien(M.P[libre] === 0, 'otro toque la limpia');
  if (G.fijo.size) { const f = [...G.fijo.keys()][0], antes = M.P[f]; on.pointerdown(pt(f)); bien(M.P[f] === antes, 'las casillas que ya vienen no cambian'); }
  M.reiniciar(); for (let c = 0; c < n; c++) if (!G.fijo.has(n * (n - 1) + c)) M.tocar(n * (n - 1) + c, 1);
  const sumaFila = (n * (n + 1)) / 2; bien(G.fil[n - 1] >= sumaFila || msgs.at(-1) === 'Hay una fila o una columna que ya suma más de su número', 'avisa cuando una fila o columna suma más de su número');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.cueValido(G, M.P), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-7 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

// LAS AGUJAS ENHEBRADAS (minijuego nuevo del 5-3): prueba las reglas (el hilo llena cada aguja desde el ojo, las cuentas de
// filas y columnas, el toque que llena hasta una casilla y vacía la última), que el generador da costureros de una sola
// solución, que la pista los termina, y abre el minijuego del 5-3 con un Phaser de mentira: llenar y vaciar con el dedo, los
// avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_agujas_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// AGUJAS-INICIO'), src.indexOf('// AGUJAS-FIN'));
const i0 = src.indexOf('  // LAS AGUJAS ENHEBRADAS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i53 = src.indexOf('const LEVEL_TEJIDO5_3'), nivel = src.slice(i53, src.indexOf('\nconst ', i53 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, aguGenerarAgujas, aguResolver, aguGenerar, aguEstado, aguValido, aguTocar, aguPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3: aguja 0 = fila de arriba con el ojo a la izquierda, aguja 1 = columna 0 de abajo hacia arriba (6, 3), aguja 2 = (4, 5), 3 = (7, 8)
const G3 = { n: 3, T: [[0, 1, 2], [6, 3], [4, 5], [7, 8]], due: [0, 0, 0, 1, 2, 2, 1, 3, 3], fil: [2, 1, 2], col: [3, 2, 0], fijo: new Map(), sol: [2, 2, 0, 1] };
const e = N.aguEstado(G3, [2, 2, 0, 1]); bien(e.F.join() === '2,1,2' && e.K.join() === '3,2,0', 'el hilo llena cada aguja desde el ojo y se cuenta por fila y columna');
bien(N.aguTocar(G3, [0, 0, 0, 0], 2)[0] === 3 && N.aguTocar(G3, [3, 0, 0, 0], 2)[0] === 2 && N.aguTocar(G3, [3, 0, 0, 0], 0)[0] === 1, 'tocar llena la aguja hasta esa casilla; tocar la última con hilo la vacía un trocito');
bien(N.aguTocar(G3, [0, 0, 0, 0], 3)[1] === 2, 'en una aguja que sube desde abajo, tocar arriba la llena entera');
bien(N.aguValido(G3, [2, 2, 0, 1]) && !N.aguValido(G3, [2, 2, 1, 0]), 'solo vale la forma de la solución');
console.log('— Generador y pista —');
for (const [lado, semilla] of [[6, 53], [7, 53], [7, 54], [8, 53]]) {
  const t0 = Date.now(), G = N.aguGenerar({ lado, semilla }), ms = Date.now() - t0; let q = G ? G.T.map(() => 0) : [], k = 0;
  const cubre = G && G.T.flat().length === lado * lado && new Set(G.T.flat()).size === lado * lado && G.T.every(cs => cs.length <= 4);
  for (; G && k < 200 && !N.aguValido(G, q); k++) { const r = N.aguPista(G, q); if (!r) break; q = [...q]; q[r.aguja] = r.q; }
  bien(G && cubre && N.aguResolver(G, 3).length === 1 && N.aguValido(G, q) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: agujas que cubren todo, una sola solución y la pista lo termina (${G && G.T.length} agujas, ${G && G.fijo.size} casillas a la vista, ${ms} ms)`); }
console.log('— Minijuego del 5-3 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('agujas'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniAgujas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con un costurero de ${n}×${n} y ${G.T.length} agujas`);
  const cel = Math.min(38, 262 / n), x0 = 192 - n * cel / 2, y0 = 286 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const t = G.T.findIndex(cs => cs.length >= 2), cs = G.T[t];
  on.pointerdown(pt(cs[1])); bien(M.q[t] === 2, 'un toque llena la aguja desde el ojo hasta esa casilla');
  on.pointerdown(pt(cs[1])); bien(M.q[t] === 1, 'tocar otra vez la última con hilo la vacía un trocito');
  M.reiniciar(); const f0 = G.fil.findIndex(v => v < n); const llenar = [...Array(n).keys()].map(c => f0 * n + c);
  llenar.forEach(i => { const tt = G.due[i], m = G.T[tt].indexOf(i); if (M.q[tt] < m + 1) on.pointerdown(pt(i)); });
  bien(/más hilo/.test(msgs.at(-1)), 'llenar de más una fila avisa');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 200 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.aguValido(G, M.q), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-3 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

// LOS HILOS ENTRE ISLAS (minijuego nuevo del 4-6): prueba las reglas (islas que se ven, hilos que se cruzan, todas unidas), que el
// generador da tableros de una sola solución y que la pista los termina quitando hilos de más, y abre el minijuego del 4-6 con un
// Phaser de mentira: tocar isla y luego isla, tocar el hilo, el aviso de cruce y ganarlo con la pista. No dibuja nada.
// Uso: node herramientas/pruebas/minijuego_islas_cap4.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// ISLAS-INICIO'), src.indexOf('// ISLAS-FIN'));
const metodo = src.slice(src.indexOf('  // LOS HILOS ENTRE ISLAS (nuevo'), src.indexOf('  // LOS RETAZOS DE LA COLCHA (nuevo'));
const i46 = src.indexOf('const LEVEL_FISURA4_6'), nivel = src.slice(i46, src.indexOf('\nconst ', i46 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, islPares, islUnidas, islCuenta, islGenerar, islEstado, islValido, islPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 5×5: islas en 0, 2, 10, 12 y 22: cinco pares se ven (22 ve a 12 por la columna del medio)
const C = [0, 2, 10, 12, 22], E = N.islPares(5, C);
bien(E.length === 5 && E.every(e => e.celdas.length === 1), 'se ven solo las islas en línea recta sin nada en medio', E.map(e => [C[e.a], C[e.b]]));
const C2 = [1, 5, 9, 21], E2 = N.islPares(5, C2);
bien(E2.length === 2 && E2[0].cruza.length === 1 && E2[1].cruza.length === 1, 'un hilo de lado y uno de arriba abajo que pasan por la misma casilla se cruzan');
const G5 = { n: 5, I: [{ c: 0, k: 1 }, { c: 2, k: 2 }, { c: 10, k: 1 }, { c: 12, k: 2 }, { c: 22, k: 0 }], E };
bien(!N.islUnidas(G5, E.map(e => e.b === 4 ? 0 : 1)) && N.islUnidas(G5, E.map(() => 1)), 'una isla con 0 hilos deja el tablero sin unir');
const G3 = { n: 5, I: [{ c: 0, k: 1 }, { c: 2, k: 2 }, { c: 12, k: 1 }], E: N.islPares(5, [0, 2, 12]) };
bien(N.islValido(G3, G3.E.map(() => 1)) && N.islCuenta(G3, 3) === 1, 'una cadena de tres islas con 1-2-1 se resuelve y de una sola forma');
bien(N.islEstado(G3, G3.E.map(() => 2)).sobra.size === 3, 'dos hilos de más se marcan en todas las islas');
console.log('— Generador y pista —');
for (const [lado, islas, semilla] of [[6, 9, 41], [7, 12, 46], [7, 13, 47], [7, 14, 48], [8, 16, 46], [8, 18, 47]]) {
  const t0 = Date.now(), G = N.islGenerar({ lado, islas, semilla }), ms = Date.now() - t0;
  const H = G ? G.sol.map((v, x) => v ? 0 : (G.E[x].cruza.length ? 0 : 1)) : []; let quitados = H.filter((v, x) => G && v > G.sol[x]).length, k = 0;
  for (; G && k < 200 && !N.islValido(G, H); k++) { const r = N.islPista(G, H); if (!r) break; H[r.e] = r.v; }
  bien(G && G.I.length === islas && N.islCuenta(G, 3) === 1 && N.islValido(G, G.sol) && N.islValido(G, H) && ms < 1500,
    `${lado}×${lado} con ${islas} islas, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.intentos} intentos, ${ms} ms, ${quitados} hilos de más quitados)`); }
console.log('— Minijuego del 4-6 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('islas'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniIslas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && G.I.length === A.islas, `abre en ${tA} ms con un ${n}×${n} y ${G.I.length} islas`);
  const cel = Math.min(40, 280 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = c => ({ x: x0 + (c % n + 0.5) * cel, y: y0 + (Math.floor(c / n) + 0.5) * cel });
  const e0 = G.E[0], a = G.I[e0.a].c, b = G.I[e0.b].c;
  on.pointerdown(pt(a)); bien(M.sel === e0.a, 'tocar una isla la escoge');
  on.pointerdown(pt(b)); bien(M.H[0] === 1 && M.sel == null, 'tocar otra en línea tiende un hilo');
  on.pointerdown(pt(e0.celdas[0])); bien(M.H[0] === 2, 'tocar el hilo pone dos');
  on.pointerdown(pt(e0.celdas[0])); bien(M.H[0] === 0, 'y otro toque los quita');
  const lejos = G.I.findIndex((x, k) => k !== e0.a && !G.E.some(e => (e.a === e0.a && e.b === k) || (e.b === e0.a && e.a === k)));
  on.pointerdown(pt(a)); on.pointerdown(pt(G.I[lejos].c)); bien(M.sel === lejos && /línea recta/.test(msgs.at(-1)), 'una isla que no se ve en línea solo se escoge y avisa');
  on.pointerdown(pt(G.I[lejos].c)); bien(M.sel == null, 'tocarla otra vez la suelta');
  const xc = G.E.findIndex(e => e.cruza.length);
  if (xc >= 0) { M.poner(xc, 1); const ok = M.poner(G.E[xc].cruza[0], 1); bien(!ok && M.H[G.E[xc].cruza[0]] === 0 && /cruzar/.test(msgs.at(-1)), 'un hilo que cruzaría otro no se tiende y avisa'); M.poner(xc, 0); }
  else bien(true, 'este tablero no tiene hilos que se crucen');
  M.reiniciar(); bien(M.H.every(v => !v), 'empezar de nuevo quita todos los hilos');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.islValido(G, M.H), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-6 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

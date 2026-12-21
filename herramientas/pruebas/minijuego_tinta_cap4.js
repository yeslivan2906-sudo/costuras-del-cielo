// LOS CHARCOS DE TINTA (minijuego nuevo del 4-11): prueba las reglas (islas de fieltro con su número, tinta unida, sin cuadrados
// de 2×2), que el generador da tableros de una sola solución y que la pista los termina quitando tinta y puntitos mal puestos, y
// abre el minijuego del 4-11 con un Phaser de mentira: manchar, marcar y limpiar con el dedo, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_tinta_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// TINTA-INICIO'), src.indexOf('// TINTA-FIN'));
const metodo = src.slice(src.indexOf('  // LOS CHARCOS DE TINTA (nuevo'), src.indexOf('  // LOS BOTONES MAYORES (nuevo'));
const i411 = src.indexOf('const LEVEL_FISURA4_11'), nivel = src.slice(i411, src.indexOf('\nconst ', i411 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){}, gota(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, tinVec, tinGrupos, tinCuadro, tinCuenta, tinGenerar, tinEstado, tinValido, tinPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3 con un 1 en cada esquina: la tinta es la cruz del medio
const G1 = { n: 3, N: [{ i: 0, k: 1 }, { i: 2, k: 1 }, { i: 6, k: 1 }, { i: 8, k: 1 }] };
bien(N.tinCuenta(G1, 5) === 1 && N.tinValido(G1, new Set([1, 3, 4, 5, 7])), 'con un 1 en cada esquina, la cruz de tinta es la única forma');
bien(!N.tinValido(G1, new Set([1, 3, 4, 5])), 'si falta tinta, no vale');
// 3×3 con un 2 en dos esquinas opuestas: dos formas (las islas de lado o de arriba abajo)
const G2 = { n: 3, N: [{ i: 0, k: 2 }, { i: 8, k: 2 }] };
bien(N.tinCuenta(G2, 5) === 2 && N.tinValido(G2, new Set([2, 3, 4, 5, 6])) && !N.tinValido(G2, new Set([2, 3, 4, 6, 7])), 'con un 2 en dos esquinas hay dos formas; con la tinta partida no vale');
bien(N.tinEstado({ n: 3, N: [{ i: 0, k: 1 }] }, new Set([4, 5, 7, 8]), new Set()).cuadro.size === 4, 'un cuadrado de 2×2 de tinta se marca');
bien(N.tinEstado({ n: 3, N: [{ i: 0, k: 1 }, { i: 2, k: 1 }] }, new Set(), new Set([1])).dos.size === 2, 'dos números unidos por fieltro se marcan');
bien(N.tinEstado({ n: 3, N: [{ i: 0, k: 1 }] }, new Set(), new Set([3])).grande.has(0), 'una isla con más fieltro que su número se marca');
console.log('— Generador y pista —');
for (const [lado, mayor, semilla] of [[5, 5, 41], [6, 6, 2], [6, 6, 3], [7, 7, 50], [7, 7, 51], [8, 8, 50]]) {
  const t0 = Date.now(), G = N.tinGenerar({ lado, mayor, semilla }), ms = Date.now() - t0;
  const T = new Set(), P = new Set(); if (G) { const x = [...Array(lado * lado).keys()].find(i => !G.sol.has(i) && !G.N.some(c => c.i === i)); if (x != null) T.add(x); P.add([...G.sol][0]); } let k = 0;
  for (; G && k < 200 && !N.tinValido(G, T); k++) { const r = N.tinPista(G, T, P); if (!r) break; if (r.quitar != null) T.delete(r.quitar); else if (r.desmarcar != null) P.delete(r.desmarcar); else T.add(r.poner); }
  bien(G && N.tinCuenta(G, 3) === 1 && N.tinValido(G, G.sol) && N.tinValido(G, T) && !P.size && ms < 1500,
    `${lado}×${lado}, semilla ${semilla}: una sola solución con ${G && G.N.length} islas y la pista lo termina (${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 4-11 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('tinta'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniTinta.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con un ${n}×${n}, ${G.N.length} islas y ${G.sol.size} casillas de tinta por pintar`);
  const cel = Math.min(40, 280 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const c0 = [...G.sol][0];
  on.pointerdown(pt(c0)); bien(M.T.has(c0), 'un toque mancha de tinta');
  on.pointerdown(pt(c0)); bien(!M.T.has(c0) && M.P.has(c0), 'otro lo cambia por un puntito de fieltro');
  on.pointerdown(pt(c0)); bien(!M.P.has(c0), 'y otro lo limpia');
  on.pointerdown(pt(G.N[0].i)); bien(!M.T.has(G.N[0].i), 'las casillas con número no se manchan');
  // un cuadrado de 2×2 de tinta
  let q = -1; for (let i = 0; i < n * n && q < 0; i++) if (i % n < n - 1 && i < n * (n - 1) && [i, i + 1, i + n, i + n + 1].every(j => !G.N.some(c => c.i === j))) q = i;
  [q, q + 1, q + n, q + n + 1].forEach(j => M.tocar(j, 'tinta')); bien(/2×2/.test(msgs.at(-1)), 'un cuadrado de tinta de 2×2 avisa'); M.reiniciar();
  // una isla con más fieltro que su número
  const uno = G.N[0], vec = N.tinVec(n, uno.i).filter(j => !G.N.some(c => c.i === j));
  vec.slice(0, uno.k).forEach(j => M.tocar(j, 'punto')); bien(/más casillas|un solo número/.test(msgs.at(-1)), 'una isla de fieltro demasiado grande avisa', msgs.at(-1)); M.reiniciar();
  bien(!M.T.size && !M.P.size, 'empezar de nuevo lo deja limpio');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); M.tocar(c0, 'punto'); let k = 0; for (; k < 120 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.tinValido(G, M.T), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-11 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

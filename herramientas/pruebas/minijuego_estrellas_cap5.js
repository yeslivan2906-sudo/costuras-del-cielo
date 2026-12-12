// LAS ESTRELLAS COSIDAS (minijuego nuevo del 5-1): prueba las reglas (una estrella por fila, columna y retazo, estrellas que no
// se tocan), que el generador da cielos de una sola solución, que la pista los termina y quita estrellas mal puestas, y abre
// el minijuego del 5-1 con un Phaser de mentira: coser, marcar y quitar con el dedo, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_estrellas_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// ESTRELLAS-INICIO'), src.indexOf('// ESTRELLAS-FIN'));
const i0 = src.indexOf('  // LAS ESTRELLAS COSIDAS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i51 = src.indexOf('const LEVEL_TEJIDO5_1'), nivel = src.slice(i51, src.indexOf('\nconst ', i51 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, estToca, estCuenta, estGenerar, estEstado, estValido, estPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.estToca(0, 5, 4) && N.estToca(0, 1, 4) && !N.estToca(0, 2, 4), 'en diagonal y al lado se tocan; a dos casillas no');
// 4×4: estrellas en (0,1) (1,3) (2,0) (3,2); retazos = filas
const G4 = { n: 4, R: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3], sol: new Set([1, 7, 8, 14]) };
bien(N.estValido(G4, new Set([1, 7, 8, 14])), 'una por fila, columna y retazo, sin tocarse: resuelto');
bien(N.estEstado(G4, new Set([1, 6])).toca.size === 2, 'dos estrellas en diagonal se marcan');
bien(N.estEstado(G4, new Set([0, 2])).sobra.size === 2, 'dos estrellas en la misma fila se marcan');
bien(N.estEstado(G4, new Set([1, 9])).sobra.size === 2, 'dos estrellas en la misma columna se marcan');
bien(N.estCuenta(G4, 3) === 2, 'con retazos que son filas hay más de una forma (el generador no los daría)');
console.log('— Generador y pista —');
for (const [lado, semilla] of [[5, 51], [6, 51], [7, 51], [7, 52], [8, 51]]) {
  const t0 = Date.now(), G = N.estGenerar({ lado, semilla }), ms = Date.now() - t0;
  const B = new Set(G ? [...Array(lado * lado).keys()].filter(i => !G.sol.has(i)).slice(0, 2) : []); let quitados = 0, k = 0;
  for (; G && k < 100 && !N.estValido(G, B); k++) { const r = N.estPista(G, B); if (!r) break; if (r.quitar != null) { B.delete(r.quitar); quitados++; } else B.add(r.poner); }
  const tamanos = G ? [...Array(lado).keys()].map(r => G.R.filter(v => v === r).length) : [];
  bien(G && N.estCuenta(G, 3) === 1 && N.estValido(G, G.sol) && N.estValido(G, B) && quitados === 2 && tamanos.every(v => v >= 1) && ms < 1500,
    `${lado}×${lado}, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 5-1 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('estrellas'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniEstrellas.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con un cielo de ${n}×${n}`);
  const cel = Math.min(40, 290 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const una = [...G.sol][0];
  on.pointerdown(pt(una)); bien(M.estrellas.has(una), 'un toque cose una estrella');
  on.pointerdown(pt(una)); bien(!M.estrellas.has(una) && M.marcas.has(una), 'otro la cambia por un puntito');
  on.pointerdown(pt(una)); bien(!M.marcas.has(una), 'y otro la quita');
  on.pointerdown(pt(0)); on.pointerdown(pt(1)); bien(/se tocan/.test(msgs.at(-1)), 'dos estrellas pegadas avisan');
  M.reiniciar(); bien(M.estrellas.size === 0, 'empezar de nuevo lo vacía');
  on.pointerdown(pt(0)); on.pointerdown(pt(2)); bien(/Solo una estrella/.test(msgs.at(-1)), 'dos estrellas en la misma fila avisan');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; if (vez === 2) M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.estValido(G, M.estrellas), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-1 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

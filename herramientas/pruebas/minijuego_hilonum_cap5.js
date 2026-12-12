// EL HILO DE LOS NÚMEROS (minijuego nuevo del 5-5): prueba las reglas (el hilo va de lado a una vecina libre, pasa por los
// números bordados en su turno y se corta al tocarlo), que el generador da tableros de una sola solución, que la pista corta lo
// que está mal y sigue, y abre el minijuego del 5-5 con un Phaser de mentira: alargar tocando y arrastrando, cortar, los avisos
// y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_hilonum_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// HILONUM-INICIO'), src.indexOf('// HILONUM-FIN'));
const i0 = src.indexOf('  // EL HILO DE LOS NÚMEROS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i55 = src.indexOf('const LEVEL_TEJIDO5_5'), nivel = src.slice(i55, src.indexOf('\nconst ', i55 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, hnVecinos, hnDist, hnCamino, hnResolver, hnGenerar, hnPuede, hnValido, hnPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3 en caracol: 1 2 3 / 8 9 4 / 7 6 5, con el 1, el 3, el 5 y el 9 bordados (sin el 3 también vale el caracol al revés)
const sol3 = [1, 2, 3, 8, 9, 4, 7, 6, 5], G3 = { n: 3, sol: sol3, dado: [1, 0, 3, 0, 9, 0, 0, 0, 5] };
bien(N.hnResolver(3, G3.dado, 3).length === 1 && N.hnResolver(3, [1, 0, 0, 0, 9, 0, 0, 0, 5], 3).length === 2, 'con el 1, el 3, el 5 y el 9 hay una sola forma; sin el 3 hay dos');
bien(N.hnPuede(G3, [0], 1) && !N.hnPuede(G3, [0], 4) && !N.hnPuede(G3, [0], 2), 'el hilo va de lado a una vecina libre, nunca en diagonal ni saltando');
bien(N.hnPuede(G3, [0, 1, 2, 5], 8) && !N.hnPuede(G3, [0, 1, 2, 5], 4), 'si el siguiente número está bordado, solo puede ir a él; y no pisa uno que no es su turno');
bien(N.hnValido(G3, [0, 1, 2, 5, 8, 7, 6, 3, 4]) && !N.hnValido(G3, [0, 1, 2, 5, 8, 7, 6, 3]), 'se gana cuando pasa por todas en orden');
bien(JSON.stringify(N.hnPista(G3, [0, 3])) === '[0,1,2,5]', 'la pista corta el hilo donde se aparta y sigue tres pasos buenos');
console.log('— Generador y pista —');
for (const [lado, dejar, semilla] of [[6, 0.25, 55], [7, 0.2, 55], [7, 0.2, 56], [8, 0.2, 55]]) {
  const t0 = Date.now(), G = N.hnGenerar({ lado, dejar, semilla }), ms = Date.now() - t0, N2 = lado * lado;
  const camino = G && G.sol.slice().sort((a, b) => a - b).every((v, k) => v === k + 1) && [...Array(N2 - 1).keys()].every(k => N.hnDist(G.sol.indexOf(k + 1), G.sol.indexOf(k + 2), lado) === 1);
  let cam = [G.dado.indexOf(1)], k = 0; for (; k < 200 && !N.hnValido(G, cam); k++) cam = N.hnPista(G, cam);
  bien(G && camino && G.dado.includes(1) && G.dado.includes(N2) && N.hnResolver(lado, G.dado, 3).length === 1 && N.hnValido(G, cam) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: un hilo que pasa por todo, una sola solución con ${G && G.dado.filter(Boolean).length} números y la pista lo termina (${ms} ms)`); }
console.log('— Minijuego del 5-5 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('hilonum'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniHiloNumeros.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.cam.length === 1 && G.dado[M.cam[0]] === 1, `abre en ${tA} ms con un tablero de ${n}×${n} y el hilo saliendo del 1`);
  const cel = Math.min(40, 290 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = N.hnVecinos(M.cam[0], n).find(j => N.hnPuede(G, M.cam, j));
  on.pointerdown(pt(libre)); on.pointerup(); bien(M.cam.length === 2 && M.cam[1] === libre, 'tocar una vecina alarga el hilo');
  on.pointerdown(pt(M.cam[0])); on.pointerup(); bien(M.cam.length === 1, 'tocar una casilla del hilo lo corta ahí');
  const lejos = [...Array(n * n).keys()].find(j => N.hnDist(j, M.cam[0], n) > 2 && !G.dado[j]); on.pointerdown(pt(lejos)); on.pointerup(); bien(M.cam.length === 1 && msgs.at(-1) !== '', 'una casilla lejos no se puede y avisa');
  M.reiniciar(); const sigs = [2, 3, 4].map(k => G.sol.indexOf(k)); on.pointerdown(pt(M.cam[0])); sigs.forEach(j => on.pointermove(pt(j))); on.pointerup();
  bien(M.cam.length === 4, 'arrastrar el dedo alarga el hilo casilla por casilla');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.hnValido(G, M.cam), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown && !on.pointermove && !on.pointerup, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-5 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

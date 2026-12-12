// EL COLLAR DE PERLAS (minijuego nuevo del 5-11): prueba las perlas (la blanca: derecho y gira antes o después; la negra: gira y
// sigue derecho a los dos lados), que el collar sea uno solo, que el generador da tableros de una sola solución, que la pista quita
// lo que sobra y cose lo que falta, y abre el minijuego del 5-11 con un Phaser de mentira: arrastrar cose y descose, tocar el borde
// entre dos casillas, el aviso de más de dos hilos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_perlas_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// PERLAS-INICIO'), src.indexOf('// PERLAS-FIN'));
const i0 = src.indexOf('  // EL COLLAR DE PERLAS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i511 = src.indexOf('const LEVEL_TEJIDO5_11'), nivel = src.slice(i511, src.indexOf('\nconst ', i511 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, perForma, perPerla, perResolver, perBorde, perUnSolo, perGenerar, perEstado, perValido, perPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 4×4: el collar por el borde de las 12 casillas de afuera
const n = 4, S = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]), { H, Vt } = N.perBorde(S, n);
bien(N.perUnSolo(H, Vt, n) && N.perForma(H, Vt, n, 0) === 'giro' && N.perForma(H, Vt, n, 1) === 'recto' && N.perForma(H, Vt, n, 5) === 'nada', 'el borde de los cuadritos es un solo collar: gira en las esquinas y va derecho en los lados');
const P = new Array(16).fill(0); P[1] = 1; bien(N.perPerla(H, Vt, n, P, 1) === true, 'perla blanca: pasa derecho y gira en la casilla de al lado');
const P2 = new Array(16).fill(0); P2[0] = 2; bien(N.perPerla(H, Vt, n, P2, 0) === true, 'perla negra: gira y sigue derecho a los dos lados');
// collar chico de 2×2 casillas en la esquina: la negra en una esquina ya no sigue derecho
const c2 = N.perBorde(new Set([0]), n); bien(N.perPerla(c2.H, c2.Vt, n, P2, 0) === false, 'si después de la negra el collar gira enseguida, no se cumple');
const P3 = new Array(16).fill(0); P3[1] = 1; const H3 = [...H]; bien(N.perPerla(H, Vt, n, P3, 1) === true && N.perPerla(c2.H, c2.Vt, n, P3, 1) === false, 'una blanca no puede estar donde el collar gira');
const G4 = { n, perlas: [2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2], sol: { H, Vt } };
const S4 = N.perResolver(G4, 3); bien(S4.length === 1 && S4[0].H.join() === H.join() && S4[0].Vt.join() === Vt.join(), 'cuatro perlas negras en las esquinas dan un solo collar', S4.length);
const H5 = [...H]; H5[5] = 1; bien(N.perEstado(G4, H5, Vt).raras.size === 0 && N.perEstado(G4, (() => { const h = [...H]; h[4] = 1; return h; })(), Vt).raras.has(4), 'una casilla con tres hilos se marca');
bien(N.perValido(G4, H, Vt) && JSON.stringify(N.perPista(G4, H5, Vt)) === '{"tipo":"H","i":5,"v":0}', 'se gana con el collar justo y la pista quita primero lo que sobra');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 61], [6, 61], [6, 62], [6, 63], [6, 64]]) {
  const t0 = Date.now(), G = N.perGenerar({ lado, semilla }), ms = Date.now() - t0, Sg = G && N.perResolver(G, 3);
  bien(G && N.perUnSolo(G.sol.H, G.sol.Vt, lado) && Sg.length === 1 && Sg[0].H.join() === G.sol.H.join() && Sg[0].Vt.join() === G.sol.Vt.join() && G.perlas.every((p, i) => !p || N.perPerla(G.sol.H, G.sol.Vt, lado, G.perlas, i) === true) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: un solo collar que cumple sus ${G && G.perlas.filter(Boolean).length} perlas y una sola solución (${ms} ms)`); }
console.log('— Minijuego del 5-11 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('perlas'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniPerlas.call(escena, M); const tA = Date.now() - t0, G = M.G, m = G.n;
  bien(tA < 1500 && m === A.lado && M.H.every(v => !v) && M.Vt.every(v => !v), `abre en ${tA} ms con un tablero de ${m}×${m} y ${G.perlas.filter(Boolean).length} perlas`);
  const cel = Math.min(44, 280 / m), x0 = 180 - m * cel / 2, y0 = 290 - m * cel / 2, pt = i => ({ x: x0 + (i % m + 0.5) * cel, y: y0 + (Math.floor(i / m) + 0.5) * cel });
  on.pointerdown(pt(0)); on.pointermove(pt(1)); on.pointermove(pt(2)); on.pointerup(); bien(M.H[0] === 1 && M.H[1] === 1, 'arrastrar el dedo cose el hilo casilla por casilla');
  on.pointerdown(pt(2)); on.pointermove(pt(1)); on.pointerup(); bien(M.H[1] === 0 && M.H[0] === 1, 'arrastrar por un hilo ya cosido lo descose');
  on.pointerdown({ x: x0 + cel, y: y0 + cel * 1.5 }); on.pointerup(); bien(M.H[m] === 1, 'tocar el borde entre dos casillas cose el hilo');
  M.hilo(1, 1 + m, 1); M.hilo(1, 2, 1); bien(msgs.at(-1) === 'Una casilla no puede tener más de dos hilos', 'avisa cuando una casilla tiene tres hilos');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 300 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.perValido(G, M.H, M.Vt), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown && !on.pointermove && !on.pointerup, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-11 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

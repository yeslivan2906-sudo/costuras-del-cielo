// LOS RETAZOS DE LA COLCHA (minijuego nuevo del 4-7): prueba las reglas (retazo con un solo número y de su tamaño, sin encimarse,
// cubriendo la colcha), que el generador da tableros de una sola solución y que la pista los termina quitando retazos mal
// cortados, y abre el minijuego del 4-7 con un Phaser de mentira: arrastrar para cortar, tocar para quitar, los avisos y ganarlo
// con la pista. No dibuja nada. Uso: node herramientas/pruebas/minijuego_retazos_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// RETAZOS-INICIO'), src.indexOf('// RETAZOS-FIN'));
const metodo = src.slice(src.indexOf('  // LOS RETAZOS DE LA COLCHA (nuevo'), src.indexOf('  // LOS PARCHES REPETIDOS (nuevo'));
const i47 = src.indexOf('const LEVEL_FISURA4_7'), nivel = src.slice(i47, src.indexOf('\nconst ', i47 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, ARTE4 = 'a/acertijos4/', TELA_C = 'a/acertijos4/casilla_lino', letraCrema = (M, t) => t, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, retCeldas, retIgual, retEncima, retOpciones, retCuenta, retGenerar, retEstado, retValido, retPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(JSON.stringify(N.retCeldas(4, { f: 1, c: 1, alto: 2, ancho: 2 })) === '[5,6,9,10]', 'un retazo de 2×2 tiene sus cuatro casillas');
bien(N.retEncima({ f: 0, c: 0, alto: 2, ancho: 2 }, { f: 1, c: 1, alto: 1, ancho: 3 }) && !N.retEncima({ f: 0, c: 0, alto: 2, ancho: 2 }, { f: 0, c: 2, alto: 2, ancho: 2 }), 'se encima lo que comparte casillas; lo que solo se toca no');
// 3×3: un 3 arriba (fila 0), un 6 abajo (filas 1 y 2)
const G3 = { n: 3, P: [{ i: 1, k: 3 }, { i: 7, k: 6 }] };
bien(N.retCuenta(G3, 3) === 1, 'un 3 en la fila de arriba y un 6 abajo se cortan de una sola forma');
bien(N.retValido(G3, [{ f: 0, c: 0, alto: 1, ancho: 3 }, { f: 1, c: 0, alto: 2, ancho: 3 }]), 'cortado así está resuelto');
const e = N.retEstado(G3, [{ f: 0, c: 0, alto: 2, ancho: 1 }, { f: 0, c: 1, alto: 3, ancho: 1 }]);
bien(e.mal.size === 2, 'un retazo sin número y otro con dos números se marcan', [...e.mal]);
bien(!N.retValido(G3, [{ f: 0, c: 0, alto: 1, ancho: 3 }]), 'sin cubrir toda la colcha no está resuelto');
console.log('— Generador y pista —');
for (const [lado, mayor, semilla] of [[5, 6, 41], [6, 8, 47], [7, 9, 47], [7, 10, 48], [8, 10, 47], [8, 12, 48]]) {
  const t0 = Date.now(), G = N.retGenerar({ lado, mayor, semilla }), ms = Date.now() - t0;
  const R = [{ f: 0, c: 0, alto: 1, ancho: 1 }, { f: lado - 1, c: lado - 2, alto: 1, ancho: 2 }].filter(r => G && !G.sol.some(s => N.retIgual(s, r))); let quitados = 0, k = 0;
  for (; G && k < 200 && !N.retValido(G, R); k++) { const r = N.retPista(G, R); if (!r) break; if (r.quitar != null) { R.splice(r.quitar, 1); quitados++; } else R.push(r.poner); }
  bien(G && N.retCuenta(G, 3) === 1 && N.retValido(G, G.sol) && N.retValido(G, R) && G.P.reduce((s, p) => s + p.k, 0) === lado * lado && ms < 1500,
    `${lado}×${lado} con retazos de hasta ${mayor}, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.P.length} retazos, ${G && G.intentos} intentos, ${ms} ms, ${quitados} quitados)`); }
console.log('— Minijuego del 4-7 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('retazos'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniRetazos.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con una colcha de ${n}×${n} y ${G.P.length} números`);
  const cel = Math.min(40, 280 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel, isDown: true });
  const r0 = G.sol[0], a = r0.f * n + r0.c, b = (r0.f + r0.alto - 1) * n + r0.c + r0.ancho - 1;
  on.pointerdown(pt(a)); on.pointermove(pt(b)); bien(M.arr && M.arr.alto === r0.alto && M.arr.ancho === r0.ancho, 'arrastrar dibuja el retazo que se va a cortar');
  on.pointerup(pt(b)); bien(M.R.length === 1 && N.retIgual(M.R[0], r0) && !M.arr, 'al soltar se corta el retazo');
  on.pointerdown(pt(a)); on.pointerup(pt(a)); bien(M.R.length === 0, 'tocar un retazo cortado lo quita');
  // un retazo con dos números
  const p0 = G.P[0], p1 = G.P.find(p => p !== p0);
  M.soltar(p0.i, p1.i); bien(/un solo número/.test(msgs.at(-1)) && retMal(), 'un retazo con dos números avisa y queda marcado');
  function retMal() { return N.retEstado(G, M.R).mal.size === 1; }
  M.reiniciar(); M.soltar(0, n * n - 1); M.cortar({ ...r0 }); bien(M.R.length === 1 && N.retIgual(M.R[0], r0), 'cortar encima quita los retazos de abajo');
  const vacia = [...Array(n * n).keys()].find(i => !G.P.some(p => p.i === i) && !N.retCeldas(n, r0).includes(i));
  M.soltar(vacia, vacia); bien(/ningún número/.test(msgs.at(-1)), 'un retazo sin número avisa');
  const pk = G.P.find(p => p.k > 1 && !N.retCeldas(n, r0).includes(p.i));
  if (pk) { M.cortar({ f: Math.floor(pk.i / n), c: pk.i % n, alto: 1, ancho: 1 }); bien(msgs.at(-1) === `Ese retazo debe tener ${pk.k} casillas`, 'un retazo de otro tamaño dice cuántas casillas lleva'); }
  M.reiniciar(); bien(M.R.length === 0, 'empezar de nuevo quita todos los retazos');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); M.cortar({ f: 0, c: 0, alto: 1, ancho: 1 }); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.retValido(G, M.R), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown && !on.pointermove && !on.pointerup, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-7 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

// LOS DEDALES DEL CARRETE (minijuego nuevo del 4-5): prueba las reglas (dedal pegado a su carrete, dedales que no se tocan,
// cuentas de filas y columnas), que el generador da tableros de una sola solución, que la pista los termina y quita dedales
// mal puestos, y abre el minijuego del 4-5 con un Phaser de mentira: poner, marcar y quitar con el dedo, los avisos y ganarlo
// con la pista. No dibuja nada. Uso: node herramientas/pruebas/minijuego_dedales_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// DEDALES-INICIO'), src.indexOf('// DEDALES-FIN'));
const metodo = src.slice(src.indexOf('  // LOS DEDALES DEL CARRETE (nuevo'), src.indexOf('  // LOS HILOS ENTRE ISLAS (nuevo'));
const i45 = src.indexOf('const LEVEL_FISURA4_5'), nivel = src.slice(i45, src.indexOf('\nconst ', i45 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, dedVec4, dedToca, dedEmparejar, dedCuenta, dedGenerar, dedEstado, dedValido, dedPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.dedToca(0, 5, 4) && !N.dedToca(0, 2, 4) && N.dedVec4(5, 4).length === 4, 'en diagonal se tocan; a dos casillas no');
// 4×4: carretes en 1 y 11; dedales en 0 y 15
const G4 = { n: 4, C: [1, 11], fil: [1, 0, 0, 1], col: [1, 0, 0, 1], sol: new Set([0, 15]) };
bien(N.dedValido(G4, new Set([0, 15])), 'cada carrete con su dedal pegado y las cuentas justas: resuelto');
bien(!N.dedEmparejar(4, [1, 11], new Set([0, 2])), 'dos dedales junto al mismo carrete no sirven para el otro');
bien(N.dedEstado(G4, new Set([0, 5])).toca.size === 2, 'dos dedales en diagonal se marcan');
bien(N.dedEstado(G4, new Set([10 - 10 + 8])).suelto.size === 1, 'un dedal lejos de todo carrete se marca');
console.log('— Generador y pista —');
for (const [lado, carretes, semilla] of [[5, 5, 41], [6, 7, 45], [7, 9, 46], [7, 10, 47], [8, 12, 48]]) {
  const t0 = Date.now(), G = N.dedGenerar({ lado, carretes, semilla }), ms = Date.now() - t0;
  const B = new Set(G ? [...Array(lado * lado).keys()].filter(i => !G.sol.has(i) && !G.C.includes(i)).slice(0, 2) : []); let quitados = 0, k = 0;
  for (; G && k < 100 && !N.dedValido(G, B); k++) { const r = N.dedPista(G, B); if (!r) break; if (r.quitar != null) { B.delete(r.quitar); quitados++; } else B.add(r.poner); }
  bien(G && G.C.length === carretes && N.dedCuenta(G, 3) === 1 && N.dedValido(G, G.sol) && N.dedValido(G, B) && quitados === 2 && ms < 1500,
    `${lado}×${lado} con ${carretes} carretes, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 4-5 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('dedales'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniDedales.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && G.C.length === A.carretes, `abre en ${tA} ms con un ${n}×${n} y ${G.C.length} carretes`);
  const cel = Math.min(40, 270 / (n + 1)), x0 = 180 - (n - 1) * cel / 2, y0 = 300 - (n - 1) * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const junto = [...G.sol][0], car = G.C[0];
  on.pointerdown(pt(junto)); bien(M.dedales.has(junto), 'un toque pone un dedal');
  on.pointerdown(pt(junto)); bien(!M.dedales.has(junto) && M.marcas.has(junto), 'otro lo cambia por un puntito');
  on.pointerdown(pt(junto)); bien(!M.marcas.has(junto), 'y otro lo quita');
  on.pointerdown(pt(car)); bien(!M.dedales.has(car), 'sobre un carrete no se pone dedal');
  const lejos = [...Array(n * n).keys()].find(i => !G.C.includes(i) && !N.dedVec4(i, n).some(j => G.C.includes(j)));
  if (lejos != null) { on.pointerdown(pt(lejos)); bien(/pegado a un carrete/.test(msgs.at(-1)), 'un dedal lejos de los carretes avisa'); on.pointerdown(pt(lejos)); on.pointerdown(pt(lejos)); }
  M.reiniciar(); bien(M.dedales.size === 0, 'empezar de nuevo lo vacía');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.dedValido(G, M.dedales), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-5 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

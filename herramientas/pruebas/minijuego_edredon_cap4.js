// LOS BOTONES DEL EDREDÓN (minijuego nuevo del 4-3): prueba las reglas (un botón por fila, columna y retazo, sin tocarse),
// que el generador da edredones con una sola solución, que la pista los termina y quita botones mal puestos, y abre el
// minijuego del 4-3 con un Phaser de mentira: coser, marcar y quitar con el dedo, el aviso de choque y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_edredon_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// EDREDON-INICIO'), src.indexOf('// EDREDON-FIN'));
const metodo = src.slice(src.indexOf('  // LOS BOTONES DEL EDREDÓN (nuevo'), src.indexOf('  // LAS TORRES DE CARRETES (nuevo'));
const i43 = src.indexOf('const LEVEL_FISURA4_3'), nivel = src.slice(i43, src.indexOf('\nconst ', i43 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, ARTE4 = 'a/acertijos4/', TELA_C = 'a/acertijos4/casilla_lino', letraCrema = (M, t) => t, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, edrCuenta, edrGenerar, edrEstado, edrValido, edrPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 4×4 en dos franjas: no tiene solución con 4 retazos distintos; con retazos por fila sí
const R4 = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3], G4 = { n: 4, R: R4, sol: [1, 3, 0, 2] };
bien(N.edrCuenta(4, R4, 5) === 2, 'con un retazo por fila, un 4×4 tiene justo 2 formas (1-3-0-2 y 2-0-3-1)');
bien(N.edrValido(G4, new Set([1, 7, 8, 14])), 'botones en filas, columnas y retazos distintos, sin tocarse: resuelto');
bien(N.edrEstado(G4, new Set([1, 6])).choque.size === 2, 'dos botones en diagonal se tocan');
bien(N.edrEstado(G4, new Set([1, 13])).choque.size === 2, 'dos botones en la misma columna chocan');
bien(!N.edrValido(G4, new Set([1, 7, 8])), 'con un botón de menos no está resuelto');
console.log('— Generador y pista —');
for (const [lado, semilla] of [[5, 41], [6, 43], [6, 44], [7, 45], [8, 46]]) {
  const t0 = Date.now(), G = N.edrGenerar({ lado, semilla }), ms = Date.now() - t0;
  const retazos = G && new Set(G.R).size === lado, unica = G && N.edrCuenta(lado, G.R, 3) === 1, solOk = G && N.edrValido(G, new Set(G.sol.map((c, f) => f * lado + c)));
  const B = new Set(G ? [...G.R.keys()].filter(i => G.sol[Math.floor(i / lado)] !== i % lado).slice(0, 2) : []); let quitados = 0, k = 0;
  for (; G && k < 100 && !N.edrValido(G, B); k++) { const r = N.edrPista(G, B); if (!r) break; if (r.quitar != null) { B.delete(r.quitar); quitados++; } else B.add(r.poner); }
  bien(retazos && unica && solOk && N.edrValido(G, B) && quitados === 2 && ms < 1500, `${lado}×${lado}, semilla ${semilla}: ${lado} retazos, una sola solución y la pista lo termina (quita 2 mal puestos, ${G && G.intentos} intentos, ${ms} ms)`); }
console.log('— Minijuego del 4-3 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('edredon'), on = {}, pend = [], escena = { L: { kit: 'kit_4_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniEdredon.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && M.botones.size === 0, `abre en ${tA} ms con un edredón de ${n}×${n} y ${new Set(G.R).size} retazos`);
  const cel = Math.min(40, 268 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  on.pointerdown(pt(0)); bien(M.botones.has(0), 'un toque cose un botón');
  on.pointerdown(pt(0)); bien(!M.botones.has(0) && M.marcas.has(0), 'otro toque lo cambia por una crucecita');
  on.pointerdown(pt(0)); bien(!M.botones.has(0) && !M.marcas.has(0), 'y otro la quita');
  on.pointerdown(pt(0)); on.pointerdown(pt(n + 1)); bien(/se tocan/.test(msgs.at(-1)), 'dos botones que se tocan avisan');
  on.pointerdown({ x: x0 - 30, y: y0 - 30 }); bien(M.botones.size === 2, 'tocar fuera no hace nada');
  M.reiniciar(); bien(M.botones.size === 0 && M.marcas.size === 0, 'empezar de nuevo lo vacía');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); on.pointerdown(pt(0)); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.edrValido(G, M.botones), `la pista lo gana aunque haya un botón mal puesto (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-3 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

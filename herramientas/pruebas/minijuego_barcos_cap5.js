// LOS BARQUITOS DE PAPEL (minijuego nuevo del 5-2): prueba las reglas (barquitos que no se tocan, rectos y no más largos que
// el mayor de la flota, cuentas de filas y columnas), que el generador da estanques de una sola solución, que la pista los
// termina y quita barcos mal puestos, y abre el minijuego del 5-2 con un Phaser de mentira: poner barco, agua y borrar con el
// dedo, que las casillas que ya vienen a la vista no se tocan, los avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_barcos_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// BARCOS-INICIO'), src.indexOf('// BARCOS-FIN'));
const i0 = src.indexOf('  // LOS BARQUITOS DE PAPEL (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i52 = src.indexOf('const LEVEL_TEJIDO5_2'), nivel = src.slice(i52, src.indexOf('\nconst ', i52 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, barToca, barCeldas, barResolver, barGenerar, barEstado, barValido, barPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.barToca(0, 5, 4) && N.barToca(0, 1, 4) && !N.barToca(0, 2, 4), 'en diagonal y al lado se tocan; a dos casillas no');
bien(JSON.stringify(N.barCeldas(4, 1, 3, false)) === '[1,2,3]' && JSON.stringify(N.barCeldas(4, 1, 3, true)) === '[1,5,9]' && N.barCeldas(4, 2, 3, false) === null, 'un barco de 3 de lado y de pie; si se sale del estanque no cabe');
const G4 = { n: 4, flota: [2, 1], fil: [2, 0, 0, 1], col: [1, 1, 0, 1], agua: new Set(), barco: new Set(), sol: new Set([0, 1, 15]) };
bien(N.barResolver(G4, 3).length >= 1 && N.barValido(G4, new Set([0, 1, 15])), 'una flota bien puesta resuelve el estanque');
bien(N.barEstado(G4, new Set([0, 5])).toca.size === 2, 'dos barcos en diagonal se marcan');
bien(N.barEstado(G4, new Set([0, 1, 2])).largo.size === 3, 'un barco más largo que el mayor de la flota se marca');
bien(N.barEstado(G4, new Set([0, 1, 4])).largo.size === 3, 'un barco torcido se marca');
const e = N.barEstado(G4, new Set([0, 1, 2, 3])); bien(e.F[0] === 4 && e.K[3] === 1, 'cuenta los trocitos de cada fila y columna');
console.log('— Generador y pista —');
for (const [lado, flota, semilla] of [[6, [3, 2, 2, 1, 1, 1], 52], [7, [4, 3, 2, 2, 1, 1, 1], 52], [7, [4, 3, 2, 2, 1, 1, 1], 53], [8, [4, 3, 3, 2, 2, 2, 1, 1, 1, 1], 52]]) {
  const t0 = Date.now(), G = N.barGenerar({ lado, flota, semilla }), ms = Date.now() - t0;
  const B = new Set(G ? [...Array(lado * lado).keys()].filter(i => !G.sol.has(i) && !G.agua.has(i)).slice(0, 2) : []); G && G.barco.forEach(i => B.add(i)); let quitados = 0, k = 0;
  for (; G && k < 100 && !N.barValido(G, B); k++) { const r = N.barPista(G, B); if (!r) break; if (r.quitar != null) { B.delete(r.quitar); quitados++; } else B.add(r.poner); }
  const total = flota.reduce((a, b) => a + b, 0);
  bien(G && N.barResolver(G, 3).length === 1 && G.sol.size === total && N.barValido(G, B) && quitados === 2 && ms < 2000,
    `${lado}×${lado}, ${flota.length} barquitos, semilla ${semilla}: una sola solución y la pista lo termina (${G && G.agua.size + G.barco.size} casillas a la vista, ${ms} ms)`); }
console.log('— Minijuego del 5-2 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('barcos'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniBarcos.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado && G.flota.length === A.flota.length, `abre en ${tA} ms con un estanque de ${n}×${n} y ${G.flota.length} barquitos`);
  const cel = Math.min(38, 262 / n), x0 = 192 - n * cel / 2, y0 = 286 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = [...G.sol].find(i => !G.barco.has(i));
  on.pointerdown(pt(libre)); bien(M.barcos.has(libre), 'un toque pone un trocito de barco');
  on.pointerdown(pt(libre)); bien(!M.barcos.has(libre) && M.agua.has(libre), 'otro lo cambia por agua');
  on.pointerdown(pt(libre)); bien(!M.agua.has(libre), 'y otro lo borra');
  const vista = [...G.agua, ...G.barco][0];
  if (vista != null) { on.pointerdown(pt(vista)); bien(!M.barcos.has(vista) && !M.agua.has(vista), 'las casillas que ya vienen a la vista no cambian'); }
  const vacias = [...Array(n * n).keys()].filter(i => !G.agua.has(i) && !G.barco.has(i)), par = vacias.find(i => i % n < n - 1 && Math.floor(i / n) < n - 1 && vacias.includes(i + n + 1) && !G.barco.has(i + 1) && !G.barco.has(i + n));
  M.reiniciar(); on.pointerdown(pt(par)); on.pointerdown(pt(par + n + 1)); bien(/se tocan/.test(msgs.at(-1)), 'dos barquitos en diagonal avisan');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.barValido(G, new Set([...M.barcos, ...G.barco])), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-2 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

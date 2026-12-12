// LOS BOTONES EN PAREJA (minijuego nuevo del 5-4): prueba las reglas (2 botones por retazo, cada botón pegado de lado a uno
// solo), que el generador da colchas de una sola solución, que la pista las termina y quita botones mal puestos, y abre el
// minijuego del 5-4 con un Phaser de mentira: coser, marcar y quitar con el dedo, las casillas que ya vienen a la vista, los
// avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_pares_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// PARES-INICIO'), src.indexOf('// PARES-FIN'));
const i0 = src.indexOf('  // LOS BOTONES EN PAREJA (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i54 = src.indexOf('const LEVEL_TEJIDO5_4'), nivel = src.slice(i54, src.indexOf('\nconst ', i54 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, prjVecinos, prjResolver, prjGenerar, prjEstado, prjValido, prjPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.prjVecinos(0, 4).sort().join() === '1,4' && N.prjVecinos(5, 4).length === 4, 'los vecinos son los de lado, no en diagonal');
// 4×4 con dos retazos (mitad izquierda y mitad derecha): una pareja de pie en cada retazo
const G4 = { n: 4, R: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1], nr: 2, fijo: new Map(), sol: new Set([0, 4, 11, 15]) };
bien(N.prjValido(G4, new Set([0, 4, 11, 15])), 'dos parejas, 2 botones en cada retazo: resuelto');
bien(N.prjEstado(G4, new Set([0, 1, 4])).mal.has(0), 'un botón con dos vecinos con botón se marca');
bien(N.prjEstado(G4, new Set([0, 1, 4, 5])).mal.size === 4, 'tres o más botones en un retazo se marcan');
bien(N.prjResolver(G4, 9).length > 1, 'una colcha con pocos retazos tiene varias formas (el generador no la daría)');
console.log('— Generador y pista —');
for (const [lado, semilla] of [[6, 54], [6, 55], [7, 55], [7, 56]]) {
  const t0 = Date.now(), G = N.prjGenerar({ lado, semilla }), ms = Date.now() - t0;
  const fij = G ? [...G.fijo].filter(([, v]) => v).map(([i]) => i) : [];
  const B = new Set([...fij, ...(G ? [...Array(lado * lado).keys()].filter(i => !G.sol.has(i) && !G.fijo.has(i)).slice(0, 2) : [])]); let quitados = 0, k = 0;
  for (; G && k < 100 && !N.prjValido(G, B); k++) { const r = N.prjPista(G, B); if (!r) break; if (r.quitar != null) { B.delete(r.quitar); quitados++; } else B.add(r.poner); }
  const parejas = G && [...G.sol].every(i => N.prjVecinos(i, lado).filter(j => G.sol.has(j)).length === 1), dos = G && Array.from({ length: G.nr }, (_, r) => [...G.sol].filter(i => G.R[i] === r).length).every(v => v === 2);
  bien(G && parejas && dos && N.prjResolver(G, 3).length === 1 && N.prjValido(G, B) && quitados === 2 && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: parejas, 2 por retazo, una sola solución y la pista lo termina (${G && G.nr} retazos, ${G && G.fijo.size} casillas a la vista, ${ms} ms)`); }
console.log('— Minijuego del 5-4 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('pares'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniPares.call(escena, M); const tA = Date.now() - t0, G = M.G, n = G.n;
  bien(tA < 1500 && n === A.lado, `abre en ${tA} ms con una colcha de ${n}×${n} y ${G.nr} retazos`);
  const cel = Math.min(40, 290 / n), x0 = 180 - n * cel / 2, y0 = 300 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  const libre = [...G.sol].find(i => !G.fijo.has(i));
  on.pointerdown(pt(libre)); bien(M.botones.has(libre), 'un toque cose un botón');
  on.pointerdown(pt(libre)); bien(!M.botones.has(libre) && M.marcas.has(libre), 'otro lo cambia por un puntito');
  on.pointerdown(pt(libre)); bien(!M.marcas.has(libre), 'y otro lo quita');
  const vista = [...G.fijo.keys()][0]; if (vista != null) { on.pointerdown(pt(vista)); bien(!M.botones.has(vista) && !M.marcas.has(vista), 'las casillas que ya vienen a la vista no cambian'); }
  M.reiniciar(); const tres = [...Array(n * n).keys()].find(i => i % n < n - 2 && ![i, i + 1, i + 2].some(j => G.fijo.has(j)));
  [tres, tres + 1, tres + 2].forEach(i => on.pointerdown(pt(i))); bien(/uno solo|2 botones/.test(msgs.at(-1)), 'tres botones seguidos avisan');
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 100 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto, `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-4 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

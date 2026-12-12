// LOS BOTONES BLANCOS Y NEGROS (minijuego nuevo del 5-12): prueba las reglas (los negros unidos, los blancos unidos y nunca cuatro
// del mismo color en un cuadrito), que el generador da tableros de una sola solución, que la pista corrige lo que está mal y cose
// lo que falta, y abre el minijuego del 5-12 con un Phaser de mentira: tocar cambia el botón, los botones dados no se tocan, los
// avisos y ganarlo con la pista.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_byn_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const arte = src.slice(src.indexOf('// ARTEMINI-INICIO'), src.indexOf('// ARTEMINI-FIN'));   // las imágenes de Yesli (assets/acertijos5)
const puro = src.slice(src.indexOf('// BYN-INICIO'), src.indexOf('// BYN-FIN'));
const i0 = src.indexOf('  // LOS BOTONES BLANCOS Y NEGROS (nuevo'), metodo = src.slice(i0, src.indexOf('\n  }\n', i0) + 4);
const i512 = src.indexOf('const LEVEL_TEJIDO5_12'), nivel = src.slice(i512, src.indexOf('\nconst ', i512 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${arte}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, bynUnidos, bynCuadros, bynResolver, bynGenerar, bynEstado, bynValido, bynPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
// 3×3: negros en la fila de arriba y la columna del medio (una T), blancos alrededor
const n = 3, T = [1, 1, 1, 2, 1, 2, 2, 2, 2];
bien(N.bynUnidos(T, n, 1) && !N.bynUnidos([1, 2, 1, 2, 2, 2, 2, 2, 2], n, 1), 'los negros unidos se aceptan y dos negros separados por blancos no');
bien(N.bynUnidos([1, 0, 0, 2, 2, 0, 0, 0, 1], n, 1), 'si quedan casillas vacías por donde unirse, todavía se aceptan');
bien(N.bynCuadros([1, 1, 2, 1, 1, 2, 2, 2, 2], n).length === 1 && !N.bynCuadros(T, n).length, 'cuatro negros en un cuadrito se descubren');
const E = N.bynEstado({ n }, [1, 1, 2, 1, 1, 2, 2, 2, 2]); bien(E.malas.size === 4 && E.malas.has(0) && E.malas.has(4), 'el cuadrito de cuatro se marca en rojo', [...E.malas]);
bien(JSON.stringify(N.bynEstado({ n }, [1, 2, 1, 2, 2, 2, 2, 2, 2]).partidos) === '[1]', 'avisa cuando los negros ya no pueden quedar unidos');
const G3 = { n, dado: [1, 0, 1, 0, 0, 0, 0, 0, 2], sol: T };
const S3 = N.bynResolver(G3, 99); bien(S3.length >= 1 && S3.some(s => s.join() === T.join()), 'el resolvedor encuentra la T entre las soluciones', S3.length);
bien(N.bynValido(G3, T) && JSON.stringify(N.bynPista(G3, [2, 0, 1, 0, 0, 0, 0, 0, 2])) === '{"casilla":0,"v":1}', 'se gana con la solución y la pista corrige primero lo que está mal');
console.log('— Generador —');
for (const [lado, semilla] of [[5, 61], [6, 61], [6, 62], [7, 63], [7, 64]]) {
  const t0 = Date.now(), G = N.bynGenerar({ lado, semilla }), ms = Date.now() - t0, Sg = G && N.bynResolver(G, 3);
  bien(G && Sg.length === 1 && Sg[0].join() === G.sol.join() && !N.bynCuadros(G.sol, lado).length && N.bynUnidos(G.sol, lado, 1) && N.bynUnidos(G.sol, lado, 2) && G.sol.every(b => b) && G.dado.every((b, i) => !b || b === G.sol[i]) && ms < 2000,
    `${lado}×${lado}, semilla ${semilla}: cumple las reglas, ${G && G.dado.filter(Boolean).length} botones dados y una sola solución (${ms} ms)`); }
console.log('— Minijuego del 5-12 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('byn'), on = {}, pend = [], escena = { L: { kit: 'kit_5_1' }, add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const msgs = []; const msg = proxy(); msg.setText = t => { msgs.push(t); return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
  const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => msgs.push(t) };
  const t0 = Date.now(); N.obj.miniBlancoNegro.call(escena, M); const tA = Date.now() - t0, G = M.G, m = G.n;
  bien(tA < 1500 && m === A.lado && M.B.join() === G.dado.join(), `abre en ${tA} ms con un tablero de ${m}×${m} y ${G.dado.filter(Boolean).length} botones dados`);
  const cel = Math.min(42, 280 / m), x0 = 180 - m * cel / 2, y0 = 290 - m * cel / 2, pt = i => ({ x: x0 + (i % m + 0.5) * cel, y: y0 + (Math.floor(i / m) + 0.5) * cel });
  const libre = G.dado.findIndex(b => !b), fijo = G.dado.findIndex(b => b);
  on.pointerdown(pt(libre)); const a = M.B[libre]; on.pointerdown(pt(libre)); const b = M.B[libre]; on.pointerdown(pt(libre));
  bien(a === 1 && b === 2 && M.B[libre] === 0, 'un toque cose un botón negro, otro lo cambia a blanco y otro lo quita');
  on.pointerdown(pt(fijo)); bien(M.B[fijo] === G.dado[fijo], 'los botones que ya vienen cosidos no se cambian');
  on.pointerdown({ x: x0 - 30, y: y0 - 30 }); bien(M.B.join() === G.dado.join(), 'tocar fuera del tablero no hace nada');
  // cuatro del mismo color: busca un cuadrito con casillas libres que se puedan pintar igual
  let q = -1; for (let r = 0; r < m - 1 && q < 0; r++) for (let c = 0; c < m - 1; c++) { const i = r * m + c, cs = [i, i + 1, i + m, i + m + 1]; const col = cs.map(j => G.dado[j]).filter(Boolean); if (new Set(col).size <= 1) { q = i; break; } }
  if (q >= 0) { const k = G.dado[q] || G.dado[q + 1] || G.dado[q + m] || G.dado[q + m + 1] || 1; [q, q + 1, q + m, q + m + 1].forEach(j => M.tocar(j, k));
    bien(msgs.at(-1) === 'No pueden juntarse cuatro botones del mismo color en un cuadrito', 'avisa con cuatro del mismo color en un cuadrito'); }
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.ocupado = false; M.reiniciar(); let k = 0; for (; k < 300 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && N.bynValido(G, M.B), `la pista lo gana (vez ${vez}, ${k} pistas)`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 5-12 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

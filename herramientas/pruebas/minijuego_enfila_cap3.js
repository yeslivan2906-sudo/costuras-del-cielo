// LOS CARRETES EN FILA (minijuego nuevo del 3-11): prueba las reglas de juntar 3 o más en fila, caer y rellenar; que la pista
// junta la meta con jugadas de sobra en muchas partidas; y abre el minijuego del 3-11 con un Phaser de mentira: un cambio que
// no hace fila avisa y no gasta jugada, tocar y deslizar cambian carretes, quedarse sin jugadas avisa y empieza otra vez, y
// se gana dos veces con la pista. No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_enfila_cap3.js [index.html]
const telas = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8').split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// ENFILA-INICIO'), src.indexOf('// ENFILA-FIN'));
const metodo = src.slice(src.indexOf('  // LOS CARRETES EN FILA (nuevo'), src.indexOf('  // EL BORDADO DE UN TRAZO (nuevo'));
const i311 = src.indexOf('const LEVEL_RUINAS3_11'), nivel = src.slice(i311, src.indexOf('\nconst ', i311 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${telas}
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, tefFilas, tefCaer, tefJugar, tefMovidas, tefPista, tefNuevo, tefVecinos };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const _ = null;
console.log('— Reglas —');
bien(JSON.stringify(N.tefFilas([0, 0, 0, 1, 2, 1, 3, 4, 5], 3).sort()) === '[0,1,2]', 'tres iguales en una fila se van');
bien(JSON.stringify(N.tefFilas([0, 1, 2, 0, 3, 4, 0, 5, 1], 3).sort((a, b) => a - b)) === '[0,3,6]', 'tres iguales en una columna se van');
bien(JSON.stringify(N.tefFilas([0, 0, 0, 0, 1, 1, 2, 1, 2, 2, 1, 2, 1, 2, 1, 2], 4).sort((a, b) => a - b)) === '[0,1,2,3]', 'cuatro seguidos se van los cuatro');
bien(N.tefFilas([0, 0, 1, 1, 0, 0, 0, 1, 1], 3).length === 0, 'dos iguales no hacen fila');
const c = N.tefCaer([0, 1, 2, 3, 4, 5, 1, 2, 3], 3, [3, 4, 5], () => 0.99, 6);
bien(JSON.stringify(c.B) === '[5,5,5,0,1,2,1,2,3]' && JSON.stringify(c.caida) === '[1,1,1,1,1,1,0,0,0]', 'los de arriba caen y entran nuevos por arriba', c);
bien(!N.tefVecinos(3, 2, 3) && N.tefVecinos(3, 1, 4) && N.tefVecinos(3, 4, 5), 'vecinos: al lado o encima, sin saltar de una fila a otra');
const j0 = N.tefJugar([0, 1, 0, 1, 0, 1, 2, 3, 2], 3, 0, 1, () => 0.5, 6); bien(!j0.ok, 'un cambio que no hace fila no vale');
console.log('— La pista llega a la meta —');
for (const [n, col, meta, jug] of [[7, 6, 60, 22], [7, 6, 60, 16]]) { let gana = 0, peor = 0;
  for (let sd = 1; sd <= 200; sd++) { const rnd = N.rndSemilla(sd); let B = N.tefNuevo(n, col, rnd), junt = 0, k = 0;
    while (junt < meta && k < jug) { if (!N.tefMovidas(B, n).length) B = N.tefNuevo(n, col, rnd); const p = N.tefPista(B, n), r = N.tefJugar(B, n, p.a, p.b, rnd, col); B = r.B; junt += r.total; k++; }
    if (junt >= meta) { gana++; peor = Math.max(peor, k); } }
  bien(gana >= 196, `${n}×${n}, ${col} colores, ${meta} carretes en ${jug} jugadas: la pista gana ${gana} / 200, como mucho en ${peor}`); }
console.log('— Minijuego del 3-11 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('enfila'), on = {}, escena = { add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const fallos = [];
  const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
  escena.mini = M;
  const t0 = Date.now(); N.obj.miniEnFila.call(escena, M); const tA = Date.now() - t0, n = A.lado;
  bien(tA < 500 && !N.tefFilas(M.B, n).length && M.quedan === A.jugadas, `abre en ${tA} ms, sin filas hechas y con ${A.jugadas} jugadas`);
  // un cambio que no hace fila
  let malo = null; for (let i = 0; i < n * n && !malo; i++) { const j = i + 1; if (j % n && M.B[i] !== M.B[j] && !N.tefFilas((() => { const C = M.B.slice(); [C[i], C[j]] = [C[j], C[i]]; return C; })(), n).length) malo = [i, j]; }
  M.cambiar(malo[0], malo[1]); bien(fallos.some(f => f.includes('ninguna fila')) && M.quedan === A.jugadas, 'un cambio sin fila avisa y no gasta jugada');
  // tocar un carrete y luego su vecino; y deslizar el dedo
  const cel = Math.min(34, 232 / n), x0 = 180 - n * cel / 2, y0 = 322 - n * cel / 2, pt = i => ({ x: x0 + (i % n + 0.5) * cel, y: y0 + (Math.floor(i / n) + 0.5) * cel });
  let p = N.tefPista(M.B, n); on.pointerdown(pt(p.a)); on.pointerup(pt(p.a)); on.pointerdown(pt(p.b)); on.pointerup(pt(p.b));
  bien(M.quedan === A.jugadas - 1 && M.junt >= 3, 'tocar un carrete y luego su vecino los cambia y junta carretes', { junt: M.junt });
  p = N.tefPista(M.B, n); const d = p.b - p.a === 1 ? { x: cel * 0.8, y: 0 } : { x: 0, y: cel * 0.8 }, a0 = pt(p.a), j1 = M.junt;
  on.pointerdown(a0); on.pointerup({ x: a0.x + d.x, y: a0.y + d.y });
  bien(M.quedan === A.jugadas - 2 && M.junt > j1, 'deslizar el dedo hacia el vecino también cambia');
  // sin jugadas: avisa y empieza otra vez
  M.quedan = 1; p = N.tefPista(M.B, n); M.junt = 0; M.cambiar(p.a, p.b);
  bien(fallos.some(f => f.includes('Se acabaron')) && M.quedan === A.jugadas && M.junt === 0 && !M.ocupado, 'sin jugadas avisa y el tablero empieza otra vez');
  let k = 0; while (!M.resuelto && k < 200) { M.pista(); k++; }
  bien(M.resuelto && k <= A.jugadas, `la pista lo gana en ${k} jugadas`);
  M.resuelto = false; M.reiniciar(); k = 0; while (!M.resuelto && k < 200) { M.pista(); k++; }
  bien(exitos === 2, 'ganado 2 veces', exitos);
} catch (e) { mal++; console.log('ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
console.log(mal ? 'PROBLEMAS ' + mal : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

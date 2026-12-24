// LAS POLILLAS ESCONDIDAS (minijuego nuevo del 4-1): prueba que el generador da telas que se resuelven sin adivinar, que la
// pista las resuelve enteras y quita alfileres mal puestos, y abre el minijuego del 4-1 con un Phaser de mentira: destapar
// (con el claro en cadena), poner y quitar alfileres, perder hilos con una polilla, volver a tapar sin hilos y ganarlo con
// la pista. No dibuja nada en pantalla. Uso: node herramientas/pruebas/minijuego_polillas_cap4.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const nuevos = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const puro = src.slice(src.indexOf('// POLILLAS-INICIO'), src.indexOf('// POLILLAS-FIN'));
const metodo = src.slice(src.indexOf('  // LAS POLILLAS ESCONDIDAS (nuevo'), src.indexOf('  // LOS FAROLES DE LA FISURA (nuevo'));
const i41 = src.indexOf('const LEVEL_FISURA4_1'), nivel = src.slice(i41, src.indexOf('\nconst ', i41 + 10));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const N = new Function(`const arte4 = () => false, ARTE4 = 'a/acertijos4/', TELA_C = 'a/acertijos4/casilla_lino', vidasMini = (sc, M, info, t) => info.setText(t), letraCrema = (M, t) => t, s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){} };
${nuevos}
${puro}
const obj = { ${metodo.trim()} };
return { obj, rndSemilla, polVecinas, polAbrir, polDeducir, polGanada, polSeResuelve, polGenerar, polPista };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
console.log('— Reglas —');
bien(N.polVecinas(0, 4, 4).sort().join() === '1,4,5' && N.polVecinas(5, 4, 4).length === 8, 'una esquina tiene 3 vecinas y una casilla de en medio, 8');
// tela de 3×3 con una polilla en la esquina 8: desde la 0 se abre todo menos ella
const G3 = { w: 3, h: 3, n: 1, P: [0, 0, 0, 0, 0, 0, 0, 0, 1].map(Boolean), inicio: 0 }; G3.num = G3.P.map((p, i) => N.polVecinas(i, 3, 3).filter(k => G3.P[k]).length);
const a3 = new Set(); N.polAbrir(G3, a3, 0); bien(a3.size === 8 && N.polGanada(G3, a3), 'desde un 0 se destapa en cadena todo el claro');
bien(N.polDeducir(G3, new Set([0, 1, 2, 3, 4, 5, 6, 7])).polillas.has(8), 'la deducción encuentra la polilla que falta');
console.log('— Generador y pista —');
for (const [ancho, altoT, polillas, semilla] of [[7, 7, 8, 31], [8, 8, 11, 41], [8, 8, 13, 42], [9, 9, 15, 43], [10, 10, 20, 44]]) {
  const t0 = Date.now(), G = N.polGenerar({ ancho, alto: altoT, polillas, semilla }), ms = Date.now() - t0;
  const libres = [G.inicio, ...N.polVecinas(G.inicio, G.w, G.h)].every(i => !G.P[i]), cuenta = G.P.filter(Boolean).length;
  const ab = new Set(), alf = new Set([...G.P.keys()].filter(i => !G.P[i]).slice(0, 2)); N.polAbrir(G, ab, G.inicio); let pasos = 0, malQuitados = 0;
  for (; pasos < 400 && !N.polGanada(G, ab); pasos++) { const r = N.polPista(G, ab, alf); if (!r) break; if (r.quitar != null) { alf.delete(r.quitar); malQuitados++; } else if (r.abrir != null) { if (G.P[r.abrir]) break; N.polAbrir(G, ab, r.abrir); } else alf.add(r.alfiler); }
  bien(G && libres && cuenta === polillas && N.polSeResuelve(G) && N.polGanada(G, ab) && malQuitados === 2 && ms < 300,
    `${ancho}×${altoT} con ${polillas} polillas, semilla ${semilla}: se resuelve sin adivinar y la pista la termina (quita 2 alfileres mal puestos, ${G.intentos} intento(s), ${ms} ms)`); }
console.log('— Minijuego del 4-1 con Phaser de mentira —');
const sacar = id => { const i = nivel.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < nivel.length; j++) { if (nivel[j] === '{') d++; if (nivel[j] === '}' && --d === 0) break; } return new Function('return ' + nivel.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
try {
  const A = sacar('polillas'), on = {}, pend = [], escena = { add: proxy(), tweens: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e] }, time: { delayedCall: (t, f) => pend.push(f) }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0; const fallos = [];
  const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
  const t0 = Date.now(); N.obj.miniPolillas.call(escena, M); const tA = Date.now() - t0, G = M.G;
  bien(tA < 300 && G.w === A.ancho && G.n === A.polillas && M.abiertas.size > 1, `abre en ${tA} ms con ${G.n} polillas y un claro de ${M.abiertas.size} casillas ya destapado`);
  const cel = Math.min(30, 264 / Math.max(G.w, G.h)), x0 = 180 - G.w * cel / 2, y0 = 300 - G.h * cel / 2, pt = i => ({ x: x0 + (i % G.w + 0.5) * cel, y: y0 + (Math.floor(i / G.w) + 0.5) * cel });
  // destapar con el dedo una casilla segura
  const seg = N.polDeducir(G, M.abiertas).seguras[0], antes = M.abiertas.size; on.pointerdown(pt(seg)); bien(M.abiertas.has(seg) && M.abiertas.size > antes, 'tocar una casilla segura la destapa');
  // alfiler: poner y quitar; con alfiler no se destapa
  const tap = [...G.P.keys()].find(i => !M.abiertas.has(i) && !G.P[i]); M.modo = 'alfiler'; on.pointerdown(pt(tap)); bien(M.alfileres.has(tap), 'en modo Alfiler, tocar pone un alfiler');
  M.modo = 'abrir'; on.pointerdown(pt(tap)); bien(!M.abiertas.has(tap) && /alfiler/.test(fallos.at(-1)), 'con alfiler la casilla no se destapa y avisa');
  M.modo = 'alfiler'; on.pointerdown(pt(tap)); bien(!M.alfileres.has(tap), 'tocar otra vez quita el alfiler'); M.modo = 'abrir';
  // una polilla: se pierde un hilo
  const pol = [...G.P.keys()].filter(i => G.P[i]); on.pointerdown(pt(pol[0])); bien(M.vidas === A.vidas - 1 && M.escapadas.has(pol[0]) && /escapó/.test(fallos.at(-1)), 'destapar una polilla quita un hilo y la deja a la vista');
  on.pointerdown(pt(pol[1])); on.pointerdown(pt(pol[2])); bien(M.vidas === 0 && /tapar/.test(fallos.at(-1)) && M.ocupado, 'sin hilos avisa que la tela se vuelve a tapar');
  pend.splice(0).forEach(f => f()); bien(M.vidas === A.vidas && M.escapadas.size === 0 && M.alfileres.size === 0 && !M.ocupado, 'y la tela vuelve a empezar con todos los hilos');
  // ganarlo con la pista (dos veces: después de reiniciar)
  for (let vez = 1; vez <= 2; vez++) { M.resuelto = false; M.reiniciar(); let k = 0; for (; k < 400 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    bien(M.resuelto && M.vidas === A.vidas && M.alfileres.size === G.n, `la pista lo gana sin perder hilos (vez ${vez}, ${k} pistas) y al final todas las polillas quedan con alfiler`); }
  bien(exitos === 2, 'ganado dos veces');
  M.limpiar(); bien(!on.pointerdown, 'al cerrar suelta el dedo');
} catch (e) { bien(false, 'el minijuego del 4-1 falló: ' + e.stack); }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

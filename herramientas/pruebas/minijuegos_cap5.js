// TODOS LOS MINIJUEGOS DEL CAPÍTULO V: abre cada acertijo de cada nivel del Cap. V (menos la Puntada a Tiempo) con un Phaser de
// mentira, con los números de ese nivel, y comprueba que el tablero sale (el generador no falla con esa semilla), que tarda poco
// y que la pista lo termina. Así, cuando un nivel reusa un minijuego con números más difíciles, se sabe que sigue saliendo.
// No dibuja nada. Uso: node herramientas/pruebas/minijuegos_cap5.js [index.html] [5_2]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8'), solo = process.argv[3];
const puros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
const mapa = Object.fromEntries([...src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)].map(m => [m[1], m[2]]));
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M) {`); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const usados = new Set(), niveles = [...src.matchAll(/const LEVEL_TEJIDO5_(\d+) = \{/g)].map(m => m[1]);
const sacarNivel = k => { const i = src.indexOf(`const LEVEL_TEJIDO5_${k} = {`); return src.slice(i, src.indexOf('\nconst ', i + 10)); };
const acertijos = txt => { const out = [], i0 = txt.indexOf('  acertijos: ['); let j = txt.indexOf('{', i0);
  while (j > 0 && j < txt.indexOf('\n  ],', i0)) { let d = 0, k = j; for (; k < txt.length; k++) { if (txt[k] === '{') d++; if (txt[k] === '}' && --d === 0) break; }
    out.push(new Function('return ' + txt.slice(j, k + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))()); j = txt.indexOf('{', k); } return out; };
const todos = niveles.filter(k => !solo || '5_' + k === solo).map(k => ({ k, A: acertijos(sacarNivel(k)) }));
todos.forEach(({ A }) => A.forEach(a => usados.add(mapa[a.tipo])));
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : k === 'length' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){} };
${puros}
return { ${[...usados].filter(Boolean).map(metodo).join(',\n')} };`)();
let mal = 0; const bien = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
{ const nombres = [...src.matchAll(/^const (\w+) =/gm)].map(m => m[1]), rep = nombres.filter((x, i) => nombres.indexOf(x) !== i);
  bien(!rep.length, 'ningún nombre del juego está repetido' + (rep.length ? ': ' + rep.join(', ') : '')); }
for (const { k, A } of todos) { console.log(`— Nivel 5-${k} —`);
  for (const a of A) { if (a.tipo === 'puntada') continue;
    try { const on = {}, pend = [], escena = { L: { kit: 'kit_5_1', piezas: 'tejido' }, add: proxy(), tweens: proxy(), cameras: proxy(), sound: proxy(), input: { on: (e, f) => on[e] = f, off: e => delete on[e], keyboard: proxy() }, time: { delayedCall: (t, f) => pend.push(f), addEvent: () => proxy() }, textures: { exists: () => true }, pm: p => p };
      const msg = proxy(); msg.setText = () => msg; msg.setY = () => msg; msg.setColor = () => msg;
      const M = { A, D: 340, sf: o => o, msg, resuelto: false, exito() { this.resuelto = true; }, fallo() {} }; M.A = a;
      const t0 = Date.now(); N[mapa[a.tipo]].call(escena, M); const ms = Date.now() - t0;
      let n = 0; if (M.pista) for (; n < 400 && !M.resuelto; n++) { M.pista(); pend.splice(0).forEach(f => f()); }
      bien(ms < 2000 && (!M.pista || M.resuelto), `${a.titulo} (${a.tipo}): abre en ${ms} ms${M.pista ? ` y la pista lo gana en ${n} pistas` : ''}`);
      M.limpiar && M.limpiar(); } catch (e) { bien(false, `${a.titulo} (${a.tipo}) falló: ${String(e.stack).split('\n').slice(0, 3).join(' | ')}`); } } }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

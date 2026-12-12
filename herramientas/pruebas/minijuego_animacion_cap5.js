// LA ANIMACIÓN COMÚN DE LOS MINIJUEGOS DEL CAPÍTULO V (animarMini): abre los 12 minijuegos nuevos del Cap. V con los números del
// 5-12 y un Phaser de mentira que cuenta lo que se crea, y comprueba que coser una pieza suelta el anillo y las chispas en su
// casilla, que un toque que no cambia nada no las suelta, que un aviso de error hace temblar el tablero, que en reposo titila,
// que al ganar sale la ola de chispas y el destello, y que al cerrar se apaga todo. Las reglas de cada minijuego no cambian.
// No dibuja nada. Uso: node herramientas/pruebas/minijuego_animacion_cap5.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const puros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
const mapa = Object.fromEntries([...src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)].map(m => [m[1], m[2]]));
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M`); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const animados = new Function(src.match(/const MINI_ANIMADOS = new Set\(\[[^\]]*\]\);/)[0] + ' return MINI_ANIMADOS;')();
const V12 = new Set(['estrellas', 'barcos', 'agujas', 'pares', 'hilonum', 'cruz', 'cuentas', 'retcont', 'vista', 'cajitas', 'perlas', 'byn']); // los Caps. III y IV tienen su propia prueba
const i512 = src.indexOf('const LEVEL_TEJIDO5_12 = {'), nivel = src.slice(i512, src.indexOf('\nconst ', i512 + 10));
const acertijos = (() => { const out = [], i0 = nivel.indexOf('  acertijos: ['); let j = nivel.indexOf('{', i0);
  while (j > 0 && j < nivel.indexOf('\n  ],', i0)) { let d = 0, k = j; for (; k < nivel.length; k++) { if (nivel[k] === '{') d++; if (nivel[k] === '}' && --d === 0) break; }
    out.push(new Function('return ' + nivel.slice(j, k + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))()); j = nivel.indexOf('{', k); } return out; })();
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : k === 'length' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/tejido/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){} };
${puros}
return { ${[...animados].map(t => metodo(mapa[t])).join(',\n')}, ${metodo('animarMini')} };`)();
let mal = 0; const bien = (c, m, x) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
bien([...V12].every(t => animados.has(t)) && acertijos.filter(a => V12.has(a.tipo)).length === 12, 'los 12 minijuegos nuevos del Cap. V llevan la animación y están todos en el 5-12');
for (const a of acertijos) { if (!V12.has(a.tipo)) continue; console.log(`— ${a.titulo} (${a.tipo}) —`);
  try {
    const cuenta = { chispas: 0, graficos: 0, temblores: 0, titileo: null, quitado: false }, on = {}, pend = [];
    const add = { image: (x, y, k) => { if (k === 'mini_chispa') cuenta.chispas++; return proxy(); }, graphics: () => { cuenta.graficos++; return proxy(); }, text: () => proxy(), rectangle: () => proxy(), zone: () => proxy(), container: () => proxy() };
    const escena = { L: { kit: 'kit_5_1', piezas: 'tejido' }, add: new Proxy(add, { get: (t, k) => t[k] || (() => proxy()) }), make: { graphics: () => proxy() }, cameras: proxy(), sound: proxy(),
      tweens: { add: c => { if (typeof c.x === 'string' && c.x.startsWith('+=')) cuenta.temblores++; if (c.onComplete) pend.push(c.onComplete); return proxy(); }, killTweensOf() {} },
      input: { on: (e, f) => on[e] = f, off: e => delete on[e], keyboard: proxy() }, time: { delayedCall: (t, f) => pend.push(f), addEvent: c => { cuenta.titileo = c; return { remove: () => { cuenta.quitado = true; } }; } },
      textures: { exists: k => k !== 'mini_chispa' }, pm: p => p };
    const msg = proxy(); let texto = ''; msg.setText = t => { texto = t; return msg; }; msg.setY = () => msg; msg.setColor = () => msg;
    const parts = []; let exitos = 0;
    const M = { A: a, D: 340, parts, sf: o => { parts.push(o); return o; }, msg, resuelto: false, fallo() {} }; M.exito = () => { if (!M.resuelto) { M.resuelto = true; exitos++; } };
    N[mapa[a.tipo]].call(escena, M); const n0 = 0; N.animarMini.call(escena, M, n0); const n = M.G.n;
    bien(typeof M.pos === 'function' && M.pos(0).x < M.pos(n - 1).x && M.pos(0).y < M.pos(n * n - 1).y, `sabe dónde está cada casilla (${n}×${n})`);
    // un toque en una casilla dada (o fuera) no cambia nada: sin chispas
    if (M.tocar) { const c0 = cuenta.chispas; M.tocar(-1); bien(cuenta.chispas === c0, 'un toque que no cambia nada no suelta chispas'); }
    const c1 = cuenta.chispas, g1 = cuenta.graficos; M.pista(); pend.splice(0).forEach(f => f());
    bien(cuenta.chispas === c1 + 6 && cuenta.graficos === g1 + 1, 'coser una pieza (con la pista) suelta un anillo y 6 chispas, una sola vez', cuenta.chispas - c1);
    const t0 = cuenta.temblores; M.msg.setText('aviso de prueba'); M.msg.setText('aviso de prueba'); bien(cuenta.temblores === t0 + 1 && texto === 'aviso de prueba', 'un aviso nuevo hace temblar el tablero una vez');
    M.msg.setText('');
    const c2 = cuenta.chispas; cuenta.titileo.callback(); bien(cuenta.titileo.delay === 1400 && cuenta.titileo.loop && cuenta.chispas === c2 + 1, 'en reposo titila una chispa cada 1,4 s');
    M.reiniciar(); let k = 0; for (; k < 400 && !M.resuelto; k++) { M.pista(); pend.splice(0).forEach(f => f()); }
    const c3 = cuenta.chispas; pend.splice(0).forEach(f => f());
    bien(M.resuelto && exitos === 1 && cuenta.chispas >= c3 + n * n, `al ganar sale la ola de chispas por las ${n * n} casillas`, cuenta.chispas - c3);
    const c4 = cuenta.chispas; cuenta.titileo.callback(); bien(cuenta.chispas === c4, 'ya ganado no titila más');
    M.limpiar(); bien(cuenta.quitado && !on.pointerdown, 'al cerrar se apaga el titileo y suelta el dedo');
  } catch (e) { bien(false, 'falló: ' + String(e.stack).split('\n').slice(0, 4).join(' | ')); } }
console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);

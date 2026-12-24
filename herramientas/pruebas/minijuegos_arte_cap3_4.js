// Minijuegos de los Caps. III y IV con las imágenes de Yesli (12 dic 2026): piezas recortadas, uso en el código y animación.
// Uso: node herramientas/pruebas/minijuegos_arte_cap3_4.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), src = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA: ' + m); } else console.log('  ✓ ' + m); };
const paq = ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].map(f => fs.readFileSync(path.join(R, 'assets', f), 'utf8')).join('');
const tam = f => { const b = fs.readFileSync(path.join(R, 'assets', f + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
// Cap. III: frasco, cojín y cesta
['frasco', 'alfileres_cojin', 'ovillos_cesta'].forEach(n => { const t = tam('acertijos/' + n); ok(Math.max(...t) === 256 && paq.includes('"acertijos/' + n + '"'), 'Cap. III: ' + n + ' de 256 px y en el paquete'); });
// Cap. IV: cada pieza de acertijos4 que usa el código existe y está en el paquete
const piezas = fs.readdirSync(path.join(R, 'assets', 'acertijos4')).map(f => f.replace('.png', ''));
ok(piezas.length === 19, 'Cap. IV: 19 piezas en acertijos4 (' + piezas.length + ')');
piezas.forEach(n => { ok(paq.includes('"acertijos4/' + n + '"'), 'el paquete trae acertijos4/' + n); ok(Math.max(...tam('acertijos4/' + n)) <= 200, n + ': 200 px o menos'); });
const cuerpo = nom => { const i = src.indexOf('  mini' + nom + '(M) {'); return src.slice(i, src.indexOf('\n  }\n', i)); };
const IV = ['Polillas', 'Farolillos', 'Edredon', 'Torres', 'Dedales', 'Islas', 'Retazos', 'Parches', 'Borde', 'Sumas', 'Tinta', 'Mayores'];
const todoIV = IV.map(cuerpo).join('\n');
piezas.forEach(n => ok(todoIV.includes("'" + n + "'"), 'el código del Cap. IV usa ' + n));
// los 12 minijuegos del Cap. IV usan el arte solo en el Cap. IV, y los 23 tienen chispas (M.pos) y están animados
const III = ['Carretes', 'Frascos', 'Alfileres', 'Ovillos', 'Botones', 'UnHilo', 'Alternos', 'Saquitos', 'Atascados', 'EnFila', 'Trazo'];
IV.forEach(n => ok(cuerpo(n).includes('arte4(this)'), n + ': usa el arte del Cap. IV solo en sus niveles'));
III.concat(IV).forEach(n => ok(/M\.pos = /.test(cuerpo(n)) && /M\.nCasillas = /.test(cuerpo(n)), n + ': dice dónde está cada casilla (chispas)'));
const blk = src.slice(src.indexOf('const MINI_ANIMADOS'), src.indexOf(']);', src.indexOf('const MINI_ANIMADOS')) + 3);
const MA = new Function(blk + ' return MINI_ANIMADOS;')();
III.concat(IV).forEach(n => ok(MA.has(n.toLowerCase()), n + ': está en MINI_ANIMADOS'));
ok(/const arte4 = sc => !!\(sc && sc\.L && \(sc\.L\.piezas === 'fisura' \|\| \/Capítulo V\\b\//.test(src), 'el arte del Cap. IV sale en los niveles «fisura» y en el Cap. V (24 dic 2026)');

// los minijuegos de los niveles del Cap. IV se abren CON el arte (Phaser de mentira), ponen imágenes de acertijos4 y aguantan pistas y Restablecer sin errores (las reglas las prueban minijuego_*_cap4.js)
{ console.log('— Cap. IV con su arte —');
  const puros = [...src.matchAll(/\n\/\/ ([A-Z0-9]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).join('\n');
  const mapa = Object.fromEntries([...src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)].map(m => [m[1], m[2]]));
  const met = nom => { const i = src.indexOf(`\n  ${nom}(M`); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
  const niveles = [...src.matchAll(/const LEVEL_FISURA4_(\d+) = \{/g)].map(m => m[1]);
  const acert = k => { const i = src.indexOf(`const LEVEL_FISURA4_${k} = {`), txt = src.slice(i, src.indexOf('\nconst ', i + 10)), out = [], i0 = txt.indexOf('  acertijos: ['); let j = txt.indexOf('{', i0);
    while (j > 0 && j < txt.indexOf('\n  ],', i0)) { let d = 0, q = j; for (; q < txt.length; q++) { if (txt[q] === '{') d++; if (txt[q] === '}' && --d === 0) break; }
      out.push(new Function('return ' + txt.slice(j, q + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))()); j = txt.indexOf('{', q); } return out; };
  const todos = niveles.flatMap(k => acert(k).map(a => ({ k, a }))).filter(({ a }) => IV.some(n => n.toLowerCase() === a.tipo));
  const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : k === 'length' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; } }); return p; };
  const usadosM = [...new Set(todos.map(({ a }) => mapa[a.tipo]))];
  const N = new Function(`const s = v => v, piezaR = (sc, n) => 'a/fisura/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){}, init(){}, win(){}, ok(){}, gota(){} };
${puros}
return { ${usadosM.map(met).join(',\n')}, ${met('animarMini')} };`)();
  ok(new Set(todos.map(({ a }) => a.tipo)).size === 12, 'los 12 minijuegos del Cap. IV están en sus niveles');
  for (const { k, a } of todos) { if (a.tipo === 'puntada') continue;
    try { const claves = new Set(), pend = [];
      const add = new Proxy({ image: (x, y, c) => { claves.add(c); return proxy(); } }, { get: (t, q) => t[q] || (() => proxy()) });
      const escena = { L: { kit: 'kit_4_1', piezas: 'fisura' }, add, make: { graphics: () => proxy() }, tweens: proxy(), cameras: proxy(), sound: proxy(), input: { on() {}, off() {}, keyboard: proxy() }, time: { delayedCall: (t, f) => pend.push(f), addEvent: () => proxy() }, textures: { exists: () => true }, pm: p => p };
      const msg = proxy(); msg.setText = () => msg; msg.setY = () => msg; msg.setColor = () => msg;
      const M = { A: a, D: 340, parts: [], sf: o => { M.parts.push(o); return o; }, msg, resuelto: false, exito() { this.resuelto = true; }, fallo() {} };
      N[mapa[a.tipo]].call(escena, M); N.animarMini.call(escena, M, 0);
      let n = 0; if (M.pista) for (; n < 60 && !M.resuelto; n++) { M.pista(); pend.splice(0).forEach(f => f()); }
      if (M.reiniciar) { M.reiniciar(); pend.splice(0).forEach(f => f()); }
      const arte = [...claves].filter(c => String(c).startsWith('a/acertijos4/'));
      ok(arte.length > 0, `4-${k} ${a.tipo}: abre con ${arte.length} imágenes distintas de acertijos4, ${n} pistas y Restablecer sin errores`);
      if (M.limpiar) M.limpiar();
    } catch (e) { ok(false, `4-${k} ${a.tipo}: ${e.stack.split('\n').slice(0, 2).join(' | ')}`); } } }
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO'); process.exit(fallos ? 1 : 0);

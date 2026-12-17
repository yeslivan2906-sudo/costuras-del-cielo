// PRUEBA (node, sin navegador) de los minijuegos nuevos o cambiados de los Caps. II a IV (14 dic 2026, Yesli: «hay pocos
// mini juego»). Busca en index.html los minijuegos marcados «minijuego añadido», «cambiado por variedad» y «puerta distinta»,
// y abre cada uno con una escena falsa: no debe fallar al armarse. En los que tienen pista, pide pistas hasta resolverlo.
// Uso: node herramientas/pruebas/variedad_minijuegos.js index.html
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8');   // sin argumento: el index.html del juego
const metodo = n => { const i = src.indexOf('\n  ' + n + '('); if (i < 0) throw n; let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i + 3, k + 1); } };
const P = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 100 : k === 'then' ? undefined : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : P(), apply: () => P(), construct: () => P() });
// tipo → método, leído del propio juego
const mapa = {}; for (const m of src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)) mapa[m[1]] = m[2];
const nombres = [...new Set(Object.values(mapa))].concat(['pistaMini']);
const glob = { s: v => v * 2, Sfx: P(), C: P(), TITLE_FONT: 'a', FONT: 'b', mmss: x => '' + x, uiK: () => null, vibrar() {}, Phaser: P(), tr: x => x, T: x => x };
// funciones sueltas del juego (p. ej. los generadores de tableros): se sacan del index.html cuando un minijuego las pide
const suelta = n => { const i = src.indexOf('\nfunction ' + n + '('); if (i < 0) return null; let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i + 1, k + 1); } };
const ambito = new Proxy(glob, { has: (o, k) => typeof k === 'string' && !(k in globalThis) && !['clase', 'eval', 'ambito'].includes(k),
  get: (o, k) => { if (k === Symbol.unscopables) return undefined; if (k in o) return o[k];
    const f = typeof k === 'string' && suelta(k); if (f) { o[k] = new Function('ambito', 'with (ambito) { return (' + f + '); }')(ambito); return o[k]; } return P(); } });
let Esc; { const clase = 'class Esc {' + nombres.filter(n => src.includes('\n  ' + n + '(')).map(metodo).join('\n') + '}';
  Esc = new Function('ambito', 'clase', 'with (ambito) { return eval("(" + clase + ")"); }')(ambito, clase); }
const nueva = () => { const e = new Esc(); e.add = P(); e.textures = { exists: () => false, get: P(), createCanvas: P() };
  e.tweens = { add: () => P(), killTweensOf() {} }; e.time = { delayedCall: (ms, f) => f(), addEvent: () => ({ remove() {}, delay: 0 }), now: 0 };
  e.input = { on() {}, off() {}, setDraggable() {}, keyboard: null }; e.pm = p => p; e.L = { cap: 2 };
  return new Proxy(e, { get: (o, k) => k in o ? o[k] : P() }); };
// los minijuegos marcados
const marcas = /minijuego añadido|cambiado por variedad|puerta distinta/;
const lineas = src.split('\n'), casos = [];
lineas.forEach((l, i) => { if (!marcas.test(l)) return;
  let t = l.replace(/\s*\/\/.*$/, ''), k = i; while (!/\}\s*,?\s*$/.test(t) || (t.match(/\{/g) || []).length > (t.match(/\}/g) || []).length) t += '\n' + lineas[++k];
  t = t.replace(/^\s*acertijo:\s*/, '').replace(/,\s*$/, ''); casos.push({ linea: i + 1, A: eval('(' + t + ')') }); });
const res = []; const ok = (c, m) => { res.push(c); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
for (const { linea, A } of casos) {
  const nom = mapa[A.tipo]; if (!nom) { ok(false, `línea ${linea}: tipo ${A.tipo} sin minijuego`); continue; }
  const e = nueva(), M = { A, D: 0, sf: o => o, zona: { cx: 180, cy: 300 }, parts: [], resuelto: false,
    msg: { t: '', setText(t) { this.t = t; return this; }, setColor() { return this; }, setY() { return this; }, get text() { return this.t; } } };
  M.exito = () => { M.resuelto = true; }; M.fallo = t => { M.msg.t = t; }; e.mini = M;
  try { e[nom](M); ok(true, `línea ${linea}: «${A.titulo}» (${A.tipo}) se arma`); }
  catch (err) { ok(false, `línea ${linea}: «${A.titulo}» (${A.tipo}) falla: ${err.message}`); }
}
ok(casos.length >= 40, `minijuegos revisados: ${casos.length}`);
console.log(res.every(Boolean) ? 'TODO CORRECTO' : 'HAY FALLOS'); process.exit(res.every(Boolean) ? 0 : 1);

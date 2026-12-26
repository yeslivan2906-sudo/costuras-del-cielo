// PRUEBA (node, sin navegador) de «Cómo se juega» (25 dic 2026): para cada tipo de minijuego de TUTO_MINI, arma cada acertijo real
// del juego con una escena falsa, pide la demo de la mano y revisa que haya pasos, que caigan dentro de la pantalla (360 × 640) y que la
// demo no cambie nada del minijuego (solo mira). También revisa que cada tipo del juego tenga su frase corta.
// Uso: node herramientas/pruebas/tutorial_minijuegos.js index.html
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../index.html'), 'utf8');
const res = []; const ok = (c, m) => { res.push(!!c); if (!c || process.env.TODO) console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const partes = src.slice(src.indexOf('// GRUPO A'), src.indexOf('const TUTO_REINICIAR'));
const metodo = n => { const i = src.indexOf('\n  ' + n + '('); if (i < 0) throw n; let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i + 3, k + 1); } };
const P = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 100 : k === 'then' ? undefined : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : P(), apply: () => P(), construct: () => P() });
const mapa = {}; for (const m of src.matchAll(/(\w+): \(\) => this\.(mini\w+)\(M\)/g)) mapa[m[1]] = m[2];
const nombres = [...new Set([...Object.values(mapa), ...[...src.matchAll(/\n  (mini\w+)\(M\) \{/g)].map(m => m[1])])];
const glob = { s: v => v * 2, Sfx: P(), C: P(), TITLE_FONT: 'a', FONT: 'b', mmss: x => '' + x, uiK: () => null, vibrar() {}, Phaser: P(), tr: x => x, T: x => x };
// funciones puras de los minijuegos (const ... = ...) entre ESPEJOS-INICIO y CUBO-FIN
{ const puro = src.slice(src.indexOf('// ESPEJOS-INICIO'), src.indexOf('// CUBO-FIN')), ns = [...puro.matchAll(/^const (\w+)/gm)].map(m => m[1]);
  Object.assign(glob, new Function(puro + '\nreturn {' + ns.join(',') + '};')()); }
const suelta = n => { let i = src.indexOf('\nfunction ' + n + '(');
  if (i < 0) { const m = new RegExp('\\nconst ' + n + ' = (\\(|[a-zA-Z_]+ =>)').exec(src); if (m) { const k = src.indexOf('=', m.index + 7); let j = k + 1, d = 0, fin = -1;
      for (; j < src.length; j++) { const ch = src[j]; if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; else if (d === 0 && (ch === ';' || ch === '\n') && j > k + 3) { fin = j; break; } }
      if (fin > 0) return '(' + src.slice(k + 1, fin).trim() + ')'; } return null; } let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i + 1, k + 1); } };
const ambito = new Proxy(glob, { has: (o, k) => typeof k === 'string' && !(k in globalThis) && !['clase', 'eval', 'ambito', 'partes'].includes(k),
  get: (o, k) => { if (k === Symbol.unscopables) return undefined; if (k in o) return o[k];
    const f = typeof k === 'string' && suelta(k); if (f) { o[k] = new Function('ambito', 'with (ambito) { return (' + f + '); }')(ambito); return o[k]; } return P(); } });
let Esc; { const clase = 'class Esc {' + nombres.filter(n => src.includes('\n  ' + n + '(')).map(metodo).join('\n') + '}';
  Esc = new Function('ambito', 'clase', 'with (ambito) { return eval("(" + clase + ")"); }')(ambito, clase); }
const TUTO = new Function('ambito', 'partes', 'with (ambito) { return eval(partes + "; Object.assign({}, TUTO_A, TUTO_B, TUTO_C, TUTO_D)"); }')(ambito, partes);
const nueva = (arte) => { const e = new Esc(); e.add = P(); e.make = P(); e.textures = { exists: () => !!arte, get: P(), createCanvas: P(), remove() {} };
  e.tweens = { add: () => P(), killTweensOf() {} }; e.time = { delayedCall: (ms, f) => f(), addEvent: () => ({ remove() {}, delay: 0 }), now: 0 };
  e.input = { on() {}, off() {}, setDraggable() {}, keyboard: null }; e.pm = p => p; e.L = { cap: 2 }; e.events = { on() {}, off() {} };
  return new Proxy(e, { get: (o, k) => k in o ? o[k] : P() }); };
// configuraciones reales: objeto literal que contiene tipo: 'X'
const fuente = src.slice(0, src.indexOf('// GRUPO A')) + src.slice(src.indexOf('const TUTO_REINICIAR'));
const configs = tipo => { const src = fuente; const out = [], re = new RegExp("tipo: '" + tipo + "'", 'g'); let m;
  while ((m = re.exec(src))) { let ini = m.index;
    for (let intento = 0; intento < 6; intento++) { ini = src.lastIndexOf('{', ini - 1); if (ini < 0) break; let d = 0, fin = -1;
      for (let k = ini; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) { fin = k; break; } }
      if (fin < m.index) continue; try { const A = eval('(' + src.slice(ini, fin + 1) + ')'); if (A && A.tipo === tipo) { out.push({ linea: src.slice(0, m.index).split('\n').length, A }); break; } } catch (er) {} } }
  const vistos = new Set(); return out.filter(c => { const k = JSON.stringify(c.A); if (vistos.has(k)) return false; vistos.add(k); return true; }); };
// firma de M (arrays, Sets, Maps, números, textos, objetos sencillos)
const firma = M => { const ser = (v, d) => { if (d > 7) return '…'; if (v == null || typeof v !== 'object' && typeof v !== 'function') return typeof v === 'number' && isNaN(v) ? 'NaN' : v;
    if (typeof v === 'function') return undefined; if (v instanceof Set) return { set: [...v].map(x => ser(x, d + 1)) }; if (v instanceof Map) return { map: [...v].map(x => ser(x, d + 1)) };
    if (Array.isArray(v)) return v.map(x => ser(x, d + 1)); if (Object.getPrototypeOf(v) !== Object.prototype) return undefined;
    const o = {}; for (const k of Object.keys(v)) { const x = ser(v[k], d + 1); if (x !== undefined) o[k] = x; } return o; };
  const o = {}; for (const k of Object.keys(M)) { if (k === 'A') continue; const x = ser(M[k], 0); if (x !== undefined) o[k] = x; }
  if (M.msg) o.__msg = M.msg.t; if (M.estado) try { o.__estado = ser(M.estado(), 0); } catch (er) {} if (typeof M.vista === 'function') o.__vista = M.vista(); return JSON.stringify(o); };
const TIPOS = Object.keys(mapa).filter(t => !process.env.TIPOS || process.env.TIPOS.split(',').includes(t));
for (const t of TIPOS) ok(TUTO[t], `${t}: tiene explicación`);
const resumen = {};
for (const tipo of TIPOS) { if (!TUTO[tipo]) continue; const L = configs(tipo); let bien = L.length > 0; 
  ok(TUTO[tipo] && TUTO[tipo].frase && TUTO[tipo].frase.length <= 62, `${tipo}: frase «${TUTO[tipo] && TUTO[tipo].frase}» (${TUTO[tipo] && TUTO[tipo].frase.length})`);
  for (const { linea, A } of L) for (const arte of [true, false]) {
    const e = nueva(arte), M = { A, D: 0, sf: o => o, zona: { cx: 180, cy: 330 }, parts: [], resuelto: false,
      msg: { t: '', setText(t) { this.t = t; return this; }, setColor() { return this; }, setY() { return this; }, setStroke() { return this; }, get text() { return this.t; } } };
    M.exito = () => { M.resuelto = true; }; M.fallo = t => { M.msg.t = t; }; e.mini = M;
    try { e[mapa[tipo]](M); } catch (er) { ok(false, `${tipo} línea ${linea}: no se arma: ${er.message}`); bien = false; continue; }
    const f0 = firma(M), t0 = Date.now(); let pasos;
    try { pasos = TUTO[tipo].demo(M, e); } catch (er) { ok(false, `${tipo} línea ${linea}: la demo falla: ${er.stack.split('\n').slice(0, 2).join(' ')}`); bien = false; continue; }
    const ms = Date.now() - t0, f1 = firma(M);
    const pts = (pasos || []).flatMap(p => p.t === 'toque' ? [[p.x, p.y]] : p.t === 'arrastre' ? [[p.x, p.y], [p.x2, p.y2]] : p.t === 'camino' ? p.pts.map(q => [q.x, q.y]) : [[NaN, NaN]]);
    const dentro = !arte || pts.length && pts.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 360 && y >= 0 && y <= 640);
    const c = Array.isArray(pasos) && (pasos.length > 0 || !arte) && dentro && f0 === f1;
    ok(c, `${tipo} línea ${linea}${arte ? ' (con dibujos)' : ' (sin dibujos)'}: ${JSON.stringify(pasos).replace(/(\.\d)\d+/g, '$1').slice(0, 150)} · ${ms} ms${f0 !== f1 ? ' · ¡CAMBIÓ M!' : ''}`);
    if (!c) bien = false; if (ms > 50) console.log('    (lenta: ' + ms + ' ms)');
  }
  resumen[tipo] = bien; }
console.log(Object.entries(resumen).map(([t, b]) => (b ? '' : 'MAL ') + t).join(' '));
console.log(res.every(Boolean) ? 'TODO CORRECTO' : 'HAY FALLOS'); process.exit(res.every(Boolean) ? 0 : 1);

// PRUEBA (node, sin navegador) de las pistas nuevas de 7 minijuegos (13 dic 2026: ya no se puede saltar un minijuego,
// así que todos deben tener pista). Saca los métodos del index.html, los corre con una escena falsa y comprueba que
// pedir pistas una y otra vez resuelve el minijuego (o, en el reloj y la costura, lo deja listo para que Lumi termine).
// Uso: node herramientas/pruebas/pistas_minijuegos.js index.html
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, '../../index.html'), 'utf8');   // sin argumento: el index.html del juego
const metodo = n => { const i = src.indexOf('\n  ' + n + '('); if (i < 0) throw n; let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i + 3, k + 1); } };
const P = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 100 : k === 'then' ? undefined : P(), apply: () => P() });
const s = v => v * 2, Sfx = P(), C = P(), TITLE_FONT = 'a', FONT = 'b', mmss = x => '' + x;
const clase = 'class Esc {' + ['miniRompecabezas', 'miniEngranajes', 'miniPatron', 'miniDeslizante', 'miniTetris', 'miniLuces', 'miniReloj', 'pistaMini'].map(metodo).join('\n') + '}';
const telas = src.split('// ARTEMINI-INICIO')[1].split('// ARTEMINI-FIN')[0].replace(/^[^\n]*\n/, '');   // tableros de fieltro cosido
const Esc = eval('(() => {' + telas + 'return (' + clase + ')})()'); // '(' + clase + ')');
const res = []; const ok = (c, m) => { res.push(c); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const nueva = () => { const e = new Esc(); e.add = P(); e.textures = { exists: () => false, get: P(), createCanvas: P() };
  e.tweens = { add: () => P(), killTweensOf() {} }; e.time = { delayedCall: (ms, f) => f(), addEvent: () => ({ remove() {}, delay: 0 }), now: 0 };
  e.input = { on() {}, off() {}, setDraggable() {}, keyboard: null }; e.pm = p => p; return e; };
const mini = (A, nombre) => { const e = nueva(), M = { A, D: 0, sf: o => o, zona: { cx: 180, cy: 300 }, parts: [], resuelto: false, crema: false,
    msg: { t: '', setText(t) { this.t = t; return this; }, setColor() { return this; }, setY() { return this; }, get text() { return this.t; } } };
  M.exito = () => { M.resuelto = true; }; M.fallo = t => { M.msg.t = t; }; e.mini = M; e[nombre](M); return { e, M }; };
const pedir = (e, M, max) => { let n = 0; while (!M.resuelto && n < max) { if (!e.pistaMini(M, true)) return -1; e.pistaMini(M); n++; } return n; };

// rompecabezas: desordenado a propósito (con un cambio del jugador)
{ const { e, M } = mini({ tipo: 'rompecabezas', id: 'r' }, 'miniRompecabezas'); M.tocar(0); M.tocar(4);
  const n = pedir(e, M, 20); ok(M.resuelto && n > 0, `rompecabezas: se arma con ${n} pistas`); }
// engranajes: uno puesto por el jugador, el resto con pistas
{ const { e, M } = mini({ tipo: 'engranajes', id: 'g' }, 'miniEngranajes'); M.poner(0, 0);
  const n = pedir(e, M, 10); ok(M.resuelto && n === 4, `engranajes: faltaban 4, se ponen con ${n} pistas`); }
// costura: 3 pistas la dejan casi entera; Lumi la termina con el dedo
{ const { e, M } = mini({ tipo: 'patron', id: 'p' }, 'miniPatron'); for (let k = 0; k < 6; k++) e.pistaMini(M);
  ok(!M.resuelto && M.d >= M.total - 13, 'costura: las pistas cosen hasta casi el final, sin terminarla');
  const q = M.punto(M.total); M.dedo(q.x, q.y); ok(M.resuelto, 'costura: Lumi la termina desde la aguja'); }
// deslizante 3×3 y 5×5, con movimientos del jugador antes
for (const n_ of [3, 5]) { const { e, M } = mini({ tipo: 'deslizante', id: 'd', n: n_, mezcla: n_ > 3 ? 60 : 26, semilla: 7 }, 'miniDeslizante');
  const vec = c => [c - n_, c + n_, c % n_ ? c - 1 : -1, c % n_ < n_ - 1 ? c + 1 : -1].filter(v => v >= 0 && v < n_ * n_);
  let r = 11; for (let k = 0; k < 15; k++) { const v = vec(M.hueco); r = (r * 7 + 3) % 97; M.tocar(v[r % v.length]); }
  const n = pedir(e, M, 200); ok(M.resuelto && M.est.every((v, i) => v === i), `deslizante ${n_}×${n_}: se arma con ${n} pistas`); }
// tetris: con pistas hace las filas (el bot llega a la meta)
{ const { e, M } = mini({ tipo: 'tetris', id: 't', lineas: 6 }, 'miniTetris');
  const n = pedir(e, M, 400); ok(M.resuelto && M.lineas >= 6, `tetris: hace las 6 filas con ${n} pistas`); }
// luces: con toques del jugador, de más y de menos
{ const { e, M } = mini({ tipo: 'luces', id: 'l', n: 5, toques: 7 }, 'miniLuces'); [0, 6, 12, 6].forEach(i => M.tocar(i));
  const n = pedir(e, M, 30); ok(M.resuelto && M.on.every(Boolean), `luces: todos encendidos con ${n} pistas`); }
// reloj: dos pistas ponen las manecillas; Resolver lo hace Lumi
{ const { e, M } = mini({ tipo: 'reloj', id: 'c', hora: 3, minuto: 0 }, 'miniReloj'); e.pistaMini(M); e.pistaMini(M);
  ok(!M.resuelto, 'reloj: la pista no resuelve sola'); M.comprobar(); ok(M.resuelto, 'reloj: tras 2 pistas, Resolver acierta'); }
// la ayuda ya no ofrece saltar
ok(!/filaPago\(this, y, 'Saltar minijuego'/.test(src), 'la ayuda ya no tiene «Saltar minijuego»');
console.log(res.every(Boolean) ? 'TODO CORRECTO' : 'HAY FALLOS'); process.exit(res.every(Boolean) ? 0 : 1);

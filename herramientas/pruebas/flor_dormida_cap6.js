// FLOR DORMIDA (Cap. VI): prueba sin navegador de coserFlor (bloque FLOR-INICIO … FLOR-FIN de index.html) con una escena
// de mentira: Lumi lejos no cose; quieta al lado la cose en 0,9 s; si se aleja a medias, el aro se deshace;
// al terminar la flor se abre (arte de la flor abierta), suena, cuenta para la misión y queda lista para lanzar.
// Uso: node herramientas/pruebas/flor_dormida_cap6.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const cuerpo = src.match(/\/\/ FLOR-INICIO\n([\s\S]*?)\/\/ FLOR-FIN/)[1];
const fallos = []; const ok = (c, m, x) => { if (!c) fallos.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
const S = 2, s = v => v * S, sonidos = [], vibrar = () => {}, Sfx = { stitch: () => sonidos.push('stitch'), bloom: () => sonidos.push('bloom') };
const Clase = new Function('s', 'Sfx', 'vibrar', 'return class { ' + cuerpo.replace(/^\s*coserFlor/m, 'coserFlor') + ' }')(s, Sfx, vibrar);
const graf = () => ({ n: 0, clear() { this.n = 0; }, lineStyle() {}, strokeCircle() { this.n++; }, beginPath() {}, arc() { this.n++; }, strokePath() {}, destroy() { this.muerto = true; } });
const escena = () => { const E = new Clase(); E.eventos = []; E.hints = [];
  E.player = { x: 0, body: { bottom: s(4400), blocked: { down: true }, touching: { down: false } } };
  E.hintFlags = {}; E.mini = null; E.questEvent = ev => E.eventos.push(ev); E.hint = t => E.hints.push(t);
  E.sparks = { explode() {} }; E.tweens = { add() {} };
  const im = { key: 'cerrada', width: 149, scaleX: 1, displayHeight: 40, y: 0, setTexture(k) { this.key = k; this.width = 200; return this; }, setScale(a) { this.scaleX = a; return this; } };
  E.H = { h: { x: 60, top: 4400, alto: 330, w: 40, coser: true }, im, cerrada: true, kAbierta: 'a/arboles/kit_6_1_hongo', cose: 0, aro: graf(), listo: 0 };
  E.paso = (ms, x) => { E.player.x = s(x); for (let t = 0; t < ms; t += 16) if (E.H.cerrada) E.coserFlor(E.H, 1000 + t, 16); }; return E; };
let E = escena(); E.paso(2000, 300);
ok(E.H.cerrada && E.H.cose === 0, 'lejos de la flor, Lumi no la cose');
E.paso(400, 80); ok(E.H.cerrada && E.H.cose > 300 && E.H.aro.n > 0, 'quieta al lado empieza a coser (el aro dorado se dibuja)', E.H.cose);
ok(E.hints.some(t => /flor dormida/.test(t)), 'Nube explica la flor dormida la primera vez');
E.paso(400, 300); ok(E.H.cerrada && E.H.cose === 0, 'si se aleja a medias, el aro se deshace');
E = escena(); E.player.body.blocked.down = false; E.paso(1500, 70); ok(E.H.cerrada, 'en el aire no cose');
E.player.body.blocked.down = true; E.mini = {}; E.paso(1500, 70); ok(E.H.cerrada, 'con un minijuego abierto no cose');
E.mini = null; E.paso(1000, 70);
ok(!E.H.cerrada && E.H.im.key === 'a/arboles/kit_6_1_hongo', 'después de 0,9 s la flor se abre con la flor de Yesli');
ok(E.eventos.filter(e => e === 'flor').length === 1, 'cuenta una vez para la misión «Cose las flores»');
ok(sonidos.includes('bloom') && sonidos.filter(x => x === 'stitch').length >= 3, 'suenan las puntadas y el florecer', sonidos.length);
ok(E.H.aro === null && E.H.listo > 1000, 'el aro se quita y la flor espera un momento antes de lanzar');
ok(E.hints.some(t => /despertó/.test(t)), 'Nube dice que ya lanza');
console.log(fallos.length ? `FALLAN ${fallos.length}` : 'TODO CORRECTO'); process.exit(fallos.length ? 1 : 0);

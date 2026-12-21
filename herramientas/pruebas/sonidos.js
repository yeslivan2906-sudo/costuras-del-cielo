// SONIDOS GRABADOS (21 dic 2026): los 20 que eligió Yesli existen, van en el APK, y Sfx los toca con WebAudio; mientras no han
// llegado suena el pitido de antes; el volumen de Efectos en 0 los calla; los toques rápidos no se amontonan; y cada momento
// del juego llama al suyo. Sin navegador. Uso: node herramientas/pruebas/sonidos.js [index.html]
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), src = fs.readFileSync(process.argv[2] || path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const i0 = src.indexOf('const Sfx = {'), i1 = src.indexOf("Sfx[m] = function () {", i0), fin = src.indexOf('});', i1) + 3;
const codigo = src.slice(i0, fin);
// mentiras: AudioContext, fetch y Save
let tonos = 0, tocados = [], tasas = [], tiempo = 0;
class Ctx { constructor() { this.state = 'running'; } get currentTime() { return tiempo; } resume() {}
  createOscillator() { return { type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() { tonos++; }, stop() {} }; }
  createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
  createBufferSource() { const o = { playbackRate: { value: 1 }, connect() {}, start() { tocados.push(o.buffer.n); tasas.push(o.playbackRate.value); } }; return o; } get destination() { return {}; }
  decodeAudioData(a, okf) { okf({ n: a.n }); } }
const pedidos = []; const fetchM = u => { pedidos.push(u); const n = path.basename(u, '.mp3'); return Promise.resolve({ ok: fs.existsSync(path.join(R, u)), arrayBuffer: () => Promise.resolve({ n }) }); };
const efectos = { v: 80 }; const Save = { data: {}, aj: () => ({ efectos: efectos.v }) };
const Sfx = new Function('window', 'fetch', 'Save', codigo + '; return Sfx;')({ AudioContext: Ctx }, fetchM, Save);
(async () => {
  console.log('— Archivos —');
  ok(Sfx.ELEGIDOS.length === 50, '50 sonidos elegidos (20 de la tanda 1 y 30 de la tanda 2)');
  Sfx.ELEGIDOS.forEach(n => { const f = path.join(R, 'assets/sonidos', n + '.mp3'); ok(fs.existsSync(f) && fs.statSync(f).size > 2000, n + '.mp3 está en assets/sonidos'); });
  const www = fs.readFileSync(path.join(R, 'app_android/preparar_www.js'), 'utf8');
  ok(Sfx.ELEGIDOS.every(n => www.includes(`'assets/sonidos/${n}.mp3'`)), 'todos van en el APK (preparar_www.js)');
  console.log('— Respaldo y carga —');
  Sfx.ctx = new Ctx(); tonos = 0; Sfx.jump(); ok(tonos > 0, 'antes de cargar, saltar suena con el pitido de antes');
  await new Promise(r => setTimeout(r, 20));   // el primer salto ya pidió la carga
  ok(pedidos.length === 50 && Object.keys(Sfx.buf).length === 50, 'al primer toque baja los 50 una sola vez');
  Sfx.init(); Sfx.cargar(); ok(pedidos.length === 50, 'no los vuelve a pedir');
  tonos = 0; tocados = []; tiempo = 10;
  const llamadas = { jump: 'saltar_kalimba', click: 'boton_cajita', error: 'error_cuerda', stitch: 'coser_celesta', collect: 'moneda_vibra', win: 'nivel_cajita', respawn: 'caer_silbato',
    moneda: 'moneda_vibra', hoja: 'hoja_brillo', diamante: 'diamante_brillo', pocion: 'pocion_burbujas', golpe: 'golpe_tambor', remendar: 'remendar_xilofono', cofre: 'cofre_cajita',
    minijuego: 'mini_pizz', rebote: 'rebote_resorte', abeja: 'abeja_zumbido', viento: 'viento_sopla', gota: 'agua_gota', trabado: 'cubo_trabado', menu: 'menu_abrir' };
  for (const [f, n] of Object.entries(llamadas)) { tocados = []; tiempo += 5; Sfx[f](); ok(tocados[0] === n, `Sfx.${f}() toca «${n}»`); }
  ok(tonos === 0, 'con los grabados ya no suena ningún pitido');
  tocados = []; tiempo += 5; Sfx.moneda(); Sfx.moneda(); ok(tocados.length === 1, 'dos monedas en el mismo instante suenan una vez');
  efectos.v = 0; tocados = []; tonos = 0; tiempo += 5; Sfx.jump(); ok(!tocados.length && !tonos, 'con Efectos en 0 no suena nada'); efectos.v = 80;
  Sfx.on = false; tocados = []; tiempo += 5; Sfx.jump(); ok(!tocados.length, 'con el sonido apagado no suena'); Sfx.on = true;
  console.log('— Cada momento del juego llama al suyo —');
  const hay = (re, m) => ok(re.test(src), m);
  hay(/if \(it\.type_ === 'coin'\) Sfx\.moneda\(\); else if \(\['leaf', 'secreto', 'crystal'\]\.includes\(it\.type_\)\) Sfx\.hoja\(\);/, 'monedas, hojas y secretos al recogerlos');
  hay(/potion' \|\| it\.type_ === 'heart'\) Sfx\.pocion\(\)/, 'pociones y corazones');
  hay(/herirLumi\(e\) \{[\s\S]{0,1600}Sfx\.golpe\(\)/, 'golpe al herir a Lumi');
  hay(/remendar\(e\) \{[\s\S]{0,1400}Sfx\.remendar\(\)/, 'remendar una criatura');
  hay(/Sfx\.minijuego\(\); vibrar/, 'minijuego resuelto'); hay(/resuelto: false \}; Sfx\.menu\(\);/, 'abrir un minijuego');
  hay(/Sfx\.rebote\(\); this\.sparks/, 'hongo saltarín'); hay(/arte\.includes\('abeja'\)\) Sfx\.abeja\(\)/, 'subir a una abeja');
  hay(/Wv\.fase === 'rafaga'[^\n]*Sfx\.viento\(\)/, 'ráfaga de viento'); hay(/if \(que === 'tinta'\) Sfx\.gota\(\)/, 'gota en los Charcos de Tinta');
  hay(/Sfx\.trabado\(\); vibrar\(40\)/, 'hilo trabado en el cubo'); hay(/Sfx\.cofre\(\); vibrar\(\[30, 40, 30\]\)/, 'misión completa (cofre)');
  hay(/Sfx\.diamante\(\); aviso\(scene, '¡Compra completada!'\)/, 'compra con diamantes');

  console.log('— Tanda 2 —');
  Sfx.enMini = true; tocados = []; tasas = []; tonos = 0; tiempo += 5; Sfx.tone(800, 0.05, 'triangle', 0.04);
  ok(tocados[0] === 'pieza_boton' && Math.abs(tasas[0] - 1) < 1e-9 && !tonos, 'en un minijuego, un toque de pieza suena a «Botón de tela»');
  tocados = []; tasas = []; tiempo += 5; Sfx.tone(1200, 0.05, 'triangle', 0.04); ok(tasas[0] > 1.4, 'afinado según el tono de antes');
  tocados = []; tiempo += 5; Sfx.tone(200, 0.2, 'sawtooth', 0.05); ok(tocados[0] === 'error_cuerda', 'un tono de error suena a «Cuerda apagada»');
  Sfx.enMini = false; tocados = []; tonos = 0; tiempo += 5; Sfx.tone(800, 0.05, 'triangle', 0.04); ok(!tocados.length && tonos === 1, 'fuera de los minijuegos el tono sigue siendo tono');
  tocados = []; tasas = []; tiempo += 5; Sfx.play('telar_arpa', 1, 30, 1.5); ok(tasas[0] === 1.5, 'el telar sube de tono');
  // en el juego, fuera de los minijuegos ya no queda ningún tono suelto: todos van con su grabado
  const lineas = src.split('\n'); let met = '', sueltos = [];
  lineas.forEach((l, i) => { const m = /^  (\w+)\(.*\) \{/.exec(l); if (m) met = m[1];
    if (/Sfx\.tone\(/.test(l) && !met.startsWith('mini') && !['tone', 'jump', 'tap', 'error', 'stitch', 'bloom', 'collect', 'win', 'respawn', 'click', 'moneda', 'golpe', 'rebote', 'gota'].includes(met)
      && !/\(Sfx\.play\('/.test(l)) sueltos.push((i + 1) + ' ' + met); });
  ok(!sueltos.length, 'fuera de los minijuegos no queda ningún pitido sin su sonido grabado' + (sueltos.length ? ': ' + sueltos.join(', ') : ''));
  hay(/Sfx\.enMini = true;/, 'el minijuego avisa que está abierto'); hay(/const cerrar = \(\) => \{ Sfx\.enMini = false;/, 'y al cerrarse');
  console.log(mal ? `sonidos: ${mal} fallos` : 'sonidos: todo bien'); process.exit(mal ? 1 : 0);
})();

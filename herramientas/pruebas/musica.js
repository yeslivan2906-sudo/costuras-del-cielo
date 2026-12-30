// Prueba de la música del juego (Musica en index.html) con un AudioContext de mentira.
// Revisa: cada tema cuadra (compases completos y un acorde por compás), notas en rango, volumen de Ajustes,
// «Sonido: no», callada en historias y en segundo plano, cambio de tema sin cortar el mismo tema.
// Segunda parte: las 5 melodías grabadas (assets/musica/*.mp3) con un <audio> de mentira: qué archivo suena en cada
// pantalla, volumen, pausa en historias y segundo plano, fundido al cambiar y respaldo si un archivo falta.
// Uso: node herramientas/pruebas/musica.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html');
const html = fs.readFileSync(archivo, 'utf8');
const ini = html.indexOf('const Musica = {'), fin = html.indexOf('\n};\n', ini);
if (ini < 0 || fin < 0) { console.log('FALLA: no encontré Musica'); process.exit(1); }
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
let osc = 0;
const P = () => ({ value: 0, setValueAtTime(v) { this.value = v; }, exponentialRampToValueAtTime(v) { this.value = v; }, setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {} });
const nodo = () => ({ connect() {}, disconnect() {}, gain: P(), frequency: P(), threshold: P(), ratio: P(), Q: P(), type: '', start() { osc++; }, stop() {} });
const ctx = { state: 'running', currentTime: 0, sampleRate: 8000, destination: {},
  createGain: nodo, createOscillator: nodo, createBiquadFilter: nodo, createDynamicsCompressor: nodo, createConvolver: nodo,
  createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }), resume: () => Promise.resolve(), suspend: () => Promise.resolve() };
const Sfx = { ctx: null, on: true, init() {} };
const Save = { data: { ajustes: { musica: 80 } }, aj() { return this.data.ajustes; } };
const timers = []; const setInterval = f => { timers.push(f); return timers.length; }, clearInterval = id => { timers[id - 1] = null; };
const setTimeout = () => 0;
const capDe = L => L.cap;
const Musica = eval('(' + html.slice(ini + 'const Musica = '.length, fin + 2).replace(/;\s*$/, '') + ')');
// 1) los temas cuadran
for (const [n, T] of Object.entries(Musica.TEMAS)) {
  const compases = T.mel.split('|').map(c => c.trim()).filter(Boolean);
  const acordes = T.ac.split(' ');
  ok(compases.length === acordes.length, `${n}: ${compases.length} compases y ${acordes.length} acordes`);
  compases.forEach((c, i) => { const s = c.split(/\s+/).reduce((a, t) => a + (t.includes(':') ? +t.split(':')[1] : 1), 0);
    ok(Math.abs(s - T.compas) < 1e-9, `${n}: el compás ${i + 1} dura ${s} y no ${T.compas}`); });
}
for (const [n, T] of Object.entries(Musica.TEMAS)) {
  const { ev, largo } = Musica.compilar(T);
  ev.forEach(e => { ok(e[1] >= 40 && e[1] <= 100, `${n}: nota fuera de rango ${e[1]}`); ok(e[0] < largo, `${n}: nota después del final`); });
  T.mel.split(/[\s|]+/).filter(Boolean).forEach(t => { const nn = t.split(':')[0]; ok(nn === '-' || Musica.midi(nn) != null, `${n}: nota rara ${nn}`); });
  T.ac.split(' ').forEach(a => ok(/^[A-G]#?m?7?$/.test(a), `${n}: acorde raro ${a}`));
  // voces a la vez: notas que empiezan en el mismo medio pulso
  const porT = {}; ev.forEach(e => { const k = Math.round(e[0] * 2); porT[k] = (porT[k] || 0) + 1; });
  ok(Math.max(...Object.values(porT)) <= 6, `${n}: demasiadas notas juntas`);
}
ok(Musica.TEMAS.portada.mano === 'piano', 'la portada no es de piano');
// 2) sin audio despierto no suena, pero queda pendiente
Musica.tocar('portada'); ok(Musica.tema === 'portada' && !Musica.sonando, 'sonó sin que el audio despertara');
// 3) con audio: suena, volumen según Ajustes
// 21 dic 2026: la música de fondo está apagada (ENCENDIDA: false, Yesli: «Quitarla»): con audio despierto no suena nada
Sfx.ctx = ctx; ok(Musica.ENCENDIDA === true, 'la música de fondo debería estar encendida (canciones de Pixabay)'); Musica.ENCENDIDA = false; Musica.tocar('portada'); ok(!Musica.sonando, 'sonó música de fondo estando apagada');
// el resto prueba la máquina de música por si se vuelve a encender
Musica.ENCENDIDA = true; Musica.tocar('portada'); ok(Musica.sonando && Musica.sonando.nombre === 'portada', 'no arrancó la portada');
ok(osc > 0, 'no programó notas'); ok(Math.abs(Musica.maestro.gain.value - .55 * .8) < 1e-9, 'volumen no sigue Ajustes 80');
Save.data.ajustes.musica = 0; Musica.volumen(); ok(Musica.maestro.gain.value === 0, 'Música en 0 y sigue sonando');
Save.data.ajustes.musica = 100; Musica.volumen(); ok(Math.abs(Musica.maestro.gain.value - .55) < 1e-9, 'Música 100');
Sfx.on = false; Musica.volumen(); ok(Musica.maestro.gain.value === 0, '«Sonido: no» y suena'); Sfx.on = true; Musica.volumen();
Musica.callar(true); ok(Musica.maestro.gain.value === 0, 'suena durante la historia'); Musica.callar(false); ok(Musica.maestro.gain.value > 0, 'no volvió tras la historia');
Musica.oculta = true; Musica.volumen(); ok(Musica.maestro.gain.value === 0, 'suena en segundo plano'); Musica.oculta = false; Musica.volumen();
// 4) mismo tema no reinicia; otro tema cambia; el reloj avanza sin amontonar
const s1 = Musica.sonando; Musica.tocar('portada'); ok(Musica.sonando === s1, 'reinició el mismo tema');
for (let t = 0; t < 400; t++) { ctx.currentTime += .12; timers.forEach(f => f && f()); }
const antes = osc; ctx.currentTime += 300; timers.forEach(f => f && f()); ok(osc - antes <= 24, 'al volver de pausa amontonó notas');
Musica.tocar('cap3'); ok(Musica.sonando.nombre === 'cap3' && timers.filter(Boolean).length === 1, 'no cambió al tema del cap. III o dejó el viejo sonando');
// 5) qué suena en cada pantalla
ok(Musica.temaDe('Title', {}) === 'portada' && Musica.temaDe('Mundos', {}) === 'portada', 'menús sin piano');
ok(Musica.temaDe('Game', { L: { cap: 4 } }) === 'cap4', 'nivel del cap. IV');
ok(Musica.temaDe('Game', { L: { cap: 8 } }) === 'cap8', 'cap. VIII sin su melodía');
ok(Musica.temaDe('Capitulo', { sys: { settings: { data: { cap: 2 } } } }) === 'cap2', 'mapa del cap. II');
ok(Musica.temaDe('Boot', {}) === null, 'suena en la carga');
// 6) melodías grabadas
(async () => {
  const creados = [];
  class Audio { constructor(src) { this.src = src; this.volume = 1; this.paused = true; this.loop = false; this.oy = {}; creados.push(this); }
    play() { if (Audio.bloquear) return Promise.reject(new Error('sin toque')); this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; } load() {} removeAttribute(a) { if (a === 'src') this.src = ''; }
    addEventListener(e, f) { this.oy[e] = f; } }
  const tic = [];
  const setInterval = f => { tic.push(f); return tic.length; }, clearInterval = id => { tic[id - 1] = null; };
  const correr = n => { for (let i = 0; i < n; i++) tic.forEach(f => f && f()); };
  Sfx.on = true; Save.data.ajustes.musica = 80;
  const M = eval('(' + html.slice(ini + 'const Musica = '.length, fin + 2).replace(/;\s*$/, '') + ')');
  M.ENCENDIDA = true;   // prueba de las grabaciones por si se vuelve a encender la música
  for (const [k, a] of Object.entries(M.GRABADAS)) ok(fs.existsSync(path.join(path.dirname(archivo), M.RUTA, a + '.mp3')), `falta el archivo de ${k}: ${a}.mp3`);
  const ESCOGIDAS = { portada: 'magia_en_que_creer', cap1: 'viaje_magico', cap2: 'arbol_magico', cap3: 'pixie_makeover', cap4: 'que_camino_tomar', cap5: 'valle_encantado', cap6: 'magia_en_el_aire', cap7: 'ballet_de_cuento', cap8: 'llega_la_nieve', cap9: 'vals_de_la_carpa', cap10: 'arbol_de_la_vida', cap11: 'bailarina_de_cuerda', cap12: 'vals_del_cielo', cap13: 'cueva_de_cristal' };   // 21 dic, Pixabay; cap. VI 26 dic
  for (const [k, a] of Object.entries(ESCOGIDAS)) ok(M.GRABADAS[k] === a, `${k} no es la canción que Yesli escogió (${a})`);
  ok(M.GRABADAS.cap3, 'cap. III sin canción');
  ok(Object.values(M.GRABADAS).every(a => !['cajita_del_taller', 'lazos_de_colores', 'paseo_de_lumi', 'engranajes_de_colores', 'nubes_de_algodon'].includes(a)), 'quedó una melodía vieja en la portada o caps. I-V');
  ['portada', 'cap1', 'cap2', 'cap3', 'cap4', 'cap5', 'cap6', 'cap7', 'cap8'].forEach(k => ok(M.GRABADAS[k], `${k} sin melodía grabada`));
  Audio.bloquear = true; M.tocar('portada'); const a1 = creados[0]; await null;
  ok(a1 && a1.src.endsWith('magia_en_que_creer.mp3') && a1.loop, 'la portada no es Magic You Can Believe In en bucle');
  ok(M.sonando.bloqueado, 'sin toque debería esperar'); Audio.bloquear = false;
  M.sonando.bloqueado = false; correr(20); ok(!a1.paused && Math.abs(a1.volume - .7 * .8) < 1e-9, 'no sube al volumen de Ajustes 80: ' + a1.volume);
  M.tocar('portada'); ok(creados.length === 1, 'reinició la misma melodía');
  M.callar(true); ok(a1.volume === 0 && a1.paused, 'suena durante la historia'); M.callar(false); correr(2); ok(!a1.paused && a1.volume > 0, 'no volvió tras la historia');
  M.oculta = true; M.volumen(true); ok(a1.paused, 'suena en segundo plano'); M.oculta = false; M.volumen(true); ok(!a1.paused, 'no volvió del segundo plano');
  Sfx.on = false; M.volumen(true); ok(a1.paused, '«Sonido: no» y suena'); Sfx.on = true; M.volumen(true);
  Save.data.ajustes.musica = 0; M.volumen(true); ok(a1.volume === 0, 'Música en 0 y suena'); Save.data.ajustes.musica = 80; M.volumen(true);
  M.tocar('cap2'); const a2 = creados[1]; ok(a2.src.endsWith('arbol_magico.mp3'), 'el cap. II no es The Magic Tree');
  correr(3); ok(!a1.paused && a1.volume > 0 && a2.volume > 0, 'no hay fundido entre melodías');
  correr(30); ok(a1.paused && a1.src === '' && M.saliendo.length === 0, 'la melodía vieja no se soltó');
  correr(5); ok(tic.filter(Boolean).length === 1, 'quedaron relojes de más');
  M.tocar('cap8'); const a3 = creados[2]; ok(a3.src.endsWith('llega_la_nieve.mp3'), 'el cap. VIII no es Snow is Coming');
  Sfx.ctx = ctx; a3.oy.error(); ok(M.sinArchivo.cap8 && !M.sonando, 'si falta el archivo debe quedar en silencio, no con música de código');
console.log(fallas ? fallas + ' fallas' : 'música: todo bien (' + Object.keys(Musica.TEMAS).length + ' temas)');
process.exit(fallas ? 1 : 0);
})();

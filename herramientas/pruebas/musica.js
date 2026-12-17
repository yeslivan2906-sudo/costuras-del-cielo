// Prueba de la música del juego (Musica en index.html) con un AudioContext de mentira.
// Revisa: cada tema cuadra (compases completos y un acorde por compás), notas en rango, volumen de Ajustes,
// «Sonido: no», callada en historias y en segundo plano, cambio de tema sin cortar el mismo tema.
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
Sfx.ctx = ctx; Musica.tocar('portada'); ok(Musica.sonando && Musica.sonando.nombre === 'portada', 'no arrancó la portada');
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
ok(Musica.temaDe('Game', { L: { cap: 8 } }) === 'cap6', 'cap. VIII sin tema');
ok(Musica.temaDe('Capitulo', { sys: { settings: { data: { cap: 2 } } } }) === 'cap2', 'mapa del cap. II');
ok(Musica.temaDe('Boot', {}) === null, 'suena en la carga');
console.log(fallas ? fallas + ' fallas' : 'música: todo bien (' + Object.keys(Musica.TEMAS).length + ' temas)');
process.exit(fallas ? 1 : 0);

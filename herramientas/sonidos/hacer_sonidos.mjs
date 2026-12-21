// SONIDOS DEL JUEGO (20 dic 2026). Yesli: «Los sonidos todavía no los hemos hecho, necesito que mandes más audios o sonidos para
// el juego, muchos, y que no sean lo que diste». Hoy los efectos son pitidos hechos con osciladores (Sfx en index.html).
// Esto graba un paquete de efectos nuevos con instrumentos de verdad (banco GeneralUser GS, libre también para uso comercial,
// el mismo de la música) y algunos ruidos hechos por código (viento, papel, burbujas, resorte, zumbido). Varias opciones por
// acción para que Yesli elija. Uso: node hacer_sonidos.mjs <ruta GeneralUser.sf2> <carpeta de salida>
// (necesita spessasynth_core; luego `ffmpeg` pasa cada WAV a MP3, ver hacer_sonidos.sh)
import fs from 'fs';
import { BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer, audioToWav } from 'spessasynth_core';
const [, , SF2, SALIDA, TANDA = '1'] = process.argv; fs.mkdirSync(SALIDA, { recursive: true });   // TANDA 2 (21 dic): los momentos que aún pitaban
const RATE = 44100, TPQ = 480, BPM = 120, seg2tk = s => Math.round(s * BPM / 60 * TPQ);
const NOTAS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const m = n => typeof n === 'number' ? n : (([, a, o]) => 12 * (+o + 1) + NOTAS[a])(/^([A-G](?:#|b)?)(-?\d)$/.exec(n));
// ---------- MIDI mínimo ----------
const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
const pista = ev => { ev.sort((a, b) => a[0] - b[0] || (a[2] ?? 1) - (b[2] ?? 1)); let t = 0; const out = [];
  ev.forEach(([tt, bytes]) => { out.push(...vlq(tt - t), ...bytes); t = tt; }); out.push(0, 0xff, 0x2f, 0);
  return [0x4d, 0x54, 0x72, 0x6b, (out.length >>> 24) & 255, (out.length >>> 16) & 255, (out.length >>> 8) & 255, out.length & 255, ...out]; };
// una voz: { p: programa GM (o 'perc'), v: volumen, eco, pan, n: [[seg, nota, dur, fuerza]], bend: [[seg, -1..1]], rango: semitonos del bend }
const midiDe = voces => { const tracks = [pista([[0, [0xff, 0x51, 3, ...[16, 8, 0].map(k => (Math.round(60e6 / BPM) >> k) & 255)]]])];
  voces.forEach((V, k) => { const ch = V.p === 'perc' ? 9 : k >= 9 ? k + 1 : k, e = [];
    if (V.p !== 'perc') e.push([0, [0xc0 | ch, V.p]]);
    e.push([0, [0xb0 | ch, 7, V.v ?? 110]], [0, [0xb0 | ch, 10, V.pan ?? 64]], [0, [0xb0 | ch, 91, V.eco ?? 40]], [0, [0xb0 | ch, 93, V.coro ?? 0]]);
    if (V.bend) { e.push([0, [0xb0 | ch, 101, 0]], [0, [0xb0 | ch, 100, 0]], [0, [0xb0 | ch, 6, V.rango || 12]], [0, [0xb0 | ch, 38, 0]]);
      V.bend.forEach(([t, b]) => { const v = Math.max(0, Math.min(16383, Math.round(8192 + b * 8191))); e.push([seg2tk(t), [0xe0 | ch, v & 127, v >> 7], 0]); }); }
    V.n.forEach(([t, n, d, f]) => { e.push([seg2tk(t), [0x90 | ch, m(n), f ?? 100], 1], [seg2tk(t + d), [0x80 | ch, m(n), 0], 0]); });
    tracks.push(pista(e)); });
  return Uint8Array.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, TPQ >> 8, TPQ & 255, ...tracks.flat()]); };
// ---------- ruidos hechos por código (mono, se suman a los dos lados) ----------
let sem = 12345; const azar = () => ((sem = (sem * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const env = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d);
const RUIDO = {
  // viento: ruido filtrado que sube y baja (pasa-banda que se mueve)
  viento(dur, { f0 = 300, f1 = 1600, vol = .5 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, p = t / dur, f = f0 + (f1 - f0) * Math.sin(Math.PI * p), w = 2 * Math.PI * f / RATE, r = .985;
      const x = azar(), y = x * (1 - r) * 3 + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y; o[i] = y * vol * Math.sin(Math.PI * p) ** 1.5; } return o; },
  // papel: chasquidos cortos de ruido brillante (hoja que pasa, papel que se arruga)
  papel(dur, { golpes = 6, vol = .5 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let prev = 0;
    for (let g = 0; g < golpes; g++) { const t0 = (g / golpes) * dur * .8 + Math.abs(azar()) * .03, a = .4 + Math.abs(azar()) * .6;
      for (let i = Math.round(t0 * RATE); i < n; i++) { const t = i / RATE - t0; if (t > .06) break; const x = azar(); o[i] += (x - prev) * a * vol * Math.exp(-t / .012); prev = x; } } return o; },
  // burbuja / gota: un tono que sube rápido y se apaga
  burbuja(dur, { f0 = 400, f1 = 1300, vol = .6 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, f = f0 + (f1 - f0) * Math.min(1, t / (dur * .7)); fase += 2 * Math.PI * f / RATE; o[i] = Math.sin(fase) * vol * env(t, .004, dur / 4); } return o; },
  // resorte: tono que tiembla y baja (boing)
  resorte(dur, { f = 220, vol = .55 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, ff = f * (1 + .5 * Math.exp(-t * 6)) * (1 + .06 * Math.sin(2 * Math.PI * 22 * t)); fase += 2 * Math.PI * ff / RATE;
      o[i] = (Math.sin(fase) + .3 * Math.sin(2 * fase)) * vol * env(t, .003, dur / 3); } return o; },
  // zumbido de abeja: diente de sierra suave con vibrato
  zumbido(dur, { f = 190, vol = .25 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0, y = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, ff = f * (1 + .05 * Math.sin(2 * Math.PI * 9 * t)); fase = (fase + ff / RATE) % 1; const x = fase * 2 - 1; y += (x - y) * .25;
      o[i] = y * vol * Math.sin(Math.PI * Math.min(1, t / dur)) ** .6; } return o; },
  // tela que se rasga / cremallera: ruido con pulsos rápidos
  cremallera(dur, { pulsos = 40, vol = .45 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let y = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, p = .5 + .5 * Math.sin(2 * Math.PI * pulsos * t), x = azar(); y += (x - y) * .45; o[i] = y * vol * p * p * Math.sin(Math.PI * t / dur) ** .4; } return o; },
  // chirrido de bisagra (cofre que se abre)
  bisagra(dur, { f0 = 520, f1 = 760, vol = .2 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, f = f0 + (f1 - f0) * (t / dur) + 30 * Math.sin(2 * Math.PI * 13 * t); fase += 2 * Math.PI * f / RATE;
      const x = Math.sign(Math.sin(fase)) * .4 + Math.sin(3 * fase) * .3; o[i] = x * vol * Math.sin(Math.PI * t / dur) * (.6 + .4 * Math.abs(azar())); } return o; },
  // pop suave (abrir un menú, una burbuja que revienta)
  pop(dur, { f = 900, vol = .7 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, ff = f * Math.exp(-t * 18) + 120; fase += 2 * Math.PI * ff / RATE; o[i] = Math.sin(fase) * vol * Math.exp(-t / .03); } return o; },
  // silbato que baja (caerse)
  silbato(dur, { f0 = 1500, f1 = 350, vol = .35 } = {}) { const n = Math.round(dur * RATE), o = new Float32Array(n); let fase = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, f = f0 * Math.pow(f1 / f0, t / dur) * (1 + .015 * Math.sin(2 * Math.PI * 6 * t)); fase += 2 * Math.PI * f / RATE;
      o[i] = (Math.sin(fase) + .03 * azar()) * vol * env(t, .02, dur * .6); } return o; }
};
// ---------- el paquete: grupo, nombre que ve Yesli, voces de instrumentos y ruidos ----------
const S = [];
const add = (grupo, id, nombre, voces = [], ruidos = [], dur = 1.2) => S.push({ grupo, id, nombre, voces, ruidos, dur });
// Saltar
add('Saltar', 'saltar_arpa', 'Arpa que sube', [{ p: 46, v: 115, eco: 50, n: [[0, 'C5', .3, 90], [.035, 'E5', .3, 92], [.07, 'G5', .3, 96], [.105, 'C6', .4, 100]] }], [], .7);
add('Saltar', 'saltar_kalimba', 'Kalimba con brinco', [{ p: 108, v: 120, eco: 40, rango: 12, bend: [[0, -.25], [.12, .1], [.3, .1]], n: [[0, 'G5', .35, 110]] }], [], .7);
add('Saltar', 'saltar_ocarina', 'Silbidito que sube', [{ p: 79, v: 105, eco: 45, rango: 12, bend: [[0, -.6], [.16, 0]], n: [[0, 'A5', .22, 95]] }], [], .6);
// Tocar un botón
add('Botones', 'boton_madera', 'Toque de madera', [{ p: 115, v: 115, eco: 20, n: [[0, 'G5', .1, 100]] }], [], .4);
add('Botones', 'boton_marimba', 'Marimba', [{ p: 12, v: 115, eco: 30, n: [[0, 'E6', .2, 100]] }], [], .5);
add('Botones', 'boton_cajita', 'Cajita de música', [{ p: 10, v: 110, eco: 40, n: [[0, 'C7', .3, 95]] }], [], .6);
add('Botones', 'boton_pop', 'Burbujita', [], [['pop', 0, .12, { f: 1100, vol: .6 }]], .3);
// Error
add('Error', 'error_fagot', 'Fagot que baja', [{ p: 70, v: 110, eco: 25, n: [[0, 'E3', .16, 95], [.17, 'C3', .3, 100]] }], [], .7);
add('Error', 'error_cuerda', 'Cuerda apagada', [{ p: 28, v: 115, eco: 15, n: [[0, 'G3', .1, 105], [.12, 'Gb3', .2, 105]] }], [], .5);
add('Error', 'error_tuba', 'Tuba suave', [{ p: 58, v: 105, eco: 20, rango: 2, bend: [[0, 0], [.25, -.6]], n: [[0, 'Bb2', .35, 90]] }], [], .6);
// Coser (puntada)
add('Coser', 'coser_pizz', 'Cuerdas punteadas', [{ p: 45, v: 120, eco: 45, n: ['C5', 'E5', 'G5', 'C6'].map((x, i) => [i * .06, x, .25, 95 + i * 5]) }], [], .8);
add('Coser', 'coser_celesta', 'Celesta brillante', [{ p: 8, v: 115, eco: 60, n: ['E6', 'G6', 'B6', 'E7'].map((x, i) => [i * .07, x, .4, 90]) }], [], 1);
add('Coser', 'coser_hilo', 'Hilo que corre', [{ p: 46, v: 105, eco: 50, n: ['G4', 'B4', 'D5', 'G5', 'B5'].map((x, i) => [.1 + i * .045, x, .3, 85]) }], [['cremallera', 0, .3, { pulsos: 55, vol: .35 }]], .9);
// Moneda
add('Monedas', 'moneda_glock', 'Campanita de dos notas', [{ p: 9, v: 118, eco: 45, n: [[0, 'B6', .12, 100], [.08, 'E7', .5, 105]] }], [], .9);
add('Monedas', 'moneda_vibra', 'Vibráfono', [{ p: 11, v: 118, eco: 50, n: [[0, 'G6', .5, 105], [.07, 'D7', .5, 95]] }], [], 1);
add('Monedas', 'moneda_tambor', 'Tambor de acero', [{ p: 114, v: 120, eco: 40, n: [[0, 'C6', .3, 105], [.09, 'G6', .4, 105]] }], [], .8);
// Hoja dorada, secreto
add('Hojas y secretos', 'hoja_brillo', 'Brillito de celesta', [{ p: 8, v: 112, eco: 70, n: ['C6', 'E6', 'G6', 'C7', 'E7', 'G7'].map((x, i) => [i * .05, x, .5, 80 + i * 3]) }, { p: 'perc', v: 90, n: [[0, 81, .8, 70]] }], [], 1.3);
add('Hojas y secretos', 'hoja_campanas', 'Campanitas de viento', [{ p: 112, v: 105, eco: 80, n: ['A6', 'E7', 'C#7', 'B6', 'F#7'].map((x, i) => [i * .09, x, .6, 70 + (i % 2) * 15]) }], [], 1.4);
add('Hojas y secretos', 'secreto_coro', 'Coro mágico', [{ p: 52, v: 95, eco: 90, n: [[0, 'C5', 1, 75], [0, 'E5', 1, 70], [0, 'G5', 1, 70]] }, { p: 8, v: 100, eco: 70, n: ['G6', 'C7', 'E7'].map((x, i) => [.15 + i * .1, x, .5, 85]) }], [], 1.6);
// Diamante
add('Diamantes', 'diamante_cristal', 'Cristal', [{ p: 98, v: 115, eco: 70, n: [[0, 'E6', .6, 100], [.1, 'B6', .6, 95]] }], [], 1.3);
add('Diamantes', 'diamante_brillo', 'Tres campanitas altas', [{ p: 9, v: 115, eco: 60, n: [[0, 'E7', .3, 95], [.06, 'G#7', .3, 95], [.12, 'B7', .6, 100]] }, { p: 'perc', v: 80, n: [[0, 84, 1, 70]] }], [], 1.2);
// Corazón y poción
add('Corazones y pociones', 'corazon_flauta', 'Flauta que sube', [{ p: 73, v: 110, eco: 50, n: [[0, 'C5', .12, 90], [.12, 'E5', .12, 95], [.24, 'A5', .4, 100]] }], [], .9);
add('Corazones y pociones', 'pocion_burbujas', 'Poción con burbujas', [{ p: 11, v: 95, eco: 60, n: [[.2, 'E6', .4, 85]] }], [['burbuja', 0, .09, { f0: 350, f1: 900 }], ['burbuja', .07, .09, { f0: 450, f1: 1100 }], ['burbuja', .15, .1, { f0: 550, f1: 1400 }]], .9);
// Recibir un golpe
add('Golpes', 'golpe_tambor', 'Tambor grave', [{ p: 'perc', v: 115, n: [[0, 41, .3, 115]] }, { p: 70, v: 90, eco: 20, n: [[.02, 'D3', .2, 80], [.15, 'A2', .25, 80]] }], [], .7);
add('Golpes', 'golpe_timbal', 'Timbal suave', [{ p: 47, v: 115, eco: 30, n: [[0, 'G2', .4, 110]] }], [['papel', 0, .08, { golpes: 2, vol: .6 }]], .7);
// Remendar una criatura
add('Remendar criaturas', 'remendar_clarinete', 'Clarinete contento', [{ p: 71, v: 110, eco: 45, n: [[0, 'G4', .1, 90], [.1, 'C5', .1, 95], [.2, 'E5', .1, 95], [.3, 'G5', .35, 100]] }], [], 1);
add('Remendar criaturas', 'remendar_xilofono', 'Xilófono que sube', [{ p: 13, v: 115, eco: 35, n: ['C5', 'D5', 'E5', 'G5', 'C6'].map((x, i) => [i * .06, x, .3, 90 + i * 4]) }], [], .8);
// Abrir un cofre
add('Cofres', 'cofre_bisagra', 'Bisagra y fanfarria', [{ p: 9, v: 110, eco: 55, n: [[.35, 'C6', .2, 95], [.43, 'E6', .2, 95], [.51, 'G6', .5, 100]] }], [['bisagra', 0, .35, {}]], 1.2);
add('Cofres', 'cofre_cajita', 'Cajita de música', [{ p: 10, v: 112, eco: 60, n: ['G5', 'C6', 'E6', 'G6', 'E6', 'C7'].map((x, i) => [i * .09, x, .4, 90]) }], [], 1.2);
// Puerta dorada
add('Puerta dorada', 'puerta_coro', 'Coro y campanas', [{ p: 52, v: 100, eco: 90, n: [[0, 'C4', 1.4, 80], [0, 'G4', 1.4, 75], [0, 'E5', 1.4, 75]] }, { p: 14, v: 95, eco: 70, n: [[0, 'C6', 1.2, 90], [.3, 'G5', 1, 80]] }], [], 2);
add('Puerta dorada', 'puerta_arpa', 'Arpa y cuerdas', [{ p: 46, v: 110, eco: 70, n: ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6'].map((x, i) => [i * .045, x, .8, 80 + i * 3]) }, { p: 48, v: 85, eco: 80, n: [[.3, 'C5', 1.2, 70], [.3, 'E5', 1.2, 65]] }], [], 2);
// Minijuego resuelto
add('Minijuego resuelto', 'mini_xilofono', 'Fanfarria de xilófono', [{ p: 13, v: 118, eco: 40, n: [[0, 'G5', .12, 95], [.12, 'G5', .12, 95], [.24, 'C6', .12, 100], [.36, 'E6', .5, 105]] }], [], 1.1);
add('Minijuego resuelto', 'mini_pizz', 'Cuerdas y campanita', [{ p: 45, v: 118, eco: 40, n: [[0, 'C5', .2, 100], [.1, 'E5', .2, 100], [.2, 'G5', .2, 100], [.3, 'C6', .3, 105]] }, { p: 9, v: 105, eco: 50, n: [[.3, 'C7', .6, 95]] }], [], 1.1);
// Nivel completo
add('Nivel completo', 'nivel_fanfarria', 'Fanfarria pequeña', [{ p: 56, v: 100, eco: 40, n: [[0, 'G4', .15, 95], [.15, 'C5', .15, 100], [.3, 'E5', .15, 100], [.45, 'G5', .6, 110]] }, { p: 48, v: 95, eco: 70, n: [[.45, 'C4', .8, 80], [.45, 'E4', .8, 80], [.45, 'G4', .8, 80]] }, { p: 'perc', v: 100, n: [[.45, 49, 1, 80]] }], [], 1.8);
add('Nivel completo', 'nivel_cajita', 'Melodía de cajita', [{ p: 10, v: 115, eco: 60, n: ['E6', 'D6', 'C6', 'D6', 'E6', 'G6', 'C7'].map((x, i) => [i * .13, x, .4, 90]) }], [], 1.6);
add('Nivel completo', 'nivel_marimba', 'Marimba y flauta', [{ p: 12, v: 115, eco: 40, n: ['C5', 'E5', 'G5', 'C6', 'G5', 'C6'].map((x, i) => [i * .1, x, .3, 95]) }, { p: 73, v: 100, eco: 50, n: [[.5, 'E6', .7, 95]] }], [], 1.6);
// Caerse / volver a empezar
add('Caerse', 'caer_silbato', 'Silbato que baja', [], [['silbato', 0, .55, {}]], .7);
add('Caerse', 'caer_arpa', 'Arpa que baja', [{ p: 46, v: 110, eco: 50, n: ['C6', 'A5', 'F5', 'D5', 'B4', 'G4'].map((x, i) => [i * .05, x, .35, 95 - i * 3]) }], [], .9);
// Hongo saltarín (rebote)
add('Rebotes', 'rebote_resorte', 'Resorte', [], [['resorte', 0, .45, { f: 200 }]], .6);
add('Rebotes', 'rebote_bajo', 'Bajo que brinca', [{ p: 35, v: 120, eco: 20, rango: 12, bend: [[0, -.4], [.1, .2]], n: [[0, 'C3', .3, 110]] }], [], .5);
// Abejas, viento, agua
add('Abejas, viento y agua', 'abeja_zumbido', 'Zumbido de abeja', [], [['zumbido', 0, .8, {}]], .9);
add('Abejas, viento y agua', 'viento_sopla', 'Ráfaga de viento', [], [['viento', 0, 1.2, {}]], 1.3);
add('Abejas, viento y agua', 'agua_gota', 'Gotita en un charco', [], [['burbuja', 0, .12, { f0: 700, f1: 1700, vol: .5 }], ['burbuja', .1, .1, { f0: 500, f1: 1200, vol: .35 }]], .4);
// Cubo de hilos
add('Cubo de hilos', 'cubo_sale', 'Hilo que se suelta', [{ p: 45, v: 110, eco: 30, n: [[0, 'A5', .15, 100]] }], [['cremallera', .02, .18, { pulsos: 70, vol: .3 }]], .4);
add('Cubo de hilos', 'cubo_trabado', 'Hilo trabado', [{ p: 115, v: 110, eco: 10, n: [[0, 'C5', .06, 100], [.08, 'C5', .06, 90]] }], [], .3);
add('Cubo de hilos', 'cubo_girar', 'Girar el cubo', [], [['viento', 0, .3, { f0: 600, f1: 1800, vol: .4 }]], .4);
// Historias y menús
add('Historias y menús', 'pagina', 'Pasar la página', [], [['papel', 0, .25, { golpes: 5, vol: .45 }], ['viento', .02, .25, { f0: 900, f1: 2200, vol: .2 }]], .4);
add('Historias y menús', 'menu_abrir', 'Abrir un menú', [{ p: 11, v: 100, eco: 50, n: [[0, 'C6', .2, 85], [.06, 'G6', .3, 85]] }], [['pop', 0, .1, { f: 900, vol: .4 }]], .6);
add('Historias y menús', 'menu_cerrar', 'Cerrar un menú', [{ p: 11, v: 100, eco: 50, n: [[0, 'G6', .2, 85], [.06, 'C6', .3, 80]] }], [], .6);
// ---------- TANDA 2 (21 dic 2026). Yesli: «no, los otros sonidos»: los momentos que todavía sonaban con pitidos ----------
const S2 = [];
const add2 = (grupo, id, nombre, voces = [], ruidos = [], dur = 1.2) => S2.push({ grupo, id, nombre, voces, ruidos, dur });
// Atacar con la aguja
add2('Atacar con la aguja', 'aguja_silbido', 'Silbido de aguja', [{ p: 45, v: 100, eco: 20, n: [[.05, 'E6', .1, 95]] }], [['viento', 0, .16, { f0: 1800, f1: 4000, vol: .5 }]], .35);
add2('Atacar con la aguja', 'aguja_campana', 'Aguja con campanita', [{ p: 9, v: 105, eco: 30, n: [[0, 'A6', .15, 100]] }], [['viento', 0, .12, { f0: 2200, f1: 3800, vol: .35 }]], .4);
add2('Atacar con la aguja', 'aguja_cuerda', 'Cuerda que vibra', [{ p: 45, v: 115, eco: 25, rango: 12, bend: [[0, .3], [.12, -.1]], n: [[0, 'D6', .12, 105]] }], [], .35);
// Golpear a una criatura
add2('Golpear criaturas', 'criatura_golpe_tela', 'Golpe en la tela', [{ p: 'perc', v: 110, n: [[0, 45, .15, 100]] }], [['papel', 0, .07, { golpes: 2, vol: .7 }]], .35);
add2('Golpear criaturas', 'criatura_golpe_madera', 'Golpe de madera', [{ p: 115, v: 115, eco: 15, n: [[0, 'C5', .08, 110], [.05, 'G4', .08, 90]] }], [], .3);
// Criatura enojada
add2('Criatura enojada', 'enojo_fagot', 'Gruñido de fagot', [{ p: 70, v: 110, eco: 20, rango: 2, bend: [[0, 0], [.3, -.5]], n: [[0, 'A2', .4, 105], [0, 'E3', .4, 80]] }], [], .6);
add2('Criatura enojada', 'enojo_tambor', 'Tambores rápidos', [{ p: 'perc', v: 105, n: [[0, 45, .1, 90], [.08, 47, .1, 95], [.16, 50, .15, 110]] }], [], .5);
// Tijeras que cortan
add2('Tijeras que cortan', 'tijeras_clic', 'Clic de tijeras', [], [['papel', 0, .05, { golpes: 1, vol: .9 }], ['papel', .09, .05, { golpes: 1, vol: .9 }]], .3);
add2('Tijeras que cortan', 'tijeras_corte', 'Corte con brillo', [{ p: 9, v: 95, eco: 30, n: [[.08, 'E7', .1, 90]] }], [['cremallera', 0, .12, { pulsos: 90, vol: .5 }]], .35);
// Proyectiles (bolas de tela, agujas del jefe)
add2('Proyectiles', 'tiro_pop', 'Bolita que sale', [{ p: 115, v: 100, eco: 20, n: [[0, 'G5', .05, 90]] }], [['pop', 0, .1, { f: 700, vol: .6 }]], .3);
add2('Proyectiles', 'tiro_silbido', 'Silbido que pasa', [], [['silbato', 0, .25, { f0: 1600, f1: 900, vol: .3 }]], .35);
// Jefe aparece
add2('Aparece el jefe', 'jefe_timbales', 'Timbales y metales', [{ p: 47, v: 120, eco: 40, n: [[0, 'D2', .3, 100], [.2, 'D2', .3, 110], [.4, 'A2', .6, 120]] }, { p: 61, v: 100, eco: 50, n: [[.4, 'D3', .8, 95], [.4, 'A3', .8, 90], [.4, 'F3', .8, 90]] }], [], 1.6);
add2('Aparece el jefe', 'jefe_cuerdas', 'Cuerdas misteriosas', [{ p: 48, v: 105, eco: 70, n: [[0, 'C3', 1.2, 85], [0, 'Gb3', 1.2, 80], [.3, 'Eb4', .9, 80]] }, { p: 'perc', v: 90, n: [[0, 49, 1, 80]] }], [], 1.6);
// Golpear al jefe
add2('Golpear al jefe', 'jefe_golpe_campana', 'Campanada', [{ p: 14, v: 115, eco: 50, n: [[0, 'C5', .5, 110]] }], [['papel', 0, .05, { golpes: 1, vol: .6 }]], .8);
add2('Golpear al jefe', 'jefe_golpe_bombo', 'Bombo fuerte', [{ p: 'perc', v: 120, n: [[0, 36, .2, 120], [0, 49, .5, 70]] }], [], .7);
// Escudo del jefe
add2('Escudo del jefe', 'escudo_cristal', 'Cristal que rebota', [{ p: 98, v: 105, eco: 40, n: [[0, 'B6', .2, 95], [.05, 'F7', .2, 85]] }], [], .5);
add2('Escudo del jefe', 'escudo_metal', 'Metal que suena', [{ p: 'perc', v: 105, n: [[0, 80, .3, 110], [0, 53, .3, 100]] }], [], .5);
// Aviso del jefe (va a atacar)
add2('Aviso del jefe', 'aviso_trompeta', 'Trompetita', [{ p: 56, v: 100, eco: 30, n: [[0, 'E5', .12, 100], [.13, 'E5', .2, 105]] }], [], .5);
add2('Aviso del jefe', 'aviso_campanas', 'Campanas de alarma', [{ p: 14, v: 100, eco: 40, n: [[0, 'A5', .2, 100], [.15, 'A5', .3, 100]] }], [], .6);
// Jefe vencido
add2('Jefe vencido', 'jefe_vencido_orquesta', 'Orquesta que celebra', [{ p: 56, v: 105, eco: 50, n: [[0, 'C5', .15, 100], [.15, 'E5', .15, 100], [.3, 'G5', .15, 105], [.45, 'C6', .8, 115]] }, { p: 48, v: 95, eco: 70, n: [[.45, 'C4', 1, 85], [.45, 'E4', 1, 85], [.45, 'G4', 1, 85]] }, { p: 47, v: 110, n: [[.45, 'C2', .6, 110]] }, { p: 'perc', v: 100, n: [[.45, 57, 1.2, 90]] }], [], 2);
add2('Jefe vencido', 'jefe_vencido_arpa', 'Arpa y coro', [{ p: 46, v: 110, eco: 70, n: ['C4', 'G4', 'C5', 'E5', 'G5', 'C6'].map((x, i) => [i * .07, x, 1, 85]) }, { p: 52, v: 95, eco: 90, n: [[.3, 'C5', 1.3, 75], [.3, 'E5', 1.3, 70], [.3, 'G5', 1.3, 70]] }], [], 2);
// Plataforma que tiembla y se rompe
add2('Plataformas que se rompen', 'rompe_crujido', 'Crujido de rama', [], [['papel', 0, .35, { golpes: 7, vol: .6 }]], .45);
add2('Plataformas que se rompen', 'rompe_hilo', 'Hilo que se rompe', [{ p: 45, v: 110, eco: 20, rango: 12, bend: [[0, 0], [.1, -.8]], n: [[0, 'B5', .15, 110]] }], [['cremallera', 0, .1, { pulsos: 80, vol: .35 }]], .35);
add2('Plataformas que se rompen', 'rompe_tiembla', 'Tiembla y cae', [{ p: 'perc', v: 100, n: [[0, 69, .1, 80], [.07, 69, .1, 80], [.14, 69, .1, 90], [.28, 41, .2, 110]] }], [], .6);
// Bloque que cae y Lumi aplastada
add2('Bloques que caen', 'bloque_golpe', 'Golpe sordo', [{ p: 'perc', v: 120, n: [[0, 35, .3, 120]] }], [['papel', .01, .1, { golpes: 3, vol: .5 }]], .5);
add2('Bloques que caen', 'bloque_polvo', 'Polvo que se levanta', [{ p: 'perc', v: 100, n: [[0, 41, .2, 100]] }], [['viento', 0, .4, { f0: 300, f1: 900, vol: .4 }]], .5);
// Reloj contra tiempo
add2('Reloj', 'reloj_tic', 'Tic de reloj', [{ p: 115, v: 110, eco: 10, n: [[0, 'E6', .05, 100]] }], [], .2);
add2('Reloj', 'reloj_campanita', 'Campanita de reloj', [{ p: 10, v: 105, eco: 25, n: [[0, 'A6', .1, 95]] }], [], .3);
// Se acabó el tiempo
add2('Se acabó el tiempo', 'tiempo_fin_cuco', 'Cucú', [{ p: 73, v: 105, eco: 30, n: [[0, 'E5', .18, 100], [.25, 'C5', .3, 100]] }], [], .7);
add2('Se acabó el tiempo', 'tiempo_fin_campana', 'Campana grave', [{ p: 14, v: 110, eco: 60, n: [[0, 'G3', .9, 105]] }], [], 1.1);
// El cielo se descose (alarma)
add2('El cielo se descose', 'descose_cuerdas', 'Cuerdas que se tensan', [{ p: 48, v: 110, eco: 40, rango: 2, bend: [[0, 0], [.5, .8]], n: [[0, 'E3', .7, 100], [0, 'Bb3', .7, 95]] }], [['cremallera', .1, .5, { pulsos: 30, vol: .3 }]], .9);
add2('El cielo se descose', 'descose_tambores', 'Tambores de alerta', [{ p: 'perc', v: 110, n: [[0, 41, .15, 100], [.15, 41, .15, 100], [.3, 43, .2, 115]] }, { p: 58, v: 95, n: [[.3, 'D2', .5, 95]] }], [], .8);
// Compuertas y palancas
add2('Compuertas y palancas', 'compuerta_madera', 'Madera que se cierra', [{ p: 'perc', v: 110, n: [[0, 76, .1, 100], [.06, 77, .1, 110]] }], [], .3);
add2('Compuertas y palancas', 'compuerta_cremallera', 'Cremallera corta', [], [['cremallera', 0, .2, { pulsos: 50, vol: .5 }]], .3);
// Bajar por la cremallera / subir corrientes del telar
add2('Cremalleras', 'cremallera_baja', 'Bajar por la cremallera', [], [['cremallera', 0, .45, { pulsos: 35, vol: .45 }]], .5);
add2('Cremalleras', 'cremallera_tobogan', 'Tobogán que silba', [], [['silbato', 0, .4, { f0: 1200, f1: 500, vol: .25 }], ['cremallera', 0, .4, { pulsos: 45, vol: .25 }]], .5);
// El telar (cada hilo al tocarlo, sube de tono)
add2('El telar', 'telar_arpa', 'Cuerda de arpa', [{ p: 46, v: 115, eco: 45, n: [[0, 'G5', .4, 100]] }], [], .6);
add2('El telar', 'telar_celesta', 'Nota de celesta', [{ p: 8, v: 115, eco: 50, n: [[0, 'G6', .4, 100]] }], [], .6);
// Estrellas al ganar el nivel
add2('Estrellas al ganar', 'estrella_campana', 'Campanita por estrella', [{ p: 9, v: 115, eco: 50, n: [[0, 'E6', .2, 100], [.06, 'B6', .4, 105]] }], [], .7);
add2('Estrellas al ganar', 'estrella_brillo', 'Brillo de estrella', [{ p: 98, v: 110, eco: 60, n: [[0, 'C7', .5, 100]] }, { p: 'perc', v: 80, n: [[0, 81, .6, 70]] }], [], .8);
// Minijuegos: tocar una pieza o casilla
add2('Piezas de minijuegos', 'pieza_madera', 'Fichita de madera', [{ p: 115, v: 105, eco: 15, n: [[0, 'A5', .06, 95]] }], [], .25);
add2('Piezas de minijuegos', 'pieza_boton', 'Botón de tela', [{ p: 12, v: 105, eco: 20, n: [[0, 'C6', .1, 90]] }], [], .3);
add2('Piezas de minijuegos', 'pieza_pop', 'Pop suave', [], [['pop', 0, .08, { f: 1300, vol: .5 }]], .2);
// Cubo de hilos (los otros dos)
add2('Cubo de hilos: sacar un hilo', 'cubo_sale', 'Hilo que se suelta (el de antes)', [{ p: 45, v: 110, eco: 30, n: [[0, 'A5', .15, 100]] }], [['cremallera', .02, .18, { pulsos: 70, vol: .3 }]], .4);
add2('Cubo de hilos: sacar un hilo', 'cubo_sale_arpa', 'Hilo que sube con arpa', [{ p: 46, v: 110, eco: 40, n: [[0, 'E5', .2, 95], [.05, 'A5', .3, 100]] }], [['viento', 0, .2, { f0: 1500, f1: 3000, vol: .25 }]], .45);
add2('Cubo de hilos: girar', 'cubo_girar', 'Girar con viento (el de antes)', [], [['viento', 0, .3, { f0: 600, f1: 1800, vol: .4 }]], .4);
add2('Cubo de hilos: girar', 'cubo_girar_madera', 'Girar con clic de madera', [{ p: 115, v: 100, eco: 15, n: [[0, 'D5', .05, 90], [.1, 'G5', .05, 95]] }], [['viento', 0, .2, { f0: 500, f1: 1200, vol: .25 }]], .35);
if (TANDA === '2') { S.length = 0; S.push(...S2); }
// ---------- grabar ----------
const sf = SoundBankLoader.fromArrayBuffer(fs.readFileSync(SF2).buffer);
for (const X of S) {
  const total = Math.ceil(X.dur * RATE) + 128, L = new Float32Array(total), R = new Float32Array(total);
  if (X.voces.length) { const bytes = midiDe(X.voces);
    const synth = new SpessaSynthProcessor(RATE, { effectsEnabled: true, eventsEnabled: false }); synth.soundBankManager.addSoundBank(sf, 'main'); await synth.ready;
    const seq = new SpessaSynthSequencer(synth); seq.loadNewSongList([BasicMIDI.fromArrayBuffer(bytes.buffer)]); seq.loopCount = 0; seq.play();
    for (let i = 0; i < total; i += 128) { seq.processTick(); synth.process(L, R, i, Math.min(128, total - i)); } }
  X.ruidos.forEach(([tipo, t0, d, op]) => { const o = RUIDO[tipo](d, op), i0 = Math.round(t0 * RATE); for (let i = 0; i < o.length && i0 + i < total; i++) { L[i0 + i] += o[i]; R[i0 + i] += o[i]; } });
  // final suave (los últimos 80 ms) y volumen parejo
  const fin = Math.round(.08 * RATE); for (let i = 0; i < fin; i++) { const g = i / fin; L[total - 1 - i] *= g; R[total - 1 - i] *= g; }
  let pico = 0; for (let i = 0; i < total; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  const g = .85 / (pico || 1); for (let i = 0; i < total; i++) { L[i] *= g; R[i] *= g; }
  fs.writeFileSync(`${SALIDA}/${X.id}.wav`, Buffer.from(audioToWav([L, R], RATE)));
}
fs.writeFileSync(`${SALIDA}/sonidos${TANDA === '2' ? '2' : ''}.json`, JSON.stringify(S.map(({ grupo, id, nombre }) => ({ grupo, id, nombre })), null, 1));
console.log(S.length + ' sonidos en ' + SALIDA);

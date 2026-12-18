// Compone las melodías dulces de Costuras del Cielo y las graba con instrumentos de verdad
// (banco de sonidos GeneralUser GS, libre para crear música, también comercial) usando spessasynth_core.
// Uso: node componer.mjs <ruta GeneralUser.sf2> <carpeta de salida> [ids separados por coma, p. ej. dulce6,dulce7]
// Cada pieza: 16 compases (pasada A, ligera) + los mismos 16 (pasada B, más llena), con la cola del eco
// sumada al principio para que se repita sin corte.
import fs from 'fs';
import { BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer, audioToWav } from 'spessasynth_core';

const [, , SF2, SALIDA, SOLO] = process.argv;
const solo = SOLO ? SOLO.split(',') : null;
fs.mkdirSync(SALIDA, { recursive: true });

// ---------- notación ----------
const NOTAS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = n => { const m = /^([A-G](?:#|b)?)(\d)$/.exec(n); if (!m) throw new Error('nota ' + n); return 12 * (+m[2] + 1) + NOTAS[m[1]]; };
const melodia = s => { const ev = []; let t = 0; s.split(/[\s|]+/).filter(Boolean).forEach(tok => { const [n, d] = tok.split(':'); const dur = d ? +d : 1; if (n !== '-') ev.push([t, midi(n), dur]); t += dur; }); return { ev, largo: t }; };
const acorde = nom => { const m = /^([A-G](?:#|b)?)(m?)(7?)$/.exec(nom); const r = NOTAS[m[1]]; const t = [r, r + (m[2] ? 3 : 4), r + 7]; if (m[3]) t.push(r + 10); return t; };
// voicing cerca de una octava dada
const cerca = (pcs, base) => pcs.map(pc => { let n = base + ((pc - base) % 12 + 12) % 12; return n; }).sort((a, b) => a - b);

// ---------- acompañamientos (devuelven [tiempo, midi, dur, fuerza]) ----------
const PAT = {
  arpegio(ac, c, t0, o = 60) { const n = cerca(ac, o); const s = [n[0], n[1], n[2], n[0] + 12, n[2], n[1], n[2], n[0] + 12]; return Array.from({ length: c * 2 }, (_, k) => [t0 + k * .5, s[k % s.length], .9, k % 2 ? 48 : 58]); },
  arpegio6(ac, c, t0, o = 60) { const n = cerca(ac, o); const s = [n[0], n[1], n[2], n[0] + 12, n[2], n[1]]; return Array.from({ length: c }, (_, k) => [t0 + k, s[k % 6], 1.4, k % 3 ? 46 : 58]); },
  pizz(ac, c, t0) { const b = cerca([ac[0]], 43)[0], n = cerca(ac, 55); const e = [[t0, b, .9, 70]]; for (let k = 1; k < c; k++) n.slice(0, 3).forEach(x => e.push([t0 + k, x, .5, k % 2 ? 46 : 52])); return e; },
  vals(ac, c, t0) { const b = cerca([ac[0]], 43)[0], n = cerca(ac, 60); const e = [[t0, b, 1.6, 60]]; for (let k = 1; k < c; k++) n.slice(0, 3).forEach(x => e.push([t0 + k, x, .7, 40])); return e; },
  pad(ac, c, t0) { return cerca(ac, 55).slice(0, 3).map(x => [t0, x, c, 34]); },
  bajo(ac, c, t0) { const b = cerca([ac[0]], 36)[0]; return c === 4 ? [[t0, b, 1.8, 66], [t0 + 2, b + 7 > 47 ? b - 5 : b + 7, 1.8, 56]] : c === 6 ? [[t0, b, 2.8, 66], [t0 + 3, b + 7, 2.8, 54]] : [[t0, b, c * .9, 64]]; },
  brillo(ac, c, t0) { const n = cerca(ac, 79); return [[t0, n[2], 1, 40], [t0 + c / 2, n[0] + 12, 1, 34]]; }
};

// ---------- las piezas ----------
// inst: [programa GM, volumen 0-127, panorama 0-127, eco 0-127]
const PIEZAS = [
  { id: 'dulce1', nombre: 'Cajita del taller', bpm: 104, compas: 4,
    mel: 'E5 G5 C6:1.5 B5:.5 | B5 A5:.5 G5:.5 D5:2 | C6 B5:.5 A5:.5 E5 A5 | A5:1.5 G5:.5 F5:2 | E5 G5 C6 E6 | D6:1.5 C6:.5 B5 G5 | A5 C6 F5 A5 | G5:3 -:1 |' +
         'G5:.5 A5:.5 G5:.5 E5:.5 C5:2 | B4:.5 C5:.5 D5:.5 E5:.5 G5:2 | A5:.5 G5:.5 F5:.5 E5:.5 F5 A5 | G5:3 E5 | F5 E5 D5 F5 | B5 A5 G5 D6 | C6:4 | -:4',
    ac: 'C G Am F C G F G C Em F C Dm G C C',
    mano: [10, 112, 64, 50], a: { pat: 'arpegio', inst: [46, 80, 40, 60] }, b: [{ pat: 'pad', inst: [48, 70, 80, 70] }, { pat: 'bajo', inst: [32, 80, 64, 30] }], eco: [9, 70, 90, 60] },
  { id: 'dulce2', nombre: 'Paseo de Lumi', bpm: 116, compas: 4,
    mel: 'C5:.5 F5:.5 A5 G5:.5 F5:.5 C5 | D5:.5 F5:.5 Bb5 A5:.5 G5:.5 F5 | A5 C6 A5:.5 G5:.5 F5 | G5:3 -:1 | C5:.5 F5:.5 A5 G5:.5 F5:.5 C5 | D5:.5 F5:.5 Bb5 D6 C6 | Bb5:.5 A5:.5 G5:.5 A5:.5 Bb5 E5 | F5:3 -:1 |' +
         'D6 C6:.5 Bb5:.5 A5 Bb5 | C6 Bb5:.5 A5:.5 G5:2 | A5 G5:.5 F5:.5 E5 A5 | F5:3 A5 | Bb5 A5 G5 F5 | E5 G5 C6 Bb5 | A5:4 | -:4',
    ac: 'F Bb F C F Bb C F Bb C Am Dm Bb C F F',
    mano: [73, 105, 64, 55], a: { pat: 'pizz', inst: [45, 92, 50, 40] }, b: [{ pat: 'brillo', inst: [9, 60, 90, 60] }, { pat: 'bajo', inst: [32, 78, 64, 30] }], eco: [9, 52, 80, 60], shaker: true },
  { id: 'dulce3', nombre: 'Jardín de botones', bpm: 210, compas: 6,   // 6/8: cada «tiempo» es una corchea
    mel: 'D5:2 B4 D5:2 G5 | E5:2 C5 E5:2 G5 | B5:2 A5 G5:3 | F#5:3 D5:3 | E5:2 G5 B5:2 G5 | A5:2 G5 E5:3 | F#5:2 E5 D5:2 F#5 | G5:6 |' +
         'B5:2 D6 B5:2 G5 | C6:2 B5 A5:2 G5 | A5:2 E5 A5:2 C6 | B5:3 A5:3 | G5:2 A5 B5:2 G5 | E5:2 G5 C6:3 | B5:2 A5 F#5:2 A5 | G5:6',
    ac: 'G C G D Em C D G G C Am D G C D G',
    mano: [108, 112, 64, 50], a: { pat: 'arpegio6', inst: [12, 78, 44, 40] }, b: [{ pat: 'bajo', inst: [32, 80, 64, 30] }, { pat: 'pad', inst: [48, 56, 84, 70] }], eco: [9, 58, 90, 60] },
  { id: 'dulce4', nombre: 'Nubes de algodón', bpm: 92, compas: 3,
    mel: 'F#5 A5 D6 | B5:2 G5 | A5:1.5 G5:.5 E5 | F#5:3 | D5 F#5 B5 | A5:2 G5 | E5 G#5 B5 | A5:3 |' +
         'A5:1.5 B5:.5 A5 | G5 B5 D6 | F#5:1.5 G5:.5 A5 | F#5:2 D5 | E5 G5 B5 | C#6 B5 G5 | D6:3 | -:3',
    ac: 'D G A D Bm G E A D G D Bm G A D D',
    mano: [8, 118, 64, 70], a: { pat: 'vals', inst: [46, 78, 40, 60] }, b: [{ pat: 'pad', inst: [48, 64, 84, 80] }], eco: [10, 62, 88, 70] },
  { id: 'dulce5', nombre: 'Hilo de estrellas', bpm: 124, compas: 4,
    mel: 'F5:.5 F5:.5 D5:.5 F5:.5 Bb5 F5 | G5:.5 G5:.5 Eb5:.5 G5:.5 Bb5 G5 | F5 D5:.5 Eb5:.5 F5 Bb4 | C5:3 -:1 | F5:.5 F5:.5 D5:.5 F5:.5 Bb5 D6 | C6:.5 Bb5:.5 G5 Eb5 G5 | F5 A5 C6 A5 | Bb5:3 -:1 |' +
         'G5 Bb5 Eb6 Bb5 | A5 C6 A5 F5 | D5 F5 A5 F5 | G5:2 Bb5:2 | Eb5 G5 Bb5 Eb6 | D6 C6 A5 C6 | Bb5:4 | -:4',
    ac: 'Bb Eb Bb F Bb Eb F Bb Eb F Dm Gm Eb F Bb Bb',
    mano: [79, 112, 64, 50], a: { pat: 'pizz', inst: [45, 90, 50, 40] }, b: [{ pat: 'brillo', inst: [9, 58, 90, 60] }, { pat: 'bajo', inst: [32, 78, 64, 30] }], eco: [8, 50, 80, 60], shaker: true },
  // 17 dic, 5 PM: Yesli pidió 3 más para que cada capítulo tenga la suya (III máquina de coser, VII ríos de cinta, VIII nieve de algodón)
  { id: 'dulce6', nombre: 'Engranajes de colores', bpm: 120, compas: 4,
    mel: 'C#5:.5 E5:.5 A5 E5:.5 C#5:.5 A4 | B4:.5 E5:.5 G#5 B5 G#5 | A5:.5 G#5:.5 F#5 C#5 F#5 | F#5:3 -:1 | C#5:.5 E5:.5 A5 C#6 A5 | B5:.5 A5:.5 G#5 E5 B5 | A5 F#5:.5 E5:.5 D5 F#5 | E5:3 -:1 |' +
         'F#5 A5 D6 A5 | G#5 B5 E6:2 | E5:.5 G#5:.5 C#6 B5 G#5 | A5:3 F#5 | D5:.5 F#5:.5 A5 D6 C#6 | B5 G#5 E5 B5 | A5:4 | -:4',
    ac: 'A E F#m D A E D E D E C#m F#m D E A A',
    mano: [13, 110, 64, 45], a: { pat: 'arpegio', inst: [12, 80, 44, 40] }, b: [{ pat: 'bajo', inst: [32, 80, 64, 30] }, { pat: 'brillo', inst: [9, 56, 88, 60] }], eco: [9, 50, 84, 60], shaker: true },
  { id: 'dulce7', nombre: 'Río de cintas', bpm: 180, compas: 6,   // 6/8
    mel: 'G5:2 Bb5 Eb6:2 Bb5 | C6:2 Ab5 Eb5:3 | G5:2 F5 Eb5:2 G5 | F5:3 D5:3 | Eb5:2 G5 C6:2 Bb5 | Ab5:2 G5 F5:2 Eb5 | D5:2 F5 Bb5:2 Ab5 | G5:6 |' +
         'C6:2 Eb6 C6:2 Ab5 | Bb5:2 D6 F6:3 | D6:2 Bb5 G5:2 Bb5 | C6:3 G5:3 | Ab5:2 C6 Eb6:2 C6 | Ab5:2 F5 C6:2 Ab5 | G5:2 F5 D5:2 F5 | Eb5:6',
    ac: 'Eb Ab Eb Bb Cm Ab Bb Eb Ab Bb Gm Cm Ab Fm Bb Eb',
    mano: [74, 108, 64, 60], a: { pat: 'arpegio6', inst: [46, 80, 44, 60] }, b: [{ pat: 'bajo', inst: [32, 76, 64, 30] }, { pat: 'pad', inst: [48, 58, 84, 80] }], eco: [8, 50, 90, 70] },
  { id: 'dulce8', nombre: 'Nieve de algodón', bpm: 84, compas: 3,
    mel: 'G#5 B5 E6 | C#6:2 A5 | B5:1.5 A5:.5 G#5 | F#5:3 | E5 G#5 C#6 | B5:2 A5 | A5:1.5 G#5:.5 F#5 | D#5:3 |' +
         'E5 A5 C#6 | D#6:2 B5 | B5:1.5 C#6:.5 B5 | G#5:2 E5 | C#6 B5 A5 | F#5 A5 D#6 | E6:3 | -:3',
    ac: 'E A E B C#m A F#m B A B G#m C#m A B E E',
    mano: [11, 112, 64, 70], a: { pat: 'arpegio', inst: [8, 70, 44, 70] }, b: [{ pat: 'pad', inst: [48, 62, 84, 80] }, { pat: 'bajo', inst: [32, 70, 64, 30] }], eco: [9, 50, 90, 70] }
];

// ---------- escritor de MIDI (formato 1) ----------
const TPQ = 480;
const vlq = n => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
function pista(eventos) {   // eventos: [tick, bytes[]]
  eventos.sort((a, b) => a[0] - b[0] || (a[2] || 0) - (b[2] || 0));
  const out = []; let ant = 0;
  for (const [t, by] of eventos) { out.push(...vlq(Math.max(0, t - ant)), ...by); ant = t; }
  out.push(0, 0xff, 0x2f, 0);
  return [0x4d, 0x54, 0x72, 0x6b, (out.length >>> 24) & 255, (out.length >>> 16) & 255, (out.length >>> 8) & 255, out.length & 255, ...out];
}
let semilla = 7; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
function construir(P) {
  const { ev: mel, largo: largoMel } = melodia(P.mel), acs = P.ac.split(' ');
  const L = acs.length * P.compas; if (Math.abs(largoMel - L) > 1e-9) throw new Error(P.id + ': melodía ' + largoMel + ' ≠ ' + L);
  const beat = P.compas === 6 ? TPQ / 2 : TPQ, tk = b => Math.round(b * beat);
  const tracks = [];
  const tempoUs = Math.round(60e6 / (P.compas === 6 ? P.bpm / 2 : P.bpm));
  tracks.push(pista([[0, [0xff, 0x51, 3, (tempoUs >> 16) & 255, (tempoUs >> 8) & 255, tempoUs & 255]],
    [0, P.compas === 6 ? [0xff, 0x58, 4, 6, 3, 24, 8] : [0xff, 0x58, 4, P.compas, 2, 24, 8]]]));
  let canal = 0;
  const instPista = (inst, notas) => {
    const ch = canal++ === 9 ? canal++ : canal - 1, [prog, vol, pan, eco] = inst, e = [];
    e.push([0, [0xc0 | ch, prog]], [0, [0xb0 | ch, 7, vol]], [0, [0xb0 | ch, 10, pan]], [0, [0xb0 | ch, 91, eco]], [0, [0xb0 | ch, 93, 0]]);
    notas.forEach(([t, m, d, v]) => { const vv = Math.max(1, Math.min(127, Math.round(v + (azar() - .5) * 8))); e.push([tk(t), [0x90 | ch, m, vv], 1], [tk(t + d * .95), [0x80 | ch, m, 0], 0]); });
    tracks.push(pista(e));
  };
  const dos = (f) => [0, 1].flatMap(p => f(p));   // pasada A (0) y B (1)
  // melodía: las dos pasadas; en la B, un poco más fuerte
  instPista(P.mano, dos(p => mel.map(([t, m, d]) => [t + p * L, m, d, p ? 98 : 90])));
  // eco de la melodía una octava arriba (solo en la pasada B), suave
  instPista(P.eco, mel.map(([t, m, d]) => [t + L, m + 12 > 100 ? m : m + 12, Math.min(d, 1.5), 42]));
  // acompañamiento principal en las dos pasadas
  instPista(P.a.inst, dos(p => acs.flatMap((c, i) => PAT[P.a.pat](acorde(c), P.compas, p * L + i * P.compas))));
  // capas que entran en la pasada B (y el bajo también en la A, más suave)
  P.b.forEach(c => instPista(c.inst, dos(p => (p || c.pat === 'bajo') ? acs.flatMap((a, i) => PAT[c.pat](acorde(a), P.compas, p * L + i * P.compas)).map(n => [n[0], n[1], n[2], p ? n[3] : n[3] * .75]) : [])));
  if (P.shaker) {   // maracas suaves en corcheas, solo en la pasada B
    const e = [];
    for (let b = 0; b < L; b += .5) { const t = tk(L + b); e.push([t, [0x99, 70, b % 1 ? 30 : 44], 1], [t + 60, [0x89, 70, 0], 0]); }
    tracks.push(pista([[0, [0xb9, 7, 70]], [0, [0xb9, 91, 30]], ...e]));
  }
  // la cola: 2 compases del primer acorde para que el eco suene (se suma luego al principio)
  const hdr = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, (TPQ >> 8) & 255, TPQ & 255];
  return { bytes: Uint8Array.from([...hdr, ...tracks.flat()]), segLoop: 2 * L * 60 / P.bpm };
}

// ---------- grabar ----------
const RATE = 44100;
const sf = SoundBankLoader.fromArrayBuffer(fs.readFileSync(SF2).buffer);
for (const P of PIEZAS) {
  if (solo && !solo.includes(P.id)) continue;
  const { bytes, segLoop } = construir(P);
  fs.writeFileSync(`${SALIDA}/${P.id}.mid`, bytes);
  const synth = new SpessaSynthProcessor(RATE, { effectsEnabled: true, eventsEnabled: false });
  synth.soundBankManager.addSoundBank(sf, 'main');
  await synth.ready;
  const seq = new SpessaSynthSequencer(synth);
  seq.loadNewSongList([BasicMIDI.fromArrayBuffer(bytes.buffer)]);
  seq.loopCount = 0; seq.play();
  const total = Math.ceil((segLoop + 3) * RATE), L = new Float32Array(total), R = new Float32Array(total);
  for (let i = 0; i < total; i += 128) { seq.processTick(); synth.process(L, R, i, Math.min(128, total - i)); }
  // bucle sin corte: la cola después del final se suma al principio
  const n = Math.round(segLoop * RATE), oL = L.slice(0, n), oR = R.slice(0, n);
  for (let i = n; i < total; i++) { oL[i - n] += L[i]; oR[i - n] += R[i]; }
  let pico = 0; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(oL[i]), Math.abs(oR[i]));
  const g = .89 / (pico || 1); for (let i = 0; i < n; i++) { oL[i] *= g; oR[i] *= g; }
  fs.writeFileSync(`${SALIDA}/${P.id}.wav`, Buffer.from(audioToWav([oL, oR], RATE)));
  console.log(P.id, P.nombre, (n / RATE).toFixed(1) + ' s');
}
fs.writeFileSync(`${SALIDA}/piezas.json`, JSON.stringify(PIEZAS.map(p => ({ id: p.id, nombre: p.nombre }))));

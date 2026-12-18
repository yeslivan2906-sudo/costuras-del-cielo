// Lee un WAV float de 32 bits (estéreo) de FluidSynth, suma lo que pasa del final del bucle al principio,
// normaliza a 0.89 y escribe un WAV de 16 bits. Uso: node bucle_wav.mjs <entrada> <piezas.json> <id> <salida>
import fs from 'fs';
const [, , ENT, JSON_, ID, SAL] = process.argv;
const seg = JSON.parse(fs.readFileSync(JSON_)).find(p => p.id === ID).segLoop;
const buf = fs.readFileSync(ENT);
let o = 12, fmt, datos;
while (o < buf.length) { const id = buf.toString('ascii', o, o + 4), len = buf.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { tag: buf.readUInt16LE(o + 8), ch: buf.readUInt16LE(o + 10), rate: buf.readUInt32LE(o + 12), bits: buf.readUInt16LE(o + 22) }; if (id === 'data') datos = buf.subarray(o + 8, o + 8 + len); o += 8 + len + (len & 1); }
if (!fmt || fmt.bits !== 32 || fmt.ch !== 2) throw new Error('formato inesperado ' + JSON.stringify(fmt));
const total = datos.length / 8, n = Math.round(seg * fmt.rate);
const L = new Float32Array(n), R = new Float32Array(n);
for (let i = 0; i < total; i++) { const j = i % n; L[j] += datos.readFloatLE(i * 8); R[j] += datos.readFloatLE(i * 8 + 4); }
let pico = 0; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
const g = .89 / (pico || 1), out = Buffer.alloc(44 + n * 4);
out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(fmt.rate, 24); out.writeUInt32LE(fmt.rate * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4); out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4); }
fs.writeFileSync(SAL, out);
console.log(ID, (n / fmt.rate).toFixed(1) + ' s, pico', pico.toFixed(3), total > n * 2 ? '(¡cola larga!)' : '');

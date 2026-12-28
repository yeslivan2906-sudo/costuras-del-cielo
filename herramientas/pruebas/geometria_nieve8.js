// REVISIÓN SIN NAVEGADOR de los 12 niveles del Cap. VIII «Nieve de algodón» (27 dic 2026): lee el bloque <cap8-niveles> de
// index.html y revisa cada nivel con herramientas/nieve8/revisar8.js (física del juego, subidas, huecos, secretos, misión).
// Uso: node herramientas/pruebas/geometria_nieve8.js [index.html]
const fs = require('fs'), src = fs.readFileSync(process.argv[2] || __dirname + '/../../index.html', 'utf8');
const revisar = require('../nieve8/revisar8.js');
const bloque = src.match(/\/\/ <cap8-niveles>([\s\S]*?)\/\/ <\/cap8-niveles>/)[1];
const CAP8 = new Function(bloque + '; return CAP8;')();
const juego = src.match(/const juego = \{([\s\S]*?)\}\[A\.tipo\]/)[1], minis = [...juego.matchAll(/\b(\w+): \(\) =>/g)].map(m => m[1]);
let fallos = 0;
CAP8.forEach((L, i) => { const f = revisar(L, minis); fallos += f.length; console.log(`8-${i + 1} «${L.name}»: ${f.length ? 'FALLA\n  ' + f.join('\n  ') : 'bien'}`); });
const ok = CAP8.length === 12 && /CAP8\.forEach\(L => \{ LEVELS\[L\.key\] = L; \}\)/.test(src) && /CAP8\.forEach\(\(L, i\) => \{ RELOJ\[L\.key\]/.test(src);
console.log(ok && !fallos ? 'TODO CORRECTO' : `FALLAN ${fallos + (ok ? 0 : 1)}`); process.exit(ok && !fallos ? 0 : 1);

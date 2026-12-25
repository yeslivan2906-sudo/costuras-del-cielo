// Prueba sin navegador de las HABILIDADES de los personajes (21 dic 2026, lista aprobada por Yesli): cada personaje tiene
// la suya escrita (y traducida), el Taller ya no tiene capuchas, Ámbar atrae monedas y hojas cercanas y Lía usa su poción
// del nivel antes que las guardadas.
// Uso: node herramientas/pruebas/habilidades.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html'), src = fs.readFileSync(archivo, 'utf8');
const tsv = fs.readFileSync(path.join(path.dirname(archivo), 'herramientas/idiomas/traducciones.tsv'), 'utf8');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
function metodo(nombre) { const a = src.indexOf('\n  ' + nombre + '('); if (a < 0) throw new Error('no está ' + nombre); let i = src.indexOf('{', a), d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  const args = src.slice(src.indexOf('(', a) + 1, src.indexOf(')', a)); return new Function('s', 'Save', ...args.split(',').map(x => x.trim()).filter(Boolean), src.slice(i + 1, j)); }
const sk = src.indexOf('const SKINS = ['), skf = src.indexOf('\n];\n', sk) + 4, hi = src.indexOf('const PERSONAJES = '), hf = src.indexOf('const hab = ', hi);
const { SKINS, PERSONAJES, HABILIDADES } = eval(src.slice(sk, skf) + src.slice(hi, hf) + '({ SKINS, PERSONAJES, HABILIDADES })');
// 1) cada personaje tiene su habilidad, con texto en inglés y portugués
ok(PERSONAJES.length === 26, 'personajes: ' + PERSONAJES.length);   // 12 + 10 del Taller (23 dic) + 4 (25 dic 2026)
PERSONAJES.forEach(k => { const H = HABILIDADES[k.id]; ok(H && H.txt, k.id + ' sin habilidad');
  if (H) ok(tsv.split('\n').some(l => l.startsWith(H.txt + '\t')), 'falta traducir: ' + H.txt); });
ok(!HABILIDADES.clasica, 'Lumi no lleva habilidad extra');
// 2) el Taller sin capuchas
ok(!/\['capuchas', 'Capuchas'\]|verCapuchas|CAPUCHAS_PRONTO|tab: 'capuchas'/.test(src), 'todavía hay capuchas en el Taller');
// 3) Ámbar: atrae lo cercano, no lo lejano
const s = v => v * 2, iman = metodo('imanAmbar');
const pieza = (x, y) => ({ x, y, active: true, body: { enable: true }, setScale() { return this; }, setAngle() { return this; } });
const cerca = pieza(s(140), s(100)), lejos = pieza(s(400), s(100)), hoja = pieza(s(100), s(60));
const sc = { hab: HABILIDADES.ambar, coinItems: [cerca, lejos], leafItems: [hoja], tweens: { killTweensOf() {} } };
const p = { x: s(100), y: s(108) };
for (let k = 0; k < 40; k++) iman.call(sc, s, null, p, 16);
ok(Math.abs(cerca.x - p.x) < s(3) && Math.abs(hoja.x - p.x) < s(3), 'Ámbar no atrajo la moneda o la hoja cercana');
ok(lejos.x === s(400), 'Ámbar atrajo una moneda lejana');
// 4) Lía: la poción del nivel se usa primero y no toca las guardadas
const usar = metodo('useSlot'), Save = { data: { pociones: 2 }, save() {} };
global.Sfx = { init() {}, click() {}, pocion() {} };
const g = { pocionLia: 1, hearts: 3, maxHearts: 5, refreshHearts() {}, refreshSlots() {}, sparks: { explode() {} }, numero() {}, hint() {}, player: { x: 0, y: 0 }, L: { leaves: [] }, leaves: 0, spools: 0 };
usar.call(g, s, Save, 'potion');
ok(g.pocionLia === 0 && Save.data.pociones === 2 && g.hearts === 4, 'Lía no usó su poción del nivel primero');
usar.call(g, s, Save, 'potion'); ok(Save.data.pociones === 1 && g.hearts === 5, 'después usa las guardadas');
console.log(fallas ? fallas + ' fallas' : 'habilidades: todo bien');
process.exit(fallas ? 1 : 0);

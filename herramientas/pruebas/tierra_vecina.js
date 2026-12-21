// Prueba de la llegada a la tierra vecina (sin navegador): node herramientas/pruebas/tierra_vecina.js
// · HISTORIAS.vecina usa imágenes que están en los paquetes; sus textos tienen inglés y portugués
// · cada escena tiene coreografía (DIRIGEV) y corre 14 s sin errores; Lumi y Nube aparecen y quedan dentro de la pantalla
// · se llega al ganar el duelo del Cap. V (después de '5fin2'), el mapa del mundo trae el letrero, la escena está registrada
// · los tres círculos del mapa (VI, VII, VIII) caen sobre los círculos vacíos del dibujo de Yesli y no se tocan entre sí
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), src = fs.readFileSync(path.join(R, 'herramientas/historia/historia.js'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA:', m); } };
const claves = new Set(); ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].forEach(f => { const t = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); for (const m of t.matchAll(/"([a-z0-9_]+\/[a-z0-9_]+)"\s*:/gi)) claves.add(m[1]); });
const ini = src.indexOf('const HISTORIAS = {'), fin = src.indexOf('};\nconst historiaVista');
const HISTORIAS = new Function('TOMA_CORTE', 'TOMA_MUNDOS', 'return ' + src.slice(ini + 'const HISTORIAS = '.length, fin + 1))({}, {});
const TRAD = new Set(fs.readFileSync(path.join(R, 'herramientas/idiomas/traducciones.tsv'), 'utf8').split('\n').filter(l => l.split('\t').length >= 3 && l.split('\t')[1] && l.split('\t')[2]).map(l => l.split('\t')[0]));
const H = HISTORIAS.vecina; ok(H, 'falta HISTORIAS.vecina');
H.escenas.forEach((e, i) => {
  ok(claves.has('historia/' + e.img), `vecina.${i + 1}: fondo ${e.img} no está en los paquetes`);
  if (e.antes) ok(claves.has('historia/' + e.antes), `vecina.${i + 1}: ${e.antes} no está`);
  [...(e.actores || []), ...(e.fijos || [])].forEach(a => ok(claves.has('historia/' + a), `vecina.${i + 1}: personaje ${a} no está`));
  ok(TRAD.has(e.t), `vecina.${i + 1}: falta traducción de «${e.t.slice(0, 40)}…»`);
  if (e.q) ok(['Lumi', 'Nube'].includes(e.q), `vecina.${i + 1}: habla alguien nuevo (${e.q}); Yesli no quiere personajes nuevos`);
});
[H.titulo, H.grande, H.cinta, H.boton].forEach(x => ok(TRAD.has(x), 'falta traducción de ' + x));
// 15 dic 2026: el mapa de 3 círculos se quitó; con el mapa del mundo de 8 capítulos, después del duelo se ve la llegada y se va al mapa del mundo
ok(!claves.has('menus/mapa_tierra_vecina'), 'el mapa viejo de la tierra vecina sigue en los paquetes');
ok(claves.has('menus/mapa_mundo8'), 'falta el mapa del mundo de 8 capítulos');
ok(/if \(sc\.textures\.exists\('a\/menus\/mapa_mundo8'\)\) return conHistoria\('vecina', \(\) => \{ try \{ sc\.scene\.start\('Mundos', \{ cont: true \}\)/.test(html), 'después del duelo no va al mapa del mundo');
['Muy pronto', 'Nuevo', 'Tierra del Tapiz', 'Ver la llegada', 'Jardines bordados', 'Ríos de cinta', 'Nieve de algodón'].forEach(x => ok(TRAD.has(x), 'falta traducción de ' + x));
// coreografía
const a = src.indexOf('  const DIRIGEV = ['), b = src.indexOf('  const DIRIGE = cap1');
const ctx = new Proxy({ canvas: { width: 720, height: 1280 } }, { get: (o, p) => p in o ? o[p] : () => ({ addColorStop() {} }), set: () => true });
const curva = new Function('return ' + src.slice(src.indexOf('function curva('), src.indexOf('  function brillo(')))();
let puestos = {}, n = 0, tHabla = 1e9; const ES = [];
const pon = (k, x, y, h, o = {}) => { if (!ES[n].pj[k]) return; puestos[k] = { x, y, h, a: o.a === undefined ? 1 : o.a }; };
const stub = () => {}, hilo = (c, ps, k) => ps[Math.max(0, Math.floor(ps.length * k) - 1)];
const mk = new Function('curva', 'pon', 'ocultar', 'part', 'brillo', 'hilo', 'sViento', 'sBrillo', 'salto', 'rebote', 'resp', 'ease', 'R', 'ES', 'getN', 'getTH',
  src.slice(a, b).replace(/ES\[n\]/g, 'ES[getN()]').replace(/tHabla/g, 'getTH()') + '\nreturn DIRIGEV;');
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const DV = mk(curva, pon, stub, stub, stub, hilo, stub, stub, (t, t1) => 0, () => 0, () => 1, ease, Math.random, ES, () => n, () => tHabla);
ok(DV.length === H.escenas.length, 'DIRIGEV no tiene una coreografía por escena');
ok(src.includes("String(cap) === 'vecina' ? DIRIGEV"), 'falta el selector de DIRIGEV');
H.escenas.forEach((e, i) => {
  ES.length = 0; H.escenas.forEach(x => { const pj = {}; [...(x.actores || []), ...(x.fijos || [])].forEach(k => pj[k] = { style: {} }); ES.push({ pj, antes: null }); });
  n = i; puestos = {}; tHabla = 2500; const d = {};
  try { for (let t = 0; t < 14000; t += 16) DV[i](ctx, t, d); } catch (err) { ok(false, `vecina.${i + 1}: ${err.message}`); return; }
  for (const [k, p] of Object.entries(puestos)) {
    ok(p.x > -40 && p.x < 760, `vecina.${i + 1}: ${k} fuera de la pantalla (x ${Math.round(p.x)})`);
    ok(p.y <= 1010, `vecina.${i + 1}: ${k} queda debajo del panel del texto (y ${Math.round(p.y)})`);
    ok(p.a > .9, `vecina.${i + 1}: ${k} no termina de aparecer`);
  }
  [...(e.actores || []), ...(e.fijos || [])].forEach(k => ok(puestos[k], `vecina.${i + 1}: ${k} nunca se pone`));
});
// cómo se llega
ok(/L\.key === 'tejido5_jefe'[^\n]*verHistoria\('5fin2', \(\) => irTierraVecina\(this\)\)/.test(html), 'ganar el duelo del Cap. V no lleva a la tierra vecina');
ok(/function tierraVecinaAbierta\(\) \{ return !!\(TAPIZ_PUBLICADO && Save\.data && \(Save\.data\.duelo5 \|\| historiaVista\('5fin2'\)\)\); \}/.test(html), 'falta tierraVecinaAbierta');   // 21 dic: escondida en main mientras está en prueba (TAPIZ_PUBLICADO)
ok(/if \(tierraVecinaAbierta\(\) && this\.textures\.exists\('a\/menus\/mapa_tierra_vecina'\)\)/.test(html), 'el mapa del mundo no trae el letrero de la tierra vecina');
ok(/scene: \[[^\]]*TierraVecina[^\]]*\]/.test(html), 'la escena TierraVecina no está registrada');
// círculos: medidos sobre el dibujo de Yesli (941 × 1671): rojo (471,1290) d 186 · azul (486,781) d 163 · morado (568,308) d 158
const CV = new Function('return ' + /const CAPS_VECINA = (\[[\s\S]*?\n\]);/.exec(html)[1])();
const DIB = [[471, 1290, 93], [486, 781, 81], [568, 308, 79]].map(([x, y, r]) => [x * 360 / 941, y * 640 / 1671, r * 360 / 941]);
CV.forEach((m, i) => { const [x, y, r] = DIB[i]; ok(Math.hypot(m.c[0] - x, m.c[1] - y) < 4, `el Cap. ${m.roman} no cae en su círculo`); ok(m.r <= r, `el texto del Cap. ${m.roman} se sale del círculo`); });
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);

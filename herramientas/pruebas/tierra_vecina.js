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
// 25 dic 2026 (Yesli: «Letrero en el mapa de islas»): el mapa principal sigue siendo el de islas; la Tierra del Tapiz tiene su
// pantalla con la parte de arriba de su mapa de 8 capítulos, alargada en su ChatGPT (normal y alta, para pantalla completa)
ok(claves.has('menus/mapa_tierra_vecina'), 'falta el mapa de la Tierra del Tapiz');
ok(claves.has('fondos_altos/menus_mapa_tierra_vecina'), 'falta la versión alta del mapa de la Tierra del Tapiz');
ok(!claves.has('menus/mapa_mundo8'), 'el mapa de 8 capítulos sigue en los paquetes (cambiaría el mapa principal)');
ok(!claves.has('menus/mapa_capitulo1_carpas'), 'el mapa de carpas sigue en los paquetes (cambiaría el mapa del Cap. I)');
ok(/conHistoria\('vecina', \(\) => \{ try \{ sc\.scene\.start\('TierraVecina'\)/.test(html), 'después del duelo no va a la Tierra del Tapiz');
['Muy pronto', 'Nuevo', 'Tierra del Tapiz', 'Ver la llegada', 'Volver a las islas', '{0} / 12 niveles', 'Jardines bordados', 'Ríos de cinta', 'Nieve de algodón'].forEach(x => ok(TRAD.has(x), 'falta traducción de ' + x));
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
ok(/function tierraVecinaAbierta\(\) \{ return !!\(TAPIZ_PUBLICADO && Save\.data && \(Save\.data\.duelo5 \|\| historiaVista\('5fin2'\) \|\| window\.TAPIZ_ABIERTA_PRUEBA === true\)\); \}/.test(html), 'falta tierraVecinaAbierta');   // 21 dic: escondida en main mientras está en prueba (TAPIZ_PUBLICADO)
ok(/if \(tierraVecinaAbierta\(\) && this\.textures\.exists\('a\/menus\/mapa_tierra_vecina'\)\)/.test(html), 'el mapa del mundo no trae el letrero de la tierra vecina');
ok(/scene: \[[^\]]*TierraVecina[^\]]*\]/.test(html), 'la escena TierraVecina no está registrada');
// islas: cada zona y su cartel caben en la pantalla y no se pisan; el VI se juega y VII y VIII dicen «Muy pronto»
const CV = new Function('return ' + /const CAPS_VECINA = (\[[\s\S]*?\n\]);/.exec(html)[1])();
ok(CV.map(m => m.n).join() === '6,7,8', 'los capítulos no son VI, VII y VIII');
CV.forEach(m => { const [x, y, w, h] = m.c, [cx, cy] = m.cartel;
  ok(x - w / 2 >= 0 && x + w / 2 <= 360 && y - h / 2 >= 0 && y + h / 2 <= 640, `la isla del Cap. ${m.roman} se sale de la pantalla`);
  ok(cx - 52 >= 0 && cx + 52 <= 360 && cy > 50 && cy < 560, `el cartel del Cap. ${m.roman} se sale o tapa los botones`); });
for (let i = 0; i < CV.length; i++) for (let j = i + 1; j < CV.length; j++) { const [a1, b1] = CV[i].cartel, [a2, b2] = CV[j].cartel;
  ok(Math.abs(a1 - a2) > 104 || Math.abs(b1 - b2) > 31, `los carteles ${CV[i].roman} y ${CV[j].roman} se pisan`); }
ok(/Mundos\.prototype\.animarMapaMundo8\.call\(this, 330\)/.test(html), 'la pantalla no tiene movimiento');
ok(!/if \(this\.textures\.exists\('a\/menus\/mapa_mundo8'\)\) return this\.mapaMundo8\(\)/.test(html), 'Mundos todavía cambia al mapa de 8 capítulos');
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);

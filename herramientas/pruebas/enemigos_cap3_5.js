// Prueba: el enemigo «ardilla» usa el arte de su capítulo (gólem III, erizo IV, ratón V; la ardilla solo en el II),
// con sus 8 cuadros empaquetados, y los textos de misión y la pista de Nube están traducidos.
// Uso: node herramientas/pruebas/enemigos_cap3_5.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
global.window = {}; for (const f of ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js']) eval(fs.readFileSync(path.join(R, 'assets', f), 'utf8'));
const A = window.ASSETS;
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA:', m); } };
const blq = html.slice(html.indexOf('// ENEMIGO-ARDILLA-INICIO'), html.indexOf('// ENEMIGO-ARDILLA-FIN'));
const metodo = blq.slice(blq.indexOf('bichoArdilla()'));
const Clase = eval('(class { ' + metodo + ' })');
const escena = key => Object.assign(new Clase(), { L: { key }, textures: { exists: k => k.startsWith('a/') && !!A[k.slice(2)] } });
const esperado = { bosque2_3: 'a/bosque2/ardilla_', ruinas3_1: 'a/ruinas/golem_', fisura4_7: 'a/fisura/erizo_', tejido5_12: 'a/tejido/raton_', aldea: 'a/bosque2/ardilla_' };
for (const [key, pre] of Object.entries(esperado)) {
  const b = escena(key).bichoArdilla();
  ok(b.pre === pre, key + ' usa ' + b.pre + ' y no ' + pre);
  for (const a of ['quieta', 'corre']) for (let n = 1; n <= 4; n++) ok(A[(pre + a + n).slice(2)], 'falta en el paquete ' + pre + a + n);
  ok(b.alto > 0 && b.hw > 0 && b.top > 0 && b.barra > b.top, key + ': medidas raras');
}
// textos: los niveles III–V ya no hablan de ardillas (el VI habla de orugas grises) y todo lo nuevo está en TRAD (es, en, pt)
const TRAD = JSON.parse(html.split('\n')[17].slice('const TRAD = '.length, -1));
const trad = new Map(TRAD.map(t => [t[0], t]));
const niveles = html.match(/\nconst LEVEL_\w+ = \{[\s\S]*?(?=\nconst |$)/g);
let vistos = 0;
for (const t of niveles) {
  const k = (t.match(/key: '([a-z]+\d)_/) || [])[1]; if (!k) continue;
  const textos = [...t.matchAll(/text: '(Remienda[^']*)'/g)].map(m => m[1]);
  for (const x of textos) {
    vistos++;
    if (k === 'bosque2') ok(/ardilla/.test(x), 'Cap. II perdió su ardilla: ' + x);
    else if (k === 'jardin6') ok(/orugas? gris/.test(x), 'Cap. VI perdió sus orugas grises: ' + x);   // 17 dic 2026: el Cap. VI remienda orugas
    else ok(!/ardilla/.test(x) && /gólem|erizo|ratón|ratones/.test(x), k + ' aún dice: ' + x);
    const tr = trad.get(x); ok(tr && tr[1] && tr[2], 'sin traducción: ' + x);
  }
}
ok(vistos >= 48, 'solo vi ' + vistos + ' textos de misión de remendar');
for (const n of ['gólem de piedra', 'erizo de fieltro', 'ratón de hilo']) {
  const linea = [...blq.matchAll(/'(Nube: [^']*)'/g)].map(m => m[1]).find(x => x.includes(n)) ||
    [...html.matchAll(/'(Nube: ¡un [^']*)'/g)].map(m => m[1]).find(x => x.includes(n));
  ok(linea && trad.get(linea), 'pista sin traducir: ' + n);
}
console.log(fallos ? fallos + ' FALLOS' : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);

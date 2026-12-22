// COMPRAS SIN MULTIPLICACIÓN (22 dic 2026, Yesli: «quítale eso porque sale esa multiplicación»).
// Sin navegador: node herramientas/pruebas/compras_sin_multiplicacion.js
// · comprar abre directo la compra de Google Play (no sale «Solo para adultos»)
// · un doble toque no abre dos compras a la vez
// · la multiplicación sigue en «Enviar opinión (adultos)», pero solo una a la vez (antes salían dos montadas)
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
const codigo = trozo('function puertaPadres(scene, onOk) {', '\n}\n') + trozo('let compraEnCurso = false;', '  })();\n}\n');
ok(html.includes("'Enviar opinión (adultos)', () => puertaPadres(scene,"), 'la multiplicación sigue antes de abrir el correo de opinión');
(async () => {
  const textos = [], avisos = []; let compras = 0, soltar;
  const obj = () => { const o = { active: true, destroy() { o.active = false; } }; o.setOrigin = o.setScrollFactor = o.setDepth = o.setInteractive = () => o; return o; };
  const scene = { add: { rectangle: obj }, time: { delayedCall: (ms, f) => f() } };
  const f = new Function('scene', 'Tienda', 'aviso', 'Sfx', 'txt', 'panel', 'uiButton', 'Phaser', 's', 'W', 'H', 'TITLE_FONT',
    codigo + '; return { puertaPadres, comprarFlujo };');
  const Tienda = { comprar: () => { compras++; return new Promise(r => { soltar = r; }); } };
  const F = f(scene, Tienda, (sc, m) => avisos.push(m), { diamante() {} }, (sc, x, y, t) => { textos.push(t); return obj(); }, obj, () => obj(),
    { Math: { Between: a => a }, Utils: { Array: { Shuffle: a => a } } }, v => v, 360, 640, 'x');
  F.comprarFlujo(scene, 'cristales_25'); F.comprarFlujo(scene, 'cristales_25');
  ok(!textos.includes('Solo para adultos'), 'comprar no muestra la multiplicación');
  ok(compras === 1, 'un doble toque abre una sola compra');
  soltar(true); await new Promise(r => setTimeout(r, 0));
  ok(avisos.includes('¡Compra completada!'), 'al terminar avisa la compra');
  F.comprarFlujo(scene, 'cristales_25'); ok(compras === 2, 'después se puede volver a comprar'); soltar(false); await new Promise(r => setTimeout(r, 0));
  textos.length = 0; F.puertaPadres(scene, () => {}); F.puertaPadres(scene, () => {});
  ok(textos.filter(t => t === 'Solo para adultos').length === 1, 'la multiplicación de opinión se abre una sola vez aunque toquen dos veces');
  console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
})();

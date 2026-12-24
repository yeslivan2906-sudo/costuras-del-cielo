// SIN «HAZLO CON UN ADULTO» (22 dic 2026, Yesli: «quítale eso porque sale esa multiplicación» y «quita si hay en algún lado
// que debe de hacerlo un adulto»).
// Sin navegador: node herramientas/pruebas/compras_sin_multiplicacion.js
// · comprar abre directo la compra de Google Play (no hay multiplicación) y un doble toque no abre dos compras
// · «Enviar opinión» abre el correo directo, sin «(adultos)»
// · ningún texto que se ve en el juego (ni sus traducciones) dice que lo haga un adulto
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const trozo = (ini, fin) => { const a = html.indexOf(ini); if (a < 0) throw new Error('falta ' + ini); return html.slice(a, html.indexOf(fin, a) + fin.length); };
ok(!html.includes('puertaPadres') && !/¿Cuánto es \$\{a\} × \$\{b\}\?/.test(html), 'ya no existe la pregunta de multiplicación');
ok(/'Enviar opinión', \(\) => \{\n\s*try \{ window\.open\('mailto:/.test(html), '«Enviar opinión» abre el correo directo');
const sinComentarios = html.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
ok(!/adult/i.test(sinComentarios), 'ningún texto del juego ni traducción dice «adulto» o «adultos»');
ok(!/adult|grown-up/i.test(fs.readFileSync(path.join(R, 'herramientas/idiomas/traducciones.tsv'), 'utf8')), 'tampoco en traducciones.tsv');
(async () => {
  const avisos = []; let compras = 0, soltar;
  const scene = { time: { delayedCall: (ms, f) => f() } };
  const F = new Function('Tienda', 'aviso', 'Sfx', trozo('let compraEnCurso = false;', '  })();\n}\n') + '; return comprarFlujo;')(
    { comprar: () => { compras++; return new Promise(r => { soltar = r; }); } }, (sc, m) => avisos.push(m), { diamante() {} });
  F(scene, 'cristales_25'); F(scene, 'cristales_25');
  ok(compras === 1, 'un toque abre la compra directo, y un doble toque abre una sola');
  soltar(true); await new Promise(r => setTimeout(r, 0));
  ok(avisos.includes('¡Compra completada!'), 'al terminar avisa la compra');
  F(scene, 'cristales_25'); ok(compras === 2, 'después se puede volver a comprar'); soltar(false); await new Promise(r => setTimeout(r, 0));
  ok(avisos.includes('La compra no se completó'), 'si no se completa, lo dice');
  F(scene, 'cristales_25'); soltar('solo_app'); await new Promise(r => setTimeout(r, 0));
  ok(avisos.includes('Las compras solo se pueden hacer en la app de Google Play.'), 'en la web dice que las compras son solo en la app');
  console.log(mal ? `FALLAN ${mal}` : 'TODO CORRECTO'); process.exit(mal ? 1 : 0);
})();

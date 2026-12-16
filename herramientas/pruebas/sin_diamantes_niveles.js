// SIN DIAMANTES SUELTOS EN LOS NIVELES (16 dic 2026, Yesli: «no me has quitado los diamantes que hay por los niveles»;
// regla suya: «los diamantes solo se pueden comprar», y los regalos diarios, las misiones y los jefes siguen dando unos pocos).
// Sin navegador: node herramientas/pruebas/sin_diamantes_niveles.js
// · los 2 diamantes puestos en los niveles y los ~350 premios 'crystal' de los acertijos salen como moneda grande (secreto)
// · recogerla da monedas y sigue contando como secreto del nivel; el final del nivel no suma diamantes por el secreto
// · la fruta de cristal da monedas; ninguna pista habla de dejar un diamante
// · siguen: diamantes de las misiones (nivel del jefe) y del calendario (días 7 y 14)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const h = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const codigo = h.split('\n').filter((l, i) => i !== 17).join('\n');   // sin la tabla de traducciones
ok(/const sec = it\.type === 'crystal';[\s\S]{0,200}sec \? 'coin' : it\.type[\s\S]{0,120}o\.type_ = sec \? 'secreto'/.test(codigo), 'los diamantes puestos en el nivel salen como moneda grande');
ok(/soltarPremio\(tipo, x, y, clave\) \{[\s\S]{0,300}sec \? 'coin' : tipo[\s\S]{0,120}o\.type_ = sec \? 'secreto'/.test(codigo), 'los premios de acertijos ya no sueltan diamantes');
ok(!/setTexture\('crystal_g'/.test(codigo), 'ningún objeto del nivel se vuelve a pintar como diamante');
ok(/it\.type_ === 'secreto'[\s\S]{0,260}this\.collected\.crystal = true;[\s\S]{0,60}this\.coinsGot \+= nuevo \? 5 : 2/.test(codigo), 'recoger el secreto da monedas y cuenta como secreto');
ok(/const newCrys = 0;/.test(codigo), 'terminar el nivel no suma diamantes por el secreto');
ok(!/cristalesExtra \+= 1/.test(codigo) && /Fruta de cristal! \+10 monedas/.test(codigo), 'la fruta de cristal da monedas');
ok(!/dejó un diamante|¡Un diamante!/.test(codigo), 'ninguna pista dice que dejó un diamante');
ok(!/\(this\.collected\.crystal \? 1 : 0\)\)/.test(codigo.split('const secrets')[0]), 'el marcador no suma un diamante por el secreto');
ok(/Save\.data\.cristales = \(Save\.data\.cristales \|\| 0\) \+ R\.cristales;/.test(codigo), 'siguen los diamantes de las misiones (jefes)');
ok(/\{ m: 150, c: 2, grande: 1 \}/.test(codigo) && /\{ m: 200, c: 3, grande: 1/.test(codigo), 'siguen los diamantes del calendario (días 7 y 14)');
const n = (codigo.match(/\['crystal', -?\d+, -?\d+\]/g) || []).length;
ok(n > 300, `los premios 'crystal' de los acertijos siguen en los datos (${n}) y salen como secreto`);
console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);

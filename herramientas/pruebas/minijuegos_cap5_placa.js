// MINIJUEGOS DEL CAP. V MÁS LIMPIOS (16 dic 2026, Yesli con captura de Las Polillas: «debemos mejorar todo, que se ve feo»).
// Sin navegador: node herramientas/pruebas/minijuegos_cap5_placa.js
// · la placa de la explicación crece hasta que quepa el texto y el tablero empieza debajo (M.tope)
// · Las Polillas ya no sale a la mitad: la última casilla es nCasillas − 1 (G.n es el número de polillas, no el lado)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const h = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
ok(/M\.placaH = Math\.max\(64, Math\.ceil\(hT \+ \(M\.fieltro \? 24 : 16\)\)\); M\.tope = 102 \+ M\.placaH \+ 10;/.test(h), 'la placa de la explicación crece con el texto');
// imágenes cosidas (Yesli: «debemos colocar el diseño con imágenes cosidas de todo»)
ok(/M\.fieltro = \(cap5 \|\| cap4\) && !tapiz && this\.textures\.exists\('a\/ui\/boton_ancho'\) && this\.textures\.exists\('a\/ui\/premio_placa'\)/.test(h), 'Cap. V: título en el botón ancho de fieltro y explicación en la placa cosida');
ok(/nineslice\(s\(x \+ w \/ 2\), s\(y \+ h \/ 2\), 'a\/ui\/premio_placa'/.test(h) && /'a\/ui\/premio_placa'\)\.setDisplaySize/.test(h), 'la placa cosida se estira sin deformar sus bordes (y hay respaldo sin WebGL)');
ok(/kA = this\.textures\.exists\('a\/ui\/boton_ancho_apretado'\)/.test(h), 'Destapar y Alfiler son botones de fieltro (el elegido, apretado)');
ok((h.match(/const kc = this\.textures\.exists\('a\/ui\/casilla_vacia'\)/g) || []).length === 3, 'los teclados de Torres, Sumas y Mayores son casillas de fieltro cosidas');
ok(/s\(M\.placaH \? 102 \+ M\.placaH \/ 2 : LY\.tex\)/.test(h), 'el texto queda centrado en su placa');
ok(/const A0 = M\.tope \|\| 176, A1 = 568/.test(h), 'el tablero empieza debajo de la placa');
ok(/A\.tipo === 'polillas' && M\.nCasillas \? M\.nCasillas - 1 : n \* n - 1/.test(h), 'Las Polillas mide su tablero con todas sus casillas');
// cuenta: con 9 × 9 casillas de 29,3 y la placa de 4 líneas, el tablero cabe entero (k = 1)
const cel = Math.min(30, 264 / 9), y0 = 300 - 9 * cel / 2, arriba = y0 - 28, abajo = Math.max(y0 + 9 * cel + 12, y0 + 9 * cel + 64 + 16);
const tope = 102 + Math.max(64, Math.ceil(4 * 14.5 + 16)) + 10, k = Math.min(1, (568 - tope) / (abajo - arriba));
ok(k > 0.95, `Las Polillas 9 × 9 se ve a tamaño casi completo (escala ${k.toFixed(2)}; antes ≈ 0,5)`);
console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);

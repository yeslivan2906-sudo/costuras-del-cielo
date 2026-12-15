// Prueba sin navegador (15 dic 2026): el murciélago ya no se ve pixelado (Yesli: «se ve muy pexelado que se vea mucho mejor»).
// Sus 15 cuadros salen de su hoja nueva en grande (herramientas/criaturas/preparar_murcielago_verde.py) a 340×260, el juego
// los dibuja a la mitad (mismo tamaño en pantalla que antes) y la galería recorta bien el cuadro nuevo.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
const fallos = [], ok = (c, m) => { if (!c) fallos.push(m); };
const tam = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const cuadros = [['volar', 4], ['aviso', 2], ['picada', 3], ['golpe', 2], ['remendarse', 4]].flatMap(([n, c]) => Array.from({ length: c }, (_, i) => n + (i + 1)));
ok(cuadros.length === 15, 'son 15 cuadros');
const paquetes = fs.readdirSync(path.join(R, 'assets')).filter(f => /^paquete_assets\d*\.js$/.test(f)).map(f => fs.readFileSync(path.join(R, 'assets', f), 'utf8')).join('');
for (const c of cuadros) {
  const f = path.join(R, 'assets', 'criaturas', `murcielago_${c}.png`);
  ok(fs.existsSync(f), `existe murcielago_${c}`);
  if (fs.existsSync(f)) { const [w, h] = tam(f); ok(w === 340 && h === 260, `murcielago_${c} mide 340×260 (mide ${w}×${h})`); }
  ok(paquetes.includes(`criaturas/murcielago_${c}`), `murcielago_${c} va en los paquetes`);
}
ok(/if \(c\.tipo === 'murcielago'\) o\.setScale\(170 \/ o\.width\);/.test(html), 'el juego dibuja el murciélago a la mitad (mismo tamaño en pantalla)');
const m = html.match(/tipo: 'murcielago', nombre: 'Murciélago de retazos', k: 'a\/criaturas\/murcielago_volar1', caja: \[(\d+), (\d+), (\d+), (\d+)\]/);
ok(m, 'la galería tiene el recorte del murciélago');
if (m) { const [x, y, w, h] = m.slice(1).map(Number); ok(x >= 0 && y >= 0 && x + w <= 340 && y + h <= 260 && w > 150, 'el recorte de la galería cabe en el cuadro nuevo y es grande'); }
// la galería ajusta la caja al tamaño real del dibujo (con el dibujo viejo guardado en el celular salía vacía)
const rec = html.match(/  recorte\(c\) \{[^\n]*\n/); ok(rec && /c\.base \? tx\.source\[0\]\.width \/ c\.base/.test(rec[0]), 'el recorte de la galería se ajusta al ancho real del dibujo');
ok(/caja: \[42, 75, 231, 114\], base: 340/.test(html), 'la caja del murciélago dice para qué ancho se midió');
if (m) for (const ancho of [340, 170]) { const f = ancho / 340, c = m.slice(1).map(v => Math.round(+v * f)); ok(c[0] + c[2] <= ancho && c[1] + c[3] <= ancho * 260 / 340, `con un dibujo de ${ancho} de ancho el recorte cabe dentro`); }
// el celular baja el paquete nuevo cuando cambia (huella ?v= en index.html, la pone empaquetar_assets.py)
const crypto = require('crypto');
for (const [i, f] of ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].entries()) {
  const h = crypto.createHash('sha1').update(fs.readFileSync(path.join(R, 'assets', f))).digest('hex').slice(0, 10);
  ok(html.includes(`src="assets/${f}?v=${h}"`), `index.html carga ${f} con su huella al día`);
}
ok(fs.existsSync(path.join(R, 'herramientas', 'criaturas', 'fuentes', 'murcielago_hoja_verde.png')), 'la hoja de Yesli queda guardada como fuente');
if (fallos.length) { console.log('FALLOS:\n- ' + fallos.join('\n- ')); process.exit(1); } else console.log('TODO CORRECTO');

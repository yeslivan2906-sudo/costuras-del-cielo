// uiButton usa el botón ancho de fieltro de Yesli (assets/ui/boton_ancho) cuando existe (16 dic 2026)
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');
const i = h.indexOf('function uiButton('), cuerpo = h.slice(i, h.indexOf('\n}\n', i));
let ok = 0, mal = 0; const chk = (c, m) => { if (c) ok++; else { mal++; console.log('FALLA:', m); } };
chk(i > 0, 'existe uiButton');
chk(/a\/ui\/boton_ancho'/.test(cuerpo) && /boton_ancho_apretado/.test(cuerpo), 'usa boton_ancho y su versión apretada');
chk(/nineslice\(s\(x\), s\(y\), k, null, s\(w\), s\(h\), 60, 60, 18, 18\)/.test(cuerpo), 'nineslice con esquinas cosidas');
chk(/setDisplaySize\(s\(w\), s\(h\)\)/.test(cuerpo), 'respaldo sin WebGL');
chk(/color: '#4a2448'/.test(cuerpo), 'texto oscuro sobre el fieltro crema');
chk(/fillRoundedRect/.test(cuerpo), 'botón de código si falta la imagen');
chk(/chico = w < 100/.test(cuerpo) && /a\/ui\/casilla_vacia/.test(cuerpo), 'botones chicos en casilla cosida');
chk(/t\.setScale\(libre \/ t\.width\)/.test(cuerpo), 'el texto se achica para no tapar los costados');
chk(fs.existsSync(path.join(__dirname, '../../assets/ui/boton_ancho.png')), 'la imagen está en assets/ui');
console.log(`botones_fieltro: ${ok} bien, ${mal} mal`); if (mal) process.exit(1);

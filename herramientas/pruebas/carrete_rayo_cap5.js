// El carrete del rayo del Cap. V: cuadros del carrete y del rayo, medidas de la boquilla y las imágenes.
// Uso: node herramientas/pruebas/carrete_rayo_cap5.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const R = path.join(__dirname, '..', '..'), src = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA: ' + m); } };
const blk = src.slice(src.indexOf('// CARRETERAYO-INICIO'), src.indexOf('// CARRETERAYO-FIN'));
const { CARRETE_RAYO: C, carreteRayoCuadro: F } = new Function(blk + '; return { CARRETE_RAYO, carreteRayoCuadro };')();
// cuadros
ok(F('libre', 0).carrete === 'estatua' && F('libre', 999).carrete === 'estatua', 'apagado cuando está libre');
const av = new Set(); for (let t = 0; t < 700; t += 10) av.add(F('aviso', t).carrete);
ok(av.has('estatua') && av.has('estatua_aviso') && av.size === 2, 'el aviso parpadea entre apagado y avisando');
ok(F('rayo', 5).carrete === 'estatua_rayo', 'disparando cuando sale el rayo');
const ry = []; for (let t = 0; t < 210; t += 70) ry.push(F('rayo', t).rayo);
ok(ry.join() === 'rayo,rayo_1,rayo_2', 'el rayo pasa por sus 3 cuadros cada 70 ms: ' + ry);
// imágenes: los 3 carretes del mismo tamaño, los 3 rayos del mismo tamaño
const tam = f => { const b = fs.readFileSync(path.join(R, 'assets', 'tejido', f + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const c = ['estatua', 'estatua_aviso', 'estatua_rayo'].map(tam), r = ['rayo', 'rayo_1', 'rayo_2'].map(tam);
ok(c.every(t => t.join() === c[0].join()), 'los 3 carretes miden igual: ' + JSON.stringify(c));
ok(r.every(t => t.join() === r[0].join()), 'los 3 rayos miden igual: ' + JSON.stringify(r));
ok(c[0][0] >= 200, 'el carrete tiene buena resolución (antes 89 px de ancho)');
// medidas: la boquilla 24 u sobre el piso (la imagen va 2 u hundida), dentro del dibujo y a la derecha del centro
const altoBoca = C.alto * (1 - C.bocaY) - 2, anchoU = C.alto * c[0][0] / c[0][1];
ok(Math.abs(altoBoca - 24) < 0.6, 'la boquilla queda a 24 u del piso: ' + altoBoca.toFixed(1));
ok(C.boca > 0 && C.boca < anchoU * (1 - C.cuerpo), 'la boca queda dentro del dibujo, a la derecha del centro');
// el código usa los cuadros solo cuando existen (los Caps. III y IV siguen con su búho y su brillo)
ok(/const fr = ok && this\.textures\.exists\(piezaR\(this, 'estatua_aviso'\)\)/.test(src), 'los cuadros dependen de que existan las imágenes');
ok(src.includes("c.x + E.bx : c.x - E.bx - c.largo"), 'el golpe del rayo empieza en la boca');
ok(src.includes('"Nube: ¡un carrete del rayo! Cuando su boquilla brilla'), 'la pista nueva tiene traducción');
// los niveles del Cap. V usan las piezas «tejido» y el paquete trae las 6 imágenes
const paq = ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].map(f => fs.readFileSync(path.join(R, 'assets', f), 'utf8')).join('');
['estatua', 'estatua_aviso', 'estatua_rayo', 'rayo', 'rayo_1', 'rayo_2'].forEach(n => ok(paq.includes('"tejido/' + n + '"'), 'el paquete trae tejido/' + n));
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO');
process.exit(fallos ? 1 : 0);

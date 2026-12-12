// La trampa del rayo de los Caps. III (búho de fieltro) y IV (encapuchado de la estrella del hilo roto): imágenes, medidas y pista.
// Uso: node herramientas/pruebas/guardian_rayo_cap3_4.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), src = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA: ' + m); } else console.log('  ✓ ' + m); };
const blk = src.slice(src.indexOf('// CARRETERAYO-INICIO'), src.indexOf('// CARRETERAYO-FIN'));
const { GUARDIAN_RAYO: GR, carreteRayoCuadro: F } = new Function(blk + '; return { GUARDIAN_RAYO, carreteRayoCuadro };')();
const tam = (c, f) => { const b = fs.readFileSync(path.join(R, 'assets', c, f + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const paq = ['paquete_assets.js', 'paquete_assets2.js', 'paquete_assets3.js'].map(f => fs.readFileSync(path.join(R, 'assets', f), 'utf8')).join('');
for (const c of ['ruinas', 'fisura']) {
  const G = GR[c], fig = ['estatua', 'estatua_aviso', 'estatua_rayo'].map(f => tam(c, f)), ry = ['rayo', 'rayo_1', 'rayo_2'].map(f => tam(c, f));
  ok(fig.every(t => t.join() === fig[0].join()), c + ': los 3 cuadros miden igual ' + fig[0]);
  ok(ry.every(t => t.join() === ry[0].join()), c + ': los 3 rayos miden igual ' + ry[0]);
  // el golpe del rayo queda donde estaba con el búho de antes (18 u sobre el piso, desde 14 u del centro): los niveles no cambian
  const altoJoya = G.alto * (1 - G.bocaY) - 2;
  ok(Math.abs(altoJoya - 18) < 0.6, c + ': la joya queda a 18 u del piso (' + altoJoya.toFixed(1) + ')');
  ok(G.golpe === 14 && G.boca < G.golpe, c + ': hiere desde 14 u y el rayo se dibuja desde la joya');
  ok(G.cuerpo > 0.4 && G.cuerpo < 0.6, c + ': la joya está cerca del centro del dibujo');
  ['estatua', 'estatua_aviso', 'estatua_rayo', 'rayo', 'rayo_1', 'rayo_2'].forEach(n => ok(paq.includes('"' + c + '/' + n + '"'), c + ': el paquete trae ' + n));
}
ok(F('aviso', 0).carrete === 'estatua_aviso' && F('rayo', 0).carrete === 'estatua_rayo', 'usa los mismos cuadros que el carrete');
ok(src.includes('["Nube: ¡una estatua encapuchada!'), 'la pista del encapuchado tiene traducción');
ok(src.includes('this.hint(E.pista, 4500, true)'), 'cada capítulo dice su propia pista');
console.log(fallos ? fallos + ' FALLAS' : 'TODO CORRECTO'); process.exit(fallos ? 1 : 0);

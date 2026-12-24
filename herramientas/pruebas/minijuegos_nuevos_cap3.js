// MINIJUEGOS NUEVOS DEL CAPÍTULO III (Los Carretes 3-1, Los Frascos de Tinta 3-2, Los Alfileres 3-3, Los Ovillos al Cesto 3-4).
// Se corre sin navegador: node herramientas/pruebas/minijuegos_nuevos_cap3.js
// 1) los generadores siempre dan un tablero con solución (muchas semillas) · 2) cada minijuego, con un Phaser de mentira,
// se resuelve usando su propia pista, dos veces (también después de Restablecer). No prueba dibujos ni toques reales.
const fs = require('fs'), path = require('path'), os = require('os');
const idx = path.join(__dirname, '..', '..', 'index.html'), src = fs.readFileSync(idx, 'utf8');
const puro = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nuevos-')), 'puro.js');
fs.writeFileSync(tmp, puro + '\nmodule.exports={rndSemilla,carretesInicio,carretesPuede,carretesListo,carretesPista,frascosVerter,frascosListo,frascosResolver,frascosGenerar,alfileresForma,alfileresSaltos,alfileresResolver,alfileresGenerar,ovillosAlcance,ovillosResolver,ovillosGenerar};');
const N = require(tmp);
console.log('— Generadores —');
let mal = 0; const t0 = Date.now();
// CARRETES: con la pista siempre se llega, en 2^n − 1 pasos desde el inicio
for (const n of [3, 4, 5]) { let P = N.carretesInicio(n), k = 0; while (!N.carretesListo(P, n) && k < 500) { const m = N.carretesPista(P, n); if (!m || !N.carretesPuede(P, ...m)) { mal++; break; } P[m[1]].push(P[m[0]].pop()); k++; } if (k !== 2 ** n - 1) { mal++; console.log('carretes', n, k); } }
// pista desde un estado revuelto
{ let P = N.carretesInicio(4); P[1].push(P[0].pop()); P[2].push(P[0].pop()); let k = 0; while (!N.carretesListo(P, 4) && k < 100) { const m = N.carretesPista(P, 4); P[m[1]].push(P[m[0]].pop()); k++; } if (!N.carretesListo(P, 4)) mal++; }
console.log('carretes ok', mal, Date.now() - t0, 'ms');
// FRASCOS
let tf = Date.now(), maxI = 0, largos = [];
for (const k of [3, 4, 5]) for (let sd = 1; sd <= 120; sd++) { const G = N.frascosGenerar({ colores: k, semilla: sd }); if (!G) { mal++; console.log('frascos null', k, sd); continue; }
  maxI = Math.max(maxI, G.intento); largos.push(G.sol.length);
  const F = G.F.map(f => f.slice()); if (N.frascosListo(F, 4)) mal++;
  for (const [a, b] of G.sol) if (!N.frascosVerter(F, a, b, 4)) { mal++; break; } if (!N.frascosListo(F, 4)) { mal++; console.log('frascos no resuelve', k, sd); }
  const G2 = N.frascosGenerar({ colores: k, semilla: sd }); if (JSON.stringify(G2.F) !== JSON.stringify(G.F)) mal++; }
console.log('frascos', mal, 'maxIntento', maxI, 'pasos min/max', Math.min(...largos), Math.max(...largos), Date.now() - tf, 'ms');
// ALFILERES
let ta = Date.now(); maxI = 0; let peor = 0;
for (const pasos of [7, 9, 11]) for (let sd = 1; sd <= 150; sd++) { const G = N.alfileresGenerar({ pasos, semilla: sd }); if (!G) { mal++; console.log('alf null', pasos, sd); continue; }
  maxI = Math.max(maxI, G.intento); const t1 = Date.now(); const sol = N.alfileresResolver(G.H, G.P, G.w, G.h); peor = Math.max(peor, Date.now() - t1);
  if (!sol) { mal++; console.log('alf sin sol', pasos, sd); continue; }
  const P = new Set(G.P); for (const [i, d] of sol) { const s = N.alfileresSaltos(G.H, P, G.w, G.h, i).find(x => x[0] === d); if (!s) { mal++; break; } P.delete(i); P.delete(s[1]); P.add(d); } if (P.size !== 1) mal++; }
console.log('alfileres', mal, 'maxIntento', maxI, 'peor resolver', peor, 'ms', Date.now() - ta, 'ms');
// OVILLOS
let to = Date.now(); maxI = 0; largos = []; let peorG = 0;
for (const nc of [2, 3]) for (let sd = 1; sd <= 60; sd++) { const t1 = Date.now(); const G = N.ovillosGenerar({ ovillos: nc, semilla: sd, minimo: nc === 3 ? 12 : 8 }); peorG = Math.max(peorG, Date.now() - t1);
  if (!G) { mal++; console.log('ov null', nc, sd); continue; } maxI = Math.max(maxI, G.intento); largos.push(G.sol.length);
  // aplicar la solución: cada empuje desde una casilla alcanzable
  const cajas = new Set(G.cajas); let p = G.p, ok = true;
  for (const [desde, d] of G.sol) { const al = N.ovillosAlcance(G.w, G.h, G.M, cajas, p); if (!al.has(desde) || !cajas.has(desde + d) || G.M[desde + 2 * d] || cajas.has(desde + 2 * d)) { ok = false; break; } cajas.delete(desde + d); cajas.add(desde + 2 * d); p = desde + d; }
  if (!ok || ![...cajas].every(c => G.metas.has(c))) { mal++; console.log('ov no resuelve', nc, sd); } }
console.log('ovillos', mal, 'maxIntento', maxI, 'empujes min/max', Math.min(...largos), Math.max(...largos), 'peor generar', peorG, 'ms', Date.now() - to, 'ms');
if (mal) { console.log("PROBLEMAS en generadores: " + mal); process.exitCode = 1; }
console.log('— Minijuegos con Phaser de mentira —');
(() => {

const puro = src.slice(src.indexOf('// NUEVOS-INICIO'), src.indexOf('// NUEVOS-FIN'));
const metodo = nom => { const i = src.indexOf(`\n  ${nom}(M) {`); return src.slice(i + 1, src.indexOf('\n  }\n', i) + 4); };
const metodos = ['miniCarretes', 'miniFrascos', 'miniAlfileres', 'miniOvillos'].map(metodo).join('\n');
const otros = [...src.matchAll(/\n\/\/ ([A-Z]+)-INICIO[\s\S]*?\n\/\/ \1-FIN/g)].map(m => m[0]).filter(b => !b.includes('// NUEVOS-INICIO')).join('\n');
const niveles = {}; for (const l of ['3_1', '3_2', '3_3', '3_4']) { const i = src.indexOf('const LEVEL_RUINAS' + l); const j = src.indexOf('\nconst ', i + 10); niveles[l] = src.slice(i, j); }
const proxy = () => { const st = {}; const f = function () { return proxy(); }; const p = new Proxy(f, { get: (t, k) => k in st ? st[k] : k === 'scale' ? 1 : k === 'width' || k === 'height' ? 100 : k === 'x' || k === 'y' ? 0 : typeof k === 'symbol' ? undefined : p, set: (t, k, v) => { st[k] = v; return true; }, apply: () => proxy() }); return p; };
const code = `
const s = v => v, piezaR = (sc, n) => 'a/ruinas/' + n, FONT = 'x', TITLE_FONT = 'y', Sfx = { tone(){}, click(){}, error(){} };
${puro}
${otros}
const obj = { ${metodos.replace(/\n  (mini\w+\(M\) \{)/g, '\n  $1').replace(/\n  \}\n/g, '\n  },\n')} };
return { obj, carretesListo, frascosListo };`;
let mod; try { mod = new Function(code)(); } catch (e) { console.log('NO CARGA:', e.message); process.exit(1); }
const sacar = (blk, id) => { const i = blk.indexOf(`{ id: '${id}', tipo:`); let d = 0, j = i; for (; j < blk.length; j++) { if (blk[j] === '{') d++; if (blk[j] === '}' && --d === 0) break; } return new Function('return ' + blk.slice(i, j + 1).replace(/premio: \[.*?\]\]/, 'premio: []'))(); };
let mal = 0;
for (const [nivel, id, metodo] of [['3_1', 'carretes', 'miniCarretes'], ['3_2', 'frascos', 'miniFrascos'], ['3_3', 'alfileres', 'miniAlfileres'], ['3_4', 'ovillos', 'miniOvillos']]) {
  const A = sacar(niveles[nivel], id);
  const escena = { add: proxy(), tweens: proxy(), time: { delayedCall: (t, f) => f() }, textures: { exists: () => true }, pm: p => p };
  let exitos = 0, fallos = [];
  const M = { A, D: 340, sf: o => o, msg: proxy(), resuelto: false, exito() { if (!this.resuelto) { this.resuelto = true; exitos++; } }, fallo: t => fallos.push(t) };
  try {
    const t0 = Date.now(); mod.obj[metodo].call(escena, M); const tAbrir = Date.now() - t0;
    let k = 0; while (!M.resuelto && k < 400) { M.pista(); k++; }
    // reiniciar y volver a resolver
    M.resuelto = false; M.reiniciar(); let k2 = 0; while (!M.resuelto && k2 < 400) { M.pista(); k2++; }
    console.log(nivel, id, 'abre en', tAbrir, 'ms ·', k, 'pasos con la pista ·', exitos === 2 ? 'resuelto 2 veces' : 'NO RESUELTO', fallos.length ? 'fallos: ' + fallos.join(' | ') : '');
    if (exitos !== 2 || fallos.length) mal++;
  } catch (e) { mal++; console.log(nivel, id, 'ERROR', e.stack.split('\n').slice(0, 3).join(' / ')); }
}
// jugadas inválidas dan su aviso
{ const A = sacar(niveles['3_1'], 'carretes'), f = []; const M = { A, D: 340, sf: o => o, msg: proxy(), exito() {}, fallo: t => f.push(t) };
  mod.obj.miniCarretes.call({ add: proxy(), tweens: proxy(), time: { delayedCall() {} }, textures: { exists: () => true }, pm: p => p }, M);
  M.tocarPoste(0); M.tocarPoste(1); M.tocarPoste(0); M.tocarPoste(1); if (f.length !== 1) { mal++; console.log('carretes: aviso de carrete grande no salió', f); } else console.log('carretes: aviso de jugada mala OK'); }
if (mal) { console.log("PROBLEMAS en minijuegos: " + mal); process.exitCode = 1; } else if (!process.exitCode) console.log("TODO CORRECTO");
})();

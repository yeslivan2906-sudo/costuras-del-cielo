// Prueba sin navegador del duelo del Cap. V (nivel 'tejido5_jefe', LEVEL_TEJIDO5_JEFE): que el nivel exista y esté conectado,
// que cada escalón se pueda saltar, que el puente cosido una dos islas, que la arena tenga suelo de lado a lado,
// que él tenga sus datos y que todas sus imágenes estén en los paquetes. Uso: node herramientas/pruebas/duelo_cap5.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const i0 = html.indexOf('const LEVEL_TEJIDO5_JEFE'); ok(i0 > 0, 'no está LEVEL_TEJIDO5_JEFE');
const i1 = html.indexOf('\n};', i0); const L = eval('(' + html.slice(html.indexOf('{', i0), i1 + 2) + ')');
ok(L.key === 'tejido5_jefe' && L.cap === 5, 'clave o capítulo');
ok(/tejido5_jefe: LEVEL_TEJIDO5_JEFE/.test(html), 'no está en LEVELS'); ok(/tejido5_jefe: \[\d+, \d+\]/.test(html), 'no está en RELOJ');
const pis = [...L.islands, ...L.ledges, ...L.descosidos].map(p => ({ x0: p.x, x1: p.x + p.w, y: p.top, id: p.id || '' }));
const SALTO = 70, sobre = (x, y) => pis.find(p => x >= p.x0 - 2 && x <= p.x1 + 2 && Math.abs(p.y - y) <= 8);
ok(sobre(L.spawn.x, L.spawn.y), 'Lumi no aparece sobre una isla');
// camino: cada escalón hacia arriba ≤ SALTO y hueco horizontal ≤ 70
const camino = [[10, 2060], [215, 1995], [290, 1930], [10, 1870], [110, 1810], [0, 1750]];
for (let i = 1; i < camino.length; i++) { const a = pis.find(p => p.x0 === camino[i - 1][0] && p.y === camino[i - 1][1]), b = pis.find(p => p.x0 === camino[i][0] && p.y === camino[i][1]);
  ok(a && b, `falta un escalón ${camino[i]}`); if (!a || !b) continue;
  const sube = a.y - b.y, hueco = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
  ok(sube <= SALTO, `escalón muy alto ${camino[i - 1]} → ${camino[i]}: ${sube}`);
  if (i !== 3) ok(hueco <= 70, `hueco muy ancho ${camino[i - 1]} → ${camino[i]}: ${hueco}`); }
// el tramo LV → Q se cruza con el puente cosido
const an = Object.fromEntries(L.anchors.map(a => [a.id, a])); L.links.forEach(l => { ok(sobre(an[l.a].x, an[l.a].y + 4) && sobre(an[l.b].x, an[l.b].y + 4), `ancla del puente ${l.a}–${l.b} fuera de isla`); });
// arena: suelo continuo de 0 a 360 en y = sueloY
const J = L.jefe, suelo = pis.filter(p => p.y === J.sueloY).sort((a, b) => a.x0 - b.x0);
ok(suelo.length && suelo[0].x0 <= 0 && suelo[suelo.length - 1].x1 >= 360 && suelo.every((p, i) => !i || p.x0 <= suelo[i - 1].x1 + 1), 'la arena tiene huecos en el suelo');
ok(J.quien === 'aprendiz' && J.vida > 0 && J.desde < J.x && J.x < J.hasta && J.abajo > J.y && J.abajo < J.sueloY, 'datos del aprendiz');
ok(sobre(L.door.x, L.door.y), 'la puerta no está sobre el suelo de la arena');
ok(L.quest && L.quest.tasks.some(q => q.ev === 'jefe') && L.quest.tasks.some(q => q.ev === 'door'), 'faltan tareas jefe/puerta');
// imágenes en los paquetes
const pq = [1, 2, 3].map(n => { const f = path.join(R, 'assets', 'paquete_assets' + (n > 1 ? n : '') + '.js'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; }).join('');
for (const k of ['historia/cap5_aprendiz_listo', 'historia/cap5_aprendiz_ataque', 'historia/cap5_aprendiz_lanza', 'historia/cap5_aprendiz_cansado', 'historia/cap5_aprendiz_golpe',
  'historia/cap5_tijera', 'historia/cap5_aprendiz_cara', 'historia/cap5_telar', 'arboles/kit_5_1_repisa'])
  ok(pq.includes('"' + k + '"') || pq.includes("'" + k + "'"), `falta en los paquetes: ${k}`);
ok(/'El aprendiz': \{ tex: [^\n]*'a\/historia\/cap5_aprendiz_cara'/.test(html), 'talk() no tiene retrato para El aprendiz');
console.log(fallas ? fallas + ' FALLAS' : 'TODO CORRECTO');

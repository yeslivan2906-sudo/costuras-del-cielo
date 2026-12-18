// Prueba del guardado seguro (Save en index.html, 18 dic 2026): dos copias en localStorage, tercera en IndexedDB,
// recuperación si una se rompe o se corta un guardado, y que el avance viejo (sin copia) siga cargando.
// Uso: node herramientas/pruebas/guardado.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html');
const html = fs.readFileSync(archivo, 'utf8');
const ini = html.indexOf('const Save = {'), fin = html.indexOf('\n};\n', ini);
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const nuevo = () => {
  const mem = {}, localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { if (localStorage.lleno === k) throw new Error('lleno'); mem[k] = String(v); }, removeItem: k => delete mem[k] };
  const idb = {}, timers = [];
  const setTimeout = (f, ms) => { timers.push(f); return timers.length; };
  const indexedDB = { open() { const q = {}; Promise.resolve().then(() => {
    const db = { createObjectStore() {}, transaction: () => ({ objectStore: () => ({ put: (v, k) => { idb[k] = v; }, get: k => { const g = {}; Promise.resolve().then(() => { g.result = idb[k]; g.onsuccess && g.onsuccess(); }); return g; } }) }) };
    q.result = db; q.onupgradeneeded && q.onupgradeneeded(); q.onsuccess && q.onsuccess(); }); return q; } };
  const navigator = { storage: { persist: () => { navigator.pedido = true; return Promise.resolve(true); } } };
  const S = eval('(' + html.slice(ini + 'const Save = '.length, fin + 2).replace(/;\s*$/, '') + ')');
  return { S, mem, idb, localStorage, navigator, correr: () => { const t = timers.splice(0); t.forEach(f => f && f()); } };
};
(async () => {
  // 1) avance viejo (solo el principal, sin copia ni _n) sigue cargando
  let E = nuevo(); E.mem.costuras_save_v1 = JSON.stringify({ monedas: 77, completados: { '1-1': 1 } });
  E.S.load(); ok(E.S.data.monedas === 77 && E.S.data.completados['1-1'], 'no cargó el avance viejo'); ok(!E.S.recuperado, 'marcó recuperado sin motivo');
  // 2) guardar escribe las dos copias iguales y la de IndexedDB después
  E.S.data.monedas = 90; E.S.save();
  ok(E.mem.costuras_save_v1 === E.mem.costuras_save_v1_copia && JSON.parse(E.mem.costuras_save_v1).monedas === 90, 'no escribió las dos copias');
  ok(!E.idb.partida, 'IndexedDB se escribió sin esperar'); E.correr(); await new Promise(r => setTimeout(r, 5));
  ok(E.idb.partida && JSON.parse(E.idb.partida).monedas === 90, 'no escribió la copia en IndexedDB');
  // 3) principal roto → copia
  E = nuevo(); E.mem.costuras_save_v1 = '{"monedas": 5, "comp'; E.mem.costuras_save_v1_copia = JSON.stringify({ monedas: 50, _n: 3 });
  E.S.load(); ok(E.S.data.monedas === 50 && E.S.recuperado === 'copia', 'principal roto y no usó la copia');
  ok(JSON.parse(E.mem.costuras_save_v1).monedas === 50, 'no reparó el principal');
  // 4) guardado cortado: la copia quedó nueva y el principal viejo → copia
  E = nuevo(); E.mem.costuras_save_v1 = JSON.stringify({ monedas: 10, _n: 4 }); E.mem.costuras_save_v1_copia = JSON.stringify({ monedas: 11, _n: 5 });
  E.S.load(); ok(E.S.data.monedas === 11, 'guardado cortado y se quedó con el viejo');
  // 4b) el principal más nuevo gana a una copia vieja
  E = nuevo(); E.mem.costuras_save_v1 = JSON.stringify({ monedas: 12, _n: 6 }); E.mem.costuras_save_v1_copia = JSON.stringify({ monedas: 11, _n: 5 });
  E.S.load(); ok(E.S.data.monedas === 12 && !E.S.recuperado, 'usó la copia vieja');
  // 5) se perdió todo localStorage → IndexedDB
  E = nuevo(); E.idb.partida = JSON.stringify({ monedas: 300, cristales: 4, _n: 9 });
  await E.S.recuperar(); E.S.load();
  ok(E.S.data.monedas === 300 && E.S.data.cristales === 4 && E.S.recuperado === 'idb', 'no recuperó de IndexedDB');
  ok(JSON.parse(E.mem.costuras_save_v1).monedas === 300 && JSON.parse(E.mem.costuras_save_v1_copia).monedas === 300, 'no volvió a guardar lo recuperado');
  ok(E.navigator.pedido, 'no pidió guardado persistente');
  // 6) partida nueva de verdad: nada en ningún lado
  E = nuevo(); await E.S.recuperar(); E.S.load(); ok(E.S.data.monedas === 0 && !E.S.recuperado, 'partida nueva rara');
  // 7) si el principal no cabe, la copia queda
  E = nuevo(); E.S.load(); E.S.data.monedas = 8; E.localStorage.lleno = 'costuras_save_v1'; E.S.save();
  const F = nuevo(); Object.assign(F.mem, E.mem); F.S.load(); ok(F.S.data.monedas === 8, 'sin espacio para el principal se perdió el avance');
  // 8) basura en localStorage (no es un objeto) no rompe
  E = nuevo(); E.mem.costuras_save_v1 = '[1,2]'; E.mem.costuras_save_v1_copia = 'null'; E.S.load(); ok(E.S.data.monedas === 0, 'basura rompió la carga');
  console.log(fallas ? fallas + ' fallas' : 'guardado: todo bien');
  process.exit(fallas ? 1 : 0);
})();

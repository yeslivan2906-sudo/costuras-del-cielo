// REGALO DE BIENVENIDA (24 dic 2026, Yesli: «Bienvenida para todos», 60 monedas una sola vez por jugador).
// Uso: node herramientas/pruebas/bienvenida.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const ini = html.indexOf('const Save = {'), fin = html.indexOf('\n};\n', ini);
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const nuevo = (mem = {}) => {
  const localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const setTimeout = () => 0, indexedDB = undefined, Idioma = { elegir() {} }, sinCapuchaVieja = () => {};
  const S = eval('(' + html.slice(ini + 'const Save = '.length, fin + 2).replace(/;\s*$/, '') + ')');
  return { S, mem };
};
let E = nuevo(); E.S.load();
ok(E.S.bienvenida() === true && E.S.data.monedas === 60 && E.S.bonoNuevo, 'jugador nuevo no recibió 60 monedas');
ok(JSON.parse(E.mem.costuras_save_v1).bonoBienvenida, 'la marca del regalo no quedó guardada');
ok(E.S.bienvenida() === false && E.S.data.monedas === 60, 'el regalo se dio dos veces');
E = nuevo(E.mem); E.S.load(); ok(E.S.bienvenida() === false && E.S.data.monedas === 60, 'al volver a abrir se dio otra vez');
E.S.borrarPartida(); ok(E.S.bienvenida() === false && E.S.data.monedas === 0, 'al borrar la partida se dio otra vez');
E = nuevo({ costuras_save_v1: JSON.stringify({ monedas: 300, completados: { '1-1': 1 } }) }); E.S.load();
ok(E.S.bienvenida() === true && E.S.data.monedas === 360, 'quien ya jugaba no recibió el regalo una vez');
ok(html.includes("Save.load(); Save.bienvenida();"), 'el juego no da el regalo al abrir');
console.log(fallas ? fallas + ' fallas' : 'bienvenida: todo bien'); process.exit(fallas ? 1 : 0);

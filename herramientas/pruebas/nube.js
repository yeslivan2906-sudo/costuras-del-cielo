// Prueba del guardado en la nube (Nube en index.html, 21 dic 2026): mezcla de partidas, sesión anónima, subir y traer,
// apagado por el jugador, sin internet, y que nada se active si falta la configuración del proyecto.
// Uso: node herramientas/pruebas/nube.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html');
const html = fs.readFileSync(archivo, 'utf8');
const corte = (a, b) => { const i = html.indexOf(a), f = html.indexOf(b, i); if (i < 0 || f < 0) throw new Error('no encontré ' + a); return html.slice(i, f); };
const codSave = corte('const Save = {', '\n// ---------- Guardado en la NUBE');
const codNube = corte('const NUBE_CONFIG', '\n// ---------- Tienda y anuncios');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const nuevo = (config = { url: 'https://x.supabase.co', clave: 'pub' }, servidor = {}) => {
  const mem = {}, localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => delete mem[k] };
  const llamadas = [];
  const fetch = async (url, op = {}) => {
    llamadas.push({ url, op });
    if (servidor.caido) throw new Error('sin internet');
    const r = (st, j) => ({ ok: st < 300, status: st, text: async () => (j === undefined ? '' : JSON.stringify(j)) });
    if (url.includes('/auth/v1/signup')) { servidor.cuentas = (servidor.cuentas || 0) + 1; return r(200, { access_token: 'tok' + servidor.cuentas, refresh_token: 'ref', expires_in: 3600, user: { id: 'u' + servidor.cuentas } }); }
    if (url.includes('grant_type=refresh_token')) return r(200, { access_token: 'tokR', refresh_token: 'ref2', expires_in: 3600, user: { id: servidor.idRefresco || 'u1' } });
    if (url.includes('/rest/v1/costuras_partidas?')) return r(200, servidor.fila ? [{ datos: servidor.fila }] : []);
    if (url.endsWith('/rest/v1/costuras_partidas')) { servidor.subida = JSON.parse(op.body); servidor.auth = op.headers.Authorization; return r(201); }
    return r(404, { message: 'no' });
  };
  const timers = []; const setTimeout = (f, ms) => { timers.push([f, ms]); return timers.length; }; const clearTimeout = () => {};
  const document = { addEventListener: (e, f) => { document[e] = f; }, hidden: false };
  const navigator = {}, AbortController = function () { this.signal = {}; this.abort = () => {}; };
  const Idioma = { elegir() {} }, sinCapuchaVieja = () => {};
  const E = eval('(() => { const NUBE_CONFIG = ' + JSON.stringify(config) + ';\n' + codNube.replace(/^const NUBE_CONFIG = [^;]*;/, '') + '\n' + codSave + '\n return { Save, Nube }; })()');
  return Object.assign(E, { mem, llamadas, servidor, timers, document, correr: async () => { const t = timers.splice(0); for (const [f] of t) await f(); await new Promise(r => global.setTimeout(r, 0)); } });
};
(async () => {
  // --- fusionar ---
  let { Nube } = nuevo();
  const viejo = { completados: { '1-1': 1, '1-2': 1 }, estrellas: { '1-1': 2 }, mejorTiempo: { '1-1': 80 }, monedas: 50, cristales: 3, _t: 100, _n: 10, owned: { cristales_25: true } };
  const nuevoD = { completados: { '1-1': 1, '2-1': 1 }, estrellas: { '1-1': 3 }, mejorTiempo: { '1-1': 95 }, monedas: 20, cristales: 9, _t: 200, _n: 4, jugado: true };
  let m = Nube.fusionar(viejo, nuevoD);
  ok(m.completados['1-2'] && m.completados['2-1'], 'no juntó los niveles de los dos celulares');
  ok(m.estrellas['1-1'] === 3 && m.mejorTiempo['1-1'] === 80, 'estrellas o mejor tiempo mal mezclados');
  ok(m.monedas === 20 && m.cristales === 9, 'monedas/diamantes no salieron de la copia más nueva (no se deben sumar)');
  ok(m.owned.cristales_25 && m.jugado, 'perdió compras o «jugado»');
  ok(m._n === 10, 'el contador de guardados bajó');
  ok(Nube.fusionar(viejo, null) === viejo, 'sin nube debía quedar igual');
  ok(Nube.fusionar(viejo, JSON.parse(JSON.stringify(viejo))) === viejo, 'misma partida y la cambió');
  const vacia = { monedas: 0, cristales: 0, completados: {}, _n: 1, _t: 500 };
  m = Nube.fusionar(vacia, viejo); ok(m.completados['1-2'] && m.monedas === 50, 'celular nuevo no tomó la nube');
  ok(Nube.fusionar(null, viejo).monedas === 50, 'sin nada en el celular no tomó la nube');
  // borrada a propósito: la nube vieja no la revive
  const borrada = { completados: {}, monedas: 0, jugado: false, _reinicio: 300, _t: 300, _n: 11 };
  m = Nube.fusionar(borrada, viejo); ok(m === borrada, 'la partida eliminada revivió desde la nube');
  m = Nube.fusionar(viejo, borrada); ok(!Object.keys(m.completados).length, 'la partida eliminada en otro celular no se respetó');
  ok(!Nube.fusionar(viejo, '[]'.length && [1]).length, 'aceptó basura de la nube');
  ok(Nube.fusionar(viejo, 'x') === viejo, 'aceptó texto de la nube');

  // --- sin configuración: no hace nada ---
  let E = nuevo({ url: '', clave: '' });
  await E.Save.recuperar(); E.Save.load(); E.Nube.iniciar(); E.Save.data.monedas = 5; E.Save.save(); await E.correr();
  ok(!E.llamadas.length, 'sin configurar llamó a internet');

  // --- celular nuevo: trae de la nube al abrir ---
  E = nuevo(undefined, { fila: viejo });
  await E.Save.recuperar(); E.Save.load();
  ok(E.Save.data.completados['1-2'] && E.Save.data.monedas === 50 && E.Save.recuperado === 'nube', 'celular nuevo no recuperó de la nube');
  ok(JSON.parse(E.mem.costuras_save_v1).monedas === 50, 'no guardó en el celular lo que trajo de la nube');
  ok(JSON.parse(E.mem.costuras_nube_sesion).id === 'u1', 'no guardó la sesión anónima');
  // sube un rato después de guardar, con la sesión
  E.Nube.iniciar(); E.Save.data.monedas = 51; E.Save.save(); await E.correr();
  ok(E.servidor.subida && E.servidor.subida.datos.monedas === 51 && E.servidor.auth === 'Bearer tok1', 'no subió la partida');
  ok(E.servidor.cuentas === 1, 'creó más de una cuenta anónima');
  // al salir del juego sube de una
  E.servidor.subida = null; E.Save.data.monedas = 52; E.Save.save(); E.document.hidden = true; await E.document.visibilitychange(); await new Promise(r => setTimeout(r, 0));
  ok(E.servidor.subida && E.servidor.subida.datos.monedas === 52, 'no subió al salir del juego');

  // --- el jugador la apaga ---
  E.document.hidden = false; E.servidor.subida = null; E.Save.data.ajustes = { nube: false, nubeElegida: true }; E.Save.save(); await E.correr();
  ok(!E.servidor.subida, 'subió con la nube apagada');
  const F = nuevo(undefined, { fila: viejo }); F.mem.costuras_save_v1 = JSON.stringify({ monedas: 1, ajustes: { nube: false, nubeElegida: true }, _n: 1 });
  await F.Save.recuperar(); F.Save.load(); ok(F.Save.data.monedas === 1 && !F.llamadas.length, 'con la nube apagada la trajo igual');
  // el «no» viejo (de antes, cuando el interruptor no hacía nada) no cuenta
  const G = nuevo(); G.mem.costuras_save_v1 = JSON.stringify({ monedas: 1, ajustes: { nube: false }, _n: 1 });
  await G.Save.recuperar(); G.Save.load(); ok(G.Save.aj().nube === true && G.Nube.prendida(), 'el «no» viejo apagó la nube');

  // --- sin internet: el juego sigue y no se cae ---
  const H = nuevo(undefined, { caido: true }); H.mem.costuras_save_v1 = JSON.stringify({ monedas: 7, completados: { '1-1': 1 }, _n: 2 });
  await H.Save.recuperar(); H.Save.load(); H.Nube.iniciar(); H.Save.save(); await H.correr();
  ok(H.Save.data.monedas === 7 && H.Nube.estado === 'sin conexión', 'sin internet algo falló');

  // --- partida eliminada en este celular: al volver a abrir no revive ---
  const I = nuevo(undefined, { fila: viejo }); I.mem.costuras_save_v1 = JSON.stringify(Object.assign({}, viejo, { _t: 150 }));
  await I.Save.recuperar(); I.Save.load(); I.Save.borrarPartida();
  const J = nuevo(undefined, { fila: viejo }); Object.assign(J.mem, I.mem); await J.Save.recuperar(); J.Save.load();
  ok(!Object.keys(J.Save.data.completados).length && J.Save.data.monedas === 0, 'la partida eliminada volvió desde la nube');

  console.log(fallas ? fallas + ' fallas' : 'nube: todo bien');
  process.exit(fallas ? 1 : 0);
})();

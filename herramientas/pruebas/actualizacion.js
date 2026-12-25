// Prueba de la ACTUALIZACIÓN SOLA (Actualizador en index.html y herramientas/actualizacion/manifiesto.js, 24 dic 2026).
// Sin teléfono: simula el plugin @capgo/capacitor-updater y la página. Uso: node herramientas/pruebas/actualizacion.js
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const ini = html.indexOf('const Actualizador = {'), fin = html.indexOf('\n};\n', ini) + 3;
const BASE = 'https://yeslivan2906-sudo.github.io/costuras-del-cielo/';
const h = c => c.repeat(64);
const manif = (v, extra = {}) => Object.assign({ version: v, app_minima: '1.3.1', files: [
  { file_name: 'index.html', file_hash: h('a'), download_url: BASE + 'index.html' },
  { file_name: 'version_web.txt', file_hash: h('b'), download_url: BASE + 'version_web.txt' },
  { file_name: 'assets/paquete_assets.js', file_hash: h('c'), download_url: BASE + 'assets/paquete_assets.js' }] }, extra);
const mundo = ({ plugin = true, mia = 'aaa', m = manif('bbb'), nativa = '1.3.1', lista = [], falla } = {}) => {
  const llamadas = [];
  const U = { notifyAppReady: async () => llamadas.push('listo'), current: async () => ({ native: nativa, bundle: { version: mia } }),
    list: async () => ({ bundles: lista }),
    download: async o => { llamadas.push(['download', o]); if (falla) throw new Error(falla); return { id: 'n1', version: o.version }; },
    next: async o => llamadas.push(['next', o.id]) };
  const fetch = async u => u === 'version_web.txt' ? { ok: true, text: async () => mia + '\n' }
    : u.startsWith(BASE + 'actualizacion/manifiesto.json') ? { ok: true, json: async () => m } : { ok: false };
  const pluginNativo = n => (plugin && n === 'CapacitorUpdater' ? U : null);
  const A = new Function('pluginNativo', 'fetch', html.slice(ini, fin) + '; return Actualizador;')(pluginNativo, fetch);
  return { A, llamadas };
};
(async () => {
  let W = mundo({ plugin: false }); ok(await W.A.revisar() === 'sin_app', 'en la web (sin plugin) intentó actualizar');
  W = mundo({ mia: 'bbb' }); ok(await W.A.revisar() === 'al_dia' && !W.llamadas.length, 'con la misma versión bajó algo');
  W = mundo(); ok(await W.A.revisar() === 'lista', 'no bajó la versión nueva');
  const d = W.llamadas.find(x => x[0] === 'download');
  ok(d && d[1].version === 'bbb' && d[1].manifest.length === 3, 'no pidió la descarga por archivos con su manifiesto');
  ok(W.llamadas.some(x => x[0] === 'next' && x[1] === 'n1'), 'no dejó la versión nueva para la próxima vez que se abra');
  ok(await W.A.revisar() === 'sin_app', 'revisó dos veces en la misma apertura');
  W = mundo({ nativa: '1.3.0' }); ok(await W.A.revisar() === 'necesita_play' && !W.llamadas.length, 'bajó cambios a una app vieja que no los soporta');
  W = mundo({ nativa: '1.10.0' }); ok(await W.A.revisar() === 'lista', '1.10.0 se tomó como menor que 1.3.1');
  W = mundo({ lista: [{ id: 'x', version: 'bbb', status: 'error' }] }); ok(await W.A.revisar() === 'fallo_antes' && !W.llamadas.length, 'volvió a intentar una versión que no abrió');
  W = mundo({ lista: [{ id: 'x', version: 'bbb', status: 'success' }] }); ok(await W.A.revisar() === 'lista' && !W.llamadas.some(x => x[0] === 'download') && W.llamadas.some(x => x[0] === 'next' && x[1] === 'x'), 'bajó otra vez una versión ya bajada');
  W = mundo({ falla: 'checksum' }); ok(await W.A.revisar() === 'error' && !W.llamadas.some(x => x[0] === 'next'), 'una descarga dañada quedó puesta');
  const malos = [manif('bbb', { files: [{ file_name: 'index.html', file_hash: h('a'), download_url: 'http://otro.com/index.html' }, { file_name: 'version_web.txt', file_hash: h('b'), download_url: BASE + 'version_web.txt' }] }),
    manif('bbb', { files: [{ file_name: '../x', file_hash: h('a'), download_url: BASE + '../x' }] }), manif('b b'), manif('bbb', { files: [] }),
    manif('bbb', { files: [{ file_name: 'index.html', file_hash: 'zz', download_url: BASE + 'index.html' }] })];
  for (const m of malos) { W = mundo({ m }); ok(await W.A.revisar() === 'manifiesto_raro' && !W.llamadas.length, 'aceptó un manifiesto raro: ' + JSON.stringify(m).slice(0, 80)); }
  // 24 dic: en la portada sin tocar nada, la versión nueva se pone de una vez (set); si ya tocó, queda para la próxima apertura
  { const W2 = mundo(); W2.U_set = []; const U = { set: async o => W2.U_set.push(o.id) };
    global.window = { __g: { scene: { isActive: k => k === 'Title' } } };
    const A2 = W2.A; const viejo = A2.plugin; A2.plugin = () => Object.assign(viejo.call(A2), U);
    ok(await A2.revisar() === 'puesta' && W2.U_set[0] === 'n1', 'en la portada sin tocar no puso la versión nueva de una vez');
    const W3 = mundo(); const A3 = W3.A; const v3 = A3.plugin; A3.plugin = () => Object.assign(v3.call(A3), U); A3.tocado = true;
    ok(await A3.revisar() === 'lista' && W3.llamadas.some(x => x[0] === 'next'), 'ya tocó y aun así recargó el juego');
    delete global.window; }
  W = mundo(); await W.A.listo(); await W.A.listo(); ok(W.llamadas.filter(x => x === 'listo').length === 1, 'no avisó una sola vez que el juego abrió');
  ok(/Actualizador\.listo\(\); Actualizador\.vigilar\(\); Actualizador\.enPortada\(\);/.test(html), 'la portada no avisa ni revisa');
  // 24 dic 2026: tocar «Continuar» antes de 4 s cancelaba la revisión (reloj de la portada). Ver también actualizacion_toque_rapido.js
  ok(!/time\.delayedCall\([^)]*Actualizador/.test(html), 'la revisión volvió a depender del reloj de una pantalla');
  W = mundo({ falla: 'sin red' }); ok(await W.A.revisar() === 'error' && await W.A.revisar() === 'error' && W.llamadas.filter(x => x[0] === 'download').length === 2, 'después de fallar no se puede reintentar');
  // manifiesto.js: copia lo de la app a la página y calcula el sha256 de cada archivo
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'act-')), www = path.join(t, 'www'), sitio = path.join(t, 'sitio');
  fs.mkdirSync(path.join(www, 'assets'), { recursive: true }); fs.writeFileSync(path.join(www, 'index.html'), 'hola'); fs.writeFileSync(path.join(www, 'version_web.txt'), 'abc123');
  fs.writeFileSync(path.join(www, 'assets', 'a.js'), 'x');
  cp.execFileSync('node', [path.join(R, 'herramientas/actualizacion/manifiesto.js'), www, sitio], { stdio: 'pipe' });
  const mm = JSON.parse(fs.readFileSync(path.join(sitio, 'actualizacion', 'manifiesto.json'), 'utf8'));
  ok(mm.version === 'abc123' && mm.files.length === 3 && fs.existsSync(path.join(sitio, 'assets', 'a.js')), 'manifiesto.js no armó bien la página');
  ok(mm.files.find(f => f.file_name === 'index.html').file_hash === require('crypto').createHash('sha256').update('hola').digest('hex'), 'sha256 mal calculado');
  W = mundo({ m: mm }); ok(W.A.valido(mm), 'el juego rechaza el manifiesto que arma la página');
  console.log(fallas ? fallas + ' fallas' : 'actualizacion: todo bien'); process.exit(fallas ? 1 : 0);
})();

// ACTUALIZACIÓN SOLA (24 dic 2026, Yesli: que el juego se actualice solo, como Nexavacío, sin subir otra versión a Play).
// Lo corre la acción «Publicar el juego» después de node app_android/preparar_www.js:
//   1) copia app_android/www (lo mismo que lleva la app) a la página,
//   2) escribe sitio/actualizacion/manifiesto.json: versión, versión mínima de la app y cada archivo con su sha256.
// La app compara su version_web.txt con la del manifiesto y baja SOLO los archivos que cambiaron (plugin
// @capgo/capacitor-updater, que revisa el sha256 de cada archivo y vuelve a la versión anterior si la nueva no abre).
// Uso: node herramientas/actualizacion/manifiesto.js <carpeta www> <carpeta sitio> [url base]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [www, sitio] = process.argv.slice(2, 4).map(p => path.resolve(p));
const BASE = process.argv[4] || 'https://yeslivan2906-sudo.github.io/costuras-del-cielo/';
const raiz = path.join(__dirname, '..', '..');
const archivos = fs.readdirSync(www, { recursive: true }).map(f => f.split(path.sep).join('/'))
  .filter(f => fs.statSync(path.join(www, f)).isFile()).sort();
if (!archivos.includes('index.html') || !archivos.includes('version_web.txt')) { console.error('falta index.html o version_web.txt en ' + www); process.exit(1); }
const files = archivos.map(f => {
  if (!/^[A-Za-z0-9_\-./]+$/.test(f) || f.includes('..')) { console.error('nombre de archivo raro: ' + f); process.exit(1); }
  const dest = path.join(sitio, f); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(path.join(www, f), dest);
  return { file_name: f, file_hash: crypto.createHash('sha256').update(fs.readFileSync(path.join(www, f))).digest('hex'), download_url: BASE + f };
});
const m = {
  version: fs.readFileSync(path.join(www, 'version_web.txt'), 'utf8').trim(),
  app_minima: fs.readFileSync(path.join(raiz, 'app_android', 'version_nativa_minima.txt'), 'utf8').trim(),
  files
};
fs.mkdirSync(path.join(sitio, 'actualizacion'), { recursive: true });
fs.writeFileSync(path.join(sitio, 'actualizacion', 'manifiesto.json'), JSON.stringify(m));
console.log(`manifiesto ${m.version}: ${files.length} archivos, app mínima ${m.app_minima}`);

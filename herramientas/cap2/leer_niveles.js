// Extrae los LEVEL_* de index.html y los evalúa (uso: node niveles.js index.html)
const fs = require('fs');
const src = fs.readFileSync(process.env.IDX || process.argv[2], 'utf8');
function finObjeto(i) { // i en '{' o '['
  let d = 0, j = i;
  for (; j < src.length; j++) {
    const c = src[j], n = src[j + 1];
    if (c === '/' && n === '/') { j = src.indexOf('\n', j); continue; }
    if (c === '/' && n === '*') { j = src.indexOf('*/', j) + 1; continue; }
    if (c === "'" || c === '"' || c === '`') { const q = c; j++; while (src[j] !== q) { if (src[j] === '\\') j++; j++; } continue; }
    if (c === '{' || c === '[' || c === '(') d++;
    if (c === '}' || c === ']' || c === ')') { d--; if (d === 0) return j + 1; }
  }
}
const defs = {};
function definir(nombre) {
  if (nombre in defs) return defs[nombre];
  const re = new RegExp('const ' + nombre + '\\s*=\\s*');
  const m = re.exec(src); if (!m) throw new Error('sin ' + nombre);
  let i = m.index + m[0].length;
  const fin = (src[i] === '{' || src[i] === '[') ? finObjeto(i) : src.indexOf(';', i);
  const txt = src.slice(i, fin);
  for (let k = 0; k < 30; k++) {
    try { const ks = Object.keys(defs); defs[nombre] = Function(...ks, 'return (' + txt + ')')(...ks.map(x => defs[x])); return defs[nombre]; }
    catch (e) { const mm = /(\w+) is not defined/.exec(e.message); if (!mm) throw e; definir(mm[1]); }
  }
}
module.exports = { definir, src };
if (require.main === module) {
  const caps = { I: definir('CAP1'), II: definir('CAP2'), III: definir('CAP3') };
  for (const [c, L] of Object.entries(caps)) for (const l of L) {
    const crit = (l.criaturas || []), ac = (l.acertijos || []);
    const vid = crit.reduce((a, x) => a + (x.vida || 0), 0);
    const r = [l.id, l.worldW + 'x' + l.worldH, 'cr ' + crit.length + ' (' + [...new Set(crit.map(x => x.tipo))].join(',') + ') vida ' + vid,
      'ac ' + ac.length + ' [' + ac.map(a => a.tipo + (a.tiempo ? ':' + a.tiempo : '')).join(' ') + ']',
      'puerta ' + (l.acertijo ? l.acertijo.tipo : '-'),
      'hojas ' + (l.descosidos || []).length, 'mov ' + (l.moviles || []).length, 'hong ' + (l.hongos || []).length,
      'tinta ' + (l.charcos || l.tinta || []).length, 'viento ' + (l.viento ? 1 : 0), 'puas ' + (l.puas || l.espinas || []).length,
      'pend ' + (l.pendulos || []).length, 'col ' + (l.columpios || []).length, 'fuel ' + (l.fuelles || []).length, 'frutas ' + (l.frutas ? 1 : 0), 'cor ' + (l.items || []).filter(i => i.type === 'heart').length];
    console.log(c, r.join(' | '));
  }
}

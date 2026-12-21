// Prueba de las CAPUCHAS (21 dic 2026, pedido de Yesli): en la tienda se ve solo la capucha y se le pone encima al
// personaje que se está usando, sin cambiarle la cara. Corre el código de index.html (vestirCapuchaPix y compañía) sobre
// los cuadros de verdad de assets/personajes y las capuchas de assets/taller, sin navegador.
// Uso: node herramientas/pruebas/capuchas.js [ruta/index.html] [carpeta para guardar las vistas .rgba (opcional)]
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html'), RAIZ = path.dirname(archivo), SALIDA = process.argv[3];
const html = fs.readFileSync(archivo, 'utf8');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
// PNG RGBA de 8 bits sin entrelazar (así son los de assets/personajes y assets/taller)
function leerPng(f) {
  const b = fs.readFileSync(f); let p = 8, w, h, tipo, idat = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), d = b.slice(p + 8, p + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); tipo = d[9]; if (d[8] !== 8 || d[12]) throw new Error('PNG no soportado ' + f); }
    if (t === 'IDAT') idat.push(d); p += 12 + n; }
  const bpp = tipo === 6 ? 4 : tipo === 2 ? 3 : 0; if (!bpp) throw new Error('PNG tipo ' + tipo + ' ' + f);
  const raw = zlib.inflateSync(Buffer.concat(idat)), fila = w * bpp, px = Buffer.alloc(h * fila);
  for (let y = 0; y < h; y++) { const f0 = raw[y * (fila + 1)], s = raw.slice(y * (fila + 1) + 1, (y + 1) * (fila + 1)), o = y * fila;
    for (let x = 0; x < fila; x++) { const a = x >= bpp ? px[o + x - bpp] : 0, u = y ? px[o - fila + x] : 0, c = y && x >= bpp ? px[o - fila + x - bpp] : 0;
      let v = s[x]; if (f0 === 1) v += a; else if (f0 === 2) v += u; else if (f0 === 3) v += (a + u) >> 1;
      else if (f0 === 4) { const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
      px[o + x] = v & 255; } }
  const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) for (let k = 0; k < 4; k++) data[i * 4 + k] = k < bpp ? px[i * bpp + k] : 255;
  return { w, h, data };
}
// el código de las capuchas, tal cual está en index.html
const sk = html.indexOf('const SKINS = ['), skf = html.indexOf('\n];\n', sk) + 4;
const ini = html.indexOf('const CAPUCHAS = '), fin = html.indexOf('// colores de la capucha de siempre');
const ropaIni = fin, ropaFin = html.indexOf('const pixDe = ', ropaIni);
ok(sk > 0 && ini > 0 && fin > ini && ropaFin > ropaIni, 'no encontré el código de las capuchas en index.html');
const Save = { data: { skin: 'clasica', owned: {}, capuchas: {} } }, Tienda = { owns: id => !!Save.data.owned[id], skinOwned: s => s.id === 'clasica' || !!Save.data.owned[s.id] };
const C = eval(html.slice(sk, skf) + "\nconst VIEJAS = ['clasica', 'estrella', 'aurora', 'hoja', 'noche'];\n" + html.slice(ini, fin) + html.slice(ropaIni, ropaFin) +
  '\n({ CAPUCHAS, HUECO_CAPUCHA, CARA_PJ, vestirCapuchaPix, limpiarCapucha, pielDe, skinTex, capuchasNuevas, elegirSkin, ropaDe, esPiel })');
// 1) la tienda: solo las 6 capuchas que tienen dibujo; las de «Llegará pronto» ya no existen
ok(C.CAPUCHAS.map(k => k.id).join() === 'silvestre,marina,ignea,zorro,alada,dragon', 'capuchas de la tienda: ' + C.CAPUCHAS.map(k => k.id));
ok(!/CAPUCHAS_PRONTO|Llegará pronto', \{ tipo: 'gris'/.test(html), 'todavía hay capuchas de «Llegará pronto» en la tienda');
C.CAPUCHAS.forEach(k => ok(C.HUECO_CAPUCHA[k.id] && fs.existsSync(path.join(RAIZ, 'assets/taller/capucha_' + k.id + '.png')), 'falta el hueco o la imagen de la capucha ' + k.id));
// 2) partidas: quien era «Lumi Dragón» queda Lumi con la capucha Dragón; ponerse una capucha no cambia de personaje
Save.data = { skin: 'dragon', owned: { dragon: true } }; C.capuchasNuevas();
ok(Save.data.skin === 'clasica' && Save.data.capuchas.clasica === 'dragon' && C.skinTex() === 'clasica+dragon', 'partida vieja con Lumi Dragón: ' + JSON.stringify(Save.data));
Save.data = { skin: 'noct', owned: { noct: true, zorro: true }, capuchas: {} }; C.capuchasNuevas(); C.elegirSkin('zorro');
ok(Save.data.skin === 'noct' && C.skinTex() === 'noct+zorro', 'Noct con la capucha Zorro: ' + C.skinTex());
Save.data.capuchas.noct = 'dragon'; ok(C.skinTex() === 'noct', 'una capucha sin comprar no se pone');
// 3) los dibujos: cada personaje con cada capucha conserva su cara (los pixeles de piel quedan iguales) y el cuadro no cambia de tamaño
const capus = {}; C.CAPUCHAS.forEach(k => { capus[k.id] = C.limpiarCapucha(leerPng(path.join(RAIZ, 'assets/taller/capucha_' + k.id + '.png'))); });
const P = path.join(RAIZ, 'assets/personajes');
Object.keys(C.CARA_PJ).forEach(b => {
  const quieto = leerPng(path.join(P, 'lumi_' + b + '_idle1.png')), piel0 = C.pielDe(quieto), cf = C.CARA_PJ[b], cara0 = { cx: cf[0], cy: cf[1], w: cf[2] };
  ok(piel0, 'no encontré la cara de ' + b);
  const cuadros = fs.readdirSync(P).filter(f => f.startsWith('lumi_' + b + '_') && f.endsWith('.png'));
  ok(cuadros.length >= 20, b + ': solo ' + cuadros.length + ' cuadros');
  C.CAPUCHAS.forEach(k => cuadros.forEach(f => {
    const fr = leerPng(path.join(P, f)), o = C.vestirCapuchaPix(fr, capus[k.id], C.ropaDe(b), C.HUECO_CAPUCHA[k.id], {}, cara0, piel0);
    ok(o.length === fr.data.length, b + '+' + k.id + ' ' + f + ': cambió de tamaño');
    // la cara: piel dentro del óvalo de la cara que siga igual (la capucha no la tapa)
    const pl = C.pielDe(fr), cx = cf[0] + pl.x - piel0.x, cy = cf[1] + pl.y - piel0.y; let n = 0, igual = 0, cambio = 0;
    for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) { const i = (y * fr.w + x) * 4, d = fr.data;
      if (d[i + 3] < 200 || !C.esPiel(d[i], d[i + 1], d[i + 2]) || ((x - cx) / (cf[2] * 0.3)) ** 2 + ((y - cy) / (cf[2] * 0.3)) ** 2 > 1) continue;
      n++; if (Math.abs(o[i] - d[i]) + Math.abs(o[i + 1] - d[i + 1]) + Math.abs(o[i + 2] - d[i + 2]) < 12) igual++; }
    for (let i = 0; i < o.length; i += 4) if (o[i] !== fr.data[i] || o[i + 3] !== fr.data[i + 3]) cambio++;
    ok(n < 10 || igual / n > 0.85, b + '+' + k.id + ' ' + f + `: la capucha tapa la cara (${igual}/${n} pixeles de piel iguales)`);
    ok(cambio > 300, b + '+' + k.id + ' ' + f + ': la capucha casi no se ve (' + cambio + ' pixeles cambiados)');
    if (SALIDA && (process.env.TODOS || /idle1|walk3|jump2|attack2|sew2/.test(f))) { const hd = Buffer.alloc(8); hd.writeUInt32LE(fr.w, 0); hd.writeUInt32LE(fr.h, 4);
      fs.writeFileSync(path.join(SALIDA, b + '+' + k.id + '_' + f.replace(/^lumi_[a-z]+_|\.png$/g, '') + '.rgba'), Buffer.concat([hd, Buffer.from(o.buffer)])); }
  }));
});
console.log(fallas ? fallas + ' fallas' : 'capuchas: todo bien');
process.exit(fallas ? 1 : 0);

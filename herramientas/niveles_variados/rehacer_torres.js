// REHACER A MANO LA FORMA DE 4-7 A 4-12 Y 5-7 A 5-12 (16 dic 2026, pedido de Yesli: «Sí, rehazlos»).
// Antes los doce eran la misma torre de 10 pisos en zigzag con un hongo en cada orilla. Aquí cada nivel recibe su propia
// FORMA (receta de abajo): escaleras de repisas que suben en diagonal o que vuelven por encima del piso, chimeneas de
// repisas en zigzag, terrazas de ramas, pisos partidos en tres con puentes de cuerda, repisas que se desmoronan y el
// hongo de siempre, mezclados de otra manera en cada nivel; la puerta (y con ella el tronco del árbol) cambia de sitio.
// Todo con las piezas del kit de su capítulo (ramas, repisas, hongos, puentes, espinas, faroles): nada de arte nuevo.
// Lo que NO cambia de cada nivel: la misión, los minijuegos (los mismos, con su texto), las 8 compuertas con su palanca,
// las criaturas, las estatuas búho, los 8 puentes, el bloque que cae, la gran grieta y la puerta con su Puntada a Tiempo.
// Cada nivel se arma por zonas: compuerta N → su(s) minijuego(s) → la subida (con su forma) → el piso siguiente, donde
// está la palanca de la compuerta N+1. Se prueba con herramientas/pruebas/geometria_torres.js (la física del juego, sin
// navegador) y solo se acepta un nivel que pasa todo.
// Uso: node herramientas/niveles_variados/rehacer_torres.js [--escribir] [nivel …]
//   sin --escribir solo prueba y dibuja (/tmp/rehacer/<nivel>.json); con --escribir cambia index.html.
'use strict';
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..'), IDX = path.join(RAIZ, 'index.html');
const args = process.argv.slice(2), ESCRIBIR = args.includes('--escribir');
let src = fs.readFileSync(IDX, 'utf8');

// ---------- el revisor de siempre, dentro de este proceso ----------
const chk = fs.readFileSync(path.join(RAIZ, 'herramientas', 'pruebas', 'geometria_torres.js'), 'utf8')
  .replace(/^const fs = require\('fs'\), NV = .*$/m, "const fs = require('fs');")
  .replace(/^const t = src\.match.*$/m, 'const L = Lin;')
  .replace(/^console\.log\(fallos\.length \? .*$/m, 'return fallos;');
const revisor = new Function('require', 'process', 'console', 'NV', 'src', 'Lin', chk);
const mudo = { log: () => {} };
const revisar = (L, NV, ver) => revisor(require, process, ver ? console : mudo, NV, src, L);

const leer = id => new Function('return ' + src.match(new RegExp('const LEVEL_' + id.toUpperCase() + ' = (\\{[\\s\\S]*?\\n\\});'))[1])();
const azar = semilla => () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- RECETAS: la forma de cada nivel ----------
// subidas: 9 tramos de subida (suelo → piso 1 → … → piso 8 → isla J de la gran grieta), de abajo arriba.
//   hongo     el hongo de siempre (vuelve hacia atrás o sigue de frente)
//   escalera  repisas que suben en diagonal más allá del borde del piso
//   vuelta    repisas que suben de regreso por encima del mismo piso
//   chimenea  repisas en zigzag, una columna estrecha
//   terraza   dos o tres ramas en escalón y un hongo
//   tres      hongo a un piso partido en tres islas con dos puentes de cuerda, y otro hongo
//   cae       repisas que se desmoronan (hay que subir sin pararse)
// lado: de qué lado empieza Lumi. Las recetas se eligieron para que ningún nivel se parezca a otro.
const RECETAS = {
  fisura4_7:  { nombre: 'La escalinata', lado: 'izq', subidas: ['escalera', 'vuelta', 'hongo', 'escalera', 'vuelta', 'escalera', 'hongo', 'vuelta', 'hongo'] },
  fisura4_8:  { nombre: 'Los tres brazos', lado: 'der', subidas: ['tres', 'hongo', 'tres', 'escalera', 'tres', 'hongo', 'tres', 'vuelta', 'hongo'] },
  fisura4_9:  { nombre: 'Las chimeneas', lado: 'izq', subidas: ['chimenea', 'hongo', 'chimenea', 'vuelta', 'chimenea', 'escalera', 'chimenea', 'hongo', 'chimenea'] },
  fisura4_10: { nombre: 'Las terrazas', lado: 'der', subidas: ['terraza', 'terraza', 'vuelta', 'terraza', 'hongo', 'terraza', 'escalera', 'terraza', 'hongo'] },
  fisura4_11: { nombre: 'Las repisas que caen', lado: 'izq', subidas: ['cae', 'hongo', 'cae', 'tres', 'cae', 'chimenea', 'cae', 'vuelta', 'cae'] },
  fisura4_12: { nombre: 'La cima de la fisura', lado: 'der', subidas: ['vuelta', 'chimenea', 'hongo', 'tres', 'terraza', 'cae', 'hongo', 'tres', 'escalera'] },
  tejido5_7:  { nombre: 'La espiral del telar', lado: 'der', subidas: ['vuelta', 'chimenea', 'vuelta', 'chimenea', 'hongo', 'vuelta', 'chimenea', 'vuelta', 'hongo'] },
  tejido5_8:  { nombre: 'Terrazas y puentes', lado: 'izq', subidas: ['terraza', 'tres', 'terraza', 'tres', 'hongo', 'terraza', 'tres', 'terraza', 'chimenea'] },
  tejido5_9:  { nombre: 'Columnas que caen', lado: 'der', subidas: ['chimenea', 'cae', 'hongo', 'chimenea', 'cae', 'chimenea', 'escalera', 'cae', 'hongo'] },
  tejido5_10: { nombre: 'La gran escalera', lado: 'izq', subidas: ['escalera', 'terraza', 'escalera', 'hongo', 'escalera', 'terraza', 'vuelta', 'escalera', 'terraza'] },
  tejido5_11: { nombre: 'Brazos y chimeneas', lado: 'der', subidas: ['tres', 'chimenea', 'hongo', 'tres', 'chimenea', 'vuelta', 'tres', 'chimenea', 'hongo'] },
  tejido5_12: { nombre: 'El gran bastidor', lado: 'izq', subidas: ['cae', 'tres', 'vuelta', 'terraza', 'chimenea', 'hongo', 'tres', 'escalera', 'vuelta'] },
};
const NVde = id => id.replace(/^[a-z]+/, '');   // fisura4_7 → 4_7

// ---------- medidas (unidades del juego) ----------
const XMIN = 20, XMAX = 1060, Y0 = 5840, YJ = 3040, ISLA_MAX = 470;
const PASO = { w: 54, hueco: 34 };   // repisa de escalera: ancho y hueco entre repisas (salto: ≈80 alto, ≈96 largo)

const MOTIVO = {}; globalThis.MOTIVO = MOTIVO;
function disenar(L0, R, rnd) {
  const r = (a, b) => a + rnd() * (b - a), ri = (a, b) => Math.round(r(a, b)), elige = a => a[Math.floor(rnd() * a.length)];
  const NV = NVde(L0.id), kit = L0.kit;
  // alturas de los pisos: 9 subidas de 5840 a 3040; las de escalones van con pasos parejos, el resto reparte lo que falta
  const quiere = R.subidas.map(t => ({ hongo: r(290, 330), escalera: r(320, 350), vuelta: 252, chimenea: 280, terraza: r(300, 330), tres: r(300, 330), cae: r(320, 350) })[t]);
  // lo que falta (o sobra) para llegar de 5840 a 3040 se reparte entre todas las subidas, sin salirse de lo que cada una aguanta
  const rango = { hongo: [250, 380], escalera: [300, 380], cae: [300, 380], vuelta: [230, 330], chimenea: [250, 330], terraza: [280, 380], tres: [280, 380] };
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const falta = (Y0 - YJ) - quiere.reduce((a, b) => a + b, 0); if (Math.abs(falta) < 1) break;
    const mov = R.subidas.map((t, i) => (falta > 0 ? quiere[i] < rango[t][1] : quiere[i] > rango[t][0]) ? i : -1).filter(i => i >= 0); if (!mov.length) break;
    mov.forEach(i => { const t = R.subidas[i]; quiere[i] = Math.min(rango[t][1], Math.max(rango[t][0], quiere[i] + falta / mov.length)); });
  }
  if (Math.abs((Y0 - YJ) - quiere.reduce((a, b) => a + b, 0)) > 2) return (MOTIVO.alturas = (MOTIVO.alturas || 0) + 1, null);
  const ys = [Y0]; quiere.forEach(q => ys.push(Math.round(ys[ys.length - 1] - q))); ys[9] = YJ;

  const islas = [], repisas = [], desm = [], hongos = [], puentes = [];
  let nid = 0;
  const isla = (x, top, w, reg, papel) => { const o = { id: 'I' + (++nid), x: Math.round(x), top, w: Math.round(w), h: 64, grp: 'main', reg, papel }; islas.push(o); return o; };
  const repisa = (x, top, w, reg, cae) => { const o = { x: Math.round(x), top: Math.round(top), w, reg }; (cae ? desm : repisas).push(o); return o; };

  // estado: piso k, por dónde llega Lumi (xa = borde de atrás) y hacia dónde camina (d)
  // lo mínimo que pide el piso k de largo (tramos antes y después de la compuerta + la subida de su final)
  const minimo = k => { const t = R.subidas[k], dyk = ys[k] - ys[k + 1], np = t === 'vuelta' ? Math.max(3, Math.ceil(dyk / 66) - 1) : Math.max(3, Math.round(dyk / 56) - 1);
    const nec = { escalera: 2 * (PASO.w + PASO.hueco) + PASO.hueco + 110, chimenea: 40 + 2 * PASO.w + 90 + 20, cae: 2 * (46 + PASO.hueco) + PASO.hueco + 110, terraza: 2 * 170 + 10, tres: 0, hongo: 0, vuelta: PASO.hueco + PASO.w + 10 }[t];
    return (k === 0 ? 300 : 120) + (t === 'vuelta' ? (np - 1) * (PASO.w + PASO.hueco) + PASO.w + 60 : t === 'tres' ? 600 : 110) + nec; };
  const pisos = [];   // por piso: { y, a, b, gate, d } (a..b = el tramo entero del piso; gate en medio)
  let d = R.lado === 'izq' ? 1 : -1, borde = d > 0 ? XMIN : XMAX;   // borde de atrás del piso actual
  for (let k = 0; k <= 8; k++) {
    const y = ys[k], sig = R.subidas[k], dy = ys[k] - ys[k + 1];
    // cuánto espacio hacia delante pide la subida que arranca al final de este piso
    const pide = { hongo: 0, escalera: 0, vuelta: 0, chimenea: 0, terraza: 0, tres: 0, cae: 0 };
    // largo del tramo antes de la compuerta (P) y después (Q)
    const nPasos = sig === 'vuelta' ? Math.max(3, Math.ceil(dy / 66) - 1) : Math.max(3, Math.round(dy / 56) - 1), rPaso = dy / (nPasos + 1);
    const necesita = { escalera: 2 * (PASO.w + PASO.hueco) + PASO.hueco + 100 + 10, chimenea: 40 + 2 * PASO.w + 90 + 20, cae: 2 * (46 + PASO.hueco) + PASO.hueco + 100 + 10,
      terraza: 2 * 170 + 10, tres: 0, hongo: 0, vuelta: PASO.hueco + PASO.w + 10 }[sig];
    // largo del tramo antes de la compuerta (P) y después (Q), a la medida del sitio que queda hasta la pared
    const sitio = d > 0 ? XMAX - borde : borde - XMIN, cabe = sitio - necesita;
    const Pmin = k === 0 ? 300 : 120;
    const Qmin = sig === 'vuelta' ? (nPasos - 1) * (PASO.w + PASO.hueco) + PASO.w + 60 : sig === 'tres' ? 600 : 110;
    const Qmax = sig === 'tres' ? 700 : 560;
    if (cabe < Pmin + Qmin) return (MOTIVO['corto' + k + sig] = (MOTIVO['corto' + k + sig] || 0) + 1, null);
    // casi todo el sitio que haya: más suelo = más sitio para minijuegos, ardillas y puentes
    const total = Math.round(Math.min(cabe, 440 + Qmax) * r(0.8, 1)), tot = Math.max(Pmin + Qmin, total);
    const P = Math.max(Pmin, Math.min(440, tot - Qmin, Math.round(tot * r(0.38, 0.55))));
    const Q = Math.max(Qmin, Math.min(Qmax, tot - P));
    const fin0 = borde + d * (P + Q);
    const espacio = d > 0 ? XMAX - fin0 : fin0 - XMIN;
    if (espacio < necesita) return (MOTIVO['esp' + k + sig] = (MOTIVO['esp' + k + sig] || 0) + 1, null);
    const gate = borde + d * P, fin = fin0;
    pisos.push({ y, a: Math.min(borde, fin), b: Math.max(borde, fin), gate, d, sig });
    // ----- la subida desde el final de este piso -----
    const yU = ys[k + 1], reg = k + 1;   // lo que sube queda en la zona de después de la compuerta k+1
    let nb, nd;
    if (sig === 'hongo' || sig === 'terraza' || sig === 'tres') {
      let x0 = fin, y0 = y, alto0 = dy;
      if (sig === 'terraza') {   // dos o tres ramas en escalón hacia delante, y en la última el hongo
        const n = espacio > 530 ? 3 : 2; let x = fin;
        for (let i = 1; i <= n; i++) { const w = ri(96, 130), top = Math.round(y - i * 56); const xi = d > 0 ? x + 40 : x - 40 - w;
          isla(xi, top, w, reg, 'terraza'); x = d > 0 ? xi + w : xi; }
        if (d > 0 ? x > XMAX : x < XMIN) return (MOTIVO[108]=(MOTIVO[108]||0)+1, null);
        x0 = x; y0 = Math.round(y - n * 56); alto0 = y0 - yU;
      }
      if (sig === 'tres') {   // hongo a un piso medio de tres islas con dos puentes, que vuelve hacia la compuerta
        const yM = Math.round(y - dy / 2), hx = fin - d * 30;
        hongos.push({ x: Math.round(hx), top: y, alto: Math.round(dy / 2 + 40), reg });
        const total = Q - 30 - 45 - 60 - 200, ws = [r(0.9, 1.1), r(0.9, 1.1), r(0.9, 1.1)], sw = ws[0] + ws[1] + ws[2];
        let e = hx - d * 45; const piezas = [];
        for (const f of ws) { const w = Math.round(total * f / sw); if (w < 70) return (MOTIVO[116]=(MOTIVO[116]||0)+1, null); const xi = d > 0 ? e - w : e; piezas.push(isla(xi, yM, w, reg, 'medio')); e = d > 0 ? xi - 100 : xi + w + 100; }
        piezas.slice(0, 2).forEach((p, i) => { const q = piezas[i + 1], px = d > 0 ? q.x + q.w : p.x + p.w; puentes.push({ x: px, top: yM, w: 100, reg }); });
        const ult = piezas[2];
        x0 = d > 0 ? ult.x : ult.x + ult.w; y0 = yM; alto0 = yM - yU; d = -d;   // ahora se camina hacia el otro lado
      }
      // el hongo final, a 30 del borde; arriba se cae del lado de atrás (vuelve) o del de delante si hay sitio
      const hx = x0 - d * 30; hongos.push({ x: Math.round(hx), top: y0, alto: Math.round(alto0 + 40), reg });
      // arriba se baja hacia el lado donde cabe la subida siguiente; si caben los dos, casi siempre se vuelve
      const nec = k < 8 ? minimo(k + 1) : 425, cabeD = (d > 0 ? XMAX - hx : hx - XMIN) - 46 >= nec, cabeV = (d > 0 ? hx - XMIN : XMAX - hx) - 46 >= nec;
      const adelante = cabeD && (!cabeV || (sig !== 'tres' && rnd() < 0.35));
      nd = adelante ? d : -d; nb = hx + nd * 46;
    } else if (sig === 'escalera' || sig === 'cae') {   // tres repisas en diagonal hacia delante, un rellano y un hongo que vuelve
      const w = sig === 'cae' ? 46 : PASO.w; let x = fin;
      const nE = espacio >= 3 * (w + PASO.hueco) + PASO.hueco + 110 ? 3 : 2;
      for (let i = 1; i <= nE; i++) { const xi = d > 0 ? x + PASO.hueco : x - PASO.hueco - w; repisa(xi, y - i * 56, w, reg, sig === 'cae'); x = d > 0 ? xi + w : xi; }
      const wr = ri(96, Math.min(120, espacio - nE * (w + PASO.hueco) - PASO.hueco - 10)), xr = d > 0 ? x + PASO.hueco : x - PASO.hueco - wr, yr = y - (nE + 1) * 56;
      isla(xr, yr, wr, reg, 'rellano'); if (yr - yU < 90) return (MOTIVO[129]=(MOTIVO[129]||0)+1, null);
      const hx = d > 0 ? xr + wr - 30 : xr + 30; hongos.push({ x: Math.round(hx), top: yr, alto: Math.round(yr - yU + 40), reg });
      nd = -d; nb = hx + nd * 46;
    } else if (sig === 'vuelta') {   // la primera repisa sale por fuera del borde; las demás vuelven por encima del piso
      let x = fin + d * PASO.hueco;
      repisa(d > 0 ? x : x - PASO.w, y - rPaso, PASO.w, reg);   // su borde de atrás (hacia el piso) sigue siendo x   // x = borde de atrás de la repisa 1
      for (let i = 2; i <= nPasos; i++) { const xi = d > 0 ? x - PASO.hueco - PASO.w : x + PASO.hueco; repisa(xi, y - i * rPaso, PASO.w, reg); x = d > 0 ? xi : xi + PASO.w; }
      nd = -d; nb = x - d * PASO.hueco;
    } else if (sig === 'chimenea') {   // zigzag estrecho más allá del borde, luego el piso vuelve o sigue
      // sigue hacia delante o vuelve: hacia el lado donde quepa el piso siguiente (si caben los dos, a suertes)
      const c1_ = d > 0 ? fin + 40 : fin - 40 - PASO.w, c2_ = c1_ + d * 90, nec_ = k < 8 ? minimo(k + 1) : 425;
      const roomS = d > 0 ? XMAX - (c2_ + PASO.w + PASO.hueco) : (c2_ - PASO.hueco) - XMIN, roomV = d > 0 ? (c1_ - PASO.hueco) - XMIN : XMAX - (c1_ + PASO.w + PASO.hueco);
      const sigue = roomS >= nec_ && (roomV < nec_ || rnd() < 0.5);
      const n = sigue ? 4 : 5, rr = dy / (n + 1);   // la última repisa queda en la columna del lado al que se sigue
      const c1 = d > 0 ? fin + 40 : fin - 40 - PASO.w, c2 = c1 + d * 90;
      for (let i = 1; i <= n; i++) repisa(i % 2 ? c1 : c2, y - i * rr, PASO.w, reg);
      nd = sigue ? d : -d;
      nb = sigue ? (d > 0 ? c2 + PASO.w + PASO.hueco : c2 - PASO.hueco) : (d > 0 ? c1 - PASO.hueco : c1 + PASO.w + PASO.hueco);
    }
    if (k === 8) { pisos[k].nb = nb; pisos[k].nd = nd; break; }
    borde = Math.round(nb); d = nd;
    if (borde < XMIN - 1 || borde > XMAX + 1) return (MOTIVO[147]=(MOTIVO[147]||0)+1, null);
  }
  return { NV, kit, ys, pisos, islas, repisas, desm, hongos, puentes, R };
}

// ---------- de la forma al nivel: islas de cada piso, compuertas, la cima y todo lo que va encima ----------
function armar(L0, F, rnd) {
  const r = (a, b) => a + rnd() * (b - a), ri = (a, b) => Math.round(r(a, b));
  const L = JSON.parse(JSON.stringify(L0));
  const { pisos, ys } = F;
  const islas = F.islas.slice(), puentes = F.puentes.slice();
  let nid = 1000; const nueva = (x, top, w, reg, papel) => { const o = { id: 'I' + (++nid), x: Math.round(x), top, w: Math.round(w), h: 64, grp: 'main', reg, papel }; islas.push(o); return o; };
  // pisos: de a a b, partido por la compuerta; se trocea en islas de ≤ ISLA_MAX (sin cortar en la compuerta)
  const compuertas = [];
  pisos.forEach((p, k) => {
    if (p.b - p.a < 120) throw new Error('piso corto');
    const cortes = [];
    const gx = k < 8 ? Math.round(p.gate) : null;
    if (gx != null) compuertas.push({ id: 'g' + (k + 1), x: gx, y: p.y, alto: 220 });
    let x = p.a; const segs = [];
    while (p.b - x > ISLA_MAX) { let c = x + ISLA_MAX - ri(0, 120); if (gx != null && Math.abs(c - gx) < 40) c = gx - 50; segs.push([x, c]); x = c; }
    segs.push([x, p.b]);
    segs.forEach(([a, b]) => { const regs = gx == null ? [k + 1] : []; const o = nueva(a, p.y, b - a, null, 'piso'); o.piso = k; });
  });
  // la cima: J donde llega la última subida, K al otro lado de la gran grieta (la puerta) y la repisa secreta del corazón
  const ult = pisos[8], jd = ult.nd, jx = jd > 0 ? ult.nb : ult.nb - 125;
  const J = { id: 'J', x: Math.round(jx), top: YJ, w: 125, h: 70, grp: 'main', reg: 9 };
  // K: del lado donde quepa (grieta de 120); si no cabe de frente, al otro lado
  let kd = jd; const cabe = dd => dd > 0 ? J.x + J.w + 100 + 120 + 70 <= XMAX : J.x - 100 - 120 - 70 >= XMIN;
  if (!cabe(kd)) kd = -kd; if (!cabe(kd)) return (MOTIVO['armar187']=(MOTIVO['armar187']||0)+1, null);
  const K = { id: 'K', x: kd > 0 ? J.x + J.w + 100 : J.x - 100 - 120, top: YJ, w: 120, h: 70, grp: 'main', reg: 10 };
  islas.push(J, K);
  const secreto = { x: kd > 0 ? K.x + K.w + 30 : K.x - 30 - 40, top: YJ - 45, w: 40, grp: 'main' };
  L.door = { x: Math.round(K.x + K.w / 2 + (kd > 0 ? 5 : -5)), y: YJ };
  L.anchors = [{ id: 'a1', x: kd > 0 ? J.x + J.w - 4 : J.x + 4, y: YJ - 4 }, { id: 'a2', x: kd > 0 ? K.x + 4 : K.x + K.w - 4, y: YJ - 4 }];
  L.items = [{ type: 'heart', x: secreto.x + 20, y: secreto.top - 22 }];
  // puentes en los pisos hasta llegar a 8 (los del piso medio ya cuentan): en un tramo de isla largo, sin tocar la compuerta
  const pisoIslas = () => islas.filter(i => i.papel === 'piso');
  let faltan = 8 - puentes.length;
  const usados = new Set(), conPuente = new Set(F.puentes.map(p => p.piso).filter(x => x != null));
  for (let intento = 0; faltan > 0 && intento < 200; intento++) {
    let cand = pisoIslas().filter(i => i.w >= 250 && !usados.has(i.id + ':' + i.top) && !conPuente.has(i.piso));
    if (!cand.length) cand = pisoIslas().filter(i => i.w >= 250 && !usados.has(i.id + ':' + i.top));
    if (!cand.length) break;
    const i = cand[Math.floor(rnd() * cand.length)], g = compuertas.find(g => g.y === i.top && g.x > i.x && g.x < i.x + i.w);
    // hueco de 100 en un punto que deje ≥ 110 a cada lado y ≥ 70 de la compuerta y de los hongos
    const hs = F.hongos.filter(h => h.top === i.top).map(h => h.x);
    const pts = []; for (let x = i.x + 75; x <= i.x + i.w - 175; x += 10) { if (g && x < g.x + 60 && x + 100 > g.x - 60) continue; if (i.piso === 0 && (pisos[0].d > 0 ? x < pisos[0].gate : x + 100 > pisos[0].gate)) continue; if (hs.some(h => h > x - 50 && h < x + 150)) continue; pts.push(x); }
    if (!pts.length) { usados.add(i.id + ':' + i.top); continue; }
    const x = pts[Math.floor(rnd() * pts.length)];
    const der = { ...i, id: 'I' + (++nid), x: x + 100, w: i.x + i.w - x - 100 }; i.w = x - i.x; islas.push(der); puentes.push({ x, top: i.top, w: 100 }); conPuente.add(i.piso); faltan--;
  }
  if (faltan !== 0) return (MOTIVO['armar209']=(MOTIVO['armar209']||0)+1, null);
  // zona de cada isla: la compuerta parte su piso; antes de la compuerta g(k+1) = zona k; después = zona k+1
  islas.forEach(i => { if (i.reg != null) return; const p = pisos[i.piso]; if (i.piso === 8) { i.reg = 8; return; }
    const g = p.gate; const c = i.x + i.w / 2; i.reg = (p.d > 0 ? c < g : c > g) ? i.piso : i.piso + 1; });
  // (una isla que contiene la compuerta queda partida en dos tramos: el de antes y el de después)
  const tramos = [];
  islas.forEach(i => { const g = compuertas.find(g => g.y === i.top && g.x > i.x && g.x < i.x + i.w);
    if (!g) { tramos.push({ i, x0: i.x, x1: i.x + i.w, y: i.top, reg: i.reg }); return; }
    const p = pisos[i.piso]; const antes = p.d > 0 ? [i.x, g.x] : [g.x, i.x + i.w], desp = p.d > 0 ? [g.x, i.x + i.w] : [i.x, g.x];
    tramos.push({ i, x0: antes[0], x1: antes[1], y: i.top, reg: i.piso }, { i, x0: desp[0], x1: desp[1], y: i.top, reg: i.piso + 1 }); });
  // la isla J y la K quedan en la zona 8 (después de la última compuerta); K solo para la puerta
  tramos.forEach(t => { if (t.i.id === 'J') t.reg = 8; if (t.i.id === 'K') t.reg = 'K'; });

  // ---------- ocupar: cada cosa necesita su sitio libre sobre un tramo ----------
  const ocupado = [];   // [x0, x1, y]
  const libre = (x0, x1, y) => !ocupado.some(([a, b, yy]) => yy === y && x1 > a && x0 < b);
  const marca = (x0, x1, y) => ocupado.push([x0, x1, y]);
  F.hongos.forEach(h => marca(h.x - 36, h.x + 36, h.top));
  compuertas.forEach(g => marca(g.x - 26, g.x + 26, g.y));
  // las ardillas solo esquivan hongos y compuertas (su paseo puede pasar junto a lo demás); los rayos de los búhos, solo los carretes
  const fijos = ocupado.slice(), rayos = [];
  const libreArdilla = (x0, x1, y) => !fijos.some(([a, b, yy]) => yy === y && x1 > a && x0 < b);
  const libreCarrete = (x0, x1, y) => libre(x0, x1, y) && !rayos.some(([a, b, yy]) => yy === y && x1 > a && x0 < b);
  // no poner nada justo en la punta de un tramo (se caería) ni encima de un puente
  const sitio = (reg, ancho, pref, lib = libre) => {   // un x libre de [x - ancho/2, x + ancho/2] en un tramo de la zona
    const ts = tramos.filter(t => t.reg === reg && t.x1 - t.x0 >= ancho + 30);
    const op = []; ts.forEach(t => { for (let x = t.x0 + 22 + ancho / 2; x <= t.x1 - 22 - ancho / 2; x += 6) if (lib(x - ancho / 2, x + ancho / 2, t.y)) op.push({ x, t }); });
    if (!op.length) return (MOTIVO['armar232']=(MOTIVO['armar232']||0)+1, null);
    if (pref === 'medio') op.sort((a, b) => Math.abs(a.x - (a.t.x0 + a.t.x1) / 2) - Math.abs(b.x - (b.t.x0 + b.t.x1) / 2));
    else if (pref === 'alto') op.sort((a, b) => a.t.y - b.t.y || rnd() - 0.5);
    else if (pref === 'bajo') op.sort((a, b) => b.t.y - a.t.y || rnd() - 0.5);
    else for (let i = op.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [op[i], op[j]] = [op[j], op[i]]; }
    return op[0];
  };
  const fallo = m => { throw new Error(m); };
  // spawn: en la punta de atrás del suelo
  const p0 = pisos[0]; L.spawn = { x: p0.d > 0 ? p0.a + 20 : p0.b - 20, y: Y0 }; marca(L.spawn.x - 30, L.spawn.x + 30, Y0);
  // detrás de cada compuerta, sus minijuegos (los que el revisor pide); los otros, en las primeras zonas
  const CONFdet = (() => { const m = fs.readFileSync(path.join(RAIZ, 'herramientas', 'pruebas', 'geometria_torres.js'), 'utf8').match(new RegExp("'" + F.NV + "': \\{ detras: (\\{[^}]*\\})")); return new Function('return ' + m[1])(); })();
  const zonaDe = {}; Object.entries(CONFdet).forEach(([g, ids]) => ids.forEach(id => { zonaDe[id] = +g.slice(1); }));
  const otros = L.acertijos.filter(A => zonaDe[A.id] == null).map(A => A.id);
  // palancas: la de la compuerta k+1 en la zona k, lo más arriba posible (el piso de la compuerta o una rama), lejos de ella
  L.palancas = []; for (let k = 0; k < 8; k++) { const s = sitio(k, 44, k === 0 ? null : 'alto') || fallo('sin sitio palanca ' + k); marca(s.x - 22, s.x + 22, s.t.y); L.palancas.push({ x: Math.round(s.x), y: s.t.y, abre: 'g' + (k + 1) }); }
  // minijuegos
  // libre que queda en una zona (suma de los huecos de sus tramos), para mandar los minijuegos sueltos a la más holgada
  const holgura = reg => tramos.filter(t => t.reg === reg).reduce((s, t) => { let n = 0; for (let x = t.x0 + 22; x <= t.x1 - 22; x += 6) if (libre(x, x + 6, t.y)) n += 6; return s + n; }, 0);
  // cada minijuego va en la zona más holgada de las que quedan detrás de su compuerta (las de después también cuentan)
  const enZona = {};   // minijuegos ya puestos por zona: los sueltos van a la zona con menos, para que no se amontonen
  L.acertijos.slice().sort((a, b) => (zonaDe[a.id] == null) - (zonaDe[b.id] == null)).forEach(A => { const z0 = zonaDe[A.id] == null ? 1 : zonaDe[A.id], zs = [];
    for (let z = z0; z <= (zonaDe[A.id] == null ? 7 : 8); z++) zs.push(z);
    if (zonaDe[A.id] == null) zs.sort((a, b) => (enZona[a] || 0) - (enZona[b] || 0) || holgura(b) - holgura(a));
    let s = null, zA = null; for (const z of zs) { s = sitio(z, 70, 'bajo'); if (s) { zA = z; break; } }
    if (s) enZona[zA] = (enZona[zA] || 0) + 1;
    if (!s && process.env.DEP) console.error(A.id, zs, zs.map(z => tramos.filter(t => t.reg === z).map(t => [Math.round(t.x0), Math.round(t.x1), t.y, t.i.id]).join(' ')), JSON.stringify(ocupado.filter(o => o[1]-o[0] > 0)));
    s = s || fallo('sin sitio minijuego ' + A.id); marca(s.x - 35, s.x + 35, s.t.y); A.x = Math.round(s.x); A.y = s.t.y; });
  // criaturas: una por zona (0..8), caminan 130-160 sobre una sola isla, sin hongos ni compuertas
  const conArdilla = new Set();
  L.criaturas.forEach((c, n) => { const largo = ri(120, 150);
    const zs = [n, ...[0, 1, 2, 3, 4, 5, 6, 7, 8].filter(z => z !== n).sort((a, b) => conArdilla.has(a) - conArdilla.has(b) || holgura(b) - holgura(a))];
    let s = null, zn = n; for (const z of zs) { s = sitio(z, largo + 20, null, libreArdilla); if (s) { zn = z; break; } }
    s = s || fallo('sin sitio criatura ' + n); conArdilla.add(zn);
    const desde = Math.round(s.x - largo / 2), hasta = Math.round(s.x + largo / 2);
    c.x = Math.round(s.x); c.y = s.t.y; c.desde = desde; c.hasta = hasta; c.suelo = s.t.y; c.monedasX = [desde + 10, hasta - 10];
    const rg = sitio(zn, 30, null, libreArdilla) || fallo('sin regreso'); c.regreso = { x: Math.round(rg.x), y: rg.t.y - 15 }; });
  // estatuas búho: una por zona 1..8, con su rayo libre de minijuegos y palancas (el rayo cruza el camino)
  const est0 = L.estatuas; L.estatuas = [];
  const zonasB = [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 6, 7, 8];
  for (const k of zonasB) { if (L.estatuas.length >= est0.length) break;
    const e = est0[L.estatuas.length], largo = ri(90, 130), dir = rnd() < 0.5 ? -1 : 1;
    const pie = (cx, y) => { const x = Math.round(dir > 0 ? cx - (largo + 40) / 2 + 10 : cx + (largo + 40) / 2 - 10); return libre(x - 16, x + 16, y) && !rayos.some(([a, b, yy]) => yy === y && x + 16 > a && x - 16 < b); };
    const s = sitio(k, largo + 40, null, (x0, x1, y) => libreArdilla(x0, x1, y) && pie((x0 + x1) / 2, y)); if (!s) continue;
    const x = Math.round(dir > 0 ? s.x - (largo + 40) / 2 + 10 : s.x + (largo + 40) / 2 - 10);
    marca(x - 16, x + 16, s.t.y); rayos.push([Math.min(x, x + dir * (largo + 20)) - 6, Math.max(x, x + dir * (largo + 20)) + 6, s.t.y]);
    L.estatuas.push({ ...e, x, y: s.t.y, dir, largo });
  }
  if (L.estatuas.length !== est0.length) fallo('estatuas');
  // carretes de control: dos por zona y uno en J
  L.controles = [];
  for (let k = 0; k <= 8; k++) for (let n = 0; n < 2; n++) { const s = sitio(k, 30, null, libreCarrete); if (!s) continue; marca(s.x - 15, s.x + 15, s.t.y); L.controles.push({ x: Math.round(s.x), y: s.t.y }); }
  L.controles.push({ x: Math.round(J.x + J.w / 2 + (kd > 0 ? -30 : 30)), y: YJ });
  // espinas: 10, en zonas 1..8 (y alguna repetida)
  const arteEsp = 'a/arboles/' + F.kit + '_espinas'; L.puas = [];
  for (let n = 0; n < 10; n++) { const s = sitio(1 + (n % 8), 50, null); if (!s) continue; marca(s.x - 25, s.x + 25, s.t.y); L.puas.push({ x: Math.round(s.x), y: s.t.y, w: 24, arte: arteEsp }); }

  // ---------- volcar la forma ----------
  const limpio = i => ({ id: i.id, x: i.x, top: i.top, w: i.w, h: i.h, grp: i.grp });
  const orden = islas.slice().sort((a, b) => b.top - a.top || a.x - b.x);
  let n = 0; orden.forEach(i => { if (i.id !== 'J' && i.id !== 'K') i.id = (i.top === Y0 ? 'G' : 'P') + (++n); });
  L.islands = orden.map(limpio);
  L.ledges = [secreto, ...F.repisas.map(o => ({ x: o.x, top: o.top, w: o.w, grp: 'main' }))];
  const arteRep = 'a/arboles/' + F.kit + '_repisa';
  L.descosidos = [...puentes.map(p => ({ x: p.x, top: p.top, w: p.w, puente: true })), ...F.desm.map(o => ({ x: o.x, top: o.top, w: o.w, img: arteRep }))];
  L.hongos = F.hongos.map(h => ({ x: h.x, top: h.top, alto: h.alto }));
  L.compuertas = compuertas;
  L.links = [{ a: 'a1', b: 'a2', grp: 'main' }];
  L.frutas = { ...L.frutas, desde: Y0 + 50, hasta: YJ + 50 };
  // monedas: sobre las islas cada 55, encima de los puentes en arco, en la columna de cada hongo y sobre las repisas
  const coins = [], tapa = (x, y) => ocupado.some(([a, b, yy]) => yy === y && x > a + 8 && x < b - 8);
  L.islands.forEach(i => { for (let x = i.x + 28; x <= i.x + i.w - 20; x += 55) if (!F.hongos.some(h => h.top === i.top && Math.abs(h.x - x) < 26)) coins.push([x, i.top - 22]); });
  puentes.forEach(p => coins.push([p.x + 25, p.top - 30], [p.x + 50, p.top - 36], [p.x + 75, p.top - 30]));
  F.hongos.forEach(h => coins.push([h.x, h.top - 130], [h.x, h.top - 200]));
  [...F.repisas, ...F.desm].forEach(o => coins.push([o.x + o.w / 2, o.top - 22]));
  coins.push([J.x + 30, YJ - 22], [J.x + 85, YJ - 22], [K.x + 30, YJ - 22], [K.x + 100, YJ - 22]);
  L.coins = coins.map(([x, y]) => [Math.round(x), Math.round(y)]);
  // hojas doradas (22): en puntas de islas, sobre repisas altas y una en la repisa secreta
  const hojas = [], pts = [];
  L.islands.forEach(i => { pts.push([i.x + 12, i.top - 22], [i.x + i.w - 12, i.top - 22]); });
  [...F.repisas, ...F.desm].forEach(o => pts.push([o.x + o.w / 2, o.top - 50]));
  for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
  for (const p of pts) { if (hojas.length >= L0.leaves.length - 1) break; if (hojas.some(h => Math.abs(h[0] - p[0]) < 120 && Math.abs(h[1] - p[1]) < 120)) continue; if (coins.some(c => Math.abs(c[0] - p[0]) < 12 && Math.abs(c[1] - p[1]) < 12)) continue; hojas.push(p); }
  hojas.push([secreto.x + 20, secreto.top - 50]);
  if (hojas.length !== L0.leaves.length) fallo('hojas ' + hojas.length);
  L.leaves = hojas.map(([x, y]) => [Math.round(x), Math.round(y)]);
  // faroles colgados bajo las puntas de las islas
  L.lanterns = []; L.islands.forEach(i => { L.lanterns.push([i.x + 6, i.top + 15]); if (i.w > 60) L.lanterns.push([i.x + i.w - 6, i.top + 15]); });
  return L;
}

// ---------- medir la forma, para comprobar que los doce no se parecen ----------
const firma = L => L.islands.map(i => `${Math.round(i.x / 20)}:${Math.round(i.top / 20)}:${Math.round(i.w / 20)}`).sort().join('|');

const ids = args.filter(a => !a.startsWith('--')); const LISTA = ids.length ? ids : Object.keys(RECETAS);
const hechos = {};
fs.mkdirSync('/tmp/rehacer', { recursive: true });
for (const id of LISTA) {
  const L0 = leer(id), R = RECETAS[id]; let mejor = null, intentos = 0, porque = {}; for (const k in MOTIVO) delete MOTIVO[k];
  for (let semilla = 1; semilla <= 12000 && !mejor; semilla++) {
    intentos++;
    const rnd = azar(semilla * 7919 + id.length * 131);
    let F, L; try { F = disenar(L0, R, rnd); if (!F) { porque.forma = (porque.forma || 0) + 1; continue; } L = armar(L0, F, rnd); if (!L) { porque.cima = (porque.cima || 0) + 1; continue; } }
    catch (e) { porque[e.message] = (porque[e.message] || 0) + 1; continue; }
    const f = revisar(L, NVde(id));
    if (process.env.DEP2 && f.length && f[0].includes(process.env.DEP2)) { revisar(L, NVde(id), true); fs.writeFileSync("/tmp/rehacer/fallo.json", JSON.stringify({ L, pisos: F.pisos, hongos: F.hongos })); process.exit(0); }
    if (f.length) { const m = f[0]; porque[m] = (porque[m] || 0) + 1; continue; }
    mejor = { L, F, semilla };
  }
  if (!mejor) { console.log(id, 'SIN FORMA tras', intentos, 'intentos', JSON.stringify(Object.entries(porque).sort((a, b) => b[1] - a[1]).slice(0, 8))); console.log(JSON.stringify(MOTIVO)); continue; }
  hechos[id] = mejor; console.log(id, '«' + R.nombre + '» listo con la semilla', mejor.semilla, 'tras', intentos, 'intentos:', mejor.L.islands.length, 'islas,', mejor.L.ledges.length - 1, 'repisas,', mejor.L.hongos.length, 'hongos');
  fs.writeFileSync('/tmp/rehacer/' + id + '.json', JSON.stringify(mejor.L));
}
// ---------- --escribir: meter los niveles hechos en index.html ----------
// Se reescribe de cada LEVEL_… lo que va de «spawn:» a «lanterns:», salvo la Puntada de la puerta (acertijo) y el texto de los
// minijuegos (acertijos), a los que solo se les cambia x e y. Todo lo de arriba (nombre, misión, frutas…) se queda como estaba.
const js = v => v === null ? 'null' : Array.isArray(v) ? '[' + v.map(js).join(', ') + ']' : typeof v === 'object'
  ? '{ ' + Object.entries(v).map(([k, x]) => (/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)) + ': ' + js(x)).join(', ') + ' }'
  : typeof v === 'string' ? "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" : String(v);
const lista = (a, porLinea) => { if (!a.length) return '[]'; const filas = []; for (let i = 0; i < a.length; i += porLinea) filas.push('    ' + a.slice(i, i + porLinea).map(js).join(', '));
  return '[\n' + filas.join(',\n') + '\n  ]'; };
if (args.includes('--escribir') && Object.keys(hechos).length !== LISTA.length) console.log('No escribo nada: faltan niveles.');
else if (args.includes('--escribir')) {
  let html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  for (const [id, { L }] of Object.entries(hechos)) {
    const nombreVar = 'LEVEL_' + id.toUpperCase(), re = new RegExp('const ' + nombreVar + ' = (\\{[\\s\\S]*?\\n\\});');
    const lit = html.match(re)[1], ini = lit.indexOf('\n  spawn:'), fin = lit.indexOf('\n  lanterns:'), finL = lit.lastIndexOf('\n}');   // lanterns es lo último del nivel (a veces ocupa varias líneas)
    // los minijuegos: el bloque original con x e y nuevos
    let bloqueA = lit.slice(lit.indexOf('\n  acertijos:'), lit.indexOf('\n  criaturas:'));
    L.acertijos.forEach(A => { const r = new RegExp("(id: '" + A.id + "'[^\\n]*?\\bx: )-?\\d+(, y: )-?\\d+"); if (!r.test(bloqueA)) throw new Error(id + ': no encuentro x, y de ' + A.id); bloqueA = bloqueA.replace(r, '$1' + A.x + '$2' + A.y); });
    const acertijo = lit.slice(lit.indexOf('\n  acertijo:'), lit.indexOf('\n  acertijos:'));
    const nuevo = [
      '\n  spawn: ' + js(L.spawn) + ',',
      '\n  islands: ' + lista(L.islands, 4) + ',',
      '\n  ledges: ' + lista(L.ledges, 5) + ',   // la primera es la repisa secreta del corazón',
      '\n  descosidos: ' + lista(L.descosidos, 4) + ',',
      '\n  moviles: [],',
      '\n  hongos: ' + lista(L.hongos, 4) + ',',
      '\n  compuertas: ' + lista(L.compuertas, 4) + ',',
      '\n  palancas: ' + lista(L.palancas, 4) + ',',
      '\n  estatuas: ' + lista(L.estatuas, 2) + ',',
      '\n  puas: ' + lista(L.puas, 4) + ',',
      '\n  controles: ' + lista(L.controles, 8) + ',',
      '\n  anchors: ' + js(L.anchors) + ',',
      '\n  links: ' + js(L.links) + ',',
      '\n  door: ' + js(L.door) + ',',
      acertijo, bloqueA,
      '\n  criaturas: ' + lista(L.criaturas, 1) + ',',
      '\n  items: ' + js(L.items) + ',',
      '\n  deco: ' + js(L.deco || []) + ',',
      '\n  coins: ' + lista(L.coins, 16) + ',',
      '\n  leaves: ' + lista(L.leaves, 16) + ',',
      '\n  lanterns: ' + lista(L.lanterns, 16) + ',' ].join('');
    const litN = lit.slice(0, ini) + nuevo + lit.slice(finL);
    let comprobado; try { comprobado = new Function('return ' + litN)(); } catch (e) { fs.writeFileSync('/tmp/rehacer/malo_' + id + '.js', litN); throw e; }   // que siga siendo un objeto válido y con lo mismo
    if (JSON.stringify(comprobado.islands) !== JSON.stringify(L.islands) || comprobado.acertijos.length !== L.acertijos.length) throw new Error(id + ': lo escrito no coincide');
    html = html.replace(lit, () => litN);
    console.log('escrito', id);
  }
  fs.writeFileSync(path.join(RAIZ, 'index.html'), html);
}
module.exports = { hechos, RECETAS };

// TIERRA DEL TAPIZ, CAPÍTULO 5 «Arco de Cristal» — los 12 niveles (30 dic 2026, arte del ChatGPT de Yesli).
// Copia de herramientas/nubes4/hacer_niveles_nubes4.js con lo propio de los cristales: cristales rosados que rebotan (Lumi los cose), cuerdas
// celestes para trepar, puentes de cristal que se sueltan al pisarlos, gemas que ruedan de un lado al otro y enemigos que no salen en otro
// capítulo (mariposa de vidrio, tortuga de cristal y el gólem de cristal en el 5-12). Internamente es el capítulo 13 (CAP13, claves cristal5_N).
// Escribe el bloque <cristal5-niveles> en index.html. Lo revisa herramientas/cristal5/revisar_cristal5.js.
// Uso: node herramientas/cristal5/hacer_niveles_cristal5.js [index.html]
const fs = require('fs'), RUTA = process.argv[2] || __dirname + '/../../index.html';
const NOMBRES = ['El Sendero de Cristal', 'Tortugas de Gema', 'El Cristal Dormido', 'El Puente Blanco', 'Gemas Rodantes', 'Las Cuerdas Celestes',
  'Mariposas de Vidrio', 'Gotitas Colgantes', 'La Cueva Brillante', 'Baldosas de Lila', 'Antes del Arco', 'El Gólem de Cristal'];
const MINIS = {
  islas: n => ({ tipo: 'islas', lado: 7, islas: 13, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Hilos entre Cristales', tiempo: 300,
    texto: 'Toca dos islas en línea recta para unirlas con hilo; otro toque pone dos y otro los quita. El número dice cuántos hilos salen. No se cruzan y todas quedan unidas.' }),
  estrellas: n => ({ tipo: 'estrellas', lado: 7, objeto: 'cofre', alto: 34, titulo: 'Las Estrellas de Cristal', tiempo: 280,
    texto: 'Cose una estrella en cada fila, en cada columna y en cada retazo de color. Dos estrellas nunca se tocan, ni en diagonal. Un toque cose una estrella, otro pone un puntito de «aquí no» y otro la quita.' }),
  nudos: n => ({ tipo: 'nudos', toques: 5, objeto: 'cofre', alto: 34, titulo: 'Los Nudos del Arco', tiempo: 240,
    texto: 'Cada nudo tira de sus vecinos: al tocar uno cambian él y los unidos por la cuerda. ¡Desátalos todos!' }),
  polillas: n => ({ tipo: 'polillas', ancho: 8, altoT: 8, polillas: 11, vidas: 3, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Las Polillas de la Cueva', tiempo: 240,
    texto: 'Hay 11 polillas dormidas en la cueva. Cada número dice cuántas tiene alrededor. Destapa las casillas sin polilla y marca con «Alfiler» las que sí tienen.' }),
  edredon: n => ({ tipo: 'edredon', lado: 6, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Los Botones de Gema', tiempo: 240,
    texto: 'Cose un botón en cada fila, columna y retazo de color. No se tocan ni en diagonal. Un toque lo cose, otro marca «aquí no» y otro lo quita.' }),
  hilonum: n => ({ tipo: 'hilonum', lado: 7, dejar: 0.2, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'El Hilo de las Gotitas', tiempo: 300,
    texto: 'Un solo hilo pasa por todas las casillas, de lado y nunca en diagonal, contando 1, 2, 3… y pasa por cada número bordado en su turno. Toca o arrastra a una casilla vecina para alargar el hilo; toca una casilla del hilo para cortarlo ahí.' }),
  botones: n => ({ tipo: 'botones', ancho: 7, altoT: 7, botones: 11 + Math.floor(n / 3), grandes: 3, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Los Botones del Arco', tiempo: 260,
    texto: 'Cada botón dice cuántos hilos lleva. Toca un botón y luego otro en línea recta para coserlos: un toque pone un hilo, otro pone dos y otro los quita. Los hilos no se cruzan y todos los botones deben quedar unidos.' }),
  barcos: n => ({ tipo: 'barcos', lado: 7, flota: [4, 3, 2, 2, 1, 1, 1], objeto: 'cofre', alto: 34, titulo: 'Las Gemas Escondidas', tiempo: 290,
    texto: 'En la cueva se esconden 7 vetas de gema: una de 4, una de 3, dos de 2 y tres de 1. Los números dicen cuántos trocitos de gema hay en cada fila y columna. Dos vetas nunca se tocan, ni en diagonal. Un toque pone gema, otro pone casilla vacía y otro la borra.' }),
  agujas: n => ({ tipo: 'agujas', lado: 7, objeto: 'costurero', arte: 'costurero', alto: 30, titulo: 'Las Agujas de Cristal', tiempo: 290,
    texto: 'El hilo entra por el ojo de cada aguja y la llena desde ahí, sin saltarse casillas. Los números dicen cuántas casillas con hilo hay en cada fila y columna. Toca una casilla para llenar su aguja hasta ahí; tócala otra vez para quitarle ese trocito.' }),
  cuentas: n => ({ tipo: 'cuentas', lado: 6, objeto: 'pedestal', arte: 'pedestal_telar', alto: 40, titulo: 'Las Cuentas de Cristal', tiempo: 300,
    texto: 'Cada columna vale lo que dice arriba y cada fila lo que dice a la izquierda. El número de la derecha de una fila es la suma de lo que valen las columnas de sus cuentas, y el de abajo de una columna, la suma de lo que valen las filas de sus cuentas. Un toque cose una cuenta, otro marca la casilla vacía y otro la limpia.' }),
};
// 3 minijuegos en el 5-1 al 5-4, 4 en el 5-5 al 5-8 y 5 en el 5-9 al 5-12, distintos de nivel a nivel; los hilos entre cristales y las estrellas, en casi todos
const RUEDA = [['islas', 'estrellas', 'nudos'], ['estrellas', 'edredon', 'islas'], ['islas', 'hilonum', 'nudos'], ['estrellas', 'botones', 'polillas'],
  ['islas', 'barcos', 'edredon', 'nudos'], ['estrellas', 'agujas', 'hilonum', 'polillas'], ['islas', 'cuentas', 'botones', 'nudos'], ['estrellas', 'barcos', 'edredon', 'agujas'],
  ['islas', 'polillas', 'hilonum', 'cuentas', 'botones'], ['estrellas', 'nudos', 'barcos', 'agujas', 'edredon'], ['islas', 'botones', 'cuentas', 'polillas', 'hilonum'], ['estrellas', 'islas', 'barcos', 'agujas', 'cuentas']];
// enemigos: cada uno en sus propios niveles (Yesli: «no quiero que los repitas»); la tortuga camina en las islas y la mariposa se posa en ellas
const ENEMIGO = (n, i) => n <= 4 ? 'tortuga' : n <= 8 ? 'mariposa' : ((n === 11 ? Math.floor(i / 2) : i) % 2 ? 'tortuga' : 'mariposa');   // del 9 en adelante, las dos
const NOMBRE_EN = { tortuga: 'Remienda a las {n} tortugas de cristal', mariposa: 'Remienda a las {n} mariposas de vidrio' };
const Phaser_clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const W = 1080, X0 = 20, X1 = 1060, PISO = 280, BASE = 4400;

function nivel(n, sal = 0) {
  const R = rng(13100 + n * 101 + sal * 7919), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
  const F = n === 12 ? 4 : n <= 3 ? 5 : n <= 6 ? 6 : n <= 9 ? 7 : 8;   // pisos con islas (sin contar el de la puerta)
  const top = i => BASE - PISO * i, TOPF = top(F);
  // 1) huecos por donde se sube a cada piso (lado del que llega la subida): alternan, a veces al medio
  const huecos = [null]; let lado = R() < 0.5 ? 'I' : 'D';
  for (let i = 1; i <= F; i++) {
    const prev = huecos[i - 1] && huecos[i - 1].lado;
    let l = (i >= 2 && i < F && prev !== 'M' && R() < 0.28) ? 'M' : (prev === 'I' ? 'D' : prev === 'D' ? 'I' : lado);
    if (l === 'M' && prev === 'M') l = 'I';
    const HW = ri(96, 120); let h;
    if (l === 'I') h = { lado: l, a: X0, b: X0 + HW };          // pegado a la pared: así no queda una islita sola del otro lado
    else if (l === 'D') h = { lado: l, a: X1 - HW, b: X1 };
    else { const c = ri(430, 650); h = { lado: l, a: c - Math.round(HW * 0.6), b: c + Math.round(HW * 0.6) }; }
    huecos.push(h);
  }
  const islands = [], ledges = [], descosidos = [], moviles = [], hongos = [], escaleras = [], criaturas = [], items = [], deco = [], coins = [], leaves = [], controles = [], acertijos = [], carambanos = [];
  const subidas = [];   // por piso i (0..F-1): cómo se sube al piso i+1
  const ocupado = [];   // por piso: x ocupadas (para no encimar cosas)
  // 2) islas de cada piso: el ancho menos el hueco de su subida, y una separación más que se cruza de otra forma
  const pisos = [];
  for (let i = 0; i < F; i++) {
    const T = top(i), h = huecos[i];
    let segs = h ? [[X0, h.a], [h.b, X1]].filter(([a, b]) => b - a >= 60) : [[X0, X1]];
    const cruces = [];
    if (h && h.lado === 'M') cruces.push({ tipo: 'rodante', a: h.a, b: h.b });   // el hueco del medio se cruza en una gema que rueda
    // la siguiente subida sale de este piso: su x tiene que quedar sobre una isla de este piso
    const hs = huecos[i + 1]; const cx = Math.round((hs.a + hs.b) / 2);
    const usaNube = i === 0 || (i % 2 === 1) !== (n % 2 === 0);
    // separación extra en el tramo más ancho, lejos de la subida
    const ancho = segs.slice().sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
    const tipos = n <= 2 ? ['salto', 'rodante'] : n <= 5 ? ['salto', 'rodante', 'puente', 'repisas'] : ['rodante', 'puente', 'salto', 'repisas', 'puente'];
    let tipo = pick(tipos); if (i === 0 && tipo === 'puente' && n < 4) tipo = 'salto';
    if (n === 12 && i === F - 1) tipo = 'ninguno';   // 4-12: el piso de abajo de la puerta queda entero
    const G = tipo === 'salto' ? ri(52, 68) : tipo === 'puente' ? ri(130, 160) : tipo === 'rodante' ? ri(140, 170) : 150;
    if (tipo !== 'ninguno' && ancho[1] - ancho[0] > G + 340) {
      let g0 = null;
      for (let k = 0; k < 30 && g0 === null; k++) {
        const c = ri(ancho[0] + 150 + G / 2, ancho[1] - 150 - G / 2), a = Math.round(c - G / 2), b = a + G;
        const lejos = cx < a - 60 || cx > b + 60;
        const espacioSub = segs.some(([p, q]) => (p <= cx - 45 && cx + 45 <= q));   // la subida no debe quedar sin piso
        if (lejos) g0 = a;
      }
      if (g0 !== null) {
        const a = g0, b = g0 + G;
        segs = segs.flatMap(([p, q]) => p < a && b < q ? [[p, a], [b, q]] : [[p, q]]);
        cruces.push({ tipo, a, b });
      }
    }
    pisos.push({ T, segs, cruces, cx, usaNube, h });
  }
  // 3) armar cada piso
  let nId = 0;
  pisos.forEach((P, i) => {
    const { T, segs, cruces } = P, oc = [];
    const segsOrd = segs.slice().sort((a, b) => a[0] - b[0]);
    segsOrd.forEach(([a, b], k) => islands.push({ id: 'P' + i + String.fromCharCode(65 + k), x: a, top: T, w: b - a, h: 64, grp: i === 0 ? 'aldea' : 'main' }));
    cruces.forEach(c => {
      if (c.tipo === 'rodante') { const w = 64; moviles.push({ x: c.a + 6, top: T, w, dx: (c.b - c.a) - w - 12, dy: 0, periodo: ri(3300, 4300), arte: 'a/cristal5/gema_pelota' }); }
      if (c.tipo === 'repisas') { const p1 = c.a + 28, p2 = c.b - 28 - 40; descosidos.push({ x: p1, top: T, w: 40, img: 'a/arboles/kit_13_1_repisa' }, { x: p2, top: T, w: 40, img: 'a/arboles/kit_13_1_repisa' }); }
      if (c.tipo === 'puente') descosidos.push({ x: c.a, top: T, w: c.b - c.a, img: 'a/cristal5/puente_cristal', cuerda: true });   // puente de cristal: se suelta al pisarlo
      oc.push([c.a - 10, c.b + 10]);
    });
    // subida al piso siguiente
    const hs = huecos[i + 1];
    if (i < F - 1 || true) {
      if (P.usaNube) { hongos.push({ x: P.cx, top: T, alto: 330, w: 46, coser: true }); oc.push([P.cx - 40, P.cx + 40]); subidas.push({ tipo: 'nube', x: P.cx }); }
      else {
        // la cinta va 18 u afuera del borde de la isla de arriba que da al hueco
        const ex = hs.lado === 'D' || (hs.lado === 'M' && R() < 0.5) ? hs.a + 18 : hs.b - 18;
        escaleras.push({ x: ex, y0: top(i + 1), y1: T, arte: 'a/cristal5/cuerda_celeste' }); oc.push([ex - 35, ex + 35]); subidas.push({ tipo: 'cinta', x: ex });
      }
    }
    ocupado.push(oc);
  });
  // la subida tiene que pisar isla (si quedó sobre una separación, se corre)
  const sobreIsla = (x, T, m) => islands.some(s => s.top === T && x >= s.x + m && x <= s.x + s.w - m);
  // 4) piso de la puerta: dos islitas con la gran grieta entre ellas (como en el VI), del lado contrario al hueco de llegada
  const hF = huecos[F], izq = hF.lado === 'D';   // si se llega por la derecha, la puerta queda a la izquierda
  let J, K;
  if (izq) { J = { id: 'J', x: hF.a - 135 - 4 > 500 ? hF.a - 139 : hF.a - 139, top: TOPF, w: 135, h: 70, grp: 'main' }; K = { id: 'K', x: J.x - 130 - 130, top: TOPF, w: 130, h: 70, grp: 'main' }; }
  else { J = { id: 'J', x: hF.b + 4, top: TOPF, w: 135, h: 70, grp: 'main' }; K = { id: 'K', x: J.x + 135 + 130, top: TOPF, w: 130, h: 70, grp: 'main' }; }
  // la última subida llega a J: si es cinta, pegada al borde de J; si es nube, al lado
  const ult = subidas[F - 1];
  if (ult.tipo === 'cinta') { const e = escaleras[escaleras.length - 1]; e.x = izq ? J.x + J.w + 18 : J.x - 18; ult.x = e.x; }
  else { const h = hongos[hongos.length - 1]; h.x = izq ? J.x + J.w + 50 : J.x - 50; ult.x = h.x; }
  islands.push(J, K);
  const gL = izq ? K.x + K.w : J.x + J.w, gR = izq ? J.x : K.x;
  const anchors = [{ id: 'a1', x: gL - 4, y: TOPF - 4 }, { id: 'a2', x: gR + 4, y: TOPF - 4 }];
  const door = { x: K.x + K.w / 2 + (izq ? -10 : 10), y: TOPF };
  const rep = izq ? { x: K.x - 60 - 40, top: TOPF - 45, w: 40, grp: 'main' } : { x: K.x + K.w + 60, top: TOPF - 45, w: 40, grp: 'main' };
  if (rep.x < 10) rep.x = K.x + K.w + 60; if (rep.x + 40 > 1070) rep.x = K.x - 100;
  ledges.push(rep); items.push({ type: 'heart', x: rep.x + 20, y: rep.top - 22 });
  return { n, F, TOPF, islands, ledges, descosidos, moviles, hongos, escaleras, criaturas, items, deco, coins, leaves, controles, acertijos, carambanos, subidas, ocupado, pisos, anchors, door, J, K, izq, R, ri, pick, sobreIsla, top };
}

// coloca lo demás (enemigos, minijuegos, monedas, secretos, carámbanos) en un nivel ya armado
function completar(V) {
  const { n, F, TOPF, islands, R, ri, pick, top } = V;
  const libre = (x, T, ancho) => {
    const i = Math.round((BASE - T) / PISO); const oc = (V.ocupado[i] || []);
    if (oc.some(([a, b]) => x + ancho > a && x - ancho < b)) return false;
    return V.islands.some(s => s.top === T && x - ancho >= s.x + 8 && x + ancho <= s.x + s.w - 8);
  };
  const marca = (x, T, ancho) => { const i = Math.round((BASE - T) / PISO); (V.ocupado[i] = V.ocupado[i] || []).push([x - ancho, x + ancho]); };
  const buscar = (T, ancho, pref) => { const cand = []; for (let x = X0 + ancho + 10; x <= X1 - ancho - 10; x += 10) if (libre(x, T, ancho)) cand.push(x);
    if (!cand.length) return null; if (pref === 'izq') return cand[0]; if (pref === 'der') return cand[cand.length - 1]; return cand[Math.floor(R() * cand.length)]; };
  // salida de Lumi y el carrete de control de cada piso
  const s0 = buscar(top(0), 20, 'der'); V.spawn = { x: s0, y: top(0) }; marca(s0, top(0), 30);
  for (let i = 0; i < F; i++) { const x = i === 0 ? s0 - 10 : buscar(top(i), 14); if (x !== null) { V.controles.push({ x, y: top(i) }); marca(x, top(i), 22); } }
  V.controles.push({ x: V.J.x + V.J.w / 2, y: TOPF });
  // minijuegos: 3, en pisos distintos
  const lista = RUEDA[n - 1], pisosM = lista.map((_, k) => Math.min(F - 1, Math.round(k * (F - 1) / Math.max(1, lista.length - 1))));
  lista.forEach((t, k) => { const T = top(pisosM[k]); const x = buscar(T, 26); if (x === null) throw new Error(`T5-${n}: no cabe el minijuego ${t}`);
    marca(x, T, 34); V.acertijos.push(Object.assign({ id: t }, MINIS[t](n), { fondo: 'cristal5', semilla: 2500 + n * 13 + k * 5, x, y: T, premio: [['crystal', 0, -40], ['coin', -18, -26], ['coin', 18, -26]] })); });
  // enemigos: en las islas anchas, uno por piso desde el 2.º (y más arriba en los últimos niveles)
  for (let i = 1; i < F; i++) {
    if ((n <= 2 || n === 11) && i % 2 === 0) continue;
    if (n === 12 && i === F - 1) continue;   // ese piso queda sin enemigos (el gólem de cristal está arriba)
    const tipoE = ENEMIGO(n, i);
    const T = top(i), anchoE = tipoE === 'mariposa' ? 80 : 90; const x = buscar(T, anchoE); if (x === null) continue;
    const vida = 90 + n * 6 + i * 6, c = tipoE === 'mariposa' ? { tipo: 'mariposa', x, y: T - 18, desde: x - 40, hasta: x + 40 } : { tipo: 'tortuga', x, desde: x - 80, hasta: x + 80 };
    Object.assign(c, { vida, suelo: T, monedasX: [x - 40, x + 40] });
    const isl = V.islands.find(s => s.top === T && x >= s.x && x <= s.x + s.w); const rx = isl.x + 30 < x - anchoE ? isl.x + 30 : isl.x + isl.w - 30;
    c.regreso = { x: rx, y: T - 15 }; V.criaturas.push(c); marca(x, T, anchoE + 10);
  }
  // 5-12: el gólem de cristal espera arriba, en el piso de la puerta (lanza cristalitos como el muñeco de nieve); no deja pasar hasta remendarlo
  if (n === 12) { const cx = (Math.min(V.J.x, V.K.x) + Math.max(V.J.x + V.J.w, V.K.x + V.K.w)) / 2;
    const isl = V.islands.filter(s => s.top === TOPF).sort((p, q) => Math.abs(p.x + p.w / 2 - cx) - Math.abs(q.x + q.w / 2 - cx))[0], gx = Math.round(Phaser_clamp(cx, isl.x + 60, isl.x + isl.w - 60));
    V.criaturas.push({ tipo: 'golem', x: gx, desde: Math.max(isl.x + 40, gx - 200), hasta: Math.min(isl.x + isl.w - 40, gx + 200), vida: 450, suelo: TOPF, arena: true, monedasX: [Math.min(V.J.x, V.K.x) + 20, Math.max(V.J.x, V.K.x) + 100], regreso: { x: V.J.x + 40, y: TOPF - 15 } }); }
  // SECRETOS: una repisa escondida sobre un hueco, un poco más alta que la isla: hay que saltar hacia el vacío para verla,
  // y tiene una moneda grande (cuenta como secreto) y monedas alrededor
  let sec = null;
  for (let i = 1; i < F - 1 && !sec; i++) { const T = top(i), is = V.islands.filter(s => s.top === T).sort((a, b) => a.x - b.x);
    for (let k = 0; k < is.length && !sec; k++) for (const d of [1, -1]) {
      const borde = d > 0 ? is[k].x + is[k].w : is[k].x, vecina = is[k + d]; const hueco = vecina ? (d > 0 ? vecina.x - borde : borde - (vecina.x + vecina.w)) : (d > 0 ? 1060 - borde : borde - 20);
      if (hueco < 95) continue; const x = d > 0 ? borde + 28 : borde - 28 - 40;
      if (V.escaleras.some(e => e.x > x - 30 && e.x < x + 70)) continue;
      sec = { x, top: T - 62, w: 40, grp: 'main', secreto: true }; break; } }
  if (sec) { V.ledges.push(sec); V.items.push({ type: 'crystal', x: sec.x + 20, y: sec.top - 24 }); [-26, 26].forEach(dx => V.coins.push([sec.x + 20 + dx, sec.top - 40])); }
  V.secrets = V.items.length;
  // monedas: filas sobre las islas, sin encima de los cristales, cuerdas ni minijuegos
  V.islands.forEach(s => { for (let x = s.x + 26; x <= s.x + s.w - 26; x += 52) { const i = Math.round((BASE - s.top) / PISO);
    if ((V.ocupado[i] || []).some(([a, b]) => x > a + 6 && x < b - 6) && !V.criaturas.some(c => c.suelo === s.top && x >= c.desde && x <= c.hasta)) continue;
    V.coins.push([x, s.top - 22]); } });
  V.moviles.forEach(m => [0.3, 0.7].forEach(f => V.coins.push([Math.round(m.x + m.w / 2 + m.dx * f), m.top - 34])));
  V.hongos.forEach(h => [90, 160, 230].forEach(dy => V.coins.push([h.x, h.top - dy])));
  // hojas doradas: una por piso, en la punta de una isla
  for (let i = 0; i < F; i++) { const ss = V.islands.filter(s => s.top === top(i)); const s = ss[i % 2 ? ss.length - 1 : 0]; V.leaves.push([i % 2 ? s.x + s.w - 20 : s.x + 20, top(i) - 22]); }
  V.leaves.push([V.J.x + V.J.w / 2, TOPF - 22]);
  // adornos: puertitas, estrellas y cristalitos sobre las islas
  V.islands.forEach((s, k) => { if (s.w < 150) return; const x = s.x + (k % 2 ? s.w - 40 : 40), q = ['puertita', 'estrella', 'cristal_chico'][k % 3];
    V.deco.push({ k: q, x, y: s.top - { puertita: 22, estrella: 9, cristal_chico: 13 }[q], ancho: { puertita: 34, estrella: 18, cristal_chico: 30 }[q], depth: 9.5, carpeta: 'cristal5', piso: s.top }); });
  // quitar monedas repetidas o dentro de cosas
  const vistas = new Set(); V.coins = V.coins.filter(([x, y]) => { const k = Math.round(x / 8) + ',' + Math.round(y / 8); if (vistas.has(k)) return false; vistas.add(k); return true; });
}

function armar(V) {
  const n = V.n, id = 'cristal5_' + n, nom = NOMBRES[n - 1], J = s => JSON.stringify(s);
  const cuenta = t => V.criaturas.filter(c => c.tipo === t).length;
  const tasks = [];
  ['tortuga', 'mariposa'].forEach(t => { if (cuenta(t)) tasks.push({ id: 'enemigos_' + t, text: NOMBRE_EN[t].replace('{n}', cuenta(t)), ev: 'remendar:' + t, of: cuenta(t) }); });
  if (n === 12) tasks.push({ id: 'golem', text: 'Remienda al gólem de cristal', ev: 'remendar:golem' });
  if (V.hongos.length) tasks.push({ id: 'trampolines', text: `Cose los ${V.hongos.length} cristales dormidos`, ev: 'flor', of: V.hongos.length });
  if (V.escaleras.length) tasks.push({ id: 'cuerdas', text: `Trepa las ${V.escaleras.length} cuerdas celestes`, ev: 'escalera', of: V.escaleras.length });
  if (V.moviles.length) tasks.push({ id: 'rodantes', text: `Cruza en ${V.moviles.length} gemas rodantes`, ev: 'pelota', of: V.moviles.length });
  V.acertijos.forEach(A => tasks.push({ id: A.id, text: `Resuelve «${A.titulo}»`, ev: 'acertijo:' + A.id }));
  tasks.push({ id: 'grieta', text: 'Cose la gran grieta del cristal', ev: 'sew:main' }, { id: 'puerta', text: 'Cruza la puerta dorada', ev: 'door' });
  const L = {
    id, key: id, cap: 13, name: nom, world: 'Tierra del Tapiz · 5 Arco de Cristal',
    worldW: W, worldH: 4500, camTop: V.TOPF - 310, gray: 0.5, sewMode: 'energia', acertijosObligatorios: true, next: n < 12 ? 'cristal5_' + (n + 1) : null, secrets: V.secrets,
    fondo: 'bosque2', kit: 'kit_13_1', tierra: 'tapiz', npcs: [],
    quest: { id, title: nom, reward: { monedas: 50 + n * 6, cristales: n === 12 ? 3 : n % 4 === 0 ? 2 : 1 }, tasks },
    threadRegen: 26, spawn: V.spawn, islands: V.islands, ledges: V.ledges, descosidos: V.descosidos, moviles: V.moviles, hongos: V.hongos, escaleras: V.escaleras,
    compuertas: [], palancas: [], estatuas: [], puas: [], controles: V.controles, anchors: V.anchors, links: [{ a: 'a1', b: 'a2', grp: 'main' }], door: V.door,
    acertijo: { tipo: 'puntada', puntadas: 12 + Math.floor(n / 2), velocidad: 190 + n * 5, ancho: 34 - Math.floor(n / 2), semilla: 2380 + n, titulo: 'Puntada a Tiempo',
      texto: `La aguja corre por la costura. Toca «¡Puntada!» cuando esté sobre la marca dorada. Si fallas, se descose una. ¡Haz ${12 + Math.floor(n / 2)} puntadas!` },
    acertijos: V.acertijos, criaturas: V.criaturas, items: V.items, deco: V.deco, coins: V.coins, leaves: V.leaves, lanterns: []
  };
  return L;
}
const revisarC = require('./revisar_cristal5.js');
function revisar(V) { const f = revisarC(armar(V)); if (f.length) throw new Error(f.join('\n')); }
const texto = V => `const LEVEL_CRISTAL5_${V.n} = ${JSON.stringify(armar(V))};`;

const out = [];
for (let n = 1; n <= 12; n++) { let V, intento = 0, ult; for (;;) { try { V = nivel(n, intento); completar(V); revisar(V); break; } catch (e) { ult = e; if (++intento > 80) { console.log(`T5-${n}:`, e.message); process.exit(1); } } }
  const cu = t => V.criaturas.filter(c => c.tipo === t).length;
  console.log(`T5-${n} «${NOMBRES[n - 1]}»: semilla ${intento}, ${V.islands.length} islas, ${V.hongos.length} cristales, ${V.escaleras.length} cuerdas, ${V.moviles.length} gemas rodantes, ${V.descosidos.filter(d => d.cuerda).length} puentes, tortugas ${cu('tortuga')}, mariposas ${cu('mariposa')}${cu('golem') ? ', gólem' : ''}, ${V.acertijos.length} minijuegos`);
  out.push(texto(V)); }
const bloque = `// <cristal5-niveles>\n// TIERRA DEL TAPIZ · 5 «Arco de Cristal» (capítulo interno 13). GENERADO por herramientas/cristal5/hacer_niveles_cristal5.js: no editar a mano.\n${out.join('\n')}\nconst CAP13 = [${[...Array(12)].map((_, i) => 'LEVEL_CRISTAL5_' + (i + 1)).join(', ')}];\n// </cristal5-niveles>`;
let src = fs.readFileSync(RUTA, 'utf8');
if (src.includes('// <cristal5-niveles>')) src = src.replace(/\/\/ <cristal5-niveles>[\s\S]*?\/\/ <\/cristal5-niveles>/, () => bloque);
else src = src.replace('// </nubes4-niveles>\n', () => '// </nubes4-niveles>\n' + bloque + '\n');
fs.writeFileSync(RUTA, src); console.log('12 niveles del Arco de Cristal escritos');

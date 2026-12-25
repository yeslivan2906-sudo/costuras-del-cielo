// Prueba de los pagos de Google Play y los anuncios de AdMob (Tienda y AnuncioReal en index.html, 22 dic 2026).
// Simula el plugin de compras y el de AdMob: compra normal, una sola vez por compra, cancelada, pendiente, paquete que no
// existe en Play Console, compra pagada sin terminar (se recupera) y anuncio con y sin premio. En el navegador: modo prueba.
// Uso: node herramientas/pruebas/pagos.js [ruta/index.html]
const fs = require('fs'), path = require('path');
const archivo = process.argv[2] || path.join(__dirname, '..', '..', 'index.html');
const html = fs.readFileSync(archivo, 'utf8');
const corte = (a, b) => { const i = html.indexOf(a); return html.slice(i, html.indexOf(b, i)); };
const codProd = corte('const PRODUCTS = {', '\n};\n') + '\n};\n';
const codTienda = corte('// ---------- Tienda y anuncios ----------', '// anuncio opcional con premio');
let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA: ' + m); } };
const mundo = (plugins, admob = '') => {
  const Save = { data: { owned: {}, monedas: 0, cristales: 0, ads: { fecha: '', n: 0 } }, guardados: 0, save() { this.guardados++; } };
  const window = { Capacitor: plugins ? { isNativePlatform: () => true, Plugins: plugins } : undefined };
  const Capacitor = window.Capacitor;
  const listeners = {}, document = { hidden: false, addEventListener: (e, f) => { (listeners[e] = listeners[e] || []).push(f); }, removeEventListener() {} };
  const f = new Function('Save', 'window', 'Capacitor', 'document', 'Nube',
    codProd + codTienda + `; ADMOB.recompensa = ${JSON.stringify(admob)}; return { PRODUCTS, Tienda, AnuncioReal, ADMOB };`);
  return Object.assign(f(Save, window, Capacitor, document, undefined), { Save, listeners });
};
const playFalso = (o = {}) => {
  const G = { consumidos: [], reconocidos: [], compras: o.compras || [], productos: o.productos || ['cristales_25', 'cristales_70', 'cristales_160', 'monedas_800', 'monedas_2500'], n: 0,
    isBillingSupported: async () => ({ isBillingSupported: true }),
    getProducts: async ({ productIdentifiers }) => { const p = productIdentifiers.filter(i => G.productos.includes(i)); if (!p.length) throw new Error('Product not found'); return { products: p.map(identifier => ({ identifier, priceString: 'COP 4.900' })) }; },
    purchaseProduct: async ({ productIdentifier }) => { if (o.falla) throw Object.assign(new Error(o.falla), { code: o.falla });
      if (!G.productos.includes(productIdentifier)) throw new Error('Product not found');
      const t = { productIdentifier, purchaseToken: 'tok' + (++G.n), purchaseState: o.estado || '1', isAcknowledged: false }; G.compras.push(t); return t; },
    getPurchases: async () => ({ purchases: G.compras.filter(t => !G.consumidos.includes(t.purchaseToken)) }),
    consumePurchase: async ({ purchaseToken }) => { G.consumidos.push(purchaseToken); },
    acknowledgePurchase: async ({ purchaseToken }) => { G.reconocidos.push(purchaseToken); } };
  return G;
};
(async () => {
  // 1) navegador (página web): no regala nada; las compras con dinero solo van en la app de Google Play (24 dic 2026)
  let M = mundo(null);
  ok(M.Tienda.modoPrueba === true, 'en el navegador no está en modo prueba');
  ok(await M.Tienda.comprar('cristales_25') === 'solo_app' && M.Save.data.cristales === 0, 'en la web una compra regaló diamantes');
  ok(await M.Tienda.comprar('monedas_800') === 'solo_app' && M.Save.data.monedas === 0, 'en la web una compra regaló monedas');
  ok(M.AnuncioReal.listo() === false, 'en el navegador dice que hay anuncio real');
  // 2) app: precios de Play y compra normal, una sola vez
  let G = playFalso(); M = mundo({ NativePurchases: G });
  ok(M.Tienda.modoPrueba === false, 'en la app sigue en modo prueba');
  await M.Tienda.cargarPrecios(); ok(M.PRODUCTS.cristales_70.price === 'COP 4.900', 'no puso el precio de Google Play');
  ok(await M.Tienda.comprar('cristales_70') === true && M.Save.data.cristales === 70, 'la compra no sumó los diamantes');
  ok(G.consumidos.includes('tok1'), 'no consumió la compra en Google Play');
  await M.Tienda.recuperar(); ok(M.Save.data.cristales === 70, 'recuperar volvió a sumar una compra ya acreditada');
  ok(await M.Tienda.comprar('monedas_800') === true && M.Save.data.monedas === 800, 'la compra de monedas no sumó');
  // 3) se cerró el juego entre el pago y el premio: queda sin consumir y sin acreditar → se recupera una vez
  G = playFalso({ compras: [{ productIdentifier: 'cristales_160', purchaseToken: 'viejo', purchaseState: '1', isAcknowledged: false }] }); M = mundo({ NativePurchases: G });
  let r = await M.Tienda.restaurar(); ok(M.Save.data.cristales === 160 && r.length === 1 && G.consumidos.includes('viejo'), 'no recuperó la compra sin terminar');
  G.consumidos = []; await M.Tienda.recuperar(); ok(M.Save.data.cristales === 160, 'una compra recuperada se sumó dos veces');
  // 3b) 25 dic 2026: paquete de inicio (no consumible): trae sus cosas UNA vez; Pase de Nube queda como tuyo
  G = playFalso({ productos: ['paquete_inicio', 'pase_nube'] }); M = mundo({ NativePurchases: G });
  await M.Tienda.cargarPrecios();
  ok(M.Tienda.enVenta('paquete_inicio') && !M.Tienda.enVenta('cristales_25'), 'enVenta no sigue a Google Play');
  ok(await M.Tienda.comprar('paquete_inicio') === true, 'no se pudo comprar el paquete de inicio');
  ok(M.Save.data.cristales === 120 && M.Save.data.monedas === 3000 && M.Save.data.pociones === 5 && M.Save.data.corazonExtra === 3 && M.Save.data.pistasKit === 5, 'el paquete de inicio no entregó lo que trae');
  ok(M.Tienda.owns('paquete_inicio') && G.reconocidos.length === 1 && !G.consumidos.length, 'el paquete de inicio no quedó como compra única');
  M.Save.data.compras = {}; await M.Tienda.restaurar();
  ok(M.Save.data.cristales === 120, 'restaurar volvió a dar el paquete de inicio');
  ok(await M.Tienda.comprar('pase_nube') === true && M.Tienda.owns('pase_nube') && M.Save.data.cristales === 120, 'el Pase de Nube no quedó como tuyo');
  // 4) cancelada
  G = playFalso({ falla: 'USER_CANCELED' }); M = mundo({ NativePurchases: G });
  ok(await M.Tienda.comprar('cristales_25') === false && M.Save.data.cristales === 0, 'cancelada y sumó algo');
  // 5) pendiente (pago en efectivo): no suma hasta que Play lo confirme
  G = playFalso({ falla: 'Purchase is pending' }); M = mundo({ NativePurchases: G });
  ok(await M.Tienda.comprar('cristales_25') === 'pendiente' && M.Save.data.cristales === 0, 'pendiente y sumó');
  G.compras.push({ productIdentifier: 'cristales_25', purchaseToken: 'pend', purchaseState: '2' });
  await M.Tienda.recuperar(); ok(M.Save.data.cristales === 0, 'sumó una compra que sigue pendiente');
  G.compras[0].purchaseState = '1'; await M.Tienda.recuperar(); ok(M.Save.data.cristales === 25, 'no sumó la pendiente ya confirmada');
  // 6) paquete que todavía no existe en Play Console: no regala nada
  G = playFalso({ productos: ['cristales_25'] }); M = mundo({ NativePurchases: G }); await M.Tienda.cargarPrecios();
  ok(await M.Tienda.comprar('monedas_2500') === 'no_disponible' && M.Save.data.monedas === 0, 'paquete sin crear y no dijo «no disponible»');
  ok(await M.Tienda.comprar('cielo_completo') === 'no_disponible' && !M.Save.data.owned.cielo_completo, 'vendió algo que ya no se vende');
  // 7) Google dice «ya tienes este artículo» (pagado antes, sin terminar) → se acredita en ese momento
  G = playFalso({ falla: 'ITEM_ALREADY_OWNED', compras: [{ productIdentifier: 'monedas_2500', purchaseToken: 'x', purchaseState: '1' }] }); M = mundo({ NativePurchases: G });
  ok(await M.Tienda.comprar('monedas_2500') === true && M.Save.data.monedas === 2500, 'no recuperó la compra «ya tienes este artículo»');
  // 8) anuncio real: con premio, sin premio, sin código del bloque
  const adFalso = (premio, fallaShow) => { const L = {}; return { L, init: null,
    initialize: async function (o) { this.init = o; }, prepareRewardVideoAd: async o => { adFalso.ult = o; },
    addListener: (e, f) => { L[e] = f; return Promise.resolve({ remove() {} }); },
    showRewardVideoAd: () => new Promise((res, rej) => setTimeout(() => { if (fallaShow) { L.onRewardedVideoAdFailedToShow && L.onRewardedVideoAdFailedToShow(); return rej(new Error('x')); }
      L.onRewardedVideoAdShowed(); if (premio) L.onRewardedVideoAdReward({}); L.onRewardedVideoAdDismissed(); if (premio) res({}); }, 5)) }; };
  let A = adFalso(true); M = mundo({ AdMob: A }, '');
  ok(M.AnuncioReal.listo() === false, 'sin código del bloque dice que hay anuncio real');
  M = mundo({ AdMob: A }, 'ca-app-pub-1/2');
  ok(M.AnuncioReal.listo() === true, 'con código y plugin no está listo');
  ok(await M.AnuncioReal.ver() === true, 'anuncio visto entero y no dio premio');
  ok(A.init && A.init.tagForChildDirectedTreatment === true && A.init.tagForUnderAgeOfConsent === true && A.init.maxAdContentRating === 'General', 'AdMob sin las marcas para niños');
  ok(adFalso.ult && adFalso.ult.npa === true && adFalso.ult.adId === 'ca-app-pub-1/2', 'anuncio personalizado o sin el código del bloque');
  M = mundo({ AdMob: adFalso(false) }, 'ca-app-pub-1/2'); ok(await M.AnuncioReal.ver() === false, 'cerró el anuncio antes y dio premio');
  M = mundo({ AdMob: adFalso(false, true) }, 'ca-app-pub-1/2'); ok(await M.AnuncioReal.ver() === false, 'el anuncio no se mostró y dio premio');
  console.log(fallas ? fallas + ' fallas' : 'pagos: todo bien');
  process.exit(fallas ? 1 : 0);
})();

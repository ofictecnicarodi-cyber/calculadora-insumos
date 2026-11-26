/* Motor de cálculo de insumos. Funciones puras, sin dependencias del navegador. */
(function (root) {
  'use strict';
  var QQ_KG = 45.359237;        // 1 qq = 100 lb
  var GAL_L = 3.785411784;      // 1 gal EE. UU. en litros
  var VARILLA_M = 9.144;        // varilla comercial de 30 pies
  // Masa lineal nominal de varilla corrugada (ASTM A615), kg/m
  var REBAR = { '3/8': 0.560, '1/2': 0.994, '5/8': 1.552, '3/4': 2.235, '1': 3.973 };

  var DEFAULTS = {
    empresa: 'Constructora Rodi', telefono: '', responsable: '', logo: '',
    // desperdicios (fracción)
    desp: { bloque: 0.05, concreto: 0.05, mortero: 0.30, acero: 0.05, pintura: 0.10, ceramica: 0.10 },
    // Dosificaciones por m³ de hormigón (sin desperdicio). 1:3:5 y 1:2:4 = subanálisis del P27; f'c 210 = deducido de ConstruApp (por confirmar)
    dosif: {
      '1:3:5': { nombre: '1:3:5 (análisis P27)', cem: 6.4, arena: 0.5229, grava: 0.8544, agua: 60 },
      '1:2:4': { nombre: '1:2:4 (análisis P27)', cem: 8.23, arena: 0.4483, grava: 0.8976, agua: 60 },
      'fc210': { nombre: "f'c 210 (ref. ConstruApp, por confirmar)", cem: 8.948, arena: 0.51, grava: 0.70, agua: 52.05 }
    },
    dosifSel: 'fc210', dosifRelleno: '1:3:5',
    metodos: { mano: 'Mezclado a mano', lig: 'Mezclado con ligadora', ligwin: 'Mezclado con ligadora y winche' },
    // Mortero 1:3 para colocar bloques, por m³ (P27: arena incluye 2 % desp.)
    mortero: { cem: 11.51, arena: 0.97, agua: 69.04, m3m2: { '4': 0.016, '6': 0.024, '8': 0.032 } },
    // bloques de hormigón (m). pegaCm = ancho efectivo de pega; celdaCm2 = área de una celda rellenable
    bloques: {
      '4': { nombre: '4"', esp: 0.10, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 4, celdaCm2: 80 },
      '6': { nombre: '6"', esp: 0.15, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 5, celdaCm2: 120 },
      '8': { nombre: '8"', esp: 0.20, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 6, celdaCm2: 190 }
    },
    anclajeV: 0.40,             // anclaje/empalme de varillas verticales: muros y pichones de zapata (m)
    arranqueCol: 0.50,          // arranque/empalme de varillas de columna (m)
    ganchoEstribo: 0.10,        // extensión de gancho por extremo del estribo (m)
    recubrimiento: { zapata: 0.075, columna: 0.04, viga: 0.04, losa: 0.025 },
    alambreLbQQ: 2.0,           // alambre de amarre #18, lb por qq de acero (P27: 0.1516 lb por 0.0765 qq)
    pintura: { rend: 28, selladorRend: 35, manosDef: 2 },     // m² por galón y por mano
    ceramica: { m2Caja: 1.12, pegatodo: 0.25, derretido: 0.09, separadores: 0.35, estopa: 0.03 } // por m² (coeficientes P27)
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(base, ext) {
    if (ext === null || typeof ext !== 'object' || Array.isArray(ext)) return ext === undefined ? base : ext;
    var out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(ext).forEach(function (k) {
      out[k] = (base && typeof base[k] === 'object' && base[k] !== null && !Array.isArray(base[k]))
        ? merge(base[k], ext[k]) : ext[k];
    });
    return out;
  }
  function settings(user) { return merge(clone(DEFAULTS), user || {}); }
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
  function up(x) { return Math.ceil(x - 1e-9); }

  /* ---- acumulador de materiales ---- */
  function Acc() { this.m = {}; this.order = []; this.detalle = []; this.supuestos = []; }
  Acc.prototype.add = function (key, nombre, und, cant, comprar) {
    if (!(cant > 0)) return;
    if (!this.m[key]) { this.m[key] = { nombre: nombre, und: und, cant: 0, comprar: comprar || 'dec' }; this.order.push(key); }
    this.m[key].cant += cant;
  };
  Acc.prototype.note = function (t) { this.detalle.push(t); };
  Acc.prototype.assume = function (t) { this.supuestos.push(t); };
  Acc.prototype.result = function () {
    var self = this;
    return {
      items: this.order.map(function (k) {
        var r = self.m[k], c = r.cant;
        var buy = r.comprar === 'ceil' ? up(c) : Math.round(c * 100) / 100;
        return { nombre: r.nombre, und: r.und, cant: c, comprar: buy, red: r.comprar };
      }),
      detalle: this.detalle, supuestos: this.supuestos
    };
  };
  function merge2(a, b) { return a.concat(b); }

  /* ---- hormigón y mortero por tabla de coeficientes por m³ ---- */
  function hormigon(acc, S, vol, key, etiqueta, desp, metodo) {
    var d = S.dosif[key] || S.dosif[S.dosifSel];
    var dp = (desp === undefined || desp === null || desp === '') ? S.desp.concreto : desp;
    var v = vol * (1 + dp);
    acc.add('cem', 'Cemento gris', 'fda', v * d.cem, 'ceil');
    acc.add('are', 'Arena gruesa', 'm³', v * d.arena);
    acc.add('gra', 'Grava combinada', 'm³', v * d.grava);
    acc.add('agu', 'Agua', 'gal', v * d.agua);
    var mk = S.metodos[metodo] ? metodo : 'mano';
    acc.add('mez' + mk, S.metodos[mk], 'm³', v);
    acc.note((etiqueta || 'Hormigón') + ': ' + fmt(vol, 3) + ' m³ + ' + fmt(dp * 100, 0) + ' % desperdicio = ' + fmt(v, 3) + ' m³; mezcla ' + d.nombre +
      ' por m³: ' + d.cem + ' fda, ' + d.arena + ' m³ arena, ' + d.grava + ' m³ grava, ' + d.agua + ' gal agua.');
  }
  function mortero(acc, S, vol, etiqueta) {
    var M = S.mortero;
    acc.add('cem', 'Cemento gris', 'fda', vol * M.cem, 'ceil');
    acc.add('are', 'Arena gruesa', 'm³', vol * M.arena);
    acc.add('agu', 'Agua', 'gal', vol * M.agua);
    acc.note((etiqueta || 'Mortero') + ': ' + fmt(vol, 4) + ' m³ de mortero 1:3 (análisis P27 por m³: ' + M.cem + ' fda, ' + M.arena + ' m³ arena, ' + M.agua + ' gal agua).');
  }
  /* ---- acero ---- */
  function acero(acc, S, largoM, diam, etiqueta) {
    if (!(largoM > 0)) return 0;
    var kg = largoM * REBAR[diam] * (1 + S.desp.acero);
    var qq = kg / QQ_KG;
    acc.add('ace' + diam, 'Acero Ø ' + diam + '"', 'qq', qq);
    acc.add('var' + diam, 'Varillas Ø ' + diam + '" de 30\'', 'u', largoM * (1 + S.desp.acero) / VARILLA_M, 'ceil');
    acc.add('ala', 'Alambre de amarre #18', 'lb', qq * S.alambreLbQQ);
    acc.note((etiqueta || 'Acero') + ': ' + fmt(largoM, 2) + ' m × ' + REBAR[diam] + ' kg/m (Ø ' + diam + '") + ' + (S.desp.acero * 100) + ' % = ' + fmt(kg, 1) + ' kg = ' + fmt(qq, 2) + ' qq.');
    return qq;
  }
  function fmt(x, d) { return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }

  /* ================= MÓDULOS ================= */
  var M = {};

  M.muro = function (inp, S) {
    var acc = new Acc();
    var largo = num(inp.largo), alto = num(inp.alto), ab = num(inp.aberturas);
    var area = Math.max(0, largo * alto - ab);
    var B = S.bloques[inp.bloque];
    var n = 1 / ((B.L + B.junta) * (B.H + B.junta));
    acc.add('blo', 'Bloques de hormigón ' + B.nombre, 'u', area * n * (1 + S.desp.bloque), 'ceil');
    acc.note('Área neta de muro = ' + fmt(largo, 2) + ' × ' + fmt(alto, 2) + ' − ' + fmt(ab, 2) + ' = ' + fmt(area, 2) + ' m².');
    acc.note('Bloques por m² = 1 ÷ ((' + B.L + ' + ' + B.junta + ') × (' + B.H + ' + ' + B.junta + ')) = ' + fmt(n, 2) + ' u/m²; + ' + fmt(S.desp.bloque * 100, 0) + ' % desperdicio.');
    var mm = S.mortero.m3m2[inp.bloque];
    mortero(acc, S, area * mm * (1 + S.desp.mortero), 'Mortero de pega (' + mm + ' m³/m² + ' + fmt(S.desp.mortero * 100, 0) + ' % desperdicio)');
    acc.assume('Mortero por m²: 0.032 m³ para bloque de 8" tomado del análisis P27 (0.0416 con 30 % de desperdicio); 4" y 6" escalados por espesor (hipótesis por confirmar).');
    var nV = 0, sepV = num(inp.sepV), sepH = num(inp.sepH);
    if (sepV > 0 && largo > 0) {
      nV = up(largo / sepV) + 1;
      acero(acc, S, nV * (alto + S.anclajeV), inp.diamV, 'Refuerzo vertical: ' + nV + ' varillas × (' + fmt(alto, 2) + ' + ' + S.anclajeV + ' m de anclaje)');
    }
    if (sepH > 0 && alto > 0) {
      var nH = Math.floor(alto / sepH + 1e-9);
      acero(acc, S, nH * largo, inp.diamH, 'Refuerzo horizontal: ' + nH + ' hiladas × ' + fmt(largo, 2) + ' m');
    }
    if (inp.relleno && nV > 0) {
      hormigon(acc, S, nV * alto * (B.celdaCm2 / 10000), S.dosifRelleno, 'Relleno de ' + nV + ' celdas (' + B.celdaCm2 + ' cm² × ' + fmt(alto, 2) + ' m)', undefined, 'mano');
      acc.assume('Relleno con hormigón ' + S.dosif[S.dosifRelleno].nombre + ' en las celdas con refuerzo vertical.');
    }
    acc.assume('Área de celda y ancho de pega son valores de referencia editables en Ajustes.');
    return acc.result();
  };

  M.hormigon = function (inp, S) {
    var acc = new Acc();
    var vol = inp.modo === 'dim' ? num(inp.largo) * num(inp.ancho) * num(inp.espesor) : num(inp.volumen);
    var dp = (inp.desp === undefined || inp.desp === '') ? undefined : num(inp.desp);
    hormigon(acc, S, vol, inp.dosif, 'Hormigón', dp, inp.metodo);
    acc.assume('Desperdicio como fracción (0.10 = 10 %). Coeficientes por m³ editables en Ajustes.');
    return acc.result();
  };

  // varillas de una zapata en una dirección: lado a cubrir con separación s, longitud = dim − 2r + 2 ganchos (e − 2r)
  function malla(S, dimCubrir, sep, dimBarra, e) {
    var r = S.recubrimiento.zapata;
    var n = up(Math.max(0, dimCubrir - 2 * r) / sep) + 1;
    var len = Math.max(0, dimBarra - 2 * r) + 2 * Math.max(0, e - 2 * r);
    return { n: n, len: len };
  }
  function pichon(S, hd, e) { return Math.max(0, hd + e - S.recubrimiento.zapata) + S.anclajeV; }

  M.zapataMuro = function (inp, S) {
    var acc = new Acc();
    var a = num(inp.ancho), e = num(inp.espesor), hd = num(inp.desplante), L = num(inp.largo);
    var r = S.recubrimiento.zapata;
    hormigon(acc, S, a * e * L, inp.dosif, 'Hormigón de zapata (' + fmt(a, 2) + ' × ' + fmt(e, 2) + ' × ' + fmt(L, 2) + ' m)', undefined, inp.metodo);
    var sc = num(inp.sepCang);
    if (sc > 0) { var m = malla(S, L, sc, a, e);
      acero(acc, S, m.n * m.len, inp.diamCang, 'Cangrejos Ø ' + inp.diamCang + '": ' + m.n + ' @ ' + sc + ' m × ' + fmt(m.len, 2) + ' m (ancho − 2 × ' + r + ' + 2 ganchos de ' + fmt(e - 2 * r, 2) + ')'); }
    var nL = Math.round(num(inp.nLong));
    if (nL > 0) acero(acc, S, nL * Math.max(0, L - 2 * r), inp.diamLong, 'Acero longitudinal: ' + nL + ' varillas × (' + fmt(L, 2) + ' − 2 × ' + r + ')');
    var sb = num(inp.sepBast);
    if (sb > 0) { var nb = up(L / sb) + 1, lb = pichon(S, hd, e);
      acero(acc, S, nb * lb, inp.diamBast, 'Bastones Ø ' + inp.diamBast + '": ' + nb + ' @ ' + sb + ' m × ' + fmt(lb, 2) + ' m (desplante ' + fmt(hd, 2) + ' + espesor ' + fmt(e, 2) + ' − ' + r + ' + empalme ' + S.anclajeV + ')'); }
    acc.add('mo', 'Mano de obra de acero en zapata', 'ml', L);
    acc.assume('Cangrejos = varillas transversales de la zapata; bastones = varillas verticales de arranque del muro (interpretación del término local, por confirmar).');
    acc.assume('Recubrimiento ' + r * 100 + ' cm y empalme de arranque ' + S.anclajeV * 100 + ' cm editables en Ajustes.');
    return acc.result();
  };

  M.zapataCol = function (inp, S) {
    var acc = new Acc();
    var X = num(inp.x), Y = num(inp.y), e = num(inp.espesor), hd = num(inp.desplante), cam = Math.max(1, Math.round(num(inp.camadas) || 1));
    var r = S.recubrimiento.zapata;
    hormigon(acc, S, X * Y * e, inp.dosif, 'Hormigón de zapata (' + fmt(X, 2) + ' × ' + fmt(Y, 2) + ' × ' + fmt(e, 2) + ' m)', undefined, inp.metodo);
    var qq = 0, sx = num(inp.sepX), sy = num(inp.sepY);
    if (sx > 0) { var mx = malla(S, Y, sx, X, e);
      qq += acero(acc, S, cam * mx.n * mx.len, inp.diamX, 'Acero en X Ø ' + inp.diamX + '": ' + cam + ' × ' + mx.n + ' @ ' + sx + ' m × ' + fmt(mx.len, 2) + ' m'); }
    if (sy > 0) { var my = malla(S, X, sy, Y, e);
      qq += acero(acc, S, cam * my.n * my.len, inp.diamY, 'Acero en Y Ø ' + inp.diamY + '": ' + cam + ' × ' + my.n + ' @ ' + sy + ' m × ' + fmt(my.len, 2) + ' m'); }
    var nb = Math.round(num(inp.nBarras));
    if (nb > 0) { var lp = pichon(S, hd, e);
      qq += acero(acc, S, nb * lp, inp.diamCol, 'Pichón de columna Ø ' + inp.diamCol + '": ' + nb + ' × ' + fmt(lp, 2) + ' m (desplante ' + fmt(hd, 2) + ' + espesor ' + fmt(e, 2) + ' − ' + r + ' + empalme ' + S.anclajeV + ')'); }
    acc.add('mo', 'Mano de obra de acero en zapata', 'qq', qq);
    acc.assume('Longitud de cada varilla = lado − 2 × recubrimiento + 2 ganchos de (espesor − 2 × recubrimiento). Verificado contra un caso de ConstruApp; confirmar con un segundo caso.');
    return acc.result();
  };

  function elementoLineal(inp, S, tipo) {
    var acc = new Acc();
    var b = num(inp.b), h = num(inp.h), L = num(inp.altura), c = Math.max(1, Math.round(num(inp.cantidad) || 1));
    var r = S.recubrimiento[tipo];
    hormigon(acc, S, b * h * L * c, inp.dosif, (tipo === 'columna' ? 'Hormigón de columna' : 'Hormigón de viga') + ' (' + c + ' × ' + fmt(b, 2) + ' × ' + fmt(h, 2) + ' × ' + fmt(L, 2) + ' m)', undefined, inp.metodo);
    var nV = Math.round(num(inp.nVar)), arranque = tipo === 'columna' ? S.arranqueCol : 0;
    if (nV > 0) acero(acc, S, c * nV * (L + arranque), inp.diamVar, 'Acero longitudinal: ' + c + ' × ' + nV + ' varillas × (' + fmt(L, 2) + ' + ' + arranque + ' m)');
    var sE = num(inp.sepEst);
    if (sE > 0) {
      var nE = up(L / sE) + 1;
      var per = 2 * (Math.max(0, b - 2 * r) + Math.max(0, h - 2 * r)) + 2 * S.ganchoEstribo;
      acero(acc, S, c * nE * per, inp.diamEst, 'Estribos: ' + c + ' × ' + nE + ' @ ' + sE + ' m × ' + fmt(per, 2) + ' m (recubrimiento ' + r * 100 + ' cm + 2 ganchos de ' + S.ganchoEstribo * 100 + ' cm)');
    }
    acc.assume('Recubrimiento ' + r * 100 + ' cm y gancho de estribo ' + S.ganchoEstribo * 100 + ' cm: editables en Ajustes.');
    return acc.result();
  }
  M.columna = function (inp, S) { return elementoLineal(inp, S, 'columna'); };
  M.viga = function (inp, S) { return elementoLineal(inp, S, 'viga'); };

  M.losa = function (inp, S) {
    var acc = new Acc();
    var L = num(inp.largo), a = num(inp.ancho), e = num(inp.espesor), s = num(inp.sep), capas = num(inp.capas) === 2 ? 2 : 1;
    var r = S.recubrimiento.losa;
    hormigon(acc, S, L * a * e, inp.dosif, 'Hormigón de losa (' + fmt(L, 2) + ' × ' + fmt(a, 2) + ' × ' + fmt(e, 2) + ' m)', undefined, inp.metodo);
    if (s > 0) {
      var nX = up(Math.max(0, a - 2 * r) / s) + 1, nY = up(Math.max(0, L - 2 * r) / s) + 1;
      var total = capas * (nX * Math.max(0, L - 2 * r) + nY * Math.max(0, a - 2 * r));
      acero(acc, S, total, inp.diam, 'Malla: ' + capas + ' capa(s) × (' + nX + ' varillas de ' + fmt(L - 2 * r, 2) + ' m + ' + nY + ' varillas de ' + fmt(a - 2 * r, 2) + ' m), separación ' + s + ' m');
    }
    acc.assume('Recubrimiento de losa ' + r * 100 + ' cm. No incluye viguetas, vigas ni encofrado.');
    return acc.result();
  };

  M.pintura = function (inp, S) {
    var acc = new Acc();
    var areaM = Math.max(0, num(inp.largo) * num(inp.alto) - num(inp.aberturas));
    var area = areaM + num(inp.techo);
    var manos = Math.max(1, Math.round(num(inp.manos) || S.pintura.manosDef));
    acc.add('pin', 'Pintura acrílica', 'gal', area * manos * (1 + S.desp.pintura) / S.pintura.rend, 'ceil');
    if (inp.sellador) acc.add('sel', 'Sellador / primer (1 mano)', 'gal', area * (1 + S.desp.pintura) / S.pintura.selladorRend, 'ceil');
    acc.add('apl', 'Aplicación de ' + manos + ' mano' + (manos > 1 ? 's' : ''), 'm²', area);
    if (inp.andamio) acc.add('and', 'Andamios y góndolas', 'm²', area);
    acc.note('Área a pintar = ' + fmt(area, 2) + ' m² (muros netos + techo).');
    acc.note('Pintura = área × manos × (1 + ' + fmt(S.desp.pintura * 100, 0) + ' %) ÷ ' + S.pintura.rend + ' m²/gal.');
    acc.assume('Rendimiento de ' + S.pintura.rend + ' m² por galón y por mano (coincide con un caso de ConstruApp con 10 % de desperdicio): ajustar a la ficha del fabricante.');
    return acc.result();
  };

  M.ceramica = function (inp, S) {
    var acc = new Acc();
    var area = num(inp.largo) * num(inp.ancho);
    var p = num(inp.pieza) / 100, C = S.ceramica, d = S.desp.ceramica;
    var areaD = area * (1 + d);
    acc.add('cer', 'Piezas de cerámica ' + inp.pieza + ' × ' + inp.pieza + ' cm', 'u', areaD / (p * p), 'ceil');
    acc.add('caj', 'Cajas de cerámica (' + C.m2Caja + ' m²/caja)', 'caja', areaD / C.m2Caja, 'ceil');
    acc.add('peg', 'Pegatodo', 'fda', area * C.pegatodo, 'ceil');
    acc.add('der', 'Derretido (fragua)', 'fda', area * C.derretido, 'ceil');
    acc.add('sep', 'Separadores', 'fda', area * C.separadores, 'ceil');
    acc.add('est', 'Estopa', 'lb', area * C.estopa);
    acc.note('Área = ' + fmt(area, 2) + ' m² + ' + fmt(d * 100, 0) + ' % de desperdicio por cortes = ' + fmt(areaD, 2) + ' m².');
    acc.note('Pegatodo, derretido, separadores y estopa con los coeficientes por m² del análisis P27 (por confirmar contra el Excel).');
    return acc.result();
  };

  root.Calc = { M: M, DEFAULTS: DEFAULTS, settings: settings, REBAR: REBAR, QQ_KG: QQ_KG, GAL_L: GAL_L, num: num, fmt: fmt, merge: merge, clone: clone };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Calc;
})(typeof window !== 'undefined' ? window : globalThis);

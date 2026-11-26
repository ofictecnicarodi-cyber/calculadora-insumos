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
    desp: { bloque: 0.05, concreto: 0.05, mortero: 0.10, acero: 0.05, pintura: 0.10, ceramica: 0.10 },
    // cemento: funda de 94 lb
    fundaM3: 0.02832, fundaKg: 42.64,
    // dosificaciones por volumen cemento : arena : grava
    dosif: { '1:2:3': [1, 2, 3], '1:2:4': [1, 2, 4], '1:3:5': [1, 3, 5], '1:1.5:3': [1, 1.5, 3] },
    dosifSel: '1:2:3',
    factorSeco: 1.54,           // volumen seco / volumen de hormigón compactado
    relAC: 0.55,                // agua / cemento en peso (hormigón)
    mortero: { cem: 1, arena: 3, factorSeco: 1.27, relAC: 0.60 },
    // bloques de hormigón (m). pegaCm = ancho efectivo de pega; celdaCm2 = área de una celda rellenable
    bloques: {
      '4': { nombre: '4"', esp: 0.10, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 4, celdaCm2: 80 },
      '6': { nombre: '6"', esp: 0.15, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 5, celdaCm2: 120 },
      '8': { nombre: '8"', esp: 0.20, L: 0.40, H: 0.20, junta: 0.01, pegaCm: 6, celdaCm2: 190 }
    },
    anclajeV: 0.40,             // anclaje/empalme de varillas verticales en muro (m)
    arranqueCol: 0.50,          // arranque/empalme de varillas de columna (m)
    ganchoEstribo: 0.10,        // extensión de gancho por extremo del estribo (m)
    recubrimiento: { zapata: 0.075, columna: 0.04, viga: 0.04, losa: 0.025 },
    alambreLbQQ: 2.5,           // alambre de amarre #18, lb por qq de acero
    pintura: { rend: 30, selladorRend: 35, manosDef: 2 },     // m² por galón y por mano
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

  /* ---- hormigón por dosificación en volumen ---- */
  function hormigon(acc, S, vol, key, etiqueta) {
    var d = S.dosif[key] || S.dosif[S.dosifSel];
    var sum = d[0] + d[1] + d[2];
    var v = vol * (1 + S.desp.concreto);
    var vCem = v * S.factorSeco * d[0] / sum;
    var fundas = vCem / S.fundaM3;
    var arena = v * S.factorSeco * d[1] / sum;
    var grava = v * S.factorSeco * d[2] / sum;
    var agua = fundas * S.fundaKg * S.relAC / GAL_L;
    acc.add('cem', 'Cemento gris', 'fda', fundas, 'ceil');
    acc.add('are', 'Arena gruesa', 'm³', arena);
    acc.add('gra', 'Grava combinada', 'm³', grava);
    acc.add('agu', 'Agua', 'gal', agua);
    acc.note((etiqueta || 'Hormigón') + ': ' + fmt(vol, 3) + ' m³ + ' + (S.desp.concreto * 100) + ' % desperdicio = ' + fmt(v, 3) + ' m³; dosificación ' + key +
      ' (volumen seco = ' + S.factorSeco + ' × volumen); cemento = V × ' + S.factorSeco + ' × ' + d[0] + '/' + sum + ' ÷ ' + S.fundaM3 + ' m³/funda.');
  }
  function mortero(acc, S, vol, etiqueta) {
    var M = S.mortero, sum = M.cem + M.arena;
    var v = vol * (1 + S.desp.mortero);
    var vCem = v * M.factorSeco * M.cem / sum;
    var fundas = vCem / S.fundaM3;
    var arena = v * M.factorSeco * M.arena / sum;
    var agua = fundas * S.fundaKg * M.relAC / GAL_L;
    acc.add('cem', 'Cemento gris', 'fda', fundas, 'ceil');
    acc.add('are', 'Arena gruesa', 'm³', arena);
    acc.add('agu', 'Agua', 'gal', agua);
    acc.note((etiqueta || 'Mortero') + ': ' + fmt(vol, 4) + ' m³ + ' + (S.desp.mortero * 100) + ' % desperdicio; proporción 1:' + M.arena + ' (factor seco ' + M.factorSeco + ').');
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
    var bloques = area * n * (1 + S.desp.bloque);
    acc.add('blo', 'Bloques de hormigón ' + B.nombre, 'u', bloques, 'ceil');
    acc.note('Área neta de muro = ' + fmt(largo, 2) + ' × ' + fmt(alto, 2) + ' − ' + fmt(ab, 2) + ' = ' + fmt(area, 2) + ' m².');
    acc.note('Bloques por m² = 1 ÷ ((' + B.L + ' + ' + B.junta + ') × (' + B.H + ' + ' + B.junta + ')) = ' + fmt(n, 2) + ' u/m²; + ' + (S.desp.bloque * 100) + ' % desperdicio.');
    var areaJunta = n * ((B.L + B.junta) * (B.H + B.junta) - B.L * B.H);
    var volPega = area * areaJunta * (B.pegaCm / 100);
    mortero(acc, S, volPega, 'Mortero de pega (' + fmt(areaJunta, 3) + ' m² de junta por m² de muro × ' + B.pegaCm + ' cm de pega efectiva)');
    var nV = 0, lenV = 0, lenH = 0;
    var sepV = num(inp.sepV), sepH = num(inp.sepH);
    if (sepV > 0 && largo > 0) {
      nV = up(largo / sepV) + 1;
      lenV = nV * (alto + S.anclajeV);
      acero(acc, S, lenV, inp.diamV, 'Refuerzo vertical: ' + nV + ' varillas × (' + fmt(alto, 2) + ' + ' + S.anclajeV + ' m de anclaje)');
    }
    if (sepH > 0 && alto > 0) {
      var nH = Math.floor(alto / sepH + 1e-9);
      lenH = nH * largo;
      acero(acc, S, lenH, inp.diamH, 'Refuerzo horizontal: ' + nH + ' hiladas × ' + fmt(largo, 2) + ' m');
    }
    if (inp.relleno && nV > 0) {
      var vCel = nV * alto * (B.celdaCm2 / 10000);
      hormigon(acc, S, vCel, '1:2:3', 'Relleno de ' + nV + ' celdas (' + B.celdaCm2 + ' cm² por celda × ' + fmt(alto, 2) + ' m)');
      acc.assume('Relleno de celdas con hormigón 1:2:3 en las celdas con refuerzo vertical.');
    }
    acc.assume('Área de celda y ancho efectivo de pega son valores de referencia editables en Ajustes (' + B.celdaCm2 + ' cm² y ' + B.pegaCm + ' cm para bloque de ' + B.nombre + ').');
    return acc.result();
  };

  M.hormigon = function (inp, S) {
    var acc = new Acc();
    var vol = inp.modo === 'dim' ? num(inp.largo) * num(inp.ancho) * num(inp.espesor) : num(inp.volumen);
    hormigon(acc, S, vol, inp.dosif, 'Hormigón');
    return acc.result();
  };

  M.zapata = function (inp, S) {
    var acc = new Acc();
    var L = num(inp.largo), a = num(inp.ancho), e = num(inp.espesor), r = S.recubrimiento.zapata;
    hormigon(acc, S, L * a * e, inp.dosif, 'Hormigón de zapata (' + fmt(L, 2) + ' × ' + fmt(a, 2) + ' × ' + fmt(e, 2) + ' m)');
    var nL = Math.round(num(inp.nLong)), sT = num(inp.sepTrans);
    if (nL > 0) acero(acc, S, nL * Math.max(0, L - 2 * r), inp.diamLong, 'Acero longitudinal: ' + nL + ' varillas × (' + fmt(L, 2) + ' − 2 × ' + r + ')');
    if (sT > 0) {
      var nT = Math.floor(Math.max(0, L - 2 * r) / sT + 1e-9) + 1;
      acero(acc, S, nT * Math.max(0, a - 2 * r), inp.diamTrans, 'Acero transversal: ' + nT + ' varillas @ ' + sT + ' m × (' + fmt(a, 2) + ' − 2 × ' + r + ')');
    }
    acc.assume('Recubrimiento de zapata ' + r * 100 + ' cm (contacto con el suelo). Editable en Ajustes.');
    return acc.result();
  };

  function elementoLineal(inp, S, tipo) {
    var acc = new Acc();
    var b = num(inp.b), h = num(inp.h), L = num(inp.altura), c = Math.max(1, Math.round(num(inp.cantidad) || 1));
    var r = S.recubrimiento[tipo];
    hormigon(acc, S, b * h * L * c, inp.dosif, (tipo === 'columna' ? 'Hormigón de columna' : 'Hormigón de viga') + ' (' + c + ' × ' + fmt(b, 2) + ' × ' + fmt(h, 2) + ' × ' + fmt(L, 2) + ' m)');
    var nV = Math.round(num(inp.nVar));
    var arranque = tipo === 'columna' ? S.arranqueCol : 0;
    if (nV > 0) acero(acc, S, c * nV * (L + arranque), inp.diamVar, 'Acero longitudinal: ' + c + ' × ' + nV + ' varillas × (' + fmt(L, 2) + ' + ' + arranque + ' m)');
    var sE = num(inp.sepEst);
    if (sE > 0) {
      var nE = up(L / sE) + 1;
      var per = 2 * (Math.max(0, b - 2 * r) + Math.max(0, h - 2 * r)) + 2 * S.ganchoEstribo;
      acero(acc, S, c * nE * per, inp.diamEst, 'Estribos: ' + c + ' × ' + nE + ' @ ' + sE + ' m × ' + fmt(per, 2) + ' m (perímetro con recubrimiento ' + r * 100 + ' cm + 2 ganchos de ' + S.ganchoEstribo * 100 + ' cm)');
    }
    acc.assume('Recubrimiento ' + r * 100 + ' cm y gancho de estribo ' + S.ganchoEstribo * 100 + ' cm: valores editables en Ajustes.');
    return acc.result();
  }
  M.columna = function (inp, S) { return elementoLineal(inp, S, 'columna'); };
  M.viga = function (inp, S) { return elementoLineal(inp, S, 'viga'); };

  M.losa = function (inp, S) {
    var acc = new Acc();
    var L = num(inp.largo), a = num(inp.ancho), e = num(inp.espesor), s = num(inp.sep), capas = num(inp.capas) === 2 ? 2 : 1;
    var r = S.recubrimiento.losa;
    hormigon(acc, S, L * a * e, inp.dosif, 'Hormigón de losa (' + fmt(L, 2) + ' × ' + fmt(a, 2) + ' × ' + fmt(e, 2) + ' m)');
    if (s > 0) {
      var nX = Math.floor(Math.max(0, a - 2 * r) / s + 1e-9) + 1;
      var nY = Math.floor(Math.max(0, L - 2 * r) / s + 1e-9) + 1;
      var total = capas * (nX * Math.max(0, L - 2 * r) + nY * Math.max(0, a - 2 * r));
      acero(acc, S, total, inp.diam, 'Malla: ' + capas + ' capa(s) × (' + nX + ' varillas de ' + fmt(L - 2 * r, 2) + ' m + ' + nY + ' varillas de ' + fmt(a - 2 * r, 2) + ' m), separación ' + s + ' m');
    }
    acc.assume('Recubrimiento de losa ' + r * 100 + ' cm. No incluye viguetas, vigas ni encofrado.');
    return acc.result();
  };

  M.pintura = function (inp, S) {
    var acc = new Acc();
    var area = Math.max(0, num(inp.largo) * num(inp.alto) - num(inp.aberturas)) + num(inp.techo);
    var manos = Math.max(1, Math.round(num(inp.manos) || S.pintura.manosDef));
    acc.add('pin', 'Pintura (' + manos + ' manos)', 'gal', area * manos * (1 + S.desp.pintura) / S.pintura.rend, 'ceil');
    if (inp.sellador) acc.add('sel', 'Sellador / primer (1 mano)', 'gal', area * (1 + S.desp.pintura) / S.pintura.selladorRend, 'ceil');
    acc.note('Área a pintar = ' + fmt(area, 2) + ' m² (muros netos + techo).');
    acc.note('Pintura = área × manos × (1 + ' + S.desp.pintura * 100 + ' %) ÷ ' + S.pintura.rend + ' m²/gal.');
    acc.assume('Rendimiento por galón de referencia: ajustar en Ajustes a la ficha técnica del fabricante.');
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
    acc.note('Área = ' + fmt(area, 2) + ' m² + ' + d * 100 + ' % de desperdicio por cortes = ' + fmt(areaD, 2) + ' m².');
    acc.note('Pegatodo, derretido, separadores y estopa con los coeficientes por m² del análisis P27.');
    return acc.result();
  };

  root.Calc = { M: M, DEFAULTS: DEFAULTS, settings: settings, REBAR: REBAR, QQ_KG: QQ_KG, GAL_L: GAL_L, num: num, fmt: fmt, merge: merge, clone: clone };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Calc;
})(typeof window !== 'undefined' ? window : globalThis);

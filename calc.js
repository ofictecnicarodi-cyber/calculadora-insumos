/* Motor de cálculo de insumos. Funciones puras, sin dependencias del navegador. */
(function (root) {
  'use strict';
  var QQ_KG = 45.359237;        // 1 qq = 100 lb
  var GAL_L = 3.785411784;      // 1 gal EE. UU. en litros
  var VARILLA_M = 9.144;        // varilla comercial de 30 pies
  // Masa lineal nominal de varilla corrugada (ASTM A615), kg/m
  var REBAR = { '3/8': 0.560, '1/2': 0.994, '5/8': 1.552, '3/4': 2.235, '1': 3.973 };
  var DB = { '3/8': 0.00953, '1/2': 0.0127, '5/8': 0.01588, '3/4': 0.01905, '1': 0.0254 }; // diámetro nominal (m)
  // Factores de esponjamiento (volumen suelto / volumen en banco), tabla de coeficientes de abundamiento
  var ESPONJ = { arena: 1.11, tierra: 1.25, arcilla: 1.43, roca: 1.50 };


  // Perfiles tubulares de acero en piezas de 20' (6.096 m). Medidas, espesor, código y precio con ITBIS: web de Ochoa (10/12/2026).
  // Peso calculado con la sección del tubo (esquinas vivas) y acero de 7,850 kg/m³.
  var PIEZA_M = 6.096;
  var PERFILES = {};
  [
    ['g34x34-12', 'cuadrado', 'galvanizado', '3/4×3/4', 0.75, 0.75, 1.2, '04-67-0043', 306.63],
    ['g1x1-12', 'cuadrado', 'galvanizado', '1×1', 1, 1, 1.2, '04-67-0044', 415.76],
    ['g1x1-16', 'cuadrado', 'galvanizado', '1×1', 1, 1, 1.6, '04-67-1557', 528.94],
    ['g114-15', 'cuadrado', 'galvanizado', '1¼×1¼', 1.25, 1.25, 1.5, '04-67-2749', 669.69],
    ['g112-12', 'cuadrado', 'galvanizado', '1½×1½', 1.5, 1.5, 1.2, '04-67-0045', 634.00],
    ['g112-16', 'cuadrado', 'galvanizado', '1½×1½', 1.5, 1.5, 1.6, '04-67-0046', 810.49],
    ['g2x2-16', 'cuadrado', 'galvanizado', '2×2', 2, 2, 1.6, '04-67-0047', 1092.08],
    ['g3x3-15', 'cuadrado', 'galvanizado', '3×3', 3, 3, 1.5, '04-67-2419', 1655.98],
    ['g4x4-15', 'cuadrado', 'galvanizado', '4×4', 4, 4, 1.5, '04-67-2418', 2144.83],
    ['g34x112-12', 'rectangular', 'galvanizado', '¾×1½', 0.75, 1.5, 1.2, '04-67-0036', 470.75],
    ['g34x112-15', 'rectangular', 'galvanizado', '¾×1½', 0.75, 1.5, 1.5, '04-67-0037', 599.74],
    ['g1x2-12', 'rectangular', 'galvanizado', '1×2', 1, 2, 1.2, '04-67-0038', 633.71],
    ['g1x2-16', 'rectangular', 'galvanizado', '1×2', 1, 2, 1.6, '04-67-0039', 810.49],
    ['g112x3-16', 'rectangular', 'galvanizado', '1½×3', 1.5, 3, 1.6, '04-67-0040', 1233.45],
    ['g2x3-16', 'rectangular', 'galvanizado', '2×3', 2, 3, 1.6, '04-67-0042', 1374.24],
    ['g2x4-16', 'rectangular', 'galvanizado', '2×4', 2, 4, 1.6, '04-67-0041', 1655.54],
    ['n34x34-12', 'cuadrado', 'negro', '3/4×3/4', 0.75, 0.75, 1.2, '04-67-0061', 262.29],
    ['n34x34-16', 'cuadrado', 'negro', '3/4×3/4', 0.75, 0.75, 1.6, '04-67-1177', 309.92],
    ['n1x1-12', 'cuadrado', 'negro', '1×1', 1, 1, 1.2, '04-67-0066', 355.58],
    ['n114-12', 'cuadrado', 'negro', '1¼×1¼', 1.25, 1.25, 1.2, '04-67-0070', 448.00],
    ['n114-16', 'cuadrado', 'negro', '1¼×1¼', 1.25, 1.25, 1.6, '04-67-0071', 538.41],
    ['n112-12', 'cuadrado', 'negro', '1½×1½', 1.5, 1.5, 1.2, '04-67-0059', 542.09],
    ['n112-16', 'cuadrado', 'negro', '1½×1½', 1.5, 1.5, 1.6, '04-67-0058', 625.07],
    ['n2x2-16', 'cuadrado', 'negro', '2×2', 2, 2, 1.6, '04-67-0065', 841.88],
    ['n3x3-16', 'cuadrado', 'negro', '3×3', 3, 3, 1.6, '04-67-0062', 1280.38],
    ['n34x112-12', 'rectangular', 'negro', '¾×1½', 0.75, 1.5, 1.2, '04-67-0049', 402.51],
    ['n34x112-16', 'rectangular', 'negro', '¾×1½', 0.75, 1.5, 1.6, '04-67-0035', 463.27],
    ['n1x2-12', 'rectangular', 'negro', '1×2', 1, 2, 1.2, '04-67-0060', 542.15],
    ['n1x2-16', 'rectangular', 'negro', '1×2', 1, 2, 1.6, '04-67-0063', 625.07],
    ['n112x3-16', 'rectangular', 'negro', '1½×3', 1.5, 3, 1.6, '04-67-0056', 950.71],
    ['n2x3-16', 'rectangular', 'negro', '2×3', 2, 3, 1.6, '04-67-0064', 1065.30],
    ['n2x4-16', 'rectangular', 'negro', '2×4', 2, 4, 1.6, '04-67-0057', 1298.24]
  ].forEach(function (r) {
    var b = r[4] * 0.0254, h = r[5] * 0.0254, t = r[6] / 1000, area = 2 * t * (b + h) - 4 * t * t;
    PERFILES[r[0]] = { n: 'Perfil ' + r[1] + ' ' + r[2] + ' ' + r[3] + '" de ' + r[6] + ' mm (pieza de 20\')', galv: r[2] === 'galvanizado', kgm: area * 7850, cod: r[7], p: r[8] };
  });
  // Tola negra para placas base: precio por libra = precio de la plancha ÷ su peso (web de Ochoa, 10/12/2026).
  var TOLAS = {
    '1/8': { t: 0.125, cod: '04-71-0010', p: 4166.97, lb: 163.2, d: '1/8" × 4\' × 8\'' },
    '3/16': { t: 0.1875, cod: '04-71-0015', p: 6054.57, lb: 244.8, d: '3/16" × 4\' × 8\'' },
    '1/4': { t: 0.25, cod: '04-71-0034', p: 16600.26, lb: 612, d: '1/4" × 6\' × 10\'' },
    '3/8': { t: 0.375, cod: '04-71-0029', p: 12821.44, lb: 489.6, d: '3/8" × 4\' × 8\'' },
    '1/2': { t: 0.5, cod: '04-71-0036', p: 23490.81, lb: 652.8, d: '1/2" × 4\' × 8\'' }
  };
  Object.keys(TOLAS).forEach(function (k) { TOLAS[k].n = 'Plancha de acero (tola negra) ' + k + '" para placas base'; });
  // Tuercas y arandelas planas galvanizadas por diámetro de perno (web de Ochoa, 10/12/2026).
  var TUERCAS = { '1/2': [13.39, '02-48-0215', 18.21, '02-48-0961'], '5/8': [26.94, '02-48-0216', 37.85, '02-48-0278'], '3/4': [44.57, '02-48-0217', 53.61, '02-48-0279'], '1': [121.89, '02-48-0219', 95.65, '02-48-0281'] };

  // Tornillo espárrago (varilla roscada) de 6' para pernos de anclaje: [precio con ITBIS, código Ochoa], 10/12/2026
  var ESPARRAGOS = { '3/8': [116.61, '02-47-4240'], '1/2': [223.35, '02-47-4242'], '5/8': [352.63, '02-47-4244'], '3/4': [474.80, '02-47-4245'], '1': [1019.64, '02-47-4247'] };
  var ESP_M = 1.8288; // 6 pies
  // Correa galvanizada tipo Z 6" × 1/16" (Metaldom: espesor 1.55 mm), Ochoa 04-78-0204, RD$132.90 por pie (10/12/2026)
  var CORREA_Z = { n: 'Correa galvanizada tipo Z 6" × 1/16" (1.55 mm)', cod: '04-78-0204', p: 132.90, lbPie: 2.66 }; // 4.72 kg/m × 1.55/1.85 = 3.955 kg/m = 2.66 lb/pie
  var VERSION = '3.7';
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
    // Criterio de bloques: 'p27' = 13 u/m² del análisis AP-003 (consumo del análisis, sin recargo adicional); 'geo' = cálculo por medidas + desperdicio
    bloquesCriterio: 'p27', bloquesM2P27: 13,
    // Mortero 1:4 para empañete por m³ (subanálisis S-03 AMAU: 1.05 m³ de mezcla [1.02 m³ arena fina + 3.06 fda de cal por m³] + 9.21 fda cemento + 45.24 gal agua)
    mortero14: { cem: 9.21, arenaFina: 1.071, cal: 3.213, agua: 45.24 },
    // Consumos de mortero 1:4 (ya incluyen 30 % de desperdicio): P27 AP-014 pañete, fino de techo P27, AP-008 cantos, AP-007 mochetas
    panete: { muro: 0.0325, techo: 0.035, canto: 0.0325, mocheta: 0.0104 },
    // P27 AP-110 muro de sheetrock (2 caras), cantidades del análisis para 30.11 m²
    sheetrock: { base: 30.11, plancha: 23, tornPlancha: 3.91, paral: 19, durmiente: 7.23, esquinero: 3.02, tornEstr: 1.81, fulminantes: 0.34, cinta: 0.84, masilla: 3.62, andamio: 16 },
    // P27 AP-112 esquineros metálicos en cantos, para 43.67 ml
    esquinero: { base: 43.67, esquinero: 16, torn: 0.88, masilla: 0.88, andamio: 22 },
    // Plafón suspendido (método por cuadrícula del calculador de plafones corregido)
    plafon: { modulo: 0.6096, sepMain: 1.2192, largoMain: 3.6576, largoAng: 3.048, caida: 0.60, desp: 0.05 },
    // P27 impermeabilización de losa por m²
    imper: { rollo: 0.115, primer: 0.02, gas: 0.01 },
    // AMAU 9.02 acera de hormigón pulida e=0.10 m, por m²
    acera: { hormFactor: 1.05, fibra: 0.1, mortero: 0.002 },
    // P27 AP-125 relleno de zanja con caliche, por m³
    relleno: { caliche: 1.25, compactadorHr: 0.5 },
    anclajeV: 0.40,             // anclaje/empalme de varillas verticales: muros y pichones de zapata (m)
    arranqueCol: 0.50,          // arranque/empalme de varillas de columna (m)
    ganchoEstribo: 0.10,        // extensión de gancho por extremo del estribo (m)
    recubrimiento: { zapata: 0.075, columna: 0.04, viga: 0.04, losa: 0.025 },
    alambreLbQQ: 2.0,           // alambre de amarre #18, lb por qq de acero (P27: 0.1516 lb por 0.0765 qq)
    pintura: { criterio: 'p27', rend: 28, selladorRend: 35, manosDef: 2,  // rend: m² por galón y por mano (calibrado con ConstruApp)
      p27: { mano1: 0.04609, manos2: 0.084, masilla: 0.03137, primer: 0.084 } }, // gal/m²: AP-079, AP-015, masilla AP-015, primer AP-023
    // Pescozón 10.01 (estructura de techo): 32,049.3 lb de perfiles con 763.123 lb de electrodos, 28 gl de anticorrosivo,
    // 600 tornillos autoperforantes, 363.98 h de motosoldadora y 34.52 h de camión grúa.
    metal: { baseLb: 32049.3, electrodo: 763.123, pintura: 28, tornillos: 600, soldadoraHr: 363.9831912, gruaHr: 34.52304141 },
    // Pescozón 10.03 (columnas de tubo HG 6" SCH-40): peso = 154.017 m × 28.26 kg/m (ASTM A53) + 24 placas 12"×12"×1/2" (20.42 lb) = 10,085.65 lb
    metal3: { baseLb: 10085.65, electrodo: 90, pintura: 8, esmalte: 6, thinner: 2, soldadoraHr: 28.09599772, gruaHr: 7.023999429 },
    // Pescozón 10.02 (cubierta de aluzinc), consumos por m² de techo; soporte de canal = 0.144847 ud por 0.0965644 ml de canal (1.5 ud/ml).
    // AMAU 27.02 bajante pluvial de 4": por bajante 0.5 tubo de 20', 2 codos, 3 abrazaderas, 0.05 de cemento PVC y 0.13 gl de pintura epóxica.
    aluzinc: { lamina: 1.08152, tornillos: 7, sellador: 0.0289693, remache: 0.00482822, soporteCanal: 1.5, andamio: 0.6564403989,
      bajante: { tubo: 0.5, codo: 2, abrazadera: 3, cemento: 0.05, pintura: 0.13 } },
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
  function Acc() { this.m = {}; this.order = []; this.detalle = []; this.supuestos = []; this.md = {}; this.mdOrd = []; }
  // Metrado / cubicación de la obra (cantidad de trabajo, no de material)
  Acc.prototype.med = function (key, nombre, und, cant, calc) {
    if (!(cant > 0)) return;
    if (!this.md[key]) { this.md[key] = { nombre: nombre, und: und, cant: 0, calc: [] }; this.mdOrd.push(key); }
    this.md[key].cant += cant; if (calc) this.md[key].calc.push(calc);
  };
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
      metrado: this.mdOrd.map(function (k, i) { return [k, i]; }).sort(function (x, y) { var p = function (k) { return k === 'hor' ? 5 : (k === 'enc' || k === 'enb') ? 6 : k === 'kgN' ? 8 : /^ml\d/.test(k) ? 7 : 0; }; return p(x[0]) - p(y[0]) || x[1] - y[1]; }).map(function (z) { return z[0]; }).map(function (k) { var r = self.md[k]; return { nombre: r.nombre, und: r.und, cant: r.cant, calc: r.calc.join(' + ') }; }),
      detalle: this.detalle, supuestos: this.supuestos
    };
  };
  function merge2(a, b) { return a.concat(b); }

  /* ---- hormigón y mortero por tabla de coeficientes por m³ ---- */
  function hormigon(acc, S, vol, key, etiqueta, desp, metodo) {
    var d = S.dosif[key] || S.dosif[S.dosifSel];
    var dp = (desp === undefined || desp === null || desp === '') ? S.desp.concreto : desp;
    var v = vol * (1 + dp);
    acc.med('hor', 'Hormigón ' + d.nombre + ' (volumen neto)', 'm³', vol, etiqueta ? etiqueta.replace(/^Hormigón( de)? ?/, '') : '');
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
    acc.med('ml' + diam, 'Acero Ø ' + diam + '" (longitud neta)', 'ml', largoM);
    acc.med('kgN', 'Acero de refuerzo (peso neto, sin desperdicio)', 'kg', largoM * REBAR[diam]);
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
    acc.note('Área neta de muro = ' + fmt(largo, 2) + ' × ' + fmt(alto, 2) + ' − ' + fmt(ab, 2) + ' = ' + fmt(area, 2) + ' m².');
    acc.med('mur', 'Muro de bloques ' + B.nombre + ' (área neta)', 'm²', area, fmt(largo, 2) + ' × ' + fmt(alto, 2) + (ab > 0 ? ' − ' + fmt(ab, 2) + ' de aberturas' : ''));
    acc.med('mul', 'Longitud de muro de bloques', 'ml', largo);
    if (ab > 0) acc.med('abe', 'Aberturas descontadas', 'm²', ab);
    if (S.bloquesCriterio === 'p27') {
      acc.add('blo', 'Bloques de hormigón ' + B.nombre, 'u', area * S.bloquesM2P27, 'ceil');
      acc.note('Bloques = ' + fmt(area, 2) + ' m² × ' + S.bloquesM2P27 + ' u/m² (consumo del análisis P27 AP-003; no se suma otro desperdicio).');
    } else {
      acc.add('blo', 'Bloques de hormigón ' + B.nombre, 'u', area * n * (1 + S.desp.bloque), 'ceil');
      acc.note('Bloques por m² = 1 ÷ ((' + B.L + ' + ' + B.junta + ') × (' + B.H + ' + ' + B.junta + ')) = ' + fmt(n, 2) + ' u/m²; + ' + fmt(S.desp.bloque * 100, 0) + ' % desperdicio.');
    }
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
    if (inp.modo === 'dim') acc.med('ar', 'Área en planta', 'm²', num(inp.largo) * num(inp.ancho));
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
    acc.med('zml', 'Zapata de muro (longitud)', 'ml', L);
    acc.med('enc', 'Encofrado lateral (2 caras)', 'm²', 2 * L * e, '2 × ' + fmt(L, 2) + ' × ' + fmt(e, 2));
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
    acc.med('zu', 'Zapata de columna ' + fmt(X, 2) + ' × ' + fmt(Y, 2) + ' m', 'ud', X * Y * e > 0 ? 1 : 0);
    acc.med('enc', 'Encofrado lateral (perímetro × espesor)', 'm²', 2 * (X + Y) * e, '2 × (' + fmt(X, 2) + ' + ' + fmt(Y, 2) + ') × ' + fmt(e, 2));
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
    acc.med('ud', (tipo === 'columna' ? 'Columnas' : 'Vigas') + ' ' + fmt(b * 100, 0) + ' × ' + fmt(h * 100, 0) + ' cm', 'ud', b * h * L > 0 ? c : 0);
    acc.med('mlE', 'Longitud de ' + (tipo === 'columna' ? 'columnas' : 'vigas'), 'ml', c * L, c + ' × ' + fmt(L, 2));
    var encA = tipo === 'columna' ? 2 * (b + h) * L * c : (b + 2 * h) * L * c;
    acc.med('enc', 'Encofrado (' + (tipo === 'columna' ? '4 caras' : 'fondo + 2 laterales') + ')', 'm²', encA, tipo === 'columna' ? '2 × (' + fmt(b, 2) + ' + ' + fmt(h, 2) + ') × ' + fmt(L, 2) + ' × ' + c : '(' + fmt(b, 2) + ' + 2 × ' + fmt(h, 2) + ') × ' + fmt(L, 2) + ' × ' + c);
    var nV = Math.round(num(inp.nVar)), arranque = tipo === 'columna' ? S.arranqueCol : 0;
    if (nV > 0) acero(acc, S, c * nV * (L + arranque), inp.diamVar, 'Acero longitudinal: ' + c + ' × ' + nV + ' varillas × (' + fmt(L, 2) + ' + ' + arranque + ' m)');
    var sE = num(inp.sepEst);
    if (sE > 0) {
      var nE = up(L / sE) + 1;
      var per = 2 * (Math.max(0, b - 2 * r) + Math.max(0, h - 2 * r)) + 2 * S.ganchoEstribo;
      var extMin = Math.max(6 * DB[inp.diamEst], 0.075);
      if (S.ganchoEstribo < extMin) acc.assume('ACI 318-19 (tabla 25.3.2): el gancho de 135° del estribo Ø ' + inp.diamEst + '" pide una extensión recta mínima de ' + fmt(extMin * 100, 1) + ' cm más el doblez; el valor de Ajustes (' + S.ganchoEstribo * 100 + ' cm por extremo) puede quedar corto.');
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
    acc.med('la', 'Losa (área)', 'm²', L * a, fmt(L, 2) + ' × ' + fmt(a, 2));
    acc.med('enc', 'Encofrado de fondo', 'm²', L * a);
    acc.med('enb', 'Encofrado de borde (perímetro × espesor)', 'm²', 2 * (L + a) * e, '2 × (' + fmt(L, 2) + ' + ' + fmt(a, 2) + ') × ' + fmt(e, 2));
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
    var P = S.pintura, crit = inp.criterio || P.criterio;
    acc.note('Área a pintar = ' + fmt(area, 2) + ' m² (muros netos + techo).');
    if (crit === 'p27') {
      var k = manos === 1 ? P.p27.mano1 : P.p27.manos2 * manos / 2;
      acc.add('pin', 'Pintura acrílica', 'gal', area * k, 'ceil');
      acc.note('Pintura = ' + fmt(area, 2) + ' m² × ' + fmt(k, 5) + ' gal/m² (' + (manos === 1 ? 'AP-079, 1 mano' : 'AP-015: 0.084 gal/m² por 2 manos') + ').');
      if (inp.masilla !== false) { acc.add('mas', 'Masilla', 'gal', area * P.p27.masilla, 'ceil'); acc.note('Masilla = área × ' + P.p27.masilla + ' gal/m² (AP-015).'); }
      if (inp.sellador) { acc.add('sel', 'Pintura primer (1 mano)', 'gal', area * P.p27.primer, 'ceil'); acc.note('Primer = área × ' + P.p27.primer + ' gal/m² (AP-023).'); }
      acc.assume('Consumos del análisis P27 (AP-015, AP-079, AP-023); el 5 % de material gastable del análisis es un monto, no galones.');
      acc.note('Contraste web: las fichas de pintura acrílica indican unos 30 m² por galón y por mano; el P27 equivale a ' + fmt(2 / P.p27.manos2, 1) + ' m²/gal por mano (más conservador, incluye desperdicio).');
    } else {
      acc.add('pin', 'Pintura acrílica', 'gal', area * manos * (1 + S.desp.pintura) / P.rend, 'ceil');
      if (inp.sellador) acc.add('sel', 'Sellador / primer (1 mano)', 'gal', area * (1 + S.desp.pintura) / P.selladorRend, 'ceil');
      acc.note('Pintura = área × manos × (1 + ' + fmt(S.desp.pintura * 100, 0) + ' %) ÷ ' + P.rend + ' m²/gal.');
      acc.assume('Criterio ConstruApp: ' + P.rend + ' m² por galón y por mano (calibrado con un caso de ConstruApp con 10 % de desperdicio).');
    }
    acc.med('pm', 'Pintura de muros (área neta)', 'm²', areaM, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.alto), 2) + (num(inp.aberturas) > 0 ? ' − ' + fmt(num(inp.aberturas), 2) : ''));
    acc.med('pt', 'Pintura de techo', 'm²', num(inp.techo));
    acc.med('apl', 'Total a pintar (' + manos + ' mano' + (manos > 1 ? 's' : '') + ')', 'm²', area);
    if (inp.andamio) acc.add('and', 'Andamios y góndolas', 'm²', area);
    return acc.result();
  };

  M.ceramica = function (inp, S) {
    var acc = new Acc();
    var area = num(inp.largo) * num(inp.ancho);
    var dims = String(inp.pieza || '40').split('x'), pa = num(dims[0]) / 100, pb = num(dims[1] || dims[0]) / 100;
    var C = S.ceramica, d = S.desp.ceramica, m2c = num(inp.m2Caja) || C.m2Caja;
    var areaD = area * (1 + d);
    acc.med('cer', 'Cerámica ' + Math.round(num(dims[0])) + ' × ' + Math.round(num(dims[1] || dims[0])) + ' cm (área neta)', 'm²', area, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.ancho), 2));
    var nom = Math.round(pa * 100) + ' × ' + Math.round(pb * 100) + ' cm';
    acc.add('cer', 'Piezas de cerámica ' + nom, 'u', areaD / (pa * pb), 'ceil');
    acc.add('caj', 'Cajas de cerámica ' + nom + ' (' + m2c + ' m²/caja)', 'caja', areaD / m2c, 'ceil');
    var zml = num(inp.zocalo), zh = num(inp.zocaloAlto) / 100;
    if (zml > 0 && zh > 0) {
      acc.med('zoc', 'Zócalo de ' + fmt(zh * 100, 0) + ' cm', 'ml', zml);
      var tiras = Math.max(1, Math.floor(Math.max(pa, pb) / zh + 1e-9)), largoT = Math.min(pa, pb);
      var piezasZ = zml * (1 + d) / (tiras * largoT);
      acc.add('zoc', 'Piezas para zócalo (cortadas de ' + nom + ')', 'u', piezasZ, 'ceil');
      acc.note('Zócalo: ' + fmt(zml, 2) + ' ml + ' + fmt(d * 100, 0) + ' % ÷ (' + tiras + ' tiras de ' + fmt(zh * 100, 0) + ' cm por pieza × ' + fmt(largoT, 2) + ' m) = ' + fmt(piezasZ, 1) + ' piezas.');
      acc.assume('Zócalo cortado de la misma pieza (tiras a lo largo del lado mayor); pega del zócalo con los coeficientes por m² de AP-011 aplicados a su área (derivado, por confirmar).');
      area += zml * zh;
    }
    acc.add('peg', 'Pegatodo', 'fda', area * C.pegatodo, 'ceil');
    acc.add('der', 'Derretido (fragua)', 'fda', area * C.derretido, 'ceil');
    acc.add('sep', 'Separadores', 'fda', area * C.separadores, 'ceil');
    acc.add('est', 'Estopa', 'lb', area * C.estopa);
    acc.note('Área = ' + fmt(area, 2) + ' m² + ' + fmt(d * 100, 0) + ' % de desperdicio por cortes = ' + fmt(areaD, 2) + ' m².');
    acc.note('Pegatodo 0.25 fda, derretido 0.09 fda, separadores 0.35 fda y estopa 0.03 lb por m²: análisis P27 AP-011 (verificado contra la base).');
    acc.assume('Cajas: m² por caja según el producto (dato de la caja); en AMAU 12.30 el pegatodo es 0.14 fda/m², aquí se usa el P27.');
    acc.note('Contraste web (fichas Sika): el adhesivo cerámico consume de 3 a 5.4 kg/m² con llana de 6 a 10 mm. El 0.25 fda/m² del P27 (≈ 5.7 kg/m² en funda de 50 lb) corresponde a llana de 10 mm o piezas grandes.');
    return acc.result();
  };


  /* ---- mortero 1:4 para empañete (subanálisis S-03 AMAU) ---- */
  function mortero14(acc, S, vol, etiqueta) {
    var M = S.mortero14;
    acc.add('cem', 'Cemento gris', 'fda', vol * M.cem, 'ceil');
    acc.add('arf', 'Arena fina', 'm³', vol * M.arenaFina);
    acc.add('cal', 'Cal hidratada (50 lb)', 'fda', vol * M.cal, 'ceil');
    acc.add('agu', 'Agua', 'gal', vol * M.agua);
    acc.note((etiqueta || 'Mortero 1:4') + ': ' + fmt(vol, 4) + ' m³ × (' + M.cem + ' fda cemento, ' + M.arenaFina + ' m³ arena fina, ' + M.cal + ' fda cal, ' + M.agua + ' gal agua por m³; subanálisis S-03 AMAU).');
  }

  M.panete = function (inp, S) {
    var acc = new Acc(), P = S.panete;
    var caras = num(inp.caras) === 2 ? 2 : 1;
    var aM = Math.max(0, num(inp.largo) * num(inp.alto) - num(inp.aberturas)) * caras;
    var aT = num(inp.techo), cant = num(inp.cantos), moch = num(inp.mochetas);
    var vol = aM * P.muro + aT * P.techo + cant * P.canto + moch * P.mocheta;
    if (aM > 0) acc.note('Pañete de muro: ' + fmt(aM, 2) + ' m² (' + caras + ' cara' + (caras > 1 ? 's' : '') + ') × ' + P.muro + ' m³/m² (P27 AP-014) = ' + fmt(aM * P.muro, 4) + ' m³.');
    if (aT > 0) acc.note('Fino de techo: ' + fmt(aT, 2) + ' m² × ' + P.techo + ' m³/m² (P27) = ' + fmt(aT * P.techo, 4) + ' m³.');
    if (cant > 0) acc.note('Cantos: ' + fmt(cant, 2) + ' ml × ' + P.canto + ' m³/ml (P27 AP-008) = ' + fmt(cant * P.canto, 4) + ' m³.');
    if (moch > 0) acc.note('Mochetas: ' + fmt(moch, 2) + ' ml × ' + P.mocheta + ' m³/ml (P27 AP-007) = ' + fmt(moch * P.mocheta, 4) + ' m³.');
    if (vol > 0) mortero14(acc, S, vol, 'Mortero 1:4 total');
    acc.med('pan', 'Pañete de muros', 'm²', aM);
    acc.med('fin', 'Fino de techo', 'm²', aT);
    acc.med('can', 'Cantos', 'ml', cant);
    acc.med('moc', 'Mochetas', 'ml', moch);
    if (inp.andamio) acc.add('and', 'Andamios', 'm²', aM + aT + (cant > 0 ? cant * 1 : 0));
    acc.assume('Consumos de mortero del P27; ya incluyen 30 % de desperdicio, no se suma otro.');
    acc.assume('En AMAU 10.26 los cantos consumen 0.0025 m³/ml (P27 AP-008 usa 0.0325): editable en Ajustes.');
    return acc.result();
  };

  M.sheetrock = function (inp, S) {
    var acc = new Acc(), R = S.sheetrock, E = S.esquinero;
    var area = Math.max(0, num(inp.largo) * num(inp.alto) - num(inp.aberturas));
    var caras = num(inp.caras) === 1 ? 1 : 2, fc = caras === 2 ? 1 : 0.5, b = R.base;
    var tipo = inp.plancha === 'dens' ? 'DensGlass 1/2" 4\'x8\'' : (inp.plancha === 'mr' ? 'Sheetrock resistente a humedad 1/2" 4\'x8\'' : 'Sheetrock 1/2" 4\'x8\'');
    acc.add('pla', 'Planchas ' + tipo, 'u', area * R.plancha / b * fc, 'ceil');
    acc.add('tpl', 'Tornillos para plancha', 'lb', area * R.tornPlancha / b * fc);
    acc.add('par', 'Paral metálico 2 1/2" cal. 25 (10\')', 'u', area * R.paral / b, 'ceil');
    acc.add('dur', 'Durmiente (canal) 2 1/2" cal. 25 (10\')', 'u', area * R.durmiente / b, 'ceil');
    acc.add('tes', 'Tornillos de estructura', 'lb', area * R.tornEstr / b);
    acc.add('ful', 'Fulminantes (caja de 100)', 'caja', area * R.fulminantes / b, 'ceil');
    acc.add('cin', 'Cinta de fibra de vidrio (rollo)', 'rollo', area * R.cinta / b * fc, 'ceil');
    acc.add('msl', 'Masilla lista para usar (cubo)', 'cubo', area * R.masilla / b * fc, 'ceil');
    acc.add('esq', 'Esquinero metálico (10\')', 'u', area * R.esquinero / b, 'ceil');
    var ml = num(inp.esquineros);
    if (ml > 0) {
      acc.add('esq', 'Esquinero metálico (10\')', 'u', ml * E.esquinero / E.base, 'ceil');
      acc.add('tpl', 'Tornillos para plancha', 'lb', ml * E.torn / E.base);
      acc.add('msl', 'Masilla lista para usar (cubo)', 'cubo', ml * E.masilla / E.base, 'ceil');
      acc.note('Esquineros adicionales en cantos: ' + fmt(ml, 2) + ' ml con los consumos de AP-112 (16 esquineros, 0.88 lb de tornillos y 0.88 cubos de masilla por 43.67 ml).');
    }
    if (inp.andamio) acc.add('and', 'Andamio', 'm²', area * R.andamio / b + (ml > 0 ? ml * E.andamio / E.base : 0));
    acc.med('mur', 'Muro de ' + tipo.split(' 1/2')[0].toLowerCase() + ', ' + caras + ' cara' + (caras > 1 ? 's' : '') + ' (área neta)', 'm²', area, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.alto), 2) + (num(inp.aberturas) > 0 ? ' − ' + fmt(num(inp.aberturas), 2) : ''));
    acc.med('mul', 'Longitud de muro liviano', 'ml', num(inp.largo));
    acc.med('esq', 'Cantos con esquinero', 'ml', ml);
    acc.note('Área neta = ' + fmt(area, 2) + ' m². Consumos por m² = cantidades del análisis P27 AP-110 (muro de sheetrock 2 caras) ÷ ' + b + ' m².');
    acc.note('Contraste con USG (web): por cada 1,000 pie² de plancha, 1,250 tornillos, unos 370 pie de cinta y unos 9 a 10 gal de masilla premezclada. La cinta del AP-110 coincide; la masilla del AP-110 es mayor (incluye 2 manos de masillado).');
    if (caras === 1) acc.assume('Muro de 1 cara: estructura completa y la mitad de planchas, tornillos de plancha, cinta y masilla de AP-110 (derivado, por confirmar).');
    if (inp.plancha === 'dens' || inp.plancha === 'mr') acc.assume('Se usan los mismos consumos de AP-110 para la plancha elegida (misma medida 4\'×8\').');
    return acc.result();
  };

  M.plafon = function (inp, S) {
    var acc = new Acc(), P = S.plafon;
    var a = num(inp.largo), b = num(inp.ancho), L = Math.max(a, b), W = Math.min(a, b);
    var tipo = inp.tipo === '2x4' ? '2x4' : '2x2', m = P.modulo, d = num(inp.desp) >= 0 && inp.desp !== '' && inp.desp !== undefined ? num(inp.desp) : P.desp;
    if (!(L > 0 && W > 0)) return acc.result();
    var n, ct4, ct2;
    if (tipo === '2x2') { n = up(L / m) * up(W / m); ct4 = n / 2; ct2 = n / 2; }
    else { n = Math.min(up(L / m) * up(W / (2 * m)), up(L / (2 * m)) * up(W / m)); ct4 = n; ct2 = 0; }
    var lineas = up(W / P.sepMain), main = lineas * L / P.largoMain;
    var colg = lineas * (up(L / P.sepMain) + 1), per = 2 * (L + W);
    acc.add('plf', 'Plafones ' + tipo, 'u', n * (1 + d), 'ceil');
    acc.add('mai', 'Main Tee 12\'', 'u', main * (1 + d), 'ceil');
    acc.add('c4', 'Cross Tee 4\'', 'u', ct4 * (1 + d), 'ceil');
    acc.add('c2', 'Cross Tee 2\'', 'u', ct2 * (1 + d), 'ceil');
    acc.add('ang', 'Angular de pared 10\'', 'u', per / P.largoAng * (1 + d), 'ceil');
    acc.add('alm', 'Alambre galvanizado calibre 12 para colgantes', 'm', colg * P.caida * (1 + d));
    acc.add('clL', 'Clavos tipo L (colgantes)', 'u', colg * (1 + d), 'ceil');
    acc.add('ful', 'Fulminantes', 'u', colg * (1 + d), 'ceil');
    acc.add('clv', 'Clavos para angular (funda)', 'funda', (per / 0.6) / 100 * (1 + d), 'ceil');
    acc.med('are', 'Plafón ' + tipo + ' (área)', 'm²', L * W, fmt(L, 2) + ' × ' + fmt(W, 2));
    acc.med('per', 'Perímetro (angular)', 'ml', per);
    acc.note('Plafones por cuadrícula completa con módulo real de ' + m + ' m' + (tipo === '2x4' ? ' × ' + fmt(2 * m, 4) + ' m (mejor orientación)' : '') + ': ' + n + ' u.');
    acc.note('Main Tee: ' + lineas + ' líneas cada ' + P.sepMain + ' m × ' + fmt(L, 2) + ' m ÷ ' + P.largoMain + ' m. Colgantes cada 4\': ' + colg + '.');
    acc.note('Alambre = colgantes × ' + P.caida + ' m (caída + amarre). Angular = perímetro ' + fmt(per, 2) + ' m ÷ ' + P.largoAng + ' m.');
    acc.note('Coincide con la instalación de Armstrong: Main Tee cada 4\' (1.22 m), Cross Tee cada 2\' (0.61 m), colgante de alambre calibre 12 galvanizado cada 4\' sobre el Main Tee, y angular fijado cada 16" a 24".');
    acc.assume('Método del calculador de plafones corregido. Por confirmar: caída del alambre (' + P.caida + ' m) y desperdicio (' + fmt(d * 100, 0) + ' %).');
    return acc.result();
  };

  M.techo = function (inp, S) {
    var acc = new Acc(), I = S.imper;
    var area = num(inp.largo) * num(inp.ancho) + num(inp.extra);
    if (inp.fino) { mortero14(acc, S, area * S.panete.techo, 'Fino de techo: ' + fmt(area, 2) + ' m² × ' + S.panete.techo + ' m³/m² (P27)'); acc.med('fin', 'Fino de techo', 'm²', area); }
    if (inp.imper) {
      acc.add('rol', 'Rollo impermeabilizante asfáltico 4 mm', 'rollo', area * I.rollo, 'ceil');
      acc.add('pri', 'Primer asfáltico (prymer negro)', 'ud', area * I.primer, 'ceil');
      acc.add('gas', 'Gas para soplete', 'ud', area * I.gas, 'ceil');
      acc.med('imp', 'Impermeabilización', 'm²', area, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.ancho), 2) + (num(inp.extra) > 0 ? ' + ' + fmt(num(inp.extra), 2) + ' extra' : ''));
      acc.note('Impermeabilización: ' + fmt(area, 2) + ' m² × (' + I.rollo + ' rollos, ' + I.primer + ' primer, ' + I.gas + ' gas por m²; análisis P27).');
    }
    if (inp.andamio) acc.add('and', 'Andamios', 'm²', area);
    acc.assume('Área extra = pretiles, muros de borde y zabaletas que se cubren. Los consumos ya traen el solape y desperdicio del análisis.');
    return acc.result();
  };


  // varillas/perfiles de 20' necesarios para n piezas de largo L (aprovecha recortes si caben varias por pieza; si L > 20' se empalma)
  function piezas(n, L) { if (!(n > 0) || !(L > 0)) return 0; if (L <= PIEZA_M) return up(n / Math.floor(PIEZA_M / L)); return up(n * L / PIEZA_M); }
  function addPerfil(acc, key, n, L, uso) {
    var P = PERFILES[key]; if (!P || !(n > 0) || !(L > 0)) return 0;
    var pz = piezas(n, L), kg = n * L * P.kgm;
    acc.add('pf' + key, P.n, 'u', pz, 'ceil');
    acc.note(uso + ': ' + fmt(n, 0) + ' × ' + fmt(L, 2) + ' m = ' + fmt(n * L, 2) + ' ml → ' + pz + ' pieza(s) de 20\'; ' + fmt(kg * 2.20462, 1) + ' lb (' + fmt(P.kgm, 2) + ' kg/m).');
    return { lb: kg * 2.20462, galv: P.galv };
  }

  M.metalica = function (inp, S) {
    var acc = new Acc(), MT = S.metal;
    var largo = num(inp.largo), ancho = num(inp.ancho), p = num(inp.pendiente) / 100, h = num(inp.altura), vol = num(inp.voladizo);
    var dos = String(inp.aguas) === '2', k = Math.sqrt(1 + p * p);
    var sep = num(inp.sepP), nP = sep > 0 ? up(largo / sep - 1e-9) + 1 : 0;
    var half = dos ? ancho / 2 + vol : ancho + 2 * vol, fald = half * k, nf = dos ? 2 : 1;
    acc.med('apr', 'Área cubierta en planta', 'm²', largo * (ancho + 2 * vol), fmt(largo, 2) + ' × ' + fmt(ancho + 2 * vol, 2));
    var lb = 0, lbNegro = 0, sum = function (r) { if (r) { lb += r.lb; if (!r.galv) lbNegro += r.lb; } };
    // columnas
    var cpp = Math.max(0, Math.round(num(inp.colPorPortico) || 2));
    if (!dos && cpp === 2) { sum(addPerfil(acc, inp.perfCol, nP, h, 'Columnas lado bajo')); sum(addPerfil(acc, inp.perfCol, nP, h + ancho * p, 'Columnas lado alto')); }
    else sum(addPerfil(acc, inp.perfCol, nP * cpp, h, 'Columnas'));
    // vigas (siguen la pendiente; incluyen el voladizo)
    var vpp = Math.max(1, Math.round(num(inp.vigPiezas) || 1));
    sum(addPerfil(acc, inp.perfViga, nP * vpp * nf, fald, 'Vigas (' + vpp + ' perfil(es) por viga, ' + nf + ' faldón(es))'));
    // correas a lo largo de la nave
    var sc = num(inp.sepCor), lineas = sc > 0 ? (up(fald / sc - 1e-9) + 1) * nf : 0;
    if (lineas > 0 && largo > 0 && inp.perfCor === 'z6') {
      var mlz = lineas * largo, pies = up(mlz / 0.3048 - 1e-9), pz6 = num(inp.pesoZ);
      acc.add('corZ', CORREA_Z.n, 'pie', pies, 'ceil');
      acc.note('Correas Z: ' + lineas + ' líneas × ' + fmt(largo, 2) + ' m = ' + fmt(mlz, 2) + ' ml = ' + pies + ' pies (se vende por pie; no incluye traslapes sobre los pórticos).');
      var pzUsado = pz6 > 0 ? pz6 : CORREA_Z.lbPie;
      sum({ lb: pies * pzUsado, galv: true });
      acc.note('Peso de la correa Z: ' + fmt(pzUsado, 2) + ' lb/pie' + (pz6 > 0 ? ' (indicado por ti).' : ' (aprobado 10/12/2026): Ternium polín Z 6½" calibre 15, 4.72 kg/m con 1.85 mm, llevado al espesor de 1.55 mm de Metaldom = 3.955 kg/m. Se tomó el peralte de 6½", del lado favorable. Si el proveedor te da el peso real, escríbelo en «Peso de la correa Z».'));
    } else if (lineas > 0 && largo > 0) { var P = PERFILES[inp.perfCor]; if (P) { var mlc = lineas * largo, pzc = up(mlc / PIEZA_M), kgc = mlc * P.kgm; acc.add('pf' + inp.perfCor, P.n, 'u', pzc, 'ceil'); acc.note('Correas: ' + lineas + ' líneas × ' + fmt(largo, 2) + ' m = ' + fmt(mlc, 2) + ' ml (empalmadas) → ' + pzc + ' pieza(s) de 20\'; ' + fmt(kgc * 2.20462, 1) + ' lb.'); sum({ lb: kgc * 2.20462, galv: P.galv }); } }
    // placas base y pernos
    var nCol = (!dos && cpp === 2) ? nP * 2 : nP * cpp, T = TOLAS[inp.espPlaca];
    if (T && nCol > 0 && num(inp.placaA) > 0 && num(inp.placaB) > 0) {
      var lbPl = nCol * num(inp.placaA) / 100 * num(inp.placaB) / 100 * T.t * 0.0254 * 7850 * 2.20462;
      acc.add('tola' + inp.espPlaca, T.n, 'lb', lbPl); lb += lbPl; lbNegro += lbPl;
      acc.note('Placas base: ' + nCol + ' × ' + num(inp.placaA) + ' × ' + num(inp.placaB) + ' cm × ' + inp.espPlaca + '" = ' + fmt(lbPl, 1) + ' lb.');
    }
    var np = Math.round(num(inp.pernos)), dp = String(inp.diamPerno), lp = num(inp.largoPerno);
    if (nCol > 0 && np > 0 && DB[dp] && lp > 0) {
      var nPer = nCol * np, lbPe = nPer * lp * Math.PI * DB[dp] * DB[dp] / 4 * 7850 * 2.20462, ES = ESPARRAGOS[dp];
      if (ES) {
        var porPza = Math.floor(ESP_M / lp + 1e-9), pzE = porPza > 0 ? up(nPer / porPza) : up(nPer * lp / ESP_M);
        acc.add('esp' + dp, 'Tornillo espárrago (varilla roscada) ø ' + dp + '" × 6\' para pernos de anclaje', 'u', pzE, 'ceil');
        acc.note('Pernos: ' + nPer + ' × ' + fmt(lp, 2) + ' m de ø ' + dp + '"' + (porPza > 0 ? ' → ' + porPza + ' perno(s) por espárrago de 6\' (1.83 m) → ' + pzE + ' espárrago(s)' : ' → empalmados') + '; ' + fmt(lbPe, 1) + ' lb.');
      } else acc.add('perno' + dp, 'Pernos de anclaje ø ' + dp + '"', 'lb', lbPe);
      lb += lbPe; lbNegro += lbPe;
      var tu = TUERCAS[dp]; if (tu) { acc.add('tue' + dp, 'Tuercas hexagonales galvanizadas ' + dp + '"', 'u', nPer * Math.max(0, num(inp.tuercas)), 'ceil'); acc.add('ara' + dp, 'Arandelas planas galvanizadas ' + dp + '"', 'u', nPer * Math.max(0, num(inp.arandelas)), 'ceil'); }
    }
    // consumibles y equipos por libra de acero, según la base elegida
    var b3 = inp.baseHer === 'p1003', B = b3 ? S.metal3 : MT, bn = b3 ? 'Pescozón 10.03 (columnas tubulares HG)' : 'Pescozón 10.01 (estructura de cubierta con correas tubulares; base por defecto aprobada 10/12/2026)';
    acc.add('ele', 'Electrodos E-6013', 'lb', lb * B.electrodo / B.baseLb);
    if (lbNegro > 0) acc.add('ant', 'Pintura anticorrosiva', 'gl', lbNegro * B.pintura / B.baseLb, 'ceil');
    if (inp.acabado) { var M3 = S.metal3; acc.add('esm', 'Pintura esmalte de acabado', 'gl', lb * M3.esmalte / M3.baseLb, 'ceil'); acc.add('thi', 'Diluyente / thinner', 'gl', lb * M3.thinner / M3.baseLb, 'ceil'); }
    acc.add('tap', 'Tornillos autoperforantes con arandela', 'u', lb * MT.tornillos / MT.baseLb, 'ceil');
    acc.add('msd', 'Motosoldadora', 'hr', lb * B.soldadoraHr / B.baseLb);
    var hg = inp.grua ? lb * B.gruaHr / B.baseLb : 0;
    if (hg > 0) { acc.add('gru', 'Camión grúa / canasto', 'hr', hg); acc.med('hgr', 'Izaje con camión grúa (horas)', 'hr', hg); }
    acc.note('Consumibles por libra de acero (' + bn + ', ' + fmt(B.baseLb, 2) + ' lb): electrodos ' + fmt(B.electrodo / B.baseLb, 5) + ' lb/lb, anticorrosivo ' + fmt(B.pintura / B.baseLb, 6) + ' gl/lb (solo acero negro), motosoldadora ' + fmt(B.soldadoraHr / B.baseLb, 6) + ' h/lb' + (inp.grua ? ', grúa ' + fmt(B.gruaHr / B.baseLb, 6) + ' h/lb' : '') + '. Tornillos ' + fmt(MT.tornillos / MT.baseLb, 4) + ' u/lb (Pescozón 10.01).' + (inp.acabado ? ' Esmalte ' + fmt(S.metal3.esmalte / S.metal3.baseLb, 6) + ' y thinner ' + fmt(S.metal3.thinner / S.metal3.baseLb, 6) + ' gl/lb (Pescozón 10.03).' : ''));
    if (b3) acc.note('Peso de la base Pescozón 10.03: 154.017 m de tubo HG 6" SCH-40 × 28.26 kg/m (peso nominal ASTM A53) = 9,595.66 lb + 24 placas 12"×12"×1/2" × 20.42 lb = 489.99 lb.');
    acc.med('por', 'Pórticos', 'ud', nP, sep > 0 ? fmt(largo, 2) + ' ÷ ' + fmt(sep, 2) + ' + 1' : '');
    acc.med('lbE', 'Acero de la estructura (peso)', 'lb', lb);
    acc.assume('La app no diseña la estructura: cubica los perfiles que indiques. Verifica secciones y separaciones con el cálculo estructural.');
    acc.assume('Columnas de igual altura en dos aguas; en un agua, las del lado alto suben ancho × pendiente.');
    return acc.result();
  };

  M.aluzinc = function (inp, S) {
    var acc = new Acc(), A = S.aluzinc, cierre = inp.tipo === 'cierre';
    var largo = num(inp.largo), area, cab = 0, can = 0;
    if (cierre) { area = Math.max(0, largo * num(inp.alto) - num(inp.aberturas)); acc.med('alz', 'Cierre lateral de aluzinc', 'm²', area, fmt(largo, 2) + ' × ' + fmt(num(inp.alto), 2) + (num(inp.aberturas) > 0 ? ' − ' + fmt(num(inp.aberturas), 2) : '')); }
    else {
      var p = num(inp.pendiente) / 100, dos = String(inp.aguas) === '2', w = num(inp.ancho);
      area = largo * w * Math.sqrt(1 + p * p);
      acc.med('alz', 'Cubierta de aluzinc (área inclinada)', 'm²', area, fmt(largo, 2) + ' × ' + fmt(w, 2) + ' × √(1 + ' + fmt(p, 3) + '²)');
      if (dos) cab = largo;
      if (inp.canal) can = largo * (dos ? 2 : 1);
    }
    acc.add('alz', 'Aluzinc calibre 26 acanalado', 'm²', area * A.lamina);
    acc.add('tal', 'Tornillos autoperforantes con arandela', 'u', area * A.tornillos, 'ceil');
    acc.add('sel', 'Sellador de poliuretano para techo (tubo 300 ml)', 'u', area * A.sellador, 'ceil');
    acc.add('rem', 'Remaches pop 3/16" (caja de 100)', 'caja', area * A.remache, 'ceil');
    acc.note('Por m² (Pescozón 10.02): ' + A.lamina + ' m² de lámina (traslapes), ' + A.tornillos + ' tornillos, ' + A.sellador + ' tubos de sellador, ' + A.remache + ' cajas de remaches.');
    if (cab > 0) { acc.add('cab', 'Caballete / cumbrera de aluzinc', 'ml', cab); acc.med('cab', 'Caballete', 'ml', cab, 'largo de la cumbrera'); }
    if (can > 0) { acc.add('can', 'Canal de desagüe en aluzinc cal. 26', 'ml', can); acc.add('sop', 'Soporte / gancho para canal de desagüe', 'u', can * A.soporteCanal, 'ceil'); acc.med('can', 'Canal de desagüe', 'ml', can, fmt(largo, 2) + ' × ' + (can / largo) + ' alero(s)'); }
    var fl = num(inp.flashing); if (fl > 0) { acc.add('fla', 'Cubrefalta / flashing en aluzinc cal. 26', 'ml', fl); acc.med('fla', 'Cubrefalta / flashing', 'ml', fl); }
    var nb = Math.round(num(inp.bajantes)), B = A.bajante;
    if (nb > 0) {
      var hb = num(inp.altBajante), tub = hb > 0 ? nb * hb / PIEZA_M : nb * B.tubo;
      acc.add('btu', 'Tubo PVC 4" × 20\' SDR-41', 'u', tub, 'ceil'); acc.add('bco', 'Codo PVC 4" de drenaje', 'u', nb * B.codo, 'ceil'); acc.add('bab', 'Abrazaderas tipo U de 3"', 'u', nb * B.abrazadera, 'ceil');
      acc.add('bce', 'Cemento PVC (1/4 gal)', 'u', nb * B.cemento, 'ceil'); acc.add('bpi', 'Pintura epóxica', 'gl', nb * B.pintura, 'ceil');
      acc.med('baj', 'Bajantes pluviales de 4"', 'ud', nb);
      acc.note('Bajantes (AMAU 27.02): ' + nb + ' × (' + B.codo + ' codos, ' + B.abrazadera + ' abrazaderas, ' + B.cemento + ' cemento, ' + B.pintura + ' gl de pintura); tubo = ' + (hb > 0 ? nb + ' × ' + fmt(hb, 2) + ' m ÷ 6.096' : nb + ' × ' + B.tubo + ' tubo') + '.');
    }
    if (inp.andamio) acc.add('ant', 'Andamio tubular', 'm²-sem', area * A.andamio);
    acc.assume('Calibre 26 como tus análisis; si usas otro, cambia el precio de la lámina.' + (cierre ? '' : ' Área inclinada con la pendiente indicada; ancho = proyección horizontal total con aleros.'));
    return acc.result();
  };

  M.acera = function (inp, S) {
    var acc = new Acc(), A = S.acera;
    var area = num(inp.largo) * num(inp.ancho), e = num(inp.espesor) || 0.10;
    if (inp.hormigon === 'obra') hormigon(acc, S, area * e, inp.dosif, 'Hormigón de acera (' + fmt(area, 2) + ' m² × ' + fmt(e, 2) + ' m)', A.hormFactor - 1, inp.metodo);
    else { acc.add('hin', 'Hormigón 210 kg/cm² industrial', 'm³', area * e * A.hormFactor); acc.note('Hormigón industrial = ' + fmt(area, 2) + ' m² × ' + fmt(e, 2) + ' m × ' + A.hormFactor + ' (AMAU 9.02: 0.105 m³/m² para 0.10 m).'); }
    if (inp.fibra) { acc.add('fib', 'Fibra de polipropileno', 'fda', area * A.fibra, 'ceil'); acc.note('Fibra = área × ' + A.fibra + ' fda/m² (AMAU 9.02).'); }
    mortero14(acc, S, area * A.mortero, 'Mortero de terminación: ' + fmt(area, 2) + ' m² × ' + A.mortero + ' m³/m² (AMAU 9.02)');
    acc.med('ter', 'Acera de ' + fmt(e * 100, 0) + ' cm (área)', 'm²', area, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.ancho), 2));
    if (inp.hormigon !== 'obra') acc.med('hor', 'Hormigón (volumen neto)', 'm³', area * e);
    acc.assume('No incluye corte de juntas, encofrado de borde ni base de caliche (usar el módulo Excavación y relleno).');
    return acc.result();
  };

  M.excavacion = function (inp, S) {
    var acc = new Acc(), R = S.relleno;
    var vol = num(inp.largo) * num(inp.ancho) * num(inp.prof), est = Math.min(num(inp.estructura), vol);
    var vr = Math.max(0, vol - est), esp = ESPONJ[inp.suelo] || num(inp.esponj), cap = num(inp.camion);
    acc.med('exc', 'Excavación (volumen en banco)', 'm³', vol, fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.ancho), 2) + ' × ' + fmt(num(inp.prof), 2));
    acc.med('rel', 'Relleno compactado', 'm³', vr);
    acc.note('Excavación = ' + fmt(num(inp.largo), 2) + ' × ' + fmt(num(inp.ancho), 2) + ' × ' + fmt(num(inp.prof), 2) + ' = ' + fmt(vol, 3) + ' m³; relleno = excavación − estructura (' + fmt(est, 3) + ') = ' + fmt(vr, 3) + ' m³.');
    if (inp.caliche) {
      acc.add('cal', 'Material de relleno (caliche)', 'm³', vr * R.caliche);
      acc.add('cmp', 'Compactador manual', 'hr', vr * R.compactadorHr);
      acc.note('Caliche = ' + fmt(vr, 3) + ' × ' + R.caliche + ' m³/m³; compactador = ' + R.compactadorHr + ' hr/m³ (P27 AP-125).');
    }
    var bote = inp.caliche ? vol : est;
    if (esp > 0) {
      var suelto = bote * esp;
      acc.med('bot', 'Bote de material (volumen suelto)', 'm³', suelto, fmt(bote, 3) + ' × ' + esp);
      if (cap > 0) acc.add('via', 'Viajes de camión (' + fmt(cap, 1) + ' m³)', 'viaje', suelto / cap, 'ceil');
      acc.note('Material a botar = ' + fmt(bote, 3) + ' m³ × ' + esp + (ESPONJ[inp.suelo] ? ' (esponjamiento de ' + inp.suelo + ', tabla de coeficientes de abundamiento)' : ' (esponjamiento indicado)') + ' = ' + fmt(suelto, 3) + ' m³.');
    } else acc.assume('Para calcular el bote y los viajes, indica el factor de esponjamiento del suelo y la capacidad del camión.');
    acc.assume('Si el relleno es con caliche se bota todo lo excavado; si es con material del sitio solo el volumen que ocupa la estructura.');
    return acc.result();
  };


  // ---- Análisis de las bases (AMAU, P27, Pescozón, Fantino) ----
  function tipoMezcla(nombre, base) {
    var n = nombre.toLowerCase();
    if (/ind|industrial|kg\/cm/.test(n)) return null;
    if (/1\s*:\s*3\s*:\s*5|13:5/.test(n)) return (/ligadora/.test(n) && base !== 'P27') ? 'h135l' : 'h135';
    if (/1\s*:\s*2\s*:\s*4/.test(n)) return 'h124';
    if (/mortero/.test(n) && /1\s*:\s*10|coloc/.test(n)) return 'm110';
    if (/mezcla para coloc/.test(n)) return 'm110';
    if (/mortero/.test(n) && /1\s*:\s*4/.test(n)) return 'm14';
    if (/mortero/.test(n) && /1\s*:\s*3/.test(n)) return 'm13';
    if (/mortero/.test(n) && /1\s*:\s*2(?!\s*:)/.test(n)) return 'm12';
    return null;
  }
  function entero(u) { return /^(ud|u|und|unidad|fda|funda|saco|cubeta|caja|rollo|lata|par|plancha|pza|pieza)s?$/i.test(String(u).trim()); }
  M.analisisBase = function (a, cant, desglosar, SUB) {
    var acc = new Acc(), q = num(cant);
    if (!a || !(q > 0)) return acc.result();
    acc.med('par', a.d, a.u, q);
    acc.note('Análisis ' + (a.c ? a.c + ' ' : '') + '«' + a.d + '» de la base ' + a.b + ', por ' + a.u + '. Cantidad = coeficiente del análisis × ' + fmt(q, 3) + ' ' + a.u + '.');
    a.i.forEach(function (it) {
      var t = it[0], nom = it[1], k = it[2], u = it[3], tot = k * q;
      var mz = desglosar && SUB && /^m(3|³)$/i.test(u) ? tipoMezcla(nom, a.b) : null;
      if (mz && SUB[mz]) {
        var sb = SUB[mz];
        acc.note(nom + ': ' + fmt(k, 4) + ' m³ × ' + fmt(q, 3) + ' = ' + fmt(tot, 3) + ' m³, desglosado con el subanálisis «' + sb.n + '».');
        sb.i.forEach(function (c) { acc.add(c[0] + '|' + c[1], c[0], c[1], tot * c[2], c[1] === 'fda' ? 'ceil' : 'dec'); });
        if (mz === 'h135l') acc.assume('Hormigón 1:3:5 con ligadora: 5.8 fda/m³ (subanálisis AMAU, Pescozón y Fantino); la base P27 usa 6.4 fda/m³.');
      } else {
        acc.add((t === 'E' ? 'E|' : '') + nom + '|' + u, (t === 'E' ? 'Equipo: ' : '') + nom, u, tot, entero(u) ? 'ceil' : 'dec');
        acc.note(nom + ': ' + fmt(k, 5) + ' ' + u + ' × ' + fmt(q, 3) + ' = ' + fmt(tot, 3) + ' ' + u + '.');
      }
    });
    acc.assume('Coeficientes tal como están en tu base ' + a.b + ' (ya incluyen el desperdicio que trae el análisis). No se agregan desperdicios adicionales.');
    acc.assume('Mano de obra, herramientas (%) y transporte no se listan: la app calcula insumos.');
    return acc.result();
  };
  var NOVEDADES = [
    { v: '3.7', f: '2026-12-10', t: [
      'Estructura liviana: puedes elegir la base de rendimiento de herrería. Pescozón 10.01 es la estructura de cubierta con correas tubulares. Pescozón 10.03 son columnas tubulares HG, más liviana en soldadura y equipo.',
      'Los pernos de anclaje se cubican en tornillos espárrago de 6\' por diámetro (Ochoa) y se ve cuántos pernos salen de cada espárrago.',
      'Correa Z galvanizada 6" × 1/16" (Ochoa, por pie) como opción de correas, con peso de 2.66 lb/pie (aprobado) y opción de escribir el peso real del proveedor.',
      'Mano de obra de cubierta de aluzinc de Pescozón 10.02 (RD$373.67/m²) aprobada.',
      'Pintura de acabado (esmalte y thinner, Pescozón 10.03) opcional, y operador de la grúa incluido en la mano de obra cuando hay izaje.'
    ] },
    { v: '3.6', f: '2026-12-10', t: [
      'Lector de planos: abre DXF (totales de longitud, área cerrada y bloques por capa, con ajuste a vértices), PDF (escala 1:N o calibración) e imágenes (calibración con una cota conocida).',
      'Herramientas de medición por línea (ml), área (m² y perímetro) y conteo (u); cada medida o la suma de varias se envía al campo del módulo que elijas, reemplazando o sumando.'
    ] },
    { v: '3.5', f: '2026-12-10', t: [
      'Nuevo módulo «Estructura liviana galvanizada» (marquesina, cobertizo o nave pequeña, a una o dos aguas): indicas los perfiles de columnas, vigas y correas, y la app calcula las piezas de 20\' (aprovechando recortes), las libras de acero, placas base, pernos, tuercas, arandelas, electrodos, anticorrosivo (solo acero negro), tornillos y horas de motosoldadora. Los consumos por libra y la mano de obra (RD$12.38/lb) salen de tu análisis Pescozón 10.01.',
      'Nuevo módulo «Techo y cierre de aluzinc»: lámina calibre 26 con traslapes, tornillos, sellador, remaches, caballete, canal con soportes, flashing y bajantes de 4". Consumos y precios de tus análisis Pescozón 10.02 y AMAU 27.02; mano de obra RD$373.67/m² y RD$1,777.24 por bajante.',
      'Catálogo de 32 perfiles tubulares galvanizados y negros, de 3/4" a 4×4", con el código y el precio de la web de Ochoa (10/12/2026). El peso se calcula con la sección del tubo.'
    ] },
    { v: '3.4', f: '2026-12-10', t: [
      'Mano de obra completa: ya no queda ninguna actividad pendiente. Bloques de 4", 6" y 8" por unidad colocada y moldes de zapatas y vigas grandes (por cada 0.10 m) con rendimientos de ConstruCosto noviembre 2026, iguales a las Resoluciones CNS de albañiles y carpinteros.',
      'Relleno compactado (RD$299.12/m³) e impermeabilización con lona (RD$242.00/m²) a destajo, con los precios de tu análisis AMAU (partidas 7.03 y 12.23). Puedes cambiarlos en «Rendimientos y jornales».',
      'El hormigón hecho en obra se valora con el ligado y vaciado del subanálisis de Pescozón (a mano, con ligadora o con ligadora y winche); incluye la colocación, sin ITBIS.',
      'Todos los insumos tienen precio: lona, primer, gas, andamios, compactador, camión, separadores y perfilería de sheetrock y plafón (tu APU de sheetrock), DensGlass (ConstruCosto), sheetrock antihumedad y alambre (Ochoa, 10/12/2026). La cerámica se valora por caja según su tamaño con los precios por m² de tus bases.',
      'Partidas aprobadas sin equivalente exacto: porcelanato 60 × 120 (se usa la de porcelanato hasta 60 × 60) y molde de zapata de columna (se usa la de moldes de muro por cara).'
    ] },
    { v: '3.3', f: '2026-12-09', t: [
      'Precios: cada insumo muestra precio unitario con ITBIS, importe, fuente y fecha. Los precios de fábrica salen de las webs de Ochoa y Ferremix (09/12/2026) y, si ellas no venden el material (arena, grava, hormigón, acero, bloques), de ConstruCosto Santo Domingo (octubre 2026). Puedes cambiar cualquier precio en el resultado y queda guardado con la fecha.',
      'Mano de obra: cada trabajo cubicado trae sus actividades con el rendimiento por día y la cuadrilla de ConstruCosto (noviembre 2026), los días de trabajo, el personal asignado y el importe con los jornales de la Resolución CNS-04-2026 con cargas sociales (tu hoja de Pescozón/Fantino). Indica un plazo y la app reparte el trabajo en más cuadrillas.',
      'Las actividades sin rendimiento aprobado (bloques, vaciado de hormigón, relleno, impermeabilización asfáltica y otras) quedan PENDIENTES y no suman hasta que las completes en «Rendimientos y jornales».',
      'Totales: materiales sin ITBIS, ITBIS, materiales con ITBIS, mano de obra, total general y costo por unidad de la cubicación. El proyecto y el CSV incluyen todos los costos.'
    ] },
    { v: '3.2', f: '2026-12-09', t: [
      'Cada resultado muestra ahora la cubicación (metrado) del trabajo además de los materiales: m² de muro, pañete, pintura, cerámica o plafón; ml de zócalo, cantos y vigas; m³ de hormigón y excavación; m² de encofrado; kg y ml netos de acero.',
      'El proyecto suma el metrado de todos los cálculos y lo incluye en el CSV y en la impresión.'
    ] },
    { v: '3.1', f: '2026-12-09', t: [
      'Nuevo: «Análisis de las bases». Busca cualquiera de los 1,126 análisis de tus bases AMAU, Bravo P27, Pescozón y Fantino, indica la cantidad y obtén los materiales y equipos con sus coeficientes exactos.',
      'Los morteros (1:3, 1:4, 1:10, 1:2) y hormigones de obra (1:3:5, 1:2:4) se desglosan en cemento, arena, grava, cal y agua con tu subanálisis.',
      'Excavación: tipo de suelo con factor de esponjamiento (tierra 1.25, arcilla 1.43, arena 1.11, roca 1.50) y camión de 6 m³ por defecto.',
      'Columnas y vigas: aviso si el gancho de 135° de los estribos queda por debajo del mínimo del ACI 318-19.',
      'Sheetrock, plafón, cerámica y pintura: contraste con fichas técnicas (USG, Armstrong, Sika) en «Cómo se calcula».'
    ] },
    { v: '3.0', f: '2026-12-09', t: [
      'Actualización automática: la app busca la versión nueva cada vez que se abre y se actualiza sola.',
      'Nuevos cálculos: pañete, cantos y mochetas; muro de sheetrock / DensGlass; plafón 2x2 y 2x4; techo (fino e impermeabilización); acera de hormigón; excavación y relleno.',
      'Muro de bloques: 13 bloques/m² como en el análisis P27 (AP-003); el cálculo por medidas sigue disponible en Ajustes.',
      'Pintura: consumos del P27 (AP-015, AP-079, AP-023) con masilla; el criterio ConstruApp sigue disponible.',
      'Cerámica: formatos rectangulares (20×60, 30×60, 60×120), m² por caja editable y zócalo.',
      'Proyecto con nombre y cliente, descarga en CSV y respaldo de datos.'] },
    { v: '2.0', f: '2026-11-26', t: ['Dosificaciones P27, zapata de muros y de columnas, pintura con andamio.'] },
    { v: '1.0', f: '2026-11-26', t: ['Primera versión: muro, hormigón, columnas, vigas, losa, pintura y cerámica.'] }
  ];

  root.Calc = { ESPARRAGOS: ESPARRAGOS, CORREA_Z: CORREA_Z, PERFILES: PERFILES, TOLAS: TOLAS, TUERCAS: TUERCAS, PIEZA_M: PIEZA_M, M: M, ESPONJ: ESPONJ, DB: DB, VERSION: VERSION, NOVEDADES: NOVEDADES, DEFAULTS: DEFAULTS, settings: settings, REBAR: REBAR, QQ_KG: QQ_KG, GAL_L: GAL_L, num: num, fmt: fmt, merge: merge, clone: clone };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Calc;
})(typeof window !== 'undefined' ? window : globalThis);

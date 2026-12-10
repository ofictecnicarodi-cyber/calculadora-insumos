/* Precios de insumos y mano de obra (v3.4). Datos con fuente y fecha; todo es editable en la app. */
(function (root) {
  'use strict';
  var COSTOS = {};
  COSTOS.ITBIS = 0.18;
  COSTOS.FECHA = '10/12/2026';
  // Jornales: Resolución CNS-04-2026 (02/06/2026) + carga social 62.49 %, misma fórmula de la hoja "Mano de obra" de tus análisis Pescozón/Fantino.
  COSTOS.JORNAL_FUENTE = 'Resolución CNS-04-2026 del Comité Nacional de Salarios (02/06/2026) con carga social de 62.49 % (hoja "Mano de obra" de los análisis Pescozón/Fantino).';
  COSTOS.PERIODOS = { a: 'a) vigente hasta el 31/05/2027', b: 'b) desde el 01/06/2027' };
  COSTOS.CATS = {
    MA: { n: 'Maestro / capataz', a: 5353.73, b: 5736.14 },
    T1: { n: 'Trabajador de 1ra (operario 1ª)', a: 4248.86, b: 4552.34 },
    T2: { n: 'Trabajador de 2da (operario 2ª)', a: 3398.54, b: 3641.31 },
    T3: { n: 'Trabajador de 3ra (terminador)', a: 2978.81, b: 3191.58, nota: 'Calculado con la misma fórmula (salario CNS 1,833.22 / 1,964.16 × 1.6249); la hoja del modelo no trae esta fila.' },
    AY: { n: 'Ayudante', a: 2293.70, b: 2457.53 },
    TC: { n: 'Trabajador calificado', a: 1952.47, b: 2091.94 },
    PE: { n: 'Peón / no calificado', a: 1784.57, b: 1912.05 }
  };
  COSTOS.CAT_ORD = ['MA', 'T1', 'T2', 'T3', 'AY', 'TC', 'PE'];
  // Rendimiento por día y brigada: ConstruCosto.do, Mano de Obra Santo Domingo, noviembre 2026
  // (comprobado igual, partida por partida, al Excel de Punta Cana de noviembre 2026 que tienes en Descargas).
  COSTOS.ACT_FUENTE = 'ConstruCosto.do, Mano de Obra Santo Domingo, noviembre 2026';
  COSTOS.ACTS = {"H030101": {"d": "Excavación a mano en tierra", "u": "m³", "r": 1.5, "pu": 732.17, "br": {"PE": 1}}, "H030102": {"d": "Excavación a mano en caliche", "u": "m³", "r": 1.0, "pu": 1098.26, "br": {"PE": 1}}, "H030103": {"d": "Excavación a mano en roca *Excavaciones con equipos disponibles en Análisis de Costos", "u": "m³", "r": 0.5, "pu": 2196.52, "br": {"PE": 1}}, "H040102": {"d": "Coloc. acero col. 3/8\" ó 1/2\", hasta 6 de 1/2\"", "u": "ml", "r": 32.58, "pu": 179.77, "br": {"MA": 1, "AY": 1, "TC": 1}}, "H040103": {"d": "Coloc. acero dintel y v. Amarre hasta 20x.40 y ½\" ó 3/8\"", "u": "ml", "r": 32.58, "pu": 179.11, "br": {"MA": 1, "AY": 1, "TC": 1}}, "H040106": {"d": "Coloc. acero normal", "u": "qq", "r": 10.8585, "pu": 810.78, "br": {"MA": 1, "AY": 1, "TC": 1}}, "H040110": {"d": "Coloc. acero zapata de muros, cols y vigas amarre", "u": "ml", "r": 32.58, "pu": 192.61, "br": {"MA": 1, "AY": 1, "TC": 1}}, "H050201": {"d": "De 0.20 x 0.20 mts. hasta 0.30 x 0.30 mts.", "u": "ml", "r": 19.87, "pu": 276.08, "br": {"T1": 1, "AY": 2}}, "H050202": {"d": "De más de 0.30 x 0.30 mts. Hasta 0.40 x 0.40 mts.", "u": "ml", "r": 17.33, "pu": 315.88, "br": {"T1": 1, "AY": 2}}, "H050203": {"d": "De más de 0.40 x 0.40 mts. Hasta 0.50 x 0.50 mts.", "u": "ml", "r": 15.05, "pu": 364.43, "br": {"T1": 1, "AY": 2}}, "H050204": {"d": "De más de 0.50 x 0.50 mts. Hasta 0.60 x 0.60 mts.", "u": "ml", "r": 12.02, "pu": 456.48, "br": {"T1": 1, "AY": 2}}, "H050205": {"d": "De más de 0.60 x 0.60 mts. Hasta 0.70 x 0.70 mts.", "u": "ml", "r": 10.07, "pu": 544.81, "br": {"T1": 1, "AY": 2}}, "H050301": {"d": "De 0.20 x 0.20 mts. hasta 0.30 x 0.30 mts.", "u": "ml", "r": 17.33, "pu": 316.58, "br": {"T1": 1, "AY": 2}}, "H050302": {"d": "De más de 0.30 x 0.30 mts. Hasta 0.40 x 0.40 mts.", "u": "ml", "r": 13.42, "pu": 408.6, "br": {"T1": 1, "AY": 2}}, "H050303": {"d": "De más de 0.40 x 0.40 mts. Hasta 0.50 x 0.50 mts.", "u": "ml", "r": 12.02, "pu": 456.48, "br": {"T1": 1, "AY": 2}}, "H050304": {"d": "De más de 0.50 x 0.50 mts. Hasta 0.60 x 0.60 mts.", "u": "ml", "r": 7.56, "pu": 725.18, "br": {"T1": 1, "AY": 2}}, "H050305": {"d": "De más de 0.60 x 0.60 mts. Hasta 0.70 x 0.70 mts.", "u": "ml", "r": 6.68, "pu": 820.9, "br": {"T1": 1, "AY": 2}}, "H050601": {"d": "Confección e instalación de moldes para vigas de zapata hasta 0.40 mts. x 0.40 mts.", "u": "ml", "r": 16.55, "pu": 331.31, "br": {"T1": 1, "AY": 2}}, "H050604": {"d": "Confección e instalación de moldes para vigas de zapata de amarre de 0.15 mts. ó 0.20 mts. de ancho por 0.20 mts. de altura.", "u": "ml", "r": 19.87, "pu": 276.08, "br": {"T1": 1, "AY": 2}}, "H050605": {"d": "Confección e instalación de moldes para vigas de amarre de 0.15 mts. ó 0.20 mts. de ancho por 0.30 mts. de altura.", "u": "ml", "r": 17.33, "pu": 315.88, "br": {"T1": 1, "AY": 2}}, "H050606": {"d": "Confección e instalación de moldes para vigas de amarre de 0.15 mts. ó 0.20 mts. de ancho por 0.40 mts. de altura.", "u": "ml", "r": 15.05, "pu": 364.43, "br": {"T1": 1, "AY": 2}}, "H050607": {"d": "Confección e instalación de moldes para vigas de  amarre de 0.15 mts. ó 0.20 mts. de ancho por 0.50 mts. de altura.", "u": "ml", "r": 13.42, "pu": 408.6, "br": {"T1": 1, "AY": 2}}, "H050701": {"d": "De hasta 2.75 mts. de altura", "u": "m²", "r": 19.87, "pu": 276.08, "br": {"T1": 1, "AY": 2}}, "H050702": {"d": "De más de 2.75 mts. hasta 3.00 mts. de altura", "u": "m²", "r": 17.33, "pu": 315.88, "br": {"T1": 1, "AY": 2}}, "H050703": {"d": "De más de 3.00 mts. hasta 4.00 mts. de altura", "u": "m²", "r": 15.05, "pu": 364.43, "br": {"T1": 1, "AY": 2}}, "H050901": {"d": "Desencofrado de columnas - solo área de contacto", "u": "m²", "r": 114.59, "pu": 47.86, "br": {"T1": 1, "AY": 2}}, "H050902": {"d": "Desencofrado en vigas, dinteles y arcos - solo área de contacto", "u": "m²", "r": 99.32, "pu": 55.26, "br": {"T1": 1, "AY": 2}}, "H050903": {"d": "Desencofrado en falsos pisos hasta 2.75m", "u": "m²", "r": 93.14, "pu": 58.88, "br": {"T1": 1, "AY": 2}}, "H060209": {"d": "Pañete maestreado interior o exterior menos de 3m", "u": "m²", "r": 28.0, "pu": 261.33, "br": {"T1": 1, "T3": 1, "AY": 1, "TC": 1}}, "H060210": {"d": "Pañete maestreado exterior mas de 3m", "u": "m²", "r": 22.0, "pu": 333.22, "br": {"T1": 1, "T3": 1, "AY": 1, "TC": 1}}, "H060212": {"d": "Pañete maestreado en columnas", "u": "m²", "r": 15.0, "pu": 488.82, "br": {"T1": 1, "T3": 1, "AY": 1, "TC": 1}}, "H060213": {"d": "Pañete en techo maestreado 2cms mínimo", "u": "m²", "r": 14.5, "pu": 374.51, "br": {"T1": 1, "T3": 1, "AY": 1, "TC": 1}}, "H060223": {"d": "Cantos en vigas, columnas, antepecho y mochetas", "u": "ml", "r": 30.0, "pu": 114.04, "br": {"T2": 1, "TC": 1}}, "H060232": {"d": "Mochetas de 0.15m", "u": "ml", "r": 28.0, "pu": 131.73, "br": {"T2": 1, "TC": 1}}, "H060233": {"d": "Mochetas de 0.20m", "u": "ml", "r": 25.0, "pu": 147.54, "br": {"T2": 1, "TC": 1}}, "H070101": {"d": "Mano de obra paredes de sheetrock", "u": "m²", "r": 8.5, "pu": 616, "br": {"T1": 1, "AY": 1}}, "H070104": {"d": "Mano de obra colocación de masilla en sheetrock", "u": "m²", "r": 37.5, "pu": 120.28, "br": {"T1": 1, "AY": 1}}, "H070401": {"d": "Mano de obra plafond en suspensión", "u": "m²", "r": 10.5, "pu": 429.52, "br": {"T1": 1, "AY": 1}}, "H090104": {"d": "Mano de Obra de colocación de Cerámica de piso nacional hasta 40x40cms", "u": "m²", "r": 4.3, "pu": 922.03, "br": {"T1": 1, "TC": 1}}, "H090115": {"d": "Mano de Obra de colocación de Porcelanato importado hasta 60x60cm", "u": "m²", "r": 6.5, "pu": 1100.58, "br": {"T1": 1, "TC": 1}}, "H090202": {"d": "Colocación de zócalos de mosaico corriente", "u": "ml", "r": 30, "pu": 139.16, "br": {"T1": 1, "TC": 1}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-05-2026 de albañiles)"}, "H090206": {"d": "Mano de Obra de colocación zócalos de Porcelanato", "u": "ml", "r": 20.0, "pu": 450.6, "br": {"T1": 1, "TC": 1}}, "H100101": {"d": "Mano de obra fino techo plano sin incluir subida materiales", "u": "m²", "r": 16.0, "pu": 227.48, "br": {"T2": 1, "AY": 1}}, "H100105": {"d": "Mano de obra zabaletas de techo", "u": "ml", "r": 30.0, "pu": 121.35, "br": {"T2": 1, "AY": 1}}, "H160101": {"d": "Preparación superficie - Masilla, lija, piedra- y aplicación 1ra mano acrílica", "u": "m²", "r": 90.0, "pu": 54.25, "br": {"MA": 1, "AY": 1}}, "H160102": {"d": "Aplicación 2da mano acrílica", "u": "m²", "r": 135.0, "pu": 36.16, "br": {"MA": 1, "AY": 1}}, "H190110": {"d": "Mano de obra acera frotada y violinada, incluye colocación hormigón 10cms", "u": "m³", "r": 2.05, "pu": 3205.46, "br": {"T1": 1, "AY": 1, "TC": 1, "PE": 1}}, "H006001": {"d": "Colocación bloques 4\" x 8\" x 16\"", "u": "u", "r": 125, "pu": 39.1, "br": {"T2": 1, "AY": 1, "TC": 1}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-05-2026 de albañiles)"}, "H006002": {"d": "Colocación bloques 6\" x 8\" x 16\"", "u": "u", "r": 150, "pu": 32.6, "br": {"T2": 1, "AY": 1, "TC": 1}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-05-2026 de albañiles)"}, "H006003": {"d": "Colocación bloques 8\" x 8\" x 16\"", "u": "u", "r": 135, "pu": 36.13, "br": {"T2": 1, "AY": 1, "TC": 1}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-05-2026 de albañiles)"}, "H050501": {"d": "Confección de molde de muro de hormigón armado, cada cara", "u": "m²", "r": 16.55, "pu": 331.31, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}, "H050502": {"d": "Instalación de moldes para muros de hormigón armado, cada cara", "u": "m²", "r": 13.19, "pu": 415.96, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}, "H050602": {"d": "Moldes para vigas de zapata de más de 0.40 × 0.40 m hasta 0.50 × 0.50 m", "u": "ml", "r": 24.03, "pu": 228.23, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}, "H050603": {"d": "Moldes para vigas de zapata de más de 0.50 × 0.50 m hasta 0.60 × 0.60 m", "u": "ml", "r": 19.87, "pu": 276.08, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}, "H050609": {"d": "Moldes para vigas de carga, por cada 0.10 m de fondo", "u": "ml", "r": 82.79, "pu": 66.24, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}, "H050610": {"d": "Moldes para vigas de carga, por cada 0.10 m de altura", "u": "ml", "r": 57.31, "pu": 95.7, "br": {"T1": 1, "AY": 2}, "f": "ConstruCosto.do, Mano de Obra Punta Cana, nov-2026 (igual a la Resolución CNS-10-2026 de carpinteros)"}};
  // Sin pendientes desde v3.4. Se conserva vacío para los rendimientos que agregues tú.
  COSTOS.PEND = {};
  // Mano de obra a destajo (precio por unidad, igual en ambos períodos), tomada de tus análisis.
  COSTOS.DEST = {
    HER: { d: 'Fabricación e instalación de estructura metálica (herrería y soldadura)', u: 'lb', pu: 12.38, f: 'Análisis Pescozón, partida 10.01: mano de obra de herrería y soldadura RD$396,811.04 ÷ 32,049.3 lb' },
    HE3: { d: 'Fabricación e instalación de estructura metálica liviana (herrería y soldadura)', u: 'lb', pu: 4.56, f: 'Análisis Pescozón, partida 10.03: mano de obra de herrería y soldadura RD$45,955.26 ÷ 10,085.65 lb' },
    OG1: { d: 'Operador del camión grúa', u: 'hr', pu: 579.39, f: 'Análisis Pescozón, partida 10.01: operador de equipo RD$20,002.27 ÷ 34.523 h de grúa' },
    OG3: { d: 'Operador del camión grúa', u: 'hr', pu: 531.11, f: 'Análisis Pescozón, partida 10.03: operador de equipo RD$3,730.50 ÷ 7.024 h de grúa' },
    ALZ: { d: 'Instalación de cubierta de aluzinc (incluye caballete, canal y flashing)', u: 'm²', pu: 373.67, f: 'Análisis Pescozón, partida 10.02: única mano de obra de la partida de cubierta (en la base está rotulada «instalación de puertas y ventanas»); aprobada 10/12/2026' },
    BAJ: { d: 'Instalación de bajante pluvial de 4"', u: 'ud', pu: 1777.24, f: 'Análisis AMAU, partida 27.02: mano de obra por bajante' },
    REL: { d: 'Regado, nivelado y compactado de relleno', u: 'm³', pu: 299.12, f: 'Análisis AMAU, partida 7.03: operador de compactador 0.07 día × 1,638.92 + traslado 0.06 día × 1,418.42 + regado 0.07 día × 1,418.42' },
    IMP: { d: 'Impermeabilización con lona asfáltica (barrido, primer e instalación)', u: 'm²', pu: 242, f: 'Análisis AMAU, partida 12.23: barrido 22 + aplicación de primer 35 + instalación de lona 185 por m²' }
  };
  // Precios por defecto (precio de venta con ITBIS). Se buscan por nombre y unidad del insumo.
  COSTOS.PRECIOS = [
{"re": "^correa galvanizada tipo z ", "u": "pie", "p": 132.90, "f": "Ochoa (web): correa galvanizada tipo Z 1/16\" × 6\", cód. 04-78-0204", "fe": "10/12/2026", "n": "Precio por pie"},
{"re": "^pintura esmalte de acabado$", "u": "gl", "p": 1475, "f": "Análisis Pescozón 10.03 (columnas metálicas), hoja Insumos: pintura esmalte de acabado", "fe": "Pescozón", "n": ""},
{"re": "^diluyente / thinner$", "u": "gl", "p": 500, "f": "Análisis Pescozón 10.03 (columnas metálicas), hoja Insumos: diluyente / thinner", "fe": "Pescozón", "n": ""},
{"re": "^pernos de anclaje o ", "u": "lb", "p": 53.45, "f": "Análisis AMAU 11.1 (estructura metálica): pernos de anclaje ø 1\" B7, suministro por libra", "fe": "AMAU", "n": "Mismo precio por libra para todos los diámetros"},
{"re": "^electrodos e-6013$", "u": "lb", "p": 100, "f": "Análisis Pescozón 10.01 (estructura de techo), hoja Insumos: electrodos 6013", "fe": "Pescozón", "n": "Ochoa web: electrodo 1/8\" universal RD$87.53/lb (02-42-0178)"},
{"re": "^pintura anticorrosiva$", "u": "gl", "p": 950, "f": "Análisis Pescozón 10.01 (estructura de techo), hoja Insumos: pintura anticorrosiva", "fe": "Pescozón", "n": ""},
{"re": "^tornillos autoperforantes con arandela$", "u": "u", "p": 4, "f": "Análisis Pescozón 10.01 y 10.02, hoja Insumos: tornillos autoperforantes con arandela", "fe": "Pescozón", "n": "Ochoa web: tornillo para aluzinc autobarrena 12×1 RD$1.26 (02-47-0952)"},
{"re": "^motosoldadora$", "u": "hr", "p": 1880, "f": "Análisis Pescozón 10.01 (estructura de techo), hoja Insumos: motosoldadora por hora", "fe": "Pescozón", "n": ""},
{"re": "^camion grua / canasto$", "u": "hr", "p": 5000, "f": "Análisis Pescozón 10.01 (estructura de techo), hoja Insumos: camión grúa / canasto por hora", "fe": "Pescozón", "n": ""},
{"re": "^aluzinc calibre 26 acanalado$", "u": "m²", "p": 528.28, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: aluzinc cal. 26 corrugado", "fe": "Pescozón", "n": "Ochoa y Ferremix no venden la lámina en su web"},
{"re": "^caballete / cumbrera de aluzinc$", "u": "ml", "p": 191.93, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: caballete / cumbrera", "fe": "Pescozón", "n": "Ochoa web: caballete para aluzinc 21\" × 10' RD$648.30 (04-52-0043) = RD$212.70/ml"},
{"re": "^canal de desague en aluzinc cal\\. 26$", "u": "ml", "p": 522.64, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: canal de desagüe en aluzinc cal. 26", "fe": "Pescozón", "n": "Ochoa web: caño para aluzinc 6\" × 10' RD$648.40 (04-52-0469)"},
{"re": "^cubrefalta / flashing en aluzinc cal\\. 26$", "u": "ml", "p": 191.93, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: cubrefalta / flashing", "fe": "Pescozón", "n": ""},
{"re": "^soporte / gancho para canal de desague$", "u": "u", "p": 60, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: soporte / gancho para canal", "fe": "Pescozón", "n": ""},
{"re": "^sellador de poliuretano para techo", "u": "u", "p": 348.3, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: sellador de poliuretano para techo, tubo 300 ml", "fe": "Pescozón", "n": ""},
{"re": "^remaches pop 3/16\\\" \\(caja de 100\\)$", "u": "caja", "p": 236, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: remache pop 3/16\", caja de 100", "fe": "Pescozón", "n": ""},
{"re": "^andamio tubular$", "u": "m²-sem", "p": 44.84, "f": "Análisis Pescozón 10.02 (cubierta de aluzinc), hoja Insumos: andamio tubular por m² y semana", "fe": "Pescozón", "n": ""},
{"re": "^tubo pvc 4\\\" x 20' sdr-41$", "u": "u", "p": 970, "f": "Análisis AMAU 27.02 (bajante pluvial de 4\"): tubo 4\" × 20' PVC SDR-41", "fe": "AMAU", "n": ""},
{"re": "^codo pvc 4\\\" de drenaje$", "u": "u", "p": 105, "f": "Análisis AMAU 27.02 (bajante pluvial de 4\"): codo 4\" PVC de drenaje", "fe": "AMAU", "n": ""},
{"re": "^abrazaderas tipo u de 3\\\"$", "u": "u", "p": 79.99, "f": "Análisis AMAU 27.02 (bajante pluvial de 4\"): abrazaderas tipo U de 3\"", "fe": "AMAU", "n": ""},
{"re": "^cemento pvc \\(1/4 gal\\)$", "u": "u", "p": 1205, "f": "Análisis AMAU 27.02 (bajante pluvial de 4\"): cemento PVC", "fe": "AMAU", "n": ""},
{"re": "^pintura epoxica$", "u": "gl", "p": 3200.16, "f": "Análisis AMAU 27.02 (bajante pluvial de 4\"): pintura epóxica", "fe": "AMAU", "n": ""},
{"re": "^rollo impermeabilizante asfaltico 4 mm$", "u": "rollo", "p": 2900, "f": "Análisis AMAU, hoja Insumos: rollo de impermeabilizante granulado de 4 mm (Páez Pérez)", "fe": "AMAU", "n": ""},
{"re": "^primer asfaltico", "u": "ud", "p": 2950, "f": "Análisis AMAU, hoja Insumos: Prymer negro para impermeabilizante (Páez Pérez)", "fe": "AMAU", "n": "En el análisis 12.23 de AMAU se usa por cubeta"},
{"re": "^gas para soplete$", "u": "ud", "p": 137.2, "f": "Análisis AMAU, hoja Insumos: gas licuado, por galón", "fe": "AMAU", "n": "Unidad = galón"},
{"re": "^andamio", "u": "m²", "p": 51.15, "f": "Análisis AMAU, hoja Insumos (igual en Pescozón y Fantino): andamios en madera, pañete interior", "fe": "AMAU", "n": "Si es exterior: RD$245.00; techo: RD$188.24 (mismas bases)"},
{"re": "^compactador manual$", "u": "hr", "p": 312.5, "f": "Hoja Equipos de AMAU, Pescozón y Fantino: compactador manual (maquito) RD$2,500.00/día ÷ 8 h", "fe": "Bases", "n": ""},
{"re": "^viajes de camion", "u": "viaje", "p": 6500, "f": "ConstruCosto.do Equipos SD oct-2026 (E030103 Transporte en Daihatsu volteo, ciudad) = hoja Equipos de Pescozón/Fantino (camión de volteo, viaje local)", "fe": "10/2026", "n": ""},
{"re": "^separadores$", "u": "fda", "p": 60, "f": "Análisis AMAU, hoja Insumos: separadores de cerámica (Beato)", "fe": "AMAU", "n": ""},
{"re": "^mezclado a mano$", "u": "m³", "p": 2110.73, "x": 1, "f": "Análisis Pescozón, hoja subanalisis: ligado y vaciado a mano RD$1,563.51 × 1.35 m³ por m³ de hormigón 1:2:4", "fe": "Pescozón", "n": "Mano de obra y equipo: incluye ligado y vaciado; sin ITBIS"},
{"re": "^mezclado con ligadora$", "u": "m³", "p": 1201.65, "x": 1, "f": "Análisis Pescozón, hoja subanalisis: ligado y vaciado con ligadora de 2 fundas RD$890.11 × 1.35 m³ por m³ de hormigón 1:2:4", "fe": "Pescozón", "n": "Mano de obra y equipo: incluye ligado y vaciado; sin ITBIS"},
{"re": "^mezclado con ligadora y winche$", "u": "m³", "p": 1667.7, "x": 1, "f": "Análisis Pescozón, hoja subanalisis: ligado y vaciado con ligadora y winche RD$1,235.33 × 1.35 m³ por m³ de hormigón 1:2:4", "fe": "Pescozón", "n": "Mano de obra y equipo: incluye ligado y vaciado; sin ITBIS"},
{"re": "^planchas densglass", "u": "u", "p": 2670.69, "f": "ConstruCosto.do, Materiales SD oct-2026 (M090201 Plancha DensGlass Gold 1/2\" 4×8)", "fe": "10/2026", "n": ""},
{"re": "^planchas sheetrock resistente a humedad", "u": "u", "p": 1149.98, "f": "Ochoa (web): Panel de yeso antihumedad (R-H), cód. 01-19-2409", "fe": "10/12/2026", "n": ""},
{"re": "^paral metalico 2 1/2\\\"", "u": "u", "p": 225, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): parales 2 1/2 calibre 25", "fe": "Tu APU", "n": "Ochoa web: paral 2-1/2\" RD$132.04 (01-19-0488, calibre no indicado)"},
{"re": "^durmiente \\(canal\\) 2 1/2\\\"", "u": "u", "p": 215, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): durmientes 2 1/2 calibre 25", "fe": "Tu APU", "n": "Ochoa web: canal 2-1/2\" RD$106.86 (01-19-0490, calibre no indicado)"},
{"re": "^main tee 12'$", "u": "u", "p": 255, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): Main Tee de 12' aluminio blanco", "fe": "Tu APU", "n": "Ochoa web: Main Runner blanco RD$145.95 (01-19-2037)"},
{"re": "^cross tee 4'$", "u": "u", "p": 55, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): Cross Tee 4' aluminio blanco", "fe": "Tu APU", "n": "Ochoa web: RD$42.52 (01-19-2039)"},
{"re": "^cross tee 2'$", "u": "u", "p": 33, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): Cross Tee 2' aluminio blanco", "fe": "Tu APU", "n": "Ochoa web: RD$19.93 (01-19-2038)"},
{"re": "^angular de pared 10'$", "u": "u", "p": 110, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): angular 10' aluminio blanco", "fe": "Tu APU", "n": ""},
{"re": "^plafones 2x4$", "u": "u", "p": 245, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): planchas 2 × 4 de plafones comerciales", "fe": "Tu APU", "n": ""},
{"re": "^plafones 2x2$", "u": "u", "p": 122.5, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): plancha 2 × 4 de plafón comercial RD$245.00 ÷ 2 (misma área por pieza)", "fe": "Tu APU", "n": "Derivado por área; confirma con cotización de 2×2"},
{"re": "^clavos tipo l", "u": "u", "p": 19.22, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): clavo tipo L", "fe": "Tu APU", "n": ""},
{"re": "^clavos para angular", "u": "funda", "p": 94.4, "f": "Tu archivo \"analisis de partidas de Sheetrock\" (APU Adicional 27, CAID): cajitas de clavo dulce", "fe": "Tu APU", "n": ""},
{"re": "^alambre galvanizado calibre 12", "u": "m", "p": 6.32, "f": "Ochoa (web): alambre liso galvanizado C-12 RD$60.82/lb (02-45-0009) × 0.104 lb/m (Ø 2.77 mm, acero 7,850 kg/m³)", "fe": "10/12/2026", "n": "Precio por metro convertido desde libra"},
{
"re": "^cemento gris$",
"u": "fda",
"p": 540,
"f": "Ferremix (web): Cemento gris Titan",
"fe": "09/12/2026",
"n": "funda 94 lb"
},
{
"re": "^arena gruesa$",
"u": "m³",
"p": 1650,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M020101 Arena gruesa Itabo lavada)",
"fe": "10/2026",
"n": ""
},
{
"re": "^arena fina$",
"u": "m³",
"p": 2000,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M020103 Arena fina pañete azul)",
"fe": "10/2026",
"n": ""
},
{
"re": "^grava combinada$",
"u": "m³",
"p": 1650,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M020201 Grava 3/4\")",
"fe": "10/2026",
"n": "grava 3/4\" (no hay \"combinada\" en la lista)"
},
{
"re": "^hormigon 210 kg/cm2? industrial$",
"u": "m³",
"p": 9255.5,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M040102 Hormigón 210, incluye bomba y colocación)",
"fe": "10/2026",
"n": "incluye bomba y colocación"
},
{
"re": "^material de relleno \\(caliche\\)$",
"u": "m³",
"p": 450,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M020301 Caliche)",
"fe": "10/2026",
"n": ""
},
{
"re": "^alambre de amarre #18$",
"u": "lb",
"p": 60.82,
"f": "Ochoa (web): Alambre liso galvanizado C-18, cód. 02-45-0011",
"fe": "09/12/2026",
"n": "por libra"
},
{
"re": "^acero o ",
"u": "qq",
"p": 3585,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M030101 Acero varilla grado 40-60, 3/8\" a 1\")",
"fe": "10/2026",
"n": "precio por quintal"
},
{
"re": "^varillas o 3\\/8\" de 30'$",
"u": "u",
"p": 404.71,
"f": "Calculado: RD$ 3,585/qq (ConstruCosto.do, Materiales Santo Domingo, oct-2026) × 11.29 lb por varilla de 30'",
"fe": "10/2026",
"n": "precio derivado del quintal"
},
{
"re": "^varillas o 1\\/2\" de 30'$",
"u": "u",
"p": 718.37,
"f": "Calculado: RD$ 3,585/qq (ConstruCosto.do, Materiales Santo Domingo, oct-2026) × 20.04 lb por varilla de 30'",
"fe": "10/2026",
"n": "precio derivado del quintal"
},
{
"re": "^varillas o 5\\/8\" de 30'$",
"u": "u",
"p": 1121.63,
"f": "Calculado: RD$ 3,585/qq (ConstruCosto.do, Materiales Santo Domingo, oct-2026) × 31.29 lb por varilla de 30'",
"fe": "10/2026",
"n": "precio derivado del quintal"
},
{
"re": "^varillas o 3\\/4\" de 30'$",
"u": "u",
"p": 1615.24,
"f": "Calculado: RD$ 3,585/qq (ConstruCosto.do, Materiales Santo Domingo, oct-2026) × 45.06 lb por varilla de 30'",
"fe": "10/2026",
"n": "precio derivado del quintal"
},
{
"re": "^varillas o 1\" de 30'$",
"u": "u",
"p": 2871.3,
"f": "Calculado: RD$ 3,585/qq (ConstruCosto.do, Materiales Santo Domingo, oct-2026) × 80.09 lb por varilla de 30'",
"fe": "10/2026",
"n": "precio derivado del quintal"
},
{
"re": "^bloques de hormigon 4\"$",
"u": "u",
"p": 50,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M050101 Bloque industrial 4\")",
"fe": "10/2026",
"n": ""
},
{
"re": "^bloques de hormigon 6\"$",
"u": "u",
"p": 52,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M050103 Bloque industrial 6\")",
"fe": "10/2026",
"n": ""
},
{
"re": "^bloques de hormigon 8\"$",
"u": "u",
"p": 64,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M050104 Bloque industrial 8\")",
"fe": "10/2026",
"n": ""
},
{
"re": "^cal hidratada \\(50 lb\\)$",
"u": "fda",
"p": 437.31,
"f": "Ochoa (web): Cal Perla hidratada, cód. 04-59-0065",
"fe": "09/12/2026",
"n": "OJO: presentación de 44 lb, no 50 lb"
},
{
"re": "^derretido \\(fragua\\)$",
"u": "fda",
"p": 323.12,
"f": "Ochoa (web): Eurojunta 5 kg, cód. 01-09-6519",
"fe": "09/12/2026",
"n": "funda 5 kg"
},
{
"re": "^pegatodo$",
"u": "fda",
"p": 455,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M010203 PegaTod 50 lb)",
"fe": "10/2026",
"n": "Ferremix lo publica a RD$ 299 sin indicar presentación"
},
{
"re": "^masilla$",
"u": "gal",
"p": 565.95,
"f": "Ochoa (web): Masilla p/ sheetrock High Pro 1 gal, cód. 04-52-0542",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^masilla lista para usar \\(cubo\\)$",
"u": "cubo",
"p": 1666.11,
"f": "Ochoa (web): Masilla p/ sheetrock High Pro 5 gal, cód. 04-52-0528",
"fe": "09/12/2026",
"n": "cubo 5 gal"
},
{
"re": "^pintura acrilica$",
"u": "gal",
"p": 1316.54,
"f": "Ochoa (web): Pintura acrílica Tropical Plus galón, cód. 04-18-4033",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^(pintura primer \\(1 mano\\)|sellador / primer \\(1 mano\\))$",
"u": "gal",
"p": 505,
"f": "Ferremix (web): Primer antihongo blanco Cano, galón",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^fulminantes$",
"u": "u",
"p": 3.61,
"f": "Ochoa (web): Fulminante p/ pistola C-22 verde, cód. 01-19-2214",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^fulminantes \\(caja de 100\\)$",
"u": "caja",
"p": 1050.44,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M090906 Fulminantes Green Shots, caja 100)",
"fe": "10/2026",
"n": ""
},
{
"re": "^cinta de fibra de vidrio \\(rollo\\)$",
"u": "rollo",
"p": 186.02,
"f": "Ochoa (web): Cinta de fibra de vidrio p/ sheetrock 50 mm × 45 m, cód. 01-19-2526",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^tornillos para plancha$",
"u": "lb",
"p": 138.76,
"f": "Ochoa (web): Tornillo p/ plancha sheetrock 6×1-1/4\" (paquete de 1 lb), cód. 02-47-4335",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^tornillos de estructura$",
"u": "lb",
"p": 327.78,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M090908 Tornillos 7×7/16\")",
"fe": "10/2026",
"n": ""
},
{
"re": "^planchas sheetrock 1/2\" 4'x8'$",
"u": "u",
"p": 912.71,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M090102 Sheetrock 1/2\" 4×8 Lightrey)",
"fe": "10/2026",
"n": ""
},
{
"re": "^esquinero metalico \\(10'\\)$",
"u": "u",
"p": 140,
"f": "Ferremix (web): Esquinero metálico 1-1/4\" × 10'",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^estopa$",
"u": "lb",
"p": 72.33,
"f": "Ochoa (web): Estopa 1 libra, cód. 04-13-1592",
"fe": "09/12/2026",
"n": ""
},
{
"re": "^agua$",
"u": "gal",
"p": 1.5,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M010401 Agua para hormigones y morteros)",
"fe": "10/2026",
"n": ""
},
{
"re": "^fibra de polipropileno$",
"u": "fda",
"p": 628.4,
"f": "ConstruCosto.do, Materiales Santo Domingo, oct-2026 (M110302 Sikafiber 1.0 kg)",
"fe": "10/2026",
"n": "OJO: presentación de 1 kg"
}
];

  // Precio de cerámica por m² según tamaño de pieza (cm), para valorar cajas y piezas de zócalo.
  COSTOS.CER = {
    '30x60': { p: 998.03, f: 'Análisis Pescozón, Insumos: cerámica matte/blanca 30×60' },
    '45x45': { p: 627.38, f: 'Análisis Pescozón, Insumos: cerámica porosa 45×45' },
    '60x60': { p: 1479.99, f: 'Análisis Pescozón, Insumos: porcelanato crema 60×60' },
    '40x60': { p: 1239.25, f: 'Análisis AMAU, Insumos: porcelanato 40×60' },
    'cer': { p: 700, f: 'Análisis AMAU, hoja Materiales: cerámica (precio general por m²)' },
    'porc': { p: 850, f: 'Análisis AMAU, hoja Materiales: piso porcelanato (precio general por m²)' }
  };
  function cerM2(a, b) { var k = Math.min(a, b) + 'x' + Math.max(a, b), c = COSTOS.CER[k]; if (c) return c; return Math.max(a, b) >= 60 ? COSTOS.CER.porc : COSTOS.CER.cer; }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/×/g, 'x').replace(/²/g, '2').replace(/³/g, '3').replace(/\s+/g, ' ').trim(); }
  COSTOS.norm = norm;
  COSTOS.clave = function (nombre, und) { return norm(nombre) + '|' + und; };
  COSTOS.esMO = function (nombre) { return /^mano de obra/.test(norm(nombre)); };
  // precio: {p, f, fe, n, def} o null. ov = precios guardados por el usuario (clave → {p,f,fe}).
  COSTOS.precio = function (nombre, und, ov) {
    var k = COSTOS.clave(nombre, und);
    if (ov && ov[k] && ov[k].p !== '' && ov[k].p != null && !isNaN(+ov[k].p)) return { p: +ov[k].p, f: ov[k].f || 'Precio del usuario', fe: ov[k].fe || '', n: ov[k].n || '', usr: true };
    var nn = norm(nombre);
    var mc = nn.match(/^cajas de ceramica (\d+) x (\d+) cm \(([\d.]+) m2\/caja\)$/), mz = nn.match(/^piezas para zocalo \(cortadas de (\d+) x (\d+) cm\)$/);
    var CC = root.Calc || (typeof require !== 'undefined' ? require('./calc.js') : null);
    if (CC && CC.PERFILES) {
      if (!COSTOS._pf) { COSTOS._pf = {}; Object.keys(CC.PERFILES).forEach(function (k) { var P = CC.PERFILES[k]; COSTOS._pf[norm(P.n) + '|u'] = { p: P.p, f: 'Ochoa (web): ' + P.n.replace(/ \(pieza de 20'\)$/, '') + ', cód. ' + P.cod, fe: '10/12/2026', n: 'Pieza de 20\' (6.096 m)', def: true }; }); Object.keys(CC.TOLAS).forEach(function (k) { var T = CC.TOLAS[k]; COSTOS._pf[norm(T.n) + '|lb'] = { p: Math.round(T.p / T.lb * 100) / 100, f: 'Ochoa (web): tola negra ' + T.d + ' RD$' + T.p.toFixed(2) + ' ÷ ' + T.lb + ' lb, cód. ' + T.cod, fe: '10/12/2026', n: 'Precio por libra', def: true }; }); Object.keys(CC.ESPARRAGOS || {}).forEach(function (k) { var e = CC.ESPARRAGOS[k]; COSTOS._pf[norm('Tornillo espárrago (varilla roscada) ø ' + k + '" × 6\' para pernos de anclaje') + '|u'] = { p: e[0], f: 'Ochoa (web): tornillo espárrago ' + k + '" × 6\', cód. ' + e[1], fe: '10/12/2026', n: 'Referencia de tus bases: perno 5/8" × 12" con tuerca y arandela RD$120 (Pescozón 10.03)', def: true }; }); Object.keys(CC.TUERCAS).forEach(function (k) { var t = CC.TUERCAS[k]; COSTOS._pf[norm('Tuercas hexagonales galvanizadas ' + k + '"') + '|u'] = { p: t[0], f: 'Ochoa (web): tuerca hexagonal galvanizada ' + k + '", cód. ' + t[1], fe: '10/12/2026', n: '', def: true }; COSTOS._pf[norm('Arandelas planas galvanizadas ' + k + '"') + '|u'] = { p: t[2], f: 'Ochoa (web): arandela plana galvanizada ' + k + '", cód. ' + t[3], fe: '10/12/2026', n: '', def: true }; }); }
      var hit = COSTOS._pf[nn + '|' + und]; if (hit) return hit;
    }
    if (mc && und === 'caja') { var c1 = cerM2(+mc[1], +mc[2]); return { p: Math.round(c1.p * +mc[3] * 100) / 100, f: c1.f + ' × ' + mc[3] + ' m²/caja', fe: 'Bases', n: 'Precio por m² RD$' + c1.p.toFixed(2) + '; edítalo con la cerámica que elijas', def: true }; }
    if (mz && und === 'u') { var c2 = cerM2(+mz[1], +mz[2]), ar = (+mz[1]) * (+mz[2]) / 10000; return { p: Math.round(c2.p * ar * 100) / 100, f: c2.f + ' × ' + ar + ' m² por pieza', fe: 'Bases', n: 'Precio por m² RD$' + c2.p.toFixed(2), def: true }; }
    for (var i = 0; i < COSTOS.PRECIOS.length; i++) { var r = COSTOS.PRECIOS[i]; if (r.u === und && new RegExp(r.re).test(nn)) return { p: r.p, f: r.f, fe: r.fe, n: r.n, x: !!r.x, def: true }; }
    return null;
  };
  // Valoriza una lista de insumos {nombre, und, cant, comprar}. Precio con ITBIS; se separa el ITBIS.
  COSTOS.valorizar = function (items, ov) {
    var nombres = items.map(function (i) { return norm(i.nombre); });
    var tiene = function (re) { return nombres.some(function (x) { return re.test(x); }); };
    var con = 0, sin = 0, falt = 0, lin = items.map(function (i) {
      if (COSTOS.esMO(i.nombre)) return { i: i, mo: true };
      var nn = norm(i.nombre), m = nn.match(/^acero o (\S+)"$/);
      // Mismo material en dos presentaciones: se suma solo la de compra (varillas / cajas).
      if (m && tiene(new RegExp('^varillas o ' + m[1].replace('/', '\\/') + '"'))) return { i: i, eq: 'Equivale a las varillas; no se suma' };
      if (/^piezas de ceramica/.test(nn) && tiene(/^cajas de ceramica/)) return { i: i, eq: 'Equivale a las cajas; no se suma' };
      var pr = COSTOS.precio(i.nombre, i.und, ov), q = +i.comprar || 0;
      if (!pr) { falt++; return { i: i, pr: null }; }
      var imp = q * pr.p; con += imp; sin += pr.x ? imp : imp / (1 + COSTOS.ITBIS);
      return { i: i, pr: pr, imp: imp };
    });
    return { lin: lin, con: con, sin: sin, itbis: con - sin, falt: falt };
  };

  // ---- Mano de obra ----
  function brTxt(br) { return COSTOS.CAT_ORD.filter(function (c) { return br[c]; }).map(function (c) { return br[c] + ' ' + c; }).join(' + '); }
  COSTOS.brTxt = brTxt;
  COSTOS.parseBr = function (t) { var br = {}, ok = false; String(t || '').toUpperCase().replace(/(\d+(?:\.\d+)?)\s*(MA|T1|T2|T3|AY|TC|PE)|(MA|T1|T2|T3|AY|TC|PE)\s*(\d+(?:\.\d+)?)/g, function (m, n1, c1, c2, n2) { var c = c1 || c2, n = +(n1 || n2); if (n > 0) { br[c] = (br[c] || 0) + n; ok = true; } return m; }); return ok ? br : null; };
  // Definición efectiva de una actividad (con ajustes del usuario mo = {cod: {r, br}}).
  COSTOS.act = function (cod, mo) {
    var o = (mo && mo[cod]) || {};
    if (COSTOS.DEST[cod]) { var dd = COSTOS.DEST[cod], pu = o.pu !== undefined && o.pu !== '' ? +o.pu : dd.pu; return { cod: cod, d: dd.d, u: dd.u, dest: true, pu: pu, pend: !(pu > 0), ajust: o.pu !== undefined && o.pu !== '', cc: false, f: dd.f, ref: '' }; }
    var b = COSTOS.ACTS[cod] || COSTOS.PEND[cod]; if (!b) return null;
    var r = o.r !== undefined && o.r !== '' ? +o.r : b.r, br = o.br ? COSTOS.parseBr(o.br) : b.br;
    var pend = !(r > 0) || !br;
    return { cod: cod, d: b.d, u: b.u, r: r, br: br || {}, pend: pend, ajust: !!(o.r !== undefined && o.r !== '' || o.br), cc: !!COSTOS.ACTS[cod], f: b.f || (COSTOS.ACTS[cod] ? COSTOS.ACT_FUENTE : ''), ref: b.ref || '' };
  };
  COSTOS.costoBrigada = function (br, per) { var s = 0; for (var c in br) s += br[c] * COSTOS.CATS[c][per === 'b' ? 'b' : 'a']; return s; };

  // Actividades y cantidades de cada cálculo, tomadas de la cubicación del resultado.
  function mdv(res, re) { var s = 0; (res.metrado || []).forEach(function (m) { if (re.test(norm(m.nombre))) s += m.cant; }); return s; }
  function n(v) { v = parseFloat(v); return isNaN(v) ? 0 : v; }
  function encCol(b) { var x = Math.max(b, 0); return x <= 0.30 ? ['H050201', 'H050301'] : x <= 0.40 ? ['H050202', 'H050302'] : x <= 0.50 ? ['H050203', 'H050303'] : x <= 0.60 ? ['H050204', 'H050304'] : ['H050205', 'H050305']; }
  COSTOS.actividades = function (id, inp, res, S) {
    var L = [], add = function (cod, cant, nota, pc) { if (cant > 0) L.push({ cod: cod, cant: cant, nota: nota || '', pc: !!pc }); };
    inp = inp || {};
    var qq = mdv(res, /^acero de refuerzo \(peso neto/) / 45.359237;
    var PC = 'Por confirmar: no hay partida exacta en ConstruCosto, CNS ni tus bases; se usa la más parecida';
    if (id === 'muro') {
      var B = (S && S.bloques && S.bloques[inp.bloque]) || { L: 0.40, H: 0.20, junta: 0.01 }, bk = String(inp.bloque || '6');
      var nb = mdv(res, /^muro de bloques .*area neta/) / ((B.L + B.junta) * (B.H + B.junta));
      add(bk === '4' ? 'H006001' : bk === '8' ? 'H006003' : 'H006002', nb, 'Bloques colocados = área neta ÷ (' + (B.L + B.junta) + ' × ' + (B.H + B.junta) + ' m)');
      add('H040106', qq);
    }
    else if (id === 'zapataMuro') { var lz = mdv(res, /^zapata de muro \(longitud\)/), ez = n(inp.espesor); add('H040110', lz); if (ez <= 0.40) add('H050601', lz, 'Moldes de zapata hasta 0.40 m de altura, por ml'); else if (ez <= 0.50) add('H050602', lz); else if (ez <= 0.60) add('H050603', lz); else add('H050610', lz * 2 * ez / 0.10, 'Altura ' + ez + ' m ÷ 0.10 × 2 caras'); }
    else if (id === 'zapataCol') { var ae = mdv(res, /^encofrado/); add('H040106', qq); add('H050501', ae, 'Moldes de muro por cara, aplicado a zapata (aprobado 10/12/2026)'); add('H050502', ae, 'Moldes de muro por cara, aplicado a zapata (aprobado 10/12/2026)'); }
    else if (id === 'columna') { var lc = mdv(res, /^longitud de columnas/), ec = encCol(Math.max(n(inp.b), n(inp.h))); add('H040102', lc, 'Partida para columnas hasta 6 varillas de 1/2"'); add(ec[0], lc); add(ec[1], lc); add('H050901', mdv(res, /^encofrado/)); }
    else if (id === 'viga') { var lv = mdv(res, /^longitud de vigas/), b = n(inp.b), h = n(inp.h); add('H040103', lv, 'Partida para vigas hasta 0.20 × 0.40 m'); if (b <= 0.20 && h <= 0.50) add(h <= 0.30 ? 'H050605' : h <= 0.40 ? 'H050606' : 'H050607', lv); else { add('H050609', lv * b / 0.10, 'Fondo ' + b + ' m ÷ 0.10'); add('H050610', lv * 2 * h / 0.10, 'Altura ' + h + ' m ÷ 0.10 × 2 caras'); } add('H050902', mdv(res, /^encofrado/)); }
    else if (id === 'losa') { add('H040106', qq); add('H050701', mdv(res, /^encofrado de fondo/), 'Falso piso hasta 2.75 m de altura'); add('H050903', mdv(res, /^encofrado de fondo/)); }
    else if (id === 'pintura') { var ap = mdv(res, /^pintura de (muros|techo)/), mn = Math.max(1, Math.round(n(inp.manos) || 2)); add('H160101', ap); if (mn > 1) add('H160102', ap * (mn - 1), (mn - 1) + ' mano(s) adicional(es)'); }
    else if (id === 'panete') { add('H060209', mdv(res, /^panete de muros/), 'Interior o exterior hasta 3 m'); add('H060213', mdv(res, /^fino de techo/), 'Pañete de techo (2 cm mínimo)'); add('H060223', mdv(res, /^cantos/)); add('H060232', mdv(res, /^mochetas/), 'Mochetas de 0.15 m'); }
    else if (id === 'sheetrock') { var as = mdv(res, /^muro de (sheetrock|densglass)/); add('H070101', as, 'Partida por m² de pared'); add('H070104', as * (n(inp.caras) || 2), 'Masilla en ' + (n(inp.caras) || 2) + ' cara(s)'); }
    else if (id === 'plafon') add('H070401', mdv(res, /^plafon .*area/));
    else if (id === 'techo') { add('H100101', mdv(res, /^fino de techo/), 'Sin incluir subida de materiales'); add('IMP', mdv(res, /^impermeabilizacion/)); }
    else if (id === 'acera') add('H190110', mdv(res, /^hormigon .*volumen neto/) || n(inp.largo) * n(inp.ancho) * (n(inp.espesor) || 0.10), 'Incluye colocación del hormigón (acera de 10 cm)');
    else if (id === 'excavacion') { var su = inp.suelo || 'tierra'; add(su === 'roca' ? 'H030103' : 'H030101', mdv(res, /^excavacion/), su === 'roca' ? '' : 'Excavación a mano en tierra'); add('REL', mdv(res, /^relleno/)); }
    else if (id === 'metalica') { var b3 = inp.baseHer === 'p1003'; add(b3 ? 'HE3' : 'HER', mdv(res, /^acero de la estructura/), 'Incluye columnas, vigas, correas, placas y pernos'); add(b3 ? 'OG3' : 'OG1', mdv(res, /^izaje con camion grua/)); }
    else if (id === 'aluzinc') { add('ALZ', mdv(res, /^(cubierta|cierre lateral) de aluzinc/)); add('BAJ', mdv(res, /^bajantes/)); }
    else if (id === 'ceramica') { var pz = String(inp.pieza || '40'), ac = mdv(res, /^(piso|ceramica|area)/); if (!ac) ac = n(inp.largo) * n(inp.ancho); var big = pz === '60x120', porc = /^(45|50|60|20x60|30x60)$/.test(pz); if (big) add('H090115', ac, 'Partida de porcelanato hasta 60 × 60, aplicada a 60 × 120 (aprobado 10/12/2026)'); else add(porc ? 'H090115' : 'H090104', ac); add(porc || big ? 'H090206' : 'H090202', mdv(res, /^zocalo/)); }
    return L;
  };
  // Valoriza las actividades. per = 'a'|'b'; mo = ajustes del usuario; plazo = días deseados (0 = 1 brigada).
  COSTOS.manoObra = function (acts, mo, per, plazo) {
    var tot = 0, pend = 0, pers = {}, lin = acts.map(function (x) {
      var a = COSTOS.act(x.cod, mo); if (!a) return null;
      if (a.pend) { pend++; return { a: a, cant: x.cant, nota: x.nota, pc: x.pc, pend: true }; }
      if (a.dest) { var id = x.cant * a.pu; tot += id; return { a: a, cant: x.cant, nota: x.nota, pc: x.pc, imp: id, dest: true }; }
      var cb = COSTOS.costoBrigada(a.br, per), dias1 = x.cant / a.r, nb = plazo > 0 ? Math.max(1, Math.ceil(dias1 / plazo - 1e-9)) : 1, imp = x.cant * cb / a.r;
      tot += imp; for (var c in a.br) pers[c] = Math.max(pers[c] || 0, a.br[c] * nb);
      return { a: a, cant: x.cant, nota: x.nota, pc: x.pc, cb: cb, dias: dias1 / nb, nb: nb, imp: imp };
    }).filter(Boolean);
    return { lin: lin, total: tot, pend: pend, pers: pers };
  };
  // Agrupa actividades iguales (para el proyecto).
  COSTOS.agrupar = function (lists) { var m = {}, o = []; lists.forEach(function (l) { (l || []).forEach(function (x) { if (!m[x.cod]) { m[x.cod] = { cod: x.cod, cant: 0, nota: x.nota, pc: x.pc }; o.push(x.cod); } m[x.cod].cant += x.cant; }); }); return o.map(function (k) { return m[k]; }); };

  if (typeof module !== 'undefined' && module.exports) module.exports = COSTOS; else root.COSTOS = COSTOS;
})(this);

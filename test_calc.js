const C=require('./calc.js'); let fails=0;
function eq(name,got,exp,tol){ const ok=Math.abs(got-exp)<=tol; if(!ok)fails++; console.log((ok?'OK  ':'FALLA')+' '+name+': '+got.toFixed(4)+' (esperado '+exp.toFixed(4)+')'); }
const get=(r,n)=>r.items.concat(r.metrado||[]).find(i=>i.nombre.startsWith(n));
const S=C.settings(); const S0=C.settings({desp:{acero:0}});
// 1) Caso ConstruApp: zapata de columnas 1.50x1.50x0.45, desplante 0.9, cangrejos 0.15/0.15, X 3/8, Y 1/2, 1 camada, 4 barras 3/4, f'c 210 a mano
let r=C.M.zapataCol({x:1.5,y:1.5,espesor:0.45,desplante:0.9,sepX:0.15,sepY:0.15,diamX:'3/8',diamY:'1/2',camadas:1,nBarras:4,diamCol:'3/4',dosif:'fc210',metodo:'mano'},S0);
eq('ConstruApp acero X 3/8 (0.24 qq)',get(r,'Acero Ø 3/8').cant,0.24,0.006);
eq('ConstruApp acero Y 1/2 (0.43 qq)',get(r,'Acero Ø 1/2').cant,0.43,0.006);
eq('ConstruApp pichon 3/4 (0.33 qq)',get(r,'Acero Ø 3/4').cant,0.33,0.006);
eq('ConstruApp mano obra acero (1.00 qq)',get(r,'Mano de obra').cant,1.00,0.01);
eq('ConstruApp mezclado (1.06 m3)',get(r,'Mezclado').cant,1.06,0.005);
eq('ConstruApp arena (0.54 m3)',get(r,'Arena').cant,0.54,0.005);
eq('ConstruApp grava (0.74 m3)',get(r,'Grava').cant,0.74,0.005);
eq('ConstruApp agua (55.28 gl)',get(r,'Agua').cant,55.28,0.1);
eq('ConstruApp cemento (9.50 fda)',get(r,'Cemento').cant,9.50,0.02);
// 2) Hormigon 5 m3 sin desperdicio f'c210: 44.74 fda, 2.55 arena, 3.50 grava, 260.26 gl
r=C.M.hormigon({modo:'vol',volumen:5,desp:0,dosif:'fc210',metodo:'mano'},S);
eq('ConstruApp hormigon cemento (44.74)',get(r,'Cemento').cant,44.74,0.01); eq('hormigon arena (2.55)',get(r,'Arena').cant,2.55,0.005);
eq('hormigon grava (3.50)',get(r,'Grava').cant,3.50,0.005); eq('hormigon agua (260.26)',get(r,'Agua').cant,260.26,0.05);
// 3) P27: 1:3:5 a mano por m3 con 5 %
r=C.M.hormigon({modo:'vol',volumen:1,dosif:'1:3:5',metodo:'lig'},S);
eq('1:3:5 cemento',get(r,'Cemento').cant,6.4*1.05,1e-9); eq('1:3:5 arena',get(r,'Arena').cant,0.5229*1.05,1e-9);
if(get(r,'Mezclado con ligadora').cant<1.04) {fails++;console.log('FALLA metodo');}
// 4) Pintura ConstruApp 7x3 dos manos: 1.65 gl; aplicacion 21 m2; andamios 21 m2
r=C.M.pintura({largo:7,alto:3,aberturas:0,techo:0,manos:2,sellador:false,andamio:true,criterio:'construapp'},S);
eq('pintura gal (1.65)',get(r,'Pintura').cant,1.65,1e-9); eq('aplicacion',get(r,'Total a pintar').cant,21,1e-9); eq('andamios',get(r,'Andamios').cant,21,1e-9);
// 5) Muro 10x2.6 bloque 6": bloques y mortero P27
r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'6',sepV:0,sepH:0,diamV:'3/8',diamH:'3/8',relleno:false},C.settings({bloquesCriterio:'geo'}));
eq('bloques 6"',get(r,'Bloques').cant,26/(0.41*0.21)*1.05,1e-6);
const vm=26*0.024*1.30; eq('cemento mortero',get(r,'Cemento').cant,vm*11.51,1e-6);
// 6) Muro 8" refuerzo vertical: 14 varillas x 3.0 m
r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'8',sepV:0.8,diamV:'3/8',sepH:0,diamH:'3/8',relleno:false},S0);
eq('acero vertical muro',get(r,'Acero Ø 3/8').cant,14*3.0*0.560/45.359237,1e-6);
eq('alambre 2 lb/qq',get(r,'Alambre').cant,get(r,'Acero Ø 3/8').cant*2,1e-9);
// 7) Columna 0.30x0.30x3, 4 var 1/2, estribos 3/8 @0.15 (sin desperdicio de acero)
r=C.M.columna({b:0.3,h:0.3,altura:3,cantidad:1,nVar:4,diamVar:'1/2',diamEst:'3/8',sepEst:0.15,dosif:'1:2:4',metodo:'mano'},S0);
eq('col acero 1/2',get(r,'Acero Ø 1/2').cant,4*3.5*0.994/45.359237,1e-6);
eq('col estribos 3/8',get(r,'Acero Ø 3/8').cant,21*1.08*0.560/45.359237,1e-6);
eq('col cemento',get(r,'Cemento').cant,0.27*1.05*8.23,1e-6);
// 8) Ceramica 4x5 con 40 cm
r=C.M.ceramica({largo:4,ancho:5,pieza:40},S);
eq('piezas',get(r,'Piezas').comprar,138,0); eq('cajas',get(r,'Cajas').comprar,20,0);
// 9) Zapata de muros: 10 m, 0.60 x 0.30, cangrejos 3/8 @0.20
r=C.M.zapataMuro({ancho:0.6,espesor:0.3,desplante:0.9,largo:10,sepCang:0.2,diamCang:'3/8',nLong:3,diamLong:'1/2',sepBast:0.4,diamBast:'3/8',dosif:'1:2:4',metodo:'mano'},S0);
const nC=Math.ceil(9.85/0.2-1e-9)+1, lC=(0.6-0.15)+2*(0.3-0.15);
const qC=nC*lC*0.56/45.359237, nB=Math.ceil(10/0.4-1e-9)+1, lB=0.9+0.3-0.075+0.4, qB=nB*lB*0.56/45.359237;
eq('zapata muro 3/8 (cangrejos+bastones)',get(r,'Acero Ø 3/8').cant,qC+qB,1e-6);
eq('zapata muro MO ml',get(r,'Mano de obra').cant,10,1e-9);

// ===== v3 =====
// 10) Muro P27: 13 u/m2
r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'8',sepV:0,sepH:0,diamV:'3/8',diamH:'3/8',relleno:false},S);
eq('bloques P27 13/m2 (338)',get(r,'Bloques').comprar,338,0);
// 11) Pintura P27 2 manos 21 m2: 1.764 gal; masilla 0.65877; primer 1.764
r=C.M.pintura({largo:7,alto:3,aberturas:0,techo:0,manos:2,sellador:true,andamio:false},S);
eq('pintura P27 gal',get(r,'Pintura acr').cant,21*0.084,1e-9); eq('masilla P27',get(r,'Masilla').cant,21*0.03137,1e-9); eq('primer P27',get(r,'Pintura primer').cant,21*0.084,1e-9);
r=C.M.pintura({largo:7,alto:3,aberturas:0,techo:0,manos:1},S); eq('pintura P27 1 mano',get(r,'Pintura acr').cant,21*0.04609,1e-9);
// 12) Panete: muro 10x2.6 2 caras = 52 m2; cantos 5 ml; mochetas 4 ml
r=C.M.panete({largo:10,alto:2.6,aberturas:0,caras:2,techo:0,cantos:5,mochetas:4,andamio:true},S);
const vP=52*0.0325+5*0.0325+4*0.0104;
eq('panete cemento',get(r,'Cemento').cant,vP*9.21,1e-9); eq('panete arena fina',get(r,'Arena fina').cant,vP*1.071,1e-9);
eq('panete cal',get(r,'Cal').cant,vP*3.213,1e-9); eq('panete agua',get(r,'Agua').cant,vP*45.24,1e-9);
// 13) Sheetrock AP-110 con 30.11 m2 reproduce el analisis
r=C.M.sheetrock({largo:30.11,alto:1,aberturas:0,caras:2,plancha:'sr',esquineros:0,andamio:true},S);
eq('SR planchas 23',get(r,'Planchas').cant,23,1e-9); eq('SR paral 19',get(r,'Paral').cant,19,1e-9); eq('SR masilla 3.62',get(r,'Masilla').cant,3.62,1e-9); eq('SR andamio 16',get(r,'Andamio').cant,16,1e-9);
// 14) Plafon 2x2 casa 7x3 (habitacion 2.70x4.80): cuadricula 8x5=40
r=C.M.plafon({largo:4.8,ancho:2.7,tipo:'2x2',desp:0},S);
eq('plafon 2x2 4.8x2.7',get(r,'Plafones').cant,Math.ceil(4.8/0.6096)*Math.ceil(2.7/0.6096),0);
eq('cross tee 4 = n/2',get(r,"Cross Tee 4").cant,20,1e-9);
// 15) Techo 10x8 imper: rollos 80*0.115=9.2 -> 10
r=C.M.techo({largo:10,ancho:8,extra:0,fino:true,imper:true},S);
eq('rollos',get(r,'Rollo').comprar,10,0); eq('fino cemento',get(r,'Cemento').cant,80*0.035*9.21,1e-9);
// 16) Acera 10x1.2x0.10 industrial: 1.26 m3
r=C.M.acera({largo:10,ancho:1.2,espesor:0.10,hormigon:'ind',fibra:true},S); eq('acera hormigon',get(r,'Hormigón 210').cant,1.26,1e-9); eq('fibra',get(r,'Fibra').cant,1.2,1e-9);
// 17) Excavacion 10x0.6x1 con zapata 1.8 m3, caliche, esponj 1.3, camion 6
r=C.M.excavacion({largo:10,ancho:0.6,prof:1,estructura:1.8,caliche:true,esponj:1.3,camion:6},S);
eq('caliche',get(r,'Material de relleno').cant,4.2*1.25,1e-9); eq('compactador',get(r,'Compactador').cant,2.1,1e-9);
eq('viajes',get(r,'Viajes').comprar,2,0);
// 18) Ceramica 60x120 rectangular + zocalo
r=C.M.ceramica({largo:4,ancho:5,pieza:'60x120',m2Caja:1.44,zocalo:18,zocaloAlto:10},S);
eq('piezas 60x120',get(r,'Piezas de cer').comprar,Math.ceil(22/0.72-1e-9),0); eq('zocalo piezas',get(r,'Piezas para z').cant,18*1.1/(12*0.6),1e-9);
// 19) Analisis de las bases: P27 AP-003 x 10 m2 con desglose
var B=require('./bases.js');var ap3=B.BASES.filter(function(x){return x.b==='P27'&&x.c==='AP-003';})[0];
r=C.M.analisisBase(ap3,10,true,B.BASES_SUB);
eq('AP-003 bloques',get(r,'Bloque').cant,130,1e-9); eq('AP-003 cemento',get(r,'Cemento gris').cant,0.416*11.51+0.934*6.4,1e-6);
eq('bases cargadas',B.BASES.length,1126,0);
// 20) Metrado
r=C.M.columna({b:0.3,h:0.3,altura:3,cantidad:4,nVar:4,diamVar:'1/2',sepEst:0.15,diamEst:'3/8'},C.settings({}));
eq('metrado col m3',get(r,'Hormigón').cant,1.08,1e-9); eq('metrado encofrado col',get(r,'Encofrado').cant,14.4,1e-9);
r=C.M.muro({largo:10,alto:2.6,aberturas:2,bloque:'6'},C.settings({}));eq('metrado muro m2',get(r,'Muro de bloques').cant,24,1e-9);
r=C.M.excavacion({largo:5,ancho:2,prof:1,estructura:2,suelo:'tierra',camion:6},C.settings({}));eq('metrado bote',get(r,'Bote').cant,2.5,1e-9);
// ---- v3.3 costos ----
{
  const assert = (c, m) => { if (c) console.log('OK   ' + m); else { fails++; console.log('FALLA ' + m); } };
  const S2 = C.settings({});
  const K = require('./costos.js');
  const rc = C.M.columna({ cantidad: 2, b: 0.3, h: 0.3, altura: 3, dosif: '1:2:4', metodo: 'mano', nVar: 4, diamVar: '1/2', sepEst: 0.15, diamEst: '3/8' }, S2);
  const v = K.valorizar(rc.items, {});
  const ac = v.lin.find(l => /^Acero Ø 1\/2/.test(l.i.nombre));
  assert(ac.eq, 'acero en qq no se suma si hay varillas');
  const cem = v.lin.find(l => l.i.nombre === 'Cemento gris');
  assert(cem.pr.p === 540 && Math.abs(cem.imp - cem.i.comprar * 540) < 1e-6, 'precio cemento');
  const ex = v.lin.filter(l => l.pr && l.pr.x).reduce((s, l) => s + l.imp, 0);
  assert(ex > 0 && Math.abs((v.sin - ex) * 1.18 + ex - v.con) < 1e-6, 'ITBIS 18 % (mezclado exento)');
  const acts = K.actividades('columna', {}, rc);
  assert(acts.some(a => a.cod === 'H050201') && !acts.some(a => a.cod === 'VAC'), 'actividades columna');
  const mo = K.manoObra([{ cod: 'H060209', cant: 56 }], {}, 'a', 0);
  // H060209: 28 m²/día, 1 T1 + 1 T3 + 1 AY + 1 TC → 4248.86+2978.81+2293.70+1952.47 = 11473.84/día; 56 m² = 2 días
  assert(Math.abs(mo.lin[0].dias - 2) < 1e-9 && Math.abs(mo.total - 2 * 11473.84) < 0.01, 'MO pañete');
  const mo2 = K.manoObra([{ cod: 'H060209', cant: 56 }], {}, 'a', 1);
  assert(mo2.lin[0].nb === 2 && mo2.pers.T1 === 2, 'plazo 1 día → 2 cuadrillas');
  const p = K.manoObra([{ cod: 'H006002', cant: 300 }], {}, 'a', 0);
  assert(p.pend === 0 && Math.abs(p.lin[0].dias - 2) < 1e-9 && p.total > 0, 'bloques 6" por unidad (H006002, 150 u/día)');
  const rl = K.manoObra([{ cod: 'REL', cant: 10 }, { cod: 'IMP', cant: 20 }], {}, 'a', 0);
  assert(Math.abs(rl.total - (10 * 299.12 + 20 * 242)) < 0.01 && rl.pend === 0, 'destajo relleno y lona');
  const rl2 = K.manoObra([{ cod: 'REL', cant: 10 }], { REL: { pu: 350 } }, 'a', 0);
  assert(Math.abs(rl2.total - 3500) < 0.01, 'destajo con precio del usuario');
  assert(Math.abs(K.precio('Cajas de cerámica 30 × 60 cm (1.44 m²/caja)', 'caja').p - 1437.16) < 0.01, 'precio caja cerámica');
  const vz = K.valorizar([{ nombre: 'Mezclado a mano', und: 'm³', cant: 1, comprar: 1 }], {});
  assert(Math.abs(vz.sin - vz.con) < 0.01 && vz.con > 0, 'mezclado exento de ITBIS');
  const rm = C.M.muro({ largo: 10, alto: 2.6, aberturas: 2, bloque: '6' }, S2), am = K.actividades('muro', { bloque: '6' }, rm, S2), bq = S2.bloques['6'];
  assert(am.some(a => a.cod === 'H006002' && Math.abs(a.cant - 24 / ((bq.L + bq.junta) * (bq.H + bq.junta))) < 1e-6), 'muro → bloques por unidad');
  // v3.5 estructura liviana y aluzinc
  const rmet = C.M.metalica({ largo: 12, ancho: 6, aguas: '1', pendiente: 10, altura: 3, voladizo: 0.5, sepP: 4, colPorPortico: 2, perfCol: 'g3x3-15', perfViga: 'g2x4-16', vigPiezas: 1, perfCor: 'g2x3-16', sepCor: 1, placaA: 20, placaB: 20, espPlaca: '1/4', pernos: 4, diamPerno: '1/2', largoPerno: 0.3, tuercas: 2, arandelas: 1 }, S2);
  assert(Math.abs(C.PERFILES['g3x3-15'].kgm - 3.517) < 0.01, 'peso tubo 3×3" 1.5 mm');
  assert(rmet.items.find(i => /3×3/.test(i.nombre)).comprar === 6 && rmet.items.find(i => /2×3/.test(i.nombre)).comprar === 18, 'piezas de columnas y correas');
  const vmet = K.valorizar(rmet.items, {}); assert(vmet.falt === 0, 'estructura: todo con precio');
  const mmet = K.manoObra(K.actividades('metalica', {}, rmet, S2), {}, 'a', 0); assert(mmet.pend === 0 && Math.abs(mmet.total - 12.38 * rmet.metrado.find(m => /^Acero/.test(m.nombre)).cant) < 0.01, 'MO herrería por libra');
  const ralz = C.M.aluzinc({ tipo: 'techo', largo: 12, ancho: 7, aguas: '2', pendiente: 15, canal: true, flashing: 6, bajantes: 2, altBajante: 3 }, S2);
  const area = 12 * 7 * Math.sqrt(1 + 0.15 * 0.15);
  assert(Math.abs(ralz.items.find(i => /^Aluzinc/.test(i.nombre)).cant - area * 1.08152) < 1e-6 && ralz.items.find(i => /^Canal/.test(i.nombre)).cant === 24, 'aluzinc: lámina y canal');
  assert(K.valorizar(ralz.items, {}).falt === 0, 'aluzinc: todo con precio');
  const malz = K.manoObra(K.actividades('aluzinc', {}, ralz, S2), {}, 'a', 0); assert(Math.abs(malz.total - (area * 373.67 + 2 * 1777.24)) < 0.01, 'MO aluzinc y bajantes');
  assert(K.precio('Plancha de acero (tola negra) 1/4" para placas base', 'lb').p === 27.12, 'precio tola por libra');
  assert(K.precio('Arena gruesa', 'm³', { 'arena gruesa|m³': { p: 1800 } }).p === 1800, 'precio del usuario manda');
  console.log('ok costos v3.4');
}
{ // v3.7 puntos validados de estructura liviana
  const assert = (c, m) => { if (c) console.log('OK   ' + m); else { fails++; console.log('FALLA ' + m); } };
  const C7 = require('./calc.js'), K7 = require('./costos.js'), S7 = C7.settings({});
  const b = { largo: 12, ancho: 6, aguas: '2', pendiente: 15, altura: 3, sepP: 4, colPorPortico: 2, perfCol: 'g3x3-15', perfViga: 'g2x4-16', perfCor: 'g2x3-16', sepCor: 1, placaA: 20, placaB: 20, espPlaca: '1/4', pernos: 4, diamPerno: '5/8', largoPerno: 0.30, tuercas: 2, arandelas: 1, grua: true };
  const r1 = C7.M.metalica(b, S7), e = r1.items.find(i => /espárrago/.test(i.nombre));
  assert(e && e.comprar === 6, 'pernos: 32 pernos de 0.30 m → 6 espárragos de 6\'');
  assert(K7.precio(e.nombre, 'u').p === 352.63, 'precio espárrago 5/8" Ochoa');
  const i3 = Object.assign({}, b, { baseHer: 'p1003' }), r3 = C7.M.metalica(i3, S7), lb3 = r3.metrado.find(m => /^Acero/.test(m.nombre)).cant;
  assert(Math.abs(r3.items.find(i => i.nombre === 'Motosoldadora').cant - lb3 * 28.09599772 / 10085.65) < 1e-9, 'motosoldadora base Pescozón 10.03');
  const m3 = K7.manoObra(K7.actividades('metalica', i3, r3, S7), {}, 'a', 0), hg = r3.metrado.find(m => /^Izaje/.test(m.nombre)).cant;
  assert(m3.pend === 0 && Math.abs(m3.total - (4.56 * lb3 + 531.11 * hg)) < 0.01, 'MO herrería 10.03 + operador de grúa');
  const rz = C7.M.metalica(Object.assign({}, b, { perfCor: 'z6' }), S7), cz = rz.items.find(i => /tipo Z/.test(i.nombre));
  assert(cz && cz.und === 'pie' && K7.valorizar(rz.items, {}).falt === 0, 'correa Z por pie con precio');
  const rz0 = C7.M.metalica(Object.assign({}, b, { perfCor: 'z6', grua: false }), S7), rzg = C7.M.metalica(Object.assign({}, b, { perfCor: 'g2x3-16', grua: false }), S7);
  assert(rz0.metrado.find(m => /^Acero/.test(m.nombre)).cant > 1000, 'correa Z entra en la libra de acero con 2.66 lb/pie');
  console.log('ok estructura v3.7');
}
{ // v3.6 lector de planos (DXF)
  const assert = (c, m) => { if (c) console.log('OK   ' + m); else { fails++; console.log('FALLA ' + m); } };
  const PL=require('./planos.js');
  const d=['0','SECTION','2','HEADER','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES',
   '0','LWPOLYLINE','8','LOSA','90','4','70','1','10','0','20','0','10','8000','20','0','10','8000','20','6000','10','0','20','6000',
   '0','LINE','8','MUROS','10','4000','20','0','11','4000','21','6000',
   '0','LWPOLYLINE','8','ARCO','90','2','70','1','10','0','20','0','42','1','10','2000','20','0','42','1',
   '0','INSERT','8','COL','2','C1','10','0','20','0','0','INSERT','8','COL','2','C1','10','8000','20','0','0','INSERT','8','COL','67','1','2','C1','10','1','20','1',
   '0','ENDSEC','0','EOF'].join('\n');
  const r=PL.parseDXF(d);
  assert(r.units===4,'unidades DXF mm');
  assert(Math.abs(r.layers.LOSA.area-48e6)<1e-6 && Math.abs(r.layers.LOSA.len-28000)<1e-6,'área y perímetro de polilínea cerrada');
  assert(Math.abs(r.layers.MUROS.len-6000)<1e-6,'longitud de línea');
  assert(Math.abs(r.layers.ARCO.area-Math.PI*1e6)<1e-3 && Math.abs(r.layers.ARCO.len-2*Math.PI*1000)<1e-3,'arcos por bulge');
  assert(r.layers.COL.blocks.C1===2,'conteo de bloques, sin espacio papel');
  console.log('ok planos v3.6');
}
console.log(fails? ('\nFALLAS: '+fails):'\nTodas las pruebas pasan'); process.exit(fails?1:0);

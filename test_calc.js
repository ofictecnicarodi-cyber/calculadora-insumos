const C=require('./calc.js'); let fails=0;
function eq(name,got,exp,tol){ const ok=Math.abs(got-exp)<=tol; if(!ok)fails++; console.log((ok?'OK  ':'FALLA')+' '+name+': '+got.toFixed(4)+' (esperado '+exp.toFixed(4)+')'); }
const get=(r,n)=>r.items.find(i=>i.nombre.startsWith(n));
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
r=C.M.pintura({largo:7,alto:3,aberturas:0,techo:0,manos:2,sellador:false,andamio:true},S);
eq('pintura gal (1.65)',get(r,'Pintura').cant,1.65,1e-9); eq('aplicacion',get(r,'Aplicaci').cant,21,1e-9); eq('andamios',get(r,'Andamios').cant,21,1e-9);
// 5) Muro 10x2.6 bloque 6": bloques y mortero P27
r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'6',sepV:0,sepH:0,diamV:'3/8',diamH:'3/8',relleno:false},S);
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
console.log(fails? ('\nFALLAS: '+fails):'\nTodas las pruebas pasan'); process.exit(fails?1:0);

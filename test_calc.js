const C=require('./calc.js'); const S=C.settings(); let fails=0;
function eq(name,got,exp,tol){ const ok=Math.abs(got-exp)<=tol; if(!ok)fails++; console.log((ok?'OK  ':'FALLA')+' '+name+': '+got.toFixed(4)+' (esperado '+exp.toFixed(4)+')'); }
const get=(r,n)=>r.items.find(i=>i.nombre.startsWith(n));
// 1) bloques: 10 m x 2.6 m, sin aberturas, 6": n=1/(0.41*0.21)=11.6144/m2 ; area=26 ; x1.05
let r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'6',sepV:0,sepH:0,diamV:'3/8',diamH:'3/8',relleno:false},S);
eq('bloques 6"',get(r,'Bloques').cant,26/(0.41*0.21)*1.05,1e-6);
// mortero de pega: area junta/m2 = n*(0.41*0.21-0.08)
const aj=1/(0.41*0.21)*(0.41*0.21-0.08); const vp=26*aj*0.05*1.10;
const cemP=vp*1.27*1/4/0.02832; eq('cemento pega',get(r,'Cemento').cant,cemP,1e-6);
// 2) hormigon 1 m3 1:2:3: v=1.05; cem=1.05*1.54*1/6/0.02832
r=C.M.hormigon({modo:'vol',volumen:1,dosif:'1:2:3'},S);
eq('cemento 1 m3',get(r,'Cemento').cant,1.05*1.54/6/0.02832,1e-6);
eq('arena 1 m3',get(r,'Arena').cant,1.05*1.54*2/6,1e-6);
eq('grava 1 m3',get(r,'Grava').cant,1.05*1.54*3/6,1e-6);
eq('agua gal',get(r,'Agua').cant,(1.05*1.54/6/0.02832)*42.64*0.55/3.785411784,1e-6);
// 3) acero: 100 m de 3/8" -> 100*0.560*1.05=58.8 kg = 1.2963 qq ; varillas=ceil(105/9.144)=12
r=C.M.losa({largo:10,ancho:10,espesor:0.1,sep:10,capas:1,diam:'3/8',dosif:'1:2:3'},S); // nX=floor(9.95/10)+1=1? 
console.log('losa acero qq',get(r,'Acero').cant.toFixed(4));
// 4) columna 0.30x0.30x3, 1 u, 4 var 1/2, estribo 3/8 @0.15: nE=ceil(3/.15)+1=21 ; per=2*(0.22+0.22)+0.2=1.08
r=C.M.columna({b:0.3,h:0.3,altura:3,cantidad:1,nVar:4,diamVar:'1/2',diamEst:'3/8',sepEst:0.15,dosif:'1:2:3'},S);
const lenL=4*3.5, lenE=21*1.08; const kg=(lenL*0.994+lenE*0.560)*1.05; 
const qqL=lenL*0.994*1.05/45.359237, qqE=lenE*0.560*1.05/45.359237;
eq('acero 1/2 col',get(r,'Acero Ø 1/2').cant,qqL,1e-6); eq('acero 3/8 col',get(r,'Acero Ø 3/8').cant,qqE,1e-6);
eq('hormigon col cem',get(r,'Cemento').cant,0.27*1.05*1.54/6/0.02832,1e-6);
// 5) ceramica 4x5 m, 40 cm: area 20 -> 22 m2 ; piezas 22/0.16=137.5 -> 138 ; cajas 22/1.12=19.64 -> 20
r=C.M.ceramica({largo:4,ancho:5,pieza:40},S);
eq('piezas',get(r,'Piezas').comprar,138,0); eq('cajas',get(r,'Cajas').comprar,20,0); eq('pegatodo fda',get(r,'Pegatodo').cant,5,1e-9);
// 6) pintura 10x2.5 muros -aberturas 4 => 21 m2 +techo 20 = 41; 2 manos: 41*2*1.1/30=3.0067 -> 4 gal
r=C.M.pintura({largo:10,alto:2.5,aberturas:4,techo:20,manos:2,sellador:true},S);
eq('pintura gal',get(r,'Pintura').cant,41*2*1.1/30,1e-9); eq('pintura comprar',get(r,'Pintura').comprar,4,0);
// 7) zapata 10x0.6x0.3, 3 var 1/2 long, transv 3/8 @0.20 ; r=0.075
r=C.M.zapata({largo:10,ancho:0.6,espesor:0.3,nLong:3,diamLong:'1/2',sepTrans:0.2,diamTrans:'3/8',dosif:'1:2:3'},S);
eq('zapata long 1/2 qq',get(r,'Acero Ø 1/2').cant,3*9.85*0.994*1.05/45.359237,1e-6);
const nT=Math.floor(9.85/0.2+1e-9)+1; eq('zapata transv 3/8 qq',get(r,'Acero Ø 3/8').cant,nT*0.45*0.560*1.05/45.359237,1e-6);
// 8) muro con refuerzo y relleno
r=C.M.muro({largo:10,alto:2.6,aberturas:0,bloque:'6',sepV:0.8,diamV:'3/8',sepH:0,diamH:'3/8',relleno:true},S);
const nV=Math.ceil(10/0.8)+1; eq("n verticales (14)",nV,14,0);
eq('acero vertical muro',get(r,'Acero Ø 3/8').cant,nV*3.0*0.560*1.05/45.359237,1e-6);
console.log(fails? ('\nFALLAS: '+fails):'\nTodas las pruebas pasan');
process.exit(fails?1:0);

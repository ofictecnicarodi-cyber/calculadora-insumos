(function(){
'use strict';
var C=window.Calc, $app=document.getElementById('app');
var KEY='calc_insumos_v1';
var st={ajustes:{},proyecto:[],ult:{},proyNombre:'',proyCliente:'',verVista:'',precios:{},mo:{},perMO:'a',plazo:''};
var K=window.COSTOS;
try{var raw=localStorage.getItem(KEY); if(raw) st=Object.assign(st,JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
function S(){return C.settings(st.ajustes);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t){var d=document.createElement('div');d.className='toast on';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},1800);}
function fmt(n){return Number(n).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2});}

var DIAM=[['3/8','Ø 3/8"'],['1/2','Ø 1/2"'],['5/8','Ø 5/8"'],['3/4','Ø 3/4"'],['1','Ø 1"']];
var DOS='DOS', MET='MET';
var PERF=Object.keys(Calc.PERFILES).map(function(k){return [k,Calc.PERFILES[k].n.replace(/^Perfil /,'').replace(/ \(pieza de 20'\)$/,'')];});
var TOL=Object.keys(Calc.TOLAS).map(function(k){return [k,k+'"'];});
function opts(l){var s=S();if(l==='DOS')return Object.keys(s.dosif).map(function(k){return [k,s.dosif[k].nombre];});if(l==='MET')return Object.keys(s.metodos).map(function(k){return [k,s.metodos[k]];});return l;}
function ico(p){return '<svg viewBox="0 0 64 64" fill="none" stroke="#0b4da8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+p+'</svg>';}
var MODS=[
 {id:'muro',t:'Muro de bloques',i:ico('<rect x="6" y="14" width="22" height="12" fill="#f26b6b"/><rect x="30" y="14" width="28" height="12"/><rect x="6" y="28" width="12" height="12"/><rect x="20" y="28" width="22" height="12" fill="#f26b6b"/><rect x="44" y="28" width="14" height="12"/><rect x="6" y="42" width="22" height="12"/><rect x="30" y="42" width="28" height="12" fill="#f26b6b"/>'),
  f:[['sec','Dimensiones'],['largo','Largo del muro','m'],['alto','Altura','m'],['aberturas','Aberturas (puertas/ventanas)','m²','0'],['bloque','Bloque','sel',[['4','4"'],['6','6"'],['8','8"']],'6'],
     ['sec','Refuerzo'],['sepV','Separación varillas verticales (0 = sin refuerzo)','m','0.80'],['diamV','Diámetro vertical','sel',DIAM],['sepH','Separación refuerzo horizontal (0 = sin)','m','0'],['diamH','Diámetro horizontal','sel',DIAM],['relleno','Rellenar celdas con refuerzo vertical','chk']]},
 {id:'hormigon',t:'Mezcla de hormigón',i:ico('<path d="M10 24h44l-6 28H16z" fill="#f26b6b"/><path d="M6 24h52"/><circle cx="26" cy="38" r="3"/><circle cx="38" cy="42" r="3"/>'),
  f:[['modo','Datos conocidos','sel',[['vol','Volumen'],['dim','Dimensiones']],'vol'],['volumen','Volumen','m³'],['largo','Largo','m'],['ancho','Ancho','m'],['espesor','Espesor','m'],['desp','Desperdicio (fracción: 0.10 = 10 %)','','0.05'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET]]},
 {id:'zapataMuro',t:'Zapata de muros',i:ico('<rect x="24" y="8" width="16" height="22"/><rect x="8" y="30" width="48" height="16" fill="#f26b6b"/><path d="M12 52h40"/>'),
  f:[['ancho','Ancho','m','0.60'],['espesor','Espesor','m','0.30'],['desplante','Altura de desplante','m','0.90'],['largo','Longitud del muro','m'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET],['sec','Acero'],['sepCang','Separación de cangrejos (transversales)','m','0.20'],['diamCang','Diámetro de cangrejos','sel',DIAM],['nLong','Varillas longitudinales (cantidad)','u','3'],['diamLong','Diámetro longitudinal','sel',DIAM,'1/2'],['sepBast','Separación de bastones (arranque del muro)','m','0.40'],['diamBast','Diámetro de bastones','sel',DIAM]]},
 {id:'zapataCol',t:'Zapata de columnas',i:ico('<rect x="24" y="8" width="16" height="22"/><rect x="8" y="30" width="48" height="16" fill="#f26b6b"/><path d="M12 52h40"/>'),
  f:[['x','Ancho X','m'],['y','Largo Y','m'],['espesor','Espesor','m'],['desplante','Altura de desplante','m','0.90'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET],['sec','Acero'],['sepX','Separación de cangrejos X','m','0.15'],['diamX','Ø acero en X','sel',DIAM],['sepY','Separación de cangrejos Y','m','0.15'],['diamY','Ø acero en Y','sel',DIAM,'1/2'],['camadas','Número de camadas','u','1'],['nBarras','Barras de la columna (pichón)','u','4'],['diamCol','Ø acero de la columna','sel',DIAM,'3/4']]},
 {id:'columna',t:'Columnas',i:ico('<rect x="22" y="6" width="20" height="52" fill="#f26b6b"/><path d="M22 18h20M22 30h20M22 42h20"/>'),
  f:[['cantidad','Cantidad de columnas','u','1'],['b','Lado b','m','0.30'],['h','Lado h','m','0.30'],['altura','Altura','m'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET],['sec','Acero'],['nVar','Varillas longitudinales por columna','u','4'],['diamVar','Diámetro longitudinal','sel',DIAM,'1/2'],['sepEst','Separación de estribos','m','0.15'],['diamEst','Diámetro de estribos','sel',DIAM]]},
 {id:'viga',t:'Vigas',i:ico('<rect x="6" y="24" width="52" height="16" fill="#f26b6b"/><path d="M16 24v16M28 24v16M40 24v16M52 24v16"/>'),
  f:[['cantidad','Cantidad de vigas','u','1'],['b','Ancho b','m','0.20'],['h','Peralte h','m','0.40'],['altura','Largo','m'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET],['sec','Acero'],['nVar','Varillas longitudinales por viga','u','4'],['diamVar','Diámetro longitudinal','sel',DIAM,'1/2'],['sepEst','Separación de estribos','m','0.20'],['diamEst','Diámetro de estribos','sel',DIAM]]},
 {id:'losa',t:'Losa maciza',i:ico('<path d="M6 30l26-14 26 14-26 14z" fill="#f26b6b"/><path d="M6 30v8l26 14 26-14v-8"/>'),
  f:[['largo','Largo','m'],['ancho','Ancho','m'],['espesor','Espesor','m','0.12'],['dosif','Tipo de mezcla','sel',DOS],['metodo','Método de mezclado','sel',MET],['sec','Acero'],['capas','Capas de malla','sel',[['1','1 capa'],['2','2 capas']],'1'],['diam','Diámetro','sel',DIAM],['sep','Separación en ambos sentidos','m','0.20']]},
 {id:'pintura',t:'Pintura',i:ico('<rect x="10" y="10" width="38" height="16" rx="3" fill="#f26b6b"/><path d="M48 18h6v14H32v8"/><rect x="28" y="40" width="8" height="16" rx="2"/>'),
  f:[['largo','Largo (perímetro) de muros','m'],['alto','Altura','m','2.60'],['aberturas','Aberturas a descontar','m²','0'],['techo','Techo / plafón a pintar','m²','0'],['manos','Manos de pintura','u','2'],['masilla','Incluir masilla (criterio P27)','chk',true],['sellador','Incluir primer / sellador (1 mano)','chk'],['andamio','Andamio','chk']]},
 {id:'panete',t:'Pañete y cantos',i:ico('<rect x="8" y="8" width="40" height="48" fill="#f26b6b"/><path d="M44 20l12-6v30l-12 6"/><path d="M14 20h28M14 32h28M14 44h28"/>'),
  f:[['sec','Muros'],['largo','Largo de muros','m'],['alto','Altura','m','2.60'],['aberturas','Aberturas a descontar (por cara)','m²','0'],['caras','Caras a pañetar','sel',[['1','1 cara'],['2','2 caras']],'2'],
     ['sec','Otros'],['techo','Fino de techo / plafón de hormigón','m²','0'],['cantos','Cantos (aristas)','ml','0'],['mochetas','Mochetas','ml','0'],['andamio','Andamio','chk']]},
 {id:'sheetrock',t:'Sheetrock / DensGlass',i:ico('<rect x="8" y="8" width="48" height="48"/><path d="M20 8v48M32 8v48M44 8v48" /><rect x="8" y="8" width="24" height="48" fill="#f26b6b" opacity=".85"/>'),
  f:[['largo','Largo del muro','m'],['alto','Altura','m','2.60'],['aberturas','Aberturas a descontar','m²','0'],['plancha','Plancha','sel',[['sr','Sheetrock 1/2"'],['mr','Sheetrock resistente a humedad 1/2"'],['dens','DensGlass 1/2"']],'sr'],['caras','Caras','sel',[['2','2 caras (AP-110)'],['1','1 cara']],'2'],['esquineros','Esquineros adicionales en cantos','ml','0'],['andamio','Andamio','chk']]},
 {id:'plafon',t:'Plafón 2x2 / 2x4',i:ico('<rect x="6" y="14" width="52" height="36"/><path d="M6 26h52M6 38h52M19 14v36M32 14v36M45 14v36"/><rect x="19" y="26" width="13" height="12" fill="#f26b6b"/>'),
  f:[['largo','Largo del ambiente','m'],['ancho','Ancho del ambiente','m'],['tipo','Plafón','sel',[['2x2','2 × 2 pies'],['2x4','2 × 4 pies']],'2x2'],['desp','Desperdicio (fracción: 0.05 = 5 %)','','0.05']]},
 {id:'techo',t:'Techo: fino e impermeabilización',i:ico('<path d="M4 34l28-18 28 18" fill="#f26b6b"/><path d="M10 34v18h44V34"/><path d="M4 34h56"/>'),
  f:[['largo','Largo del techo','m'],['ancho','Ancho del techo','m'],['extra','Área extra (pretiles, zabaletas)','m²','0'],['fino','Fino de techo con mortero','chk',true],['imper','Impermeabilización asfáltica 4 mm','chk',true],['andamio','Andamio','chk']]},
 {id:'metalica',t:'Estructura liviana galvanizada',i:ico('<path d="M6 30l26-16 26 16" fill="#f26b6b"/><path d="M12 27v27M52 27v27M22 21v33M42 21v33M6 30h52"/>'),
  f:[['largo','Largo (dirección de las correas)','m'],['ancho','Ancho (luz de las vigas)','m'],['aguas','Tipo de techo','sel',[['1','Un agua'],['2','Dos aguas']],'1'],['pendiente','Pendiente','%','10'],['altura','Altura de columnas (lado bajo)','m','3.00'],['voladizo','Alero o voladizo por lado','m','0'],
     ['sec','Pórticos'],['sepP','Separación entre pórticos','m','4.00'],['colPorPortico','Columnas por pórtico','u','2'],['perfCol','Perfil de columnas','sel',PERF,'g3x3-15'],['perfViga','Perfil de vigas','sel',PERF,'g2x4-16'],['vigPiezas','Perfiles por viga (2 = viga doble)','u','1'],
     ['sec','Correas'],['perfCor','Perfil de correas','sel',PERF.concat([['z6','Correa Z galvanizada 6" × 1/16" (1.55 mm), por pie']]),'g2x3-16'],['sepCor','Separación entre correas','m','1.00'],['pesoZ','Peso real de la correa Z, si el proveedor lo da (vacío = 2.66)','lb/pie',''],
     ['sec','Placas y anclajes'],['placaA','Placa base: lado A','cm','20'],['placaB','Placa base: lado B','cm','20'],['espPlaca','Espesor de placa','sel',TOL,'1/4'],['pernos','Pernos por placa','u','4'],['diamPerno','Diámetro de pernos','sel',DIAM,'1/2'],['largoPerno','Largo de cada perno','m','0.30'],['tuercas','Tuercas por perno','u','2'],['arandelas','Arandelas por perno','u','1'],
     ['sec','Rendimiento y terminación'],['baseHer','Base de herrería, consumibles y equipo','sel',[['p1001','Pescozón 10.01: estructura de cubierta con correas tubulares (por defecto, aprobada 10/12/2026)'],['p1003','Pescozón 10.03: columnas tubulares HG']],'p1001'],['acabado','Pintura de acabado (esmalte)','chk',false],['grua','Izaje con camión grúa','chk',false]]},
 {id:'aluzinc',t:'Techo y cierre de aluzinc',i:ico('<path d="M4 36l28-20 28 20" fill="#f26b6b"/><path d="M10 33l22-15 22 15M16 29l16-11 16 11M4 36h56M52 36v18"/>'),
  f:[['tipo','Trabajo','sel',[['techo','Cubierta de techo'],['cierre','Cierre lateral (pared)']],'techo'],['largo','Largo (o perímetro del cierre)','m'],['ancho','Ancho en planta con aleros (techo)','m'],['aguas','Tipo de techo','sel',[['1','Un agua'],['2','Dos aguas']],'1'],['pendiente','Pendiente (techo)','%','10'],
     ['alto','Altura del cierre (pared)','m'],['aberturas','Aberturas a descontar (pared)','m²','0'],
     ['sec','Remates y desagüe'],['canal','Canal de desagüe en los aleros (techo)','chk',true],['flashing','Cubrefalta / flashing','ml','0'],['bajantes','Bajantes pluviales de 4"','u','0'],['altBajante','Altura de cada bajante','m','3.00'],['andamio','Andamio tubular','chk',false]]},
 {id:'acera',t:'Acera de hormigón',i:ico('<path d="M4 40l18-14h38L42 40z" fill="#f26b6b"/><path d="M4 40v8h38l18-14v-8M42 40v8"/>'),
  f:[['largo','Largo','m'],['ancho','Ancho','m','1.20'],['espesor','Espesor','m','0.10'],['hormigon','Hormigón','sel',[['ind','Industrial 210 kg/cm²'],['obra','Hecho en obra']],'ind'],['dosif','Tipo de mezcla (si es en obra)','sel',DOS],['metodo','Método de mezclado (si es en obra)','sel',MET],['fibra','Fibra de polipropileno','chk',true]]},
 {id:'excavacion',t:'Excavación y relleno',i:ico('<path d="M4 22h56"/><path d="M14 22v24h36V22" fill="#f26b6b"/><path d="M40 10l10 12M46 8l8 10"/>'),
  f:[['largo','Largo de zanja','m'],['ancho','Ancho','m','0.60'],['prof','Profundidad','m','1.00'],['estructura','Volumen de la estructura dentro (zapata, etc.)','m³','0'],['caliche','Rellenar con caliche (bote de todo lo excavado)','chk',true],
     ['sec','Bote'],['suelo','Tipo de suelo (esponjamiento)','sel',[['tierra','Tierra común (1.25)'],['arcilla','Arcilla / suelo rocoso (1.43)'],['arena','Arena (1.11)'],['roca','Roca (1.50)'],['otro','Otro: indicar factor']],'tierra'],['esponj','Factor de esponjamiento (si elegiste Otro)','',''],['camion','Capacidad del camión (volteo típico 6 m³)','m³','6']]},
 {id:'ceramica',t:'Piso de cerámica',i:ico('<rect x="8" y="8" width="22" height="22" fill="#f26b6b"/><rect x="34" y="8" width="22" height="22"/><rect x="8" y="34" width="22" height="22"/><rect x="34" y="34" width="22" height="22" fill="#f26b6b"/>'),
  f:[['largo','Largo','m'],['ancho','Ancho','m'],['pieza','Tamaño de la pieza','sel',[['30','30 × 30 cm'],['40','40 × 40 cm'],['45','45 × 45 cm'],['50','50 × 50 cm'],['60','60 × 60 cm'],['20x60','20 × 60 cm'],['30x60','30 × 60 cm'],['60x120','60 × 120 cm']],'40'],['m2Caja','m² por caja (según la caja del producto)','m²','1.12'],
     ['sec','Zócalo (opcional)'],['zocalo','Largo de zócalo','ml','0'],['zocaloAlto','Altura del zócalo','cm','10']]}
];
function mod(id){return MODS.filter(function(m){return m.id===id;})[0];}

var view={n:'home'};
function go(v){if(window.__recargaPend&&v.n==='home'){location.reload();return;}view=v;render();window.scrollTo(0,0);}
function header(t,back){return '<header class="top">'+(back?'<button data-a="back" aria-label="Volver">‹</button>':'')+'<h1>'+esc(t)+'</h1>'+(back?'':'<button data-a="ajustes" aria-label="Ajustes">⚙</button>')+'</header>';}

function home(){
 var s=S();
 return header('Calculadora de Insumos')+'<div class="hero"><h2>'+esc(s.empresa||'Mi empresa')+'</h2><p>Calcula los materiales de tu obra. Elige un cálculo.</p></div><div class="grid">'+
  MODS.map(function(m){return '<button class="tile" data-a="mod" data-id="'+m.id+'"><div class="ico">'+m.i+'</div><span class="btn-tile">'+esc(m.t)+'</span></button>';}).join('')+'</div>'+
  '<div class="bar"><button class="btn" data-a="planos">📐 Lector de planos (DXF, PDF o imagen)</button></div>'+
  '<div class="bar"><button class="btn rosa" data-a="bases">Análisis de las bases ('+(window.BASES?BASES.length:0)+')</button></div>'+
  '<div class="bar"><button class="btn claro" data-a="precios">Precios de insumos</button><button class="btn claro" data-a="rendim">Rendimientos y jornales</button></div>'+
  '<div class="bar"><button class="btn claro" data-a="proyecto">Proyecto ('+st.proyecto.length+')</button><button class="btn claro" data-a="novedades">Novedades</button></div>'+
  '<div class="foot">Versión '+C.VERSION+' · se actualiza sola al abrirla con internet.<br>Coeficientes de tus bases AMAU, P27, Pescozón y Fantino; los marcados “por confirmar” valídalos en Ajustes.</div>';
}
function formHtml(m){
 var vals=Object.assign({},st.ult[m.id]||{});
 var h='<div class="card"><h3>'+esc(m.t)+'</h3>';
 m.f.forEach(function(f){
  var k=f[0];
  if(k==='sec'){h+='<h3 style="margin-top:16px;font-size:14px;color:#6b7a90">'+esc(f[1])+'</h3>';return;}
  var v=vals[k]; 
  if(f[2]==='chk'){var on=v===undefined?f[3]===true:v;h+='<label class="chk"><input type="checkbox" name="'+k+'"'+(on?' checked':'')+'>'+esc(f[1])+'</label>';return;}
  if(f[2]==='sel'){var L=opts(f[3]);var d=v!==undefined?v:(f[4]!==undefined?f[4]:(f[3]===DOS?S().dosifSel:L[0][0]));
   h+='<div class="field"><label>'+esc(f[1])+'</label><select name="'+k+'">'+L.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===d?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></div>';return;}
  var dv=v!==undefined?v:(f[3]!==undefined?f[3]:'');
  h+='<div class="field"><label>'+esc(f[1])+'</label><div class="row"><input type="number" inputmode="decimal" step="any" min="0" name="'+k+'" value="'+esc(dv)+'"><span class="u">'+esc(f[2]||'')+'</span></div></div>';
 });
 return h+'<button class="btn rosa" style="width:100%" data-a="calc">Calcular</button></div>';
}
function readForm(m){
 var o={};m.f.forEach(function(f){var k=f[0];if(k==='sec')return;var el=$app.querySelector('[name="'+k+'"]');if(!el)return;o[k]=f[2]==='chk'?el.checked:el.value;});return o;
}
function syncAcera(){var el=$app.querySelector('[name="hormigon"]');if(!el)return;var ob=el.value==='obra';
 ['dosif','metodo'].forEach(function(k){var e=$app.querySelector('[name="'+k+'"]');if(e)e.closest('.field').style.display=ob?'':'none';});}
function syncHormigon(){var el=$app.querySelector('[name="modo"]');if(!el)return;var dim=el.value==='dim';
 ['volumen'].forEach(function(k){var e=$app.querySelector('[name="'+k+'"]');if(e)e.closest('.field').style.display=dim?'none':'';});
 ['largo','ancho','espesor'].forEach(function(k){var e=$app.querySelector('[name="'+k+'"]');if(e)e.closest('.field').style.display=dim?'':'none';});}
function modView(){var m=mod(view.id);return header(m.t,true)+formHtml(m);}

function logoHtml(s){return (s.logo?'<img src="'+s.logo+'" alt="logo">':'')+'<div class="emp">'+esc(s.empresa||'')+'</div>'+(s.responsable?'<div class="sub">'+esc(s.responsable)+(s.telefono?' · '+esc(s.telefono):'')+'</div>':(s.telefono?'<div class="sub">'+esc(s.telefono)+'</div>':''));}
function tabla(items){return '<table class="t"><tr><th>Material</th><th class="r">Cantidad</th><th class="r">A comprar</th></tr>'+items.map(function(i){
 return '<tr><td>'+esc(i.nombre)+'</td><td class="r">'+fmt(i.cant)+' '+esc(i.und)+'</td><td class="r n"><b>'+(i.red==='ceil'?i.comprar:fmt(i.comprar))+'</b> '+esc(i.und)+'</td></tr>';}).join('')+'</table>';}
function tablaMed(md){return '<table class="t med"><tr><th>Cubicación / metrado</th><th class="r">Cantidad</th></tr>'+md.map(function(i){
 return '<tr><td>'+esc(i.nombre)+(i.calc?'<br><small class="calc">'+esc(i.calc)+'</small>':'')+'</td><td class="r n"><b>'+fmt(i.cant)+'</b> '+esc(i.und)+'</td></tr>';}).join('')+'</table>';}
function hoy(){return new Date().toLocaleDateString('es-DO');}
function rd(n){return 'RD$ '+fmt(n);}
function tablaCosto(items){var v=K.valorizar(items,st.precios);
 return {v:v,html:'<table class="t cost"><tr><th>Material</th><th class="r">A comprar</th><th class="r">P.U. con ITBIS</th><th class="r">Importe</th></tr>'+v.lin.map(function(l){var i=l.i,q=(i.red==='ceil'?i.comprar:fmt(i.comprar))+' '+esc(i.und);
  var pu=l.mo?'<small class="calc">Va en Mano de obra</small>':l.eq?'<small class="calc">'+esc(l.eq)+'</small>':'<input class="pu" type="number" step="any" inputmode="decimal" data-pr="'+esc(K.clave(i.nombre,i.und))+'" value="'+(l.pr?l.pr.p:'')+'" placeholder="sin precio">';
  var src=l.pr?'<br><small class="calc">'+esc(l.pr.f)+(l.pr.fe?' · '+esc(l.pr.fe):'')+(l.pr.n?' · '+esc(l.pr.n):'')+'</small>':(l.mo||l.eq?'':'<br><small class="pend">Sin precio: escríbelo o búscalo en tu ferretería</small>');
  return '<tr><td>'+esc(i.nombre)+src+'</td><td class="r n"><b>'+q+'</b></td><td class="r">'+pu+'</td><td class="r n">'+(l.imp!=null?fmt(l.imp):'—')+'</td></tr>';}).join('')+
  '<tr class="tot"><td colspan="3">Materiales sin ITBIS</td><td class="r">'+fmt(v.sin)+'</td></tr><tr class="tot"><td colspan="3">ITBIS 18 %</td><td class="r">'+fmt(v.itbis)+'</td></tr><tr class="tot"><td colspan="3"><b>Materiales con ITBIS</b></td><td class="r"><b>'+fmt(v.con)+'</b></td></tr></table>'};}
function tablaMO(acts){var r=K.manoObra(acts,st.mo,st.perMO,+st.plazo||0);
 if(!r.lin.length)return {r:r,html:''};
 var pers=K.CAT_ORD.filter(function(c){return r.pers[c];}).map(function(c){return r.pers[c]+' '+K.CATS[c].n.toLowerCase();}).join(', ');
 return {r:r,html:'<h3 class="sec-t">Mano de obra</h3><table class="t mo"><tr><th>Actividad</th><th class="r">Cantidad</th><th class="r">Rend./día</th><th class="r">Días</th><th class="r">Importe</th></tr>'+r.lin.map(function(l){var a=l.a;
  if(l.pend)return '<tr class="pendr"><td>'+esc(a.d)+'<br><small class="pend">PENDIENTE: falta rendimiento o cuadrilla aprobados. Complétalo en «Rendimientos».</small>'+(a.ref?'<br><small class="calc">'+esc(a.ref)+'</small>':'')+'</td><td class="r n">'+fmt(l.cant)+' '+esc(a.u)+'</td><td class="r">—</td><td class="r">—</td><td class="r">—</td></tr>';
  var pcx=l.pc?'<br><small class="pend">'+esc(l.nota)+'</small>':'';
  if(l.dest)return '<tr><td>'+esc(a.d)+' <small class="calc">(destajo)</small><br><small class="calc">'+rd(a.pu)+' por '+esc(a.u)+(a.ajust?' · ajustado por ti':' · '+esc(a.f))+'</small>'+pcx+'</td><td class="r n">'+fmt(l.cant)+' '+esc(a.u)+'</td><td class="r">—</td><td class="r">—</td><td class="r n">'+fmt(l.imp)+'</td></tr>';
  return '<tr><td>'+esc(a.d)+' <small class="calc">('+esc(a.cc?a.cod:'propio')+')</small><br><small class="calc">Cuadrilla: '+esc(K.brTxt(a.br))+(l.nb>1?' × '+l.nb+' cuadrillas':'')+' · '+rd(l.cb)+'/día'+(a.ajust?' · ajustado por ti':(a.f?' · '+esc(a.f):''))+(l.nota&&!l.pc?' · '+esc(l.nota):'')+'</small>'+pcx+'</td><td class="r n">'+fmt(l.cant)+' '+esc(a.u)+'</td><td class="r">'+fmt(a.r)+'</td><td class="r n">'+fmt(l.dias)+'</td><td class="r n">'+fmt(l.imp)+'</td></tr>';}).join('')+
  '<tr class="tot"><td colspan="4"><b>Mano de obra (sin ITBIS)</b></td><td class="r"><b>'+fmt(r.total)+'</b></td></tr></table>'+
  '<div class="field noprint" style="margin-top:8px"><label>Plazo deseado por actividad (días). Vacío = 1 cuadrilla</label><input type="number" step="any" inputmode="decimal" data-plazo="1" value="'+esc(st.plazo||'')+'"></div>'+
  (pers?'<div class="aviso"><b>Personal asignado:</b> '+esc(pers)+'.<br>Jornales: '+esc(K.JORNAL_FUENTE)+' Período '+esc(K.PERIODOS[st.perMO==='b'?'b':'a'])+'. Importe = cantidad ÷ rendimiento × costo de la cuadrilla por día; las partidas a destajo, cantidad × precio por unidad.</div>':'')};}
function totales(vm,rm,md){var tg=vm.con+rm.total,u=md&&md[0];
 return '<table class="t totg"><tr><td>Materiales con ITBIS</td><td class="r">'+rd(vm.con)+'</td></tr><tr><td>Mano de obra (sin ITBIS)</td><td class="r">'+rd(rm.total)+'</td></tr><tr class="tot"><td><b>TOTAL GENERAL</b></td><td class="r"><b>'+rd(tg)+'</b></td></tr>'+
  (u&&u.cant>0?'<tr><td>Costo por '+esc(u.und)+' — '+esc(u.nombre)+'</td><td class="r">'+rd(tg/u.cant)+'</td></tr>':'')+'</table>'+
  ((vm.falt||rm.pend)?'<div class="aviso warn">'+(vm.falt?vm.falt+' insumo(s) sin precio. ':'')+(rm.pend?rm.pend+' actividad(es) de mano de obra pendiente(s). ':'')+'El total no está completo hasta que los completes.</div>':'');}
function aggMed(){var map={},ord=[];st.proyecto.forEach(function(p){(p.metrado||[]).forEach(function(i){var k=i.nombre+'|'+i.und;if(!map[k]){map[k]={nombre:i.nombre,und:i.und,cant:0};ord.push(k);}map[k].cant+=i.cant;});});return ord.map(function(k){return map[k];});}
function resView(){
 var s=S(),m=view.titulo?{t:view.titulo}:mod(view.id),r=view.res;
 return header('Resultados',true)+'<div class="card"><div class="res-head">'+logoHtml(s)+'<div class="sub">'+esc(m.t)+' · '+new Date().toLocaleDateString('es-DO')+'</div></div><div style="height:10px"></div>'+
  ((r.metrado||[]).length?tablaMed(r.metrado)+'<div style="height:12px"></div>':'')+
  (r.items.length?(function(){var tc=tablaCosto(r.items),tm=tablaMO(view.acts||[]);return '<h3 class="sec-t">Materiales</h3>'+tc.html+tm.html+'<h3 class="sec-t">Resumen de costos</h3>'+totales(tc.v,tm.r,r.metrado);})():'<div class="vacio">Completa las dimensiones para obtener resultados.</div>')+
  '<details><summary>Cómo se calcula</summary><ul>'+r.detalle.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul></details>'+
  '<div class="aviso"><b>Supuestos:</b><br>'+r.supuestos.map(esc).join('<br>')+'<br>Cantidad = teórica con desperdicio; “A comprar” redondea a unidades enteras donde aplica.</div></div>'+
  '<div class="bar noprint"><button class="btn claro" data-a="back">Editar</button><button class="btn rosa" data-a="add">Agregar al proyecto</button></div>';
}
function agg(){var map={},ord=[];st.proyecto.forEach(function(p){p.items.forEach(function(i){var k=i.nombre+'|'+i.und;if(!map[k]){map[k]={nombre:i.nombre,und:i.und,cant:0,red:i.red};ord.push(k);}map[k].cant+=i.cant;});});
 return ord.map(function(k){var x=map[k];x.comprar=x.red==='ceil'?Math.ceil(x.cant-1e-9):Math.round(x.cant*100)/100;return x;});}
function aggActs(){return K.agrupar(st.proyecto.map(function(p){return p.acts||[];}));}
function proyView(){
 var s=S();
 var datos='<div class="card noprint"><div class="field"><label>Nombre del proyecto</label><input type="text" data-pj="proyNombre" value="'+esc(st.proyNombre||'')+'"></div><div class="field"><label>Cliente</label><input type="text" data-pj="proyCliente" value="'+esc(st.proyCliente||'')+'"></div></div>';
 var body=st.proyecto.length?('<div class="lista">'+st.proyecto.map(function(p,i){return '<div class="item"><div><b>'+esc(p.titulo)+'</b><small>'+esc(p.resumen)+'</small></div><button class="x" data-a="del" data-i="'+i+'">✕</button></div>';}).join('')+'</div>'):'';
 return header('Proyecto',true)+datos+'<div class="card"><div class="res-head">'+logoHtml(s)+(st.proyNombre?'<div class="emp" style="font-size:15px;margin-top:6px">'+esc(st.proyNombre)+'</div>':'')+(st.proyCliente?'<div class="sub">Cliente: '+esc(st.proyCliente)+'</div>':'')+'<div class="sub">Cubicación y materiales · '+new Date().toLocaleDateString('es-DO')+'</div></div><div style="height:10px"></div>'+
  (st.proyecto.length?(aggMed().length?tablaMed(aggMed())+'<div style="height:12px"></div>':'')+(function(){var tc=tablaCosto(agg()),tm=tablaMO(aggActs());return '<h3 class="sec-t">Materiales</h3>'+tc.html+tm.html+'<h3 class="sec-t">Resumen de costos del proyecto</h3>'+totales(tc.v,tm.r,null);})():'<div class="vacio">Aún no has agregado cálculos.</div>')+'</div>'+
  (st.proyecto.length?'<div class="card"><h3>Cálculos incluidos</h3>'+body+'</div><div class="bar noprint"><button class="btn claro" data-a="csvdl">Descargar CSV</button><button class="btn claro" data-a="csv">Copiar CSV</button></div><div class="bar noprint"><button class="btn claro" data-a="print">Imprimir / PDF</button><button class="btn claro" data-a="clear">Vaciar</button></div>':'');
}
function ajView(){
 var s=S(),a=st.ajustes,d=s;
 function sel(path,label,o,val){return '<div class="field"><label>'+label+'</label><select data-s="'+path+'">'+o.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===val?' selected':'')+'>'+esc(x[1])+'</option>';}).join('')+'</select></div>';}
 function n(path,label,unit,val){return '<div class="field"><label>'+label+'</label><div class="row"><input type="number" step="any" inputmode="decimal" data-p="'+path+'" value="'+val+'"><span class="u">'+unit+'</span></div></div>';}
 return header('Ajustes',true)+
 '<div class="card"><h3>Empresa (aparece en resultados)</h3>'+
 '<div class="field"><label>Nombre</label><input type="text" data-t="empresa" value="'+esc(s.empresa)+'"></div>'+
 '<div class="field"><label>Responsable</label><input type="text" data-t="responsable" value="'+esc(s.responsable)+'"></div>'+
 '<div class="field"><label>Teléfono</label><input type="text" data-t="telefono" value="'+esc(s.telefono)+'"></div>'+
 '<div class="field"><label>Logo</label>'+(s.logo?'<img class="logo-prev" src="'+s.logo+'">':'')+'<input type="file" accept="image/*" id="logo"></div></div>'+
 '<div class="card"><h3>Criterios de cálculo</h3>'+
 sel('bloquesCriterio','Bloques por m²',[['p27','P27 AP-003: '+d.bloquesM2P27+' u/m² (incluye desperdicio)'],['geo','Por medidas del bloque + desperdicio']],d.bloquesCriterio)+
 sel('pintura.criterio','Consumo de pintura',[['p27','P27: AP-015 / AP-079 / AP-023'],['construapp','ConstruApp: rendimiento por galón']],d.pintura.criterio)+
 '<div class="two">'+n('bloquesM2P27','Bloques P27','u/m²',d.bloquesM2P27)+'</div></div>'+
 '<div class="card"><h3>Desperdicios</h3><div class="two">'+
 n('desp.bloque','Bloques','fracción',d.desp.bloque)+n('desp.concreto','Hormigón','fracción',d.desp.concreto)+n('desp.mortero','Mortero','fracción',d.desp.mortero)+n('desp.acero','Acero','fracción',d.desp.acero)+n('desp.pintura','Pintura','fracción',d.desp.pintura)+n('desp.ceramica','Cerámica','fracción',d.desp.ceramica)+'</div></div>'+
 '<div class="card"><h3>Dosificaciones (por m³ de hormigón)</h3>'+Object.keys(d.dosif).map(function(k){var x=d.dosif[k];return '<div style="margin-bottom:10px"><b style="font-size:13px">'+esc(x.nombre)+'</b><div class="two">'+n('dosif.'+k+'.cem','Cemento','fda',x.cem)+n('dosif.'+k+'.arena','Arena','m³',x.arena)+n('dosif.'+k+'.grava','Grava','m³',x.grava)+n('dosif.'+k+'.agua','Agua','gal',x.agua)+'</div></div>';}).join('')+'<h3 style="margin-top:6px">Mortero 1:3 para bloques (por m³)</h3><div class="two">'+n('mortero.cem','Cemento','fda',d.mortero.cem)+n('mortero.arena','Arena','m³',d.mortero.arena)+n('mortero.agua','Agua','gal',d.mortero.agua)+'</div></div>'+
  '<div class="card"><h3>Pintura y cerámica</h3><div class="two">'+
 n('pintura.rend','Rendimiento pintura','m²/gal·mano',d.pintura.rend)+n('pintura.selladorRend','Rendimiento sellador','m²/gal',d.pintura.selladorRend)+n('ceramica.m2Caja','Cerámica por caja','m²',d.ceramica.m2Caja)+n('ceramica.pegatodo','Pegatodo','fda/m²',d.ceramica.pegatodo)+n('ceramica.derretido','Derretido','fda/m²',d.ceramica.derretido)+n('ceramica.separadores','Separadores','fda/m²',d.ceramica.separadores)+n('ceramica.estopa','Estopa','lb/m²',d.ceramica.estopa)+'</div></div>'+
 '<div class="card"><h3>Pañete y morteros (P27 / AMAU)</h3><div class="two">'+
 n('panete.muro','Pañete de muro','m³/m²',d.panete.muro)+n('panete.techo','Fino de techo','m³/m²',d.panete.techo)+n('panete.canto','Cantos','m³/ml',d.panete.canto)+n('panete.mocheta','Mochetas','m³/ml',d.panete.mocheta)+
 n('mortero14.cem','Mortero 1:4: cemento','fda/m³',d.mortero14.cem)+n('mortero14.arenaFina','Mortero 1:4: arena fina','m³/m³',d.mortero14.arenaFina)+n('mortero14.cal','Mortero 1:4: cal','fda/m³',d.mortero14.cal)+n('mortero14.agua','Mortero 1:4: agua','gal/m³',d.mortero14.agua)+'</div></div>'+
 '<div class="card"><h3>Pintura P27 (gal por m²)</h3><div class="two">'+n('pintura.p27.mano1','Acrílica 1 mano','gal/m²',d.pintura.p27.mano1)+n('pintura.p27.manos2','Acrílica 2 manos','gal/m²',d.pintura.p27.manos2)+n('pintura.p27.masilla','Masilla','gal/m²',d.pintura.p27.masilla)+n('pintura.p27.primer','Primer','gal/m²',d.pintura.p27.primer)+'</div></div>'+
 '<div class="card"><h3>Plafón, techo, acera y relleno</h3><div class="two">'+n('plafon.caida','Plafón: caída + amarre del alambre','m',d.plafon.caida)+n('plafon.desp','Plafón: desperdicio','fracción',d.plafon.desp)+
 n('imper.rollo','Impermeab.: rollos','u/m²',d.imper.rollo)+n('imper.primer','Impermeab.: primer','u/m²',d.imper.primer)+n('imper.gas','Impermeab.: gas','u/m²',d.imper.gas)+
 n('acera.fibra','Acera: fibra','fda/m²',d.acera.fibra)+n('relleno.caliche','Relleno: caliche','m³/m³',d.relleno.caliche)+n('relleno.compactadorHr','Relleno: compactador','hr/m³',d.relleno.compactadorHr)+'</div></div>'+
 '<div class="card"><h3>Otros</h3><div class="two">'+n('anclajeV','Anclaje vertical muro','m',d.anclajeV)+n('arranqueCol','Arranque columna','m',d.arranqueCol)+n('ganchoEstribo','Gancho de estribo','m',d.ganchoEstribo)+n('alambreLbQQ','Alambre por qq de acero','lb',d.alambreLbQQ)+n('recubrimiento.zapata','Recubrimiento zapata','m',d.recubrimiento.zapata)+n('recubrimiento.columna','Recubrimiento columna','m',d.recubrimiento.columna)+n('recubrimiento.viga','Recubrimiento viga','m',d.recubrimiento.viga)+n('recubrimiento.losa','Recubrimiento losa','m',d.recubrimiento.losa)+'</div></div>'+
 '<div class="card"><h3>Respaldo de datos</h3><p style="font-size:13px;color:#6b7a90;margin:0 0 10px">Guarda en un archivo tus ajustes, logo y proyecto, para pasarlos a otro equipo o recuperarlos.</p><div class="bar" style="padding:0"><button class="btn claro" data-a="backup">Descargar respaldo</button><label class="btn claro" style="text-align:center">Cargar respaldo<input type="file" accept=".json,application/json" id="restore" style="display:none"></label></div></div>'+
 '<div class="bar"><button class="btn claro" data-a="reset">Restablecer valores</button></div><div class="foot">Versión '+C.VERSION+'. Los valores son de referencia. Cámbialos según tus análisis de precios y las fichas de los fabricantes.</div>';
}
function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function basView(){
 var q=st.basQ||'',f=st.basF||'',ws=norm(q).split(/\s+/).filter(Boolean),L=[];
 if(window.BASES){for(var i=0;i<BASES.length&&L.length<60;i++){var b=BASES[i];if(f&&b.b!==f)continue;var t=norm(b.c+' '+b.d);if(ws.every(function(w){return t.indexOf(w)>=0;}))L.push(i);}}
 return header('Análisis de las bases',true)+'<div class="card"><div class="field"><label>Buscar partida</label><input id="basq" type="search" placeholder="Ej.: muro block 6, pañete, zapata, piso" value="'+esc(q)+'"></div>'+
  '<div class="field"><label>Base</label><select id="basf">'+[['','Todas'],['AMAU','AMAU'],['P27','Bravo P27'],['Pescozón','Pescozón'],['Fantino','Fantino']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===f?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div></div>'+
  (ws.length||f?(L.length?'<div class="card">'+L.map(function(i){var b=BASES[i];return '<button class="item-b" data-a="basSel" data-i="'+i+'"><b>'+esc(b.b)+(b.c?' · '+esc(b.c):'')+'</b> '+esc(b.d)+' <small>('+esc(b.u)+')</small></button>';}).join('')+(L.length>=60?'<div class="foot">Se muestran 60; afina la búsqueda.</div>':'')+'</div>':'<div class="vacio">Sin resultados.</div>'):'<div class="foot">Escribe una o más palabras de la partida.</div>');
}
function basdView(){
 var b=BASES[view.i];
 return header('Análisis '+b.b,true)+'<div class="card"><h3 style="margin-top:0">'+esc((b.c?b.c+' · ':'')+b.d)+'</h3><table class="t"><tr><th>Insumo del análisis</th><th class="r">Coef. por '+esc(b.u)+'</th></tr>'+b.i.map(function(x){return '<tr><td>'+(x[0]==='E'?'Equipo: ':'')+esc(x[1])+'</td><td class="r">'+C.fmt(x[2],5)+' '+esc(x[3])+'</td></tr>';}).join('')+'</table>'+
  '<div class="field"><label>Cantidad de la partida</label><div class="row"><input id="basc" type="number" step="any" inputmode="decimal" value="'+esc(st.basC||'')+'"><span class="u">'+esc(b.u)+'</span></div></div>'+
  '<label style="display:flex;gap:8px;align-items:center;font-size:14px"><input id="basd" type="checkbox"'+(st.basD===false?'':' checked')+'> Desglosar morteros y hormigones de obra (subanálisis)</label></div>'+
  '<div class="bar"><button class="btn rosa" data-a="basCalc">Calcular</button></div>';
}
function preView(){
 var ov=st.precios,ks=Object.keys(ov);
 return header('Precios de insumos',true)+'<div class="card"><p class="nota">Precios de venta <b>con ITBIS</b>. Los que cambies en un resultado se guardan aquí con la fecha. Los de fábrica tienen su fuente y fecha; los de ferretería salen de las webs de Ochoa y Ferremix consultadas el '+esc(K.FECHA)+'.</p></div>'+
 '<div class="card"><h3>Tus precios ('+ks.length+')</h3>'+(ks.length?'<table class="t"><tr><th>Insumo</th><th class="r">P.U.</th><th></th></tr>'+ks.sort().map(function(k){var o=ov[k],nm=k.split('|');return '<tr><td>'+esc(o.nm||nm[0])+' <small class="calc">('+esc(nm[1])+')</small><br><small class="calc">'+esc(o.f||'')+(o.fe?' · '+esc(o.fe):'')+'</small><input type="text" class="fte" data-prf="'+esc(k)+'" value="'+esc(o.f||'')+'" placeholder="Fuente (ferretería, cotización…)"></td><td class="r"><input class="pu" type="number" step="any" data-pr="'+esc(k)+'" value="'+esc(o.p)+'"></td><td><button class="x" data-a="prdel" data-k="'+esc(k)+'">✕</button></td></tr>';}).join('')+'</table>':'<div class="vacio">Aún no has cambiado precios. Escríbelos en la columna P.U. de cualquier resultado.</div>')+'</div>'+
 '<div class="card"><h3>Precios de fábrica ('+K.PRECIOS.length+')</h3><table class="t"><tr><th>Insumo</th><th class="r">P.U.</th></tr>'+K.PRECIOS.map(function(r){return '<tr><td>'+esc(r.re.replace(/[\^\$\\?]/g,'').replace(/\|/g,' / '))+' <small class="calc">('+esc(r.u)+')</small><br><small class="calc">'+esc(r.f)+' · '+esc(r.fe)+(r.n?' · '+esc(r.n):'')+'</small></td><td class="r n">'+fmt(r.p)+'</td></tr>';}).join('')+'</table></div>';
}
function renView(){
 var per=st.perMO==='b'?'b':'a',codes=Object.keys(K.ACTS).concat(Object.keys(K.PEND)),dcodes=Object.keys(K.DEST);
 return header('Rendimientos y jornales',true)+
 '<div class="card"><h3>Jornales diarios</h3><div class="field"><label>Período de la resolución</label><select data-per="1">'+['a','b'].map(function(x){return '<option value="'+x+'"'+(x===per?' selected':'')+'>'+esc(K.PERIODOS[x])+'</option>';}).join('')+'</select></div>'+
 '<table class="t"><tr><th>Categoría</th><th class="r">Jornal con cargas</th></tr>'+K.CAT_ORD.map(function(c){var x=K.CATS[c];return '<tr><td><b>'+c+'</b> '+esc(x.n)+(x.nota?'<br><small class="calc">'+esc(x.nota)+'</small>':'')+'</td><td class="r n">'+fmt(x[per])+'</td></tr>';}).join('')+'</table><p class="nota">'+esc(K.JORNAL_FUENTE)+'</p></div>'+
 '<div class="card"><h3>Rendimiento por actividad</h3><p class="nota">Rendimiento por día de una cuadrilla. Cuadrilla en formato «1 MA + 2 T1 + 2 AY». Los de ConstruCosto son de '+esc(K.ACT_FUENTE)+'. Los pendientes no suman costo hasta que los completes.</p>'+
 codes.map(function(c){var a=K.act(c,st.mo),o=st.mo[c]||{};return '<div class="ren'+(a.pend?' pendr':'')+'"><div><b>'+esc(a.d)+'</b> <small class="calc">'+(a.cc?esc(c)+' · '+esc(a.f):'sin fuente aprobada')+' · por '+esc(a.u)+'</small>'+(a.pend?'<br><small class="pend">PENDIENTE</small>':'')+(a.ref?'<br><small class="calc">'+esc(a.ref)+'</small>':'')+'</div><div class="two"><div class="field"><label>Rend./día ('+esc(a.u)+')</label><input type="number" step="any" data-mr="'+c+'" value="'+esc(o.r!==undefined?o.r:(a.r||''))+'"></div><div class="field"><label>Cuadrilla</label><input type="text" data-mb="'+c+'" value="'+esc(o.br||K.brTxt(a.br))+'"></div></div>'+(a.ajust?'<button class="btn claro mini" data-a="mrdel" data-k="'+c+'">Volver al valor de la fuente</button>':'')+'</div>';}).join('')+'</div>'+
 '<div class="card"><h3>Mano de obra a destajo</h3><p class="nota">Precio por unidad tomado de tus análisis; igual en ambos períodos.</p>'+dcodes.map(function(c){var a=K.act(c,st.mo),o=st.mo[c]||{};return '<div class="ren"><div><b>'+esc(a.d)+'</b> <small class="calc">por '+esc(a.u)+'</small><br><small class="calc">'+esc(a.f)+'</small></div><div class="field"><label>Precio por '+esc(a.u)+' (RD$)</label><input type="number" step="any" data-mp="'+c+'" value="'+esc(o.pu!==undefined?o.pu:a.pu)+'"></div>'+(a.ajust?'<button class="btn claro mini" data-a="mrdel" data-k="'+c+'">Volver al valor de la fuente</button>':'')+'</div>';}).join('')+'</div>';
}
function novView(){
 return header('Novedades',true)+C.NOVEDADES.map(function(n){return '<div class="card"><h3>Versión '+esc(n.v)+' <small style="color:#6b7a90;font-weight:400">· '+esc(n.f)+'</small></h3><ul style="padding-left:18px;margin:0;line-height:1.5;font-size:14px">'+n.t.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';}).join('')+
 '<div class="bar"><button class="btn claro" data-a="buscarAct">Buscar actualización ahora</button></div><div class="foot">Versión instalada: '+C.VERSION+'</div>';
}
function setPath(o,p,v){var k=p.split('.'),c=o;for(var i=0;i<k.length-1;i++){c[k[i]]=c[k[i]]||{};c=c[k[i]];}c[k[k.length-1]]=v;}

function render(){
 $app.innerHTML=view.n==='home'?home():view.n==='mod'?modView():view.n==='res'?resView():view.n==='proy'?proyView():view.n==='nov'?novView():view.n==='bas'?basView():view.n==='basd'?basdView():view.n==='pre'?preView():view.n==='ren'?renView():ajView();
 if(view.n==='mod'&&view.id==='hormigon')syncHormigon();
 if(view.n==='mod'&&view.id==='acera')syncAcera();
}
$app.addEventListener('input',function(e){if(e.target.id==='basq'){st.basQ=e.target.value;clearTimeout(window.__bt);window.__bt=setTimeout(function(){render();var el=document.getElementById('basq');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}},250);}});
$app.addEventListener('change',function(e){
 var tg=e.target,y0=window.scrollY;
 if(tg.dataset.pr!==undefined){var k=tg.dataset.pr,v=tg.value.trim();if(v===''||isNaN(+v))delete st.precios[k];else st.precios[k]=Object.assign({},st.precios[k]||{f:'Precio del usuario'},{p:+v,fe:hoy()});save();render();window.scrollTo(0,y0);return;}
 if(tg.dataset.prf!==undefined){var k2=tg.dataset.prf;if(st.precios[k2]){st.precios[k2].f=tg.value;save();render();window.scrollTo(0,y0);}return;}
 if(tg.dataset.plazo){st.plazo=tg.value;save();render();window.scrollTo(0,y0);return;}
 if(tg.dataset.per){st.perMO=tg.value;save();render();window.scrollTo(0,y0);return;}
 if(tg.dataset.mp!==undefined){var cp=tg.dataset.mp;if(tg.value===''||+tg.value===K.DEST[cp].pu)delete st.mo[cp];else st.mo[cp]={pu:+tg.value};save();render();window.scrollTo(0,y0);return;}
 if(tg.dataset.mr!==undefined||tg.dataset.mb!==undefined){var c=tg.dataset.mr||tg.dataset.mb,o=st.mo[c]=st.mo[c]||{};if(tg.dataset.mr!==undefined){if(tg.value==='')delete o.r;else o.r=+tg.value;}else{if(tg.value.trim()==='')delete o.br;else if(K.parseBr(tg.value))o.br=tg.value.trim();else{toast('Cuadrilla no válida. Ej.: 1 MA + 2 T1 + 2 AY');return;}}if(!Object.keys(o).length)delete st.mo[c];save();render();window.scrollTo(0,y0);return;}
 if(e.target.id==='basf'){st.basF=e.target.value;save();render();return;}
 var t=e.target;
 if(t.name==='modo')syncHormigon();
 if(t.name==='hormigon')syncAcera();
 if(view.n==='proy'&&t.dataset.pj){st[t.dataset.pj]=t.value;save();render();}
 if(view.n==='aj'){
  if(t.dataset.p){setPath(st.ajustes,t.dataset.p,C.num(t.value));save();}
  else if(t.dataset.s){setPath(st.ajustes,t.dataset.s,t.value);save();render();}
  else if(t.id==='restore'&&t.files[0]){var fr2=new FileReader();fr2.onload=function(){try{var o=JSON.parse(fr2.result);if(!o||typeof o!=='object'||!o.ajustes)throw 0;st=Object.assign(st,{ajustes:o.ajustes||{},proyecto:o.proyecto||[],ult:o.ult||{},proyNombre:o.proyNombre||'',proyCliente:o.proyCliente||'',precios:o.precios||st.precios,mo:o.mo||st.mo,perMO:o.perMO||st.perMO});save();render();toast('Respaldo cargado');}catch(e){toast('Archivo de respaldo no válido');}};fr2.readAsText(t.files[0]);}
  else if(t.dataset.t){st.ajustes[t.dataset.t]=t.value;save();}
  else if(t.id==='logo'&&t.files[0]){var fr=new FileReader();fr.onload=function(){var img=new Image();img.onload=function(){var k=Math.min(1,400/img.width),cv=document.createElement('canvas');cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);st.ajustes.logo=cv.toDataURL('image/png');save();render();};img.src=fr.result;};fr.readAsDataURL(t.files[0]);}
 }
});
$app.addEventListener('click',function(e){
 var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
 if(a==='mod')go({n:'mod',id:b.dataset.id});
 else if(a==='back'){go(view.n==='res'?(view.titulo?{n:'basd',i:view.bi}:{n:'mod',id:view.id}):view.n==='basd'?{n:'bas'}:{n:'home'});}
 else if(a==='bases')go({n:'bas'});
 else if(a==='basSel')go({n:'basd',i:+b.dataset.i});
 else if(a==='basCalc'){var ba=BASES[view.i],cq=document.getElementById('basc').value,dz=document.getElementById('basd').checked;st.basC=cq;st.basD=dz;save();var rr=C.M.analisisBase(ba,cq,dz,window.BASES_SUB);view={n:'res',titulo:ba.b+(ba.c?' '+ba.c:'')+' · '+ba.d+' · '+cq+' '+ba.u,bi:view.i,res:rr};render();window.scrollTo(0,0);}
 else if(a==='planos'){if(window.Planos)Planos.open({mods:MODS,prefill:prefill});else toast('Lector de planos no disponible');}
 else if(a==='ajustes')go({n:'aj'});
 else if(a==='precios')go({n:'pre'});
 else if(a==='rendim')go({n:'ren'});
 else if(a==='prdel'){delete st.precios[b.dataset.k];save();render();}
 else if(a==='mrdel'){delete st.mo[b.dataset.k];save();render();}
 else if(a==='proyecto')go({n:'proy'});
 else if(a==='calc'){var m=mod(view.id),inp=readForm(m);st.ult[view.id]=inp;save();var res=C.M[view.id](inp,S());view={n:'res',id:view.id,res:res,inp:inp,acts:K.actividades(view.id,inp,res,S())};render();window.scrollTo(0,0);}
 else if(a==='add'){var m2=view.titulo?{t:view.titulo}:mod(view.id);if(!view.res.items.length){toast('Nada que agregar');return;}
  var resumen=((view.res.metrado||[]).length?view.res.metrado.slice(0,2):view.res.items.slice(0,3)).map(function(i){return i.nombre+' '+fmt(i.cant)+' '+i.und;}).join(' · ');
  st.proyecto.push({titulo:m2.t,resumen:resumen,metrado:(view.res.metrado||[]).map(function(i){return {nombre:i.nombre,und:i.und,cant:i.cant};}),items:view.res.items.map(function(i){return {nombre:i.nombre,und:i.und,cant:i.cant,red:i.red};}),acts:view.acts||[]});save();toast('Agregado al proyecto');}
 else if(a==='del'){st.proyecto.splice(+b.dataset.i,1);save();render();}
 else if(a==='clear'){if(window.confirm&&!window.confirm('¿Vaciar el proyecto?'))return;st.proyecto=[];save();render();}
 else if(a==='print'){try{window.print();}catch(err){toast('Impresión no disponible aquí');}}
 else if(a==='csv'){var csv=csvTxt();
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(csv).then(function(){toast('CSV copiado');},function(){toast('No se pudo copiar');});}else toast('No se pudo copiar');}
 else if(a==='novedades')go({n:'nov'});
 else if(a==='buscarAct'){buscarAct(true);}
 else if(a==='csvdl'){descargar(csvTxt(),(st.proyNombre||'proyecto').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'_')+'_materiales.csv','text/csv;charset=utf-8');}
 else if(a==='backup'){descargar(JSON.stringify({app:'calculadora-insumos',version:C.VERSION,fecha:new Date().toISOString(),ajustes:st.ajustes,proyecto:st.proyecto,ult:st.ult,proyNombre:st.proyNombre,proyCliente:st.proyCliente,precios:st.precios,mo:st.mo,perMO:st.perMO},null,1),'respaldo_calculadora_'+new Date().toISOString().slice(0,10)+'.json','application/json');}
 else if(a==='reset'){st.ajustes={};save();render();toast('Valores restablecidos');}
});
function prefill(id,vals,sumar){var o=Object.assign({},st.ult[id]||{});Object.keys(vals).forEach(function(k){var prev=parseFloat(o[k]);o[k]=String(sumar&&!isNaN(prev)&&k!=='ancho'?Math.round((prev+vals[k])*1000)/1000:vals[k]);});st.ult[id]=o;save();go({n:'mod',id:id});var m=mod(id);toast('Medida enviada a '+(m?m.t:id)+(sumar?' (sumada)':''));setTimeout(function(){Object.keys(vals).forEach(function(k){var el=$app.querySelector('[name="'+k+'"]');if(el){el.classList.add('pl-flash');}});},50);}
function csvTxt(){var rows=[];if(st.proyNombre)rows.push(['Proyecto',st.proyNombre]);if(st.proyCliente)rows.push(['Cliente',st.proyCliente]);
 var md=aggMed();if(md.length)rows=rows.concat([['Cubicación / metrado','Unidad','Cantidad','']]).concat(md.map(function(i){return [i.nombre,i.und,i.cant.toFixed(2),''];})).concat([['','','','']]);
 var vm=K.valorizar(agg(),st.precios),rm=K.manoObra(aggActs(),st.mo,st.perMO,+st.plazo||0);
 rows=rows.concat([['Material','Unidad','Cantidad','A comprar','P.U. con ITBIS','Importe','Fuente del precio']]).concat(vm.lin.map(function(l){var i=l.i;return [i.nombre,i.und,i.cant.toFixed(2),i.comprar,l.pr?l.pr.p.toFixed(2):(l.mo?'Va en mano de obra':l.eq?l.eq:'sin precio'),l.imp!=null?l.imp.toFixed(2):'',l.pr?(l.pr.f+(l.pr.fe?' · '+l.pr.fe:'')):''];}));
 rows=rows.concat([['Materiales sin ITBIS','','','','',vm.sin.toFixed(2),''],['ITBIS 18 %','','','','',vm.itbis.toFixed(2),''],['Materiales con ITBIS','','','','',vm.con.toFixed(2),''],['','','','','','','']]);
 if(rm.lin.length){rows=rows.concat([['Mano de obra','Unidad','Cantidad','Rend./día','Cuadrilla','Días','Importe']]).concat(rm.lin.map(function(l){var a=l.a;return l.pend?[a.d,a.u,l.cant.toFixed(2),'PENDIENTE','','','']:l.dest?[a.d+' (destajo)',a.u,l.cant.toFixed(2),'','RD$ '+a.pu+' por '+a.u,'',l.imp.toFixed(2)]:[a.d+(a.cc?' ('+a.cod+')':''),a.u,l.cant.toFixed(2),a.r,K.brTxt(a.br)+(l.nb>1?' × '+l.nb:''),l.dias.toFixed(2),l.imp.toFixed(2)];}));
  rows=rows.concat([['Mano de obra (sin ITBIS)','','','','','',rm.total.toFixed(2)],['Fuente rendimientos: '+K.ACT_FUENTE,'','','','','',''],['Jornales: '+K.JORNAL_FUENTE+' Período '+K.PERIODOS[st.perMO==='b'?'b':'a'],'','','','','',''],['','','','','','','']]);}
 rows.push(['TOTAL GENERAL','','','','','',(vm.con+rm.total).toFixed(2)]);
 return '\ufeff'+rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(';');}).join('\r\n');}
function descargar(txt,nombre,tipo){try{var b=new Blob([txt],{type:tipo}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download=nombre;document.body.appendChild(l);l.click();setTimeout(function(){URL.revokeObjectURL(u);l.remove();},500);}catch(e){toast('No se pudo descargar aquí');}}

/* ---- actualización automática ---- */
var swReg=null,recargando=false;
function buscarAct(manual){
 if(!swReg){if(manual)toast('Actualización automática no disponible en esta vista');return;}
 swReg.update().then(function(){if(manual&&!swReg.installing&&!swReg.waiting)toast('Ya tienes la última versión ('+C.VERSION+')');}).catch(function(){if(manual)toast('Sin conexión: se buscará al abrir con internet');});
}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 try{
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(recargando)return;recargando=true;
   if(view.n==='mod'||view.n==='aj'||view.n==='proy'){window.__recargaPend=true;toast('Versión nueva lista: se aplica al volver al inicio');}else location.reload();});
  window.addEventListener('load',function(){
   navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){
    swReg=r;r.update().catch(function(){});
    r.addEventListener('updatefound',function(){var w=r.installing;if(w)w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Instalando la versión nueva…');});});
   }).catch(function(){});
  });
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&swReg)swReg.update().catch(function(){});});
  setInterval(function(){if(swReg)swReg.update().catch(function(){});},60*60*1000);
 }catch(e){}
}
if(st.verVista!==C.VERSION){var primera=!st.verVista&&!st.proyecto.length&&!Object.keys(st.ajustes).length;st.verVista=C.VERSION;save();if(!primera)view={n:'nov'};}
render();
if(view.n==='nov')setTimeout(function(){toast('Actualizada a la versión '+C.VERSION);},300);
})();

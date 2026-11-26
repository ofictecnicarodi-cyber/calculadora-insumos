(function(){
'use strict';
var C=window.Calc, $app=document.getElementById('app');
var KEY='calc_insumos_v1';
var st={ajustes:{},proyecto:[],ult:{}};
try{var raw=localStorage.getItem(KEY); if(raw) st=Object.assign(st,JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
function S(){return C.settings(st.ajustes);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function toast(t){var d=document.createElement('div');d.className='toast on';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},1800);}
function fmt(n){return Number(n).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2});}

var DIAM=[['3/8','Ø 3/8"'],['1/2','Ø 1/2"'],['5/8','Ø 5/8"'],['3/4','Ø 3/4"'],['1','Ø 1"']];
var DOS='DOS', MET='MET';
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
  f:[['largo','Largo (perímetro) de muros','m'],['alto','Altura','m','2.60'],['aberturas','Aberturas a descontar','m²','0'],['techo','Techo / plafón a pintar','m²','0'],['manos','Manos de pintura','u','2'],['sellador','Incluir sellador (1 mano)','chk'],['andamio','Andamio','chk']]},
 {id:'ceramica',t:'Piso de cerámica',i:ico('<rect x="8" y="8" width="22" height="22" fill="#f26b6b"/><rect x="34" y="8" width="22" height="22"/><rect x="8" y="34" width="22" height="22"/><rect x="34" y="34" width="22" height="22" fill="#f26b6b"/>'),
  f:[['largo','Largo','m'],['ancho','Ancho','m'],['pieza','Tamaño de la pieza (cuadrada)','sel',[['30','30 × 30 cm'],['40','40 × 40 cm'],['45','45 × 45 cm'],['50','50 × 50 cm'],['60','60 × 60 cm']],'40']]}
];
function mod(id){return MODS.filter(function(m){return m.id===id;})[0];}

var view={n:'home'};
function go(v){view=v;render();window.scrollTo(0,0);}
function header(t,back){return '<header class="top">'+(back?'<button data-a="back" aria-label="Volver">‹</button>':'')+'<h1>'+esc(t)+'</h1>'+(back?'':'<button data-a="ajustes" aria-label="Ajustes">⚙</button>')+'</header>';}

function home(){
 var s=S();
 return header('Calculadora de Insumos')+'<div class="hero"><h2>'+esc(s.empresa||'Mi empresa')+'</h2><p>Calcula los materiales de tu obra. Elige un cálculo.</p></div><div class="grid">'+
  MODS.map(function(m){return '<button class="tile" data-a="mod" data-id="'+m.id+'"><div class="ico">'+m.i+'</div><span class="btn-tile">'+esc(m.t)+'</span></button>';}).join('')+'</div>'+
  '<div class="bar"><button class="btn claro" data-a="proyecto">Proyecto ('+st.proyecto.length+')</button></div>'+
  '<div class="foot">Valores por defecto de referencia: valídalos en Ajustes con tus dosificaciones y análisis.</div>';
}
function formHtml(m){
 var vals=Object.assign({},st.ult[m.id]||{});
 var h='<div class="card"><h3>'+esc(m.t)+'</h3>';
 m.f.forEach(function(f){
  var k=f[0];
  if(k==='sec'){h+='<h3 style="margin-top:16px;font-size:14px;color:#6b7a90">'+esc(f[1])+'</h3>';return;}
  var v=vals[k]; 
  if(f[2]==='chk'){h+='<label class="chk"><input type="checkbox" name="'+k+'"'+(v?' checked':'')+'>'+esc(f[1])+'</label>';return;}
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
function syncHormigon(){var el=$app.querySelector('[name="modo"]');if(!el)return;var dim=el.value==='dim';
 ['volumen'].forEach(function(k){var e=$app.querySelector('[name="'+k+'"]');if(e)e.closest('.field').style.display=dim?'none':'';});
 ['largo','ancho','espesor'].forEach(function(k){var e=$app.querySelector('[name="'+k+'"]');if(e)e.closest('.field').style.display=dim?'':'none';});}
function modView(){var m=mod(view.id);return header(m.t,true)+formHtml(m);}

function logoHtml(s){return (s.logo?'<img src="'+s.logo+'" alt="logo">':'')+'<div class="emp">'+esc(s.empresa||'')+'</div>'+(s.responsable?'<div class="sub">'+esc(s.responsable)+(s.telefono?' · '+esc(s.telefono):'')+'</div>':(s.telefono?'<div class="sub">'+esc(s.telefono)+'</div>':''));}
function tabla(items){return '<table class="t"><tr><th>Material</th><th class="r">Cantidad</th><th class="r">A comprar</th></tr>'+items.map(function(i){
 return '<tr><td>'+esc(i.nombre)+'</td><td class="r">'+fmt(i.cant)+' '+esc(i.und)+'</td><td class="r n"><b>'+(i.red==='ceil'?i.comprar:fmt(i.comprar))+'</b> '+esc(i.und)+'</td></tr>';}).join('')+'</table>';}
function resView(){
 var s=S(),m=mod(view.id),r=view.res;
 return header('Resultados',true)+'<div class="card"><div class="res-head">'+logoHtml(s)+'<div class="sub">'+esc(m.t)+' · '+new Date().toLocaleDateString('es-DO')+'</div></div><div style="height:10px"></div>'+
  (r.items.length?tabla(r.items):'<div class="vacio">Completa las dimensiones para obtener resultados.</div>')+
  '<details><summary>Cómo se calcula</summary><ul>'+r.detalle.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul></details>'+
  '<div class="aviso"><b>Supuestos:</b><br>'+r.supuestos.map(esc).join('<br>')+'<br>Cantidad = teórica con desperdicio; “A comprar” redondea a unidades enteras donde aplica.</div></div>'+
  '<div class="bar noprint"><button class="btn claro" data-a="back">Editar</button><button class="btn rosa" data-a="add">Agregar al proyecto</button></div>';
}
function agg(){var map={},ord=[];st.proyecto.forEach(function(p){p.items.forEach(function(i){var k=i.nombre+'|'+i.und;if(!map[k]){map[k]={nombre:i.nombre,und:i.und,cant:0,red:i.red};ord.push(k);}map[k].cant+=i.cant;});});
 return ord.map(function(k){var x=map[k];x.comprar=x.red==='ceil'?Math.ceil(x.cant-1e-9):Math.round(x.cant*100)/100;return x;});}
function proyView(){
 var s=S();
 var body=st.proyecto.length?('<div class="lista">'+st.proyecto.map(function(p,i){return '<div class="item"><div><b>'+esc(p.titulo)+'</b><small>'+esc(p.resumen)+'</small></div><button class="x" data-a="del" data-i="'+i+'">✕</button></div>';}).join('')+'</div>'):'';
 return header('Proyecto',true)+'<div class="card"><div class="res-head">'+logoHtml(s)+'<div class="sub">Resumen de materiales · '+new Date().toLocaleDateString('es-DO')+'</div></div><div style="height:10px"></div>'+
  (st.proyecto.length?tabla(agg()):'<div class="vacio">Aún no has agregado cálculos.</div>')+'</div>'+
  (st.proyecto.length?'<div class="card"><h3>Cálculos incluidos</h3>'+body+'</div><div class="bar noprint"><button class="btn claro" data-a="csv">Copiar CSV</button><button class="btn claro" data-a="print">Imprimir / PDF</button><button class="btn claro" data-a="clear">Vaciar</button></div>':'');
}
function ajView(){
 var s=S(),a=st.ajustes,d=s;
 function n(path,label,unit,val){return '<div class="field"><label>'+label+'</label><div class="row"><input type="number" step="any" inputmode="decimal" data-p="'+path+'" value="'+val+'"><span class="u">'+unit+'</span></div></div>';}
 return header('Ajustes',true)+
 '<div class="card"><h3>Empresa (aparece en resultados)</h3>'+
 '<div class="field"><label>Nombre</label><input type="text" data-t="empresa" value="'+esc(s.empresa)+'"></div>'+
 '<div class="field"><label>Responsable</label><input type="text" data-t="responsable" value="'+esc(s.responsable)+'"></div>'+
 '<div class="field"><label>Teléfono</label><input type="text" data-t="telefono" value="'+esc(s.telefono)+'"></div>'+
 '<div class="field"><label>Logo</label>'+(s.logo?'<img class="logo-prev" src="'+s.logo+'">':'')+'<input type="file" accept="image/*" id="logo"></div></div>'+
 '<div class="card"><h3>Desperdicios</h3><div class="two">'+
 n('desp.bloque','Bloques','fracción',d.desp.bloque)+n('desp.concreto','Hormigón','fracción',d.desp.concreto)+n('desp.mortero','Mortero','fracción',d.desp.mortero)+n('desp.acero','Acero','fracción',d.desp.acero)+n('desp.pintura','Pintura','fracción',d.desp.pintura)+n('desp.ceramica','Cerámica','fracción',d.desp.ceramica)+'</div></div>'+
 '<div class="card"><h3>Dosificaciones (por m³ de hormigón)</h3>'+Object.keys(d.dosif).map(function(k){var x=d.dosif[k];return '<div style="margin-bottom:10px"><b style="font-size:13px">'+esc(x.nombre)+'</b><div class="two">'+n('dosif.'+k+'.cem','Cemento','fda',x.cem)+n('dosif.'+k+'.arena','Arena','m³',x.arena)+n('dosif.'+k+'.grava','Grava','m³',x.grava)+n('dosif.'+k+'.agua','Agua','gal',x.agua)+'</div></div>';}).join('')+'<h3 style="margin-top:6px">Mortero 1:3 para bloques (por m³)</h3><div class="two">'+n('mortero.cem','Cemento','fda',d.mortero.cem)+n('mortero.arena','Arena','m³',d.mortero.arena)+n('mortero.agua','Agua','gal',d.mortero.agua)+'</div></div>'+
  '<div class="card"><h3>Pintura y cerámica</h3><div class="two">'+
 n('pintura.rend','Rendimiento pintura','m²/gal·mano',d.pintura.rend)+n('pintura.selladorRend','Rendimiento sellador','m²/gal',d.pintura.selladorRend)+n('ceramica.m2Caja','Cerámica por caja','m²',d.ceramica.m2Caja)+n('ceramica.pegatodo','Pegatodo','fda/m²',d.ceramica.pegatodo)+n('ceramica.derretido','Derretido','fda/m²',d.ceramica.derretido)+n('ceramica.separadores','Separadores','fda/m²',d.ceramica.separadores)+n('ceramica.estopa','Estopa','lb/m²',d.ceramica.estopa)+'</div></div>'+
 '<div class="card"><h3>Otros</h3><div class="two">'+n('anclajeV','Anclaje vertical muro','m',d.anclajeV)+n('arranqueCol','Arranque columna','m',d.arranqueCol)+n('ganchoEstribo','Gancho de estribo','m',d.ganchoEstribo)+n('alambreLbQQ','Alambre por qq de acero','lb',d.alambreLbQQ)+n('recubrimiento.zapata','Recubrimiento zapata','m',d.recubrimiento.zapata)+n('recubrimiento.columna','Recubrimiento columna','m',d.recubrimiento.columna)+n('recubrimiento.viga','Recubrimiento viga','m',d.recubrimiento.viga)+n('recubrimiento.losa','Recubrimiento losa','m',d.recubrimiento.losa)+'</div></div>'+
 '<div class="bar"><button class="btn claro" data-a="reset">Restablecer valores</button></div><div class="foot">Los valores son de referencia. Cámbialos según tus análisis de precios y las fichas de los fabricantes.</div>';
}
function setPath(o,p,v){var k=p.split('.'),c=o;for(var i=0;i<k.length-1;i++){c[k[i]]=c[k[i]]||{};c=c[k[i]];}c[k[k.length-1]]=v;}

function render(){
 $app.innerHTML=view.n==='home'?home():view.n==='mod'?modView():view.n==='res'?resView():view.n==='proy'?proyView():ajView();
 if(view.n==='mod'&&view.id==='hormigon')syncHormigon();
}
$app.addEventListener('change',function(e){
 var t=e.target;
 if(t.name==='modo')syncHormigon();
 if(view.n==='aj'){
  if(t.dataset.p){setPath(st.ajustes,t.dataset.p,C.num(t.value));save();}
  else if(t.dataset.t){st.ajustes[t.dataset.t]=t.value;save();}
  else if(t.id==='logo'&&t.files[0]){var fr=new FileReader();fr.onload=function(){var img=new Image();img.onload=function(){var k=Math.min(1,400/img.width),cv=document.createElement('canvas');cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);st.ajustes.logo=cv.toDataURL('image/png');save();render();};img.src=fr.result;};fr.readAsDataURL(t.files[0]);}
 }
});
$app.addEventListener('click',function(e){
 var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
 if(a==='mod')go({n:'mod',id:b.dataset.id});
 else if(a==='back'){go(view.n==='res'?{n:'mod',id:view.id}:{n:'home'});}
 else if(a==='ajustes')go({n:'aj'});
 else if(a==='proyecto')go({n:'proy'});
 else if(a==='calc'){var m=mod(view.id),inp=readForm(m);st.ult[view.id]=inp;save();var res=C.M[view.id](inp,S());view={n:'res',id:view.id,res:res,inp:inp};render();window.scrollTo(0,0);}
 else if(a==='add'){var m2=mod(view.id);if(!view.res.items.length){toast('Nada que agregar');return;}
  var resumen=view.res.items.slice(0,3).map(function(i){return i.nombre+' '+fmt(i.cant)+' '+i.und;}).join(' · ');
  st.proyecto.push({titulo:m2.t,resumen:resumen,items:view.res.items.map(function(i){return {nombre:i.nombre,und:i.und,cant:i.cant,red:i.red};})});save();toast('Agregado al proyecto');}
 else if(a==='del'){st.proyecto.splice(+b.dataset.i,1);save();render();}
 else if(a==='clear'){st.proyecto=[];save();render();}
 else if(a==='print'){try{window.print();}catch(err){toast('Impresión no disponible aquí');}}
 else if(a==='csv'){var rows=[['Material','Unidad','Cantidad','A comprar']].concat(agg().map(function(i){return [i.nombre,i.und,i.cant.toFixed(2),i.comprar];}));
  var csv=rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(';');}).join('\n');
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(csv).then(function(){toast('CSV copiado');},function(){toast('No se pudo copiar');});}else toast('No se pudo copiar');}
 else if(a==='reset'){st.ajustes={};save();render();toast('Valores restablecidos');}
});
if('serviceWorker' in navigator){window.addEventListener('load',function(){try{navigator.serviceWorker.register('sw.js').catch(function(){});}catch(e){}});}
render();
})();

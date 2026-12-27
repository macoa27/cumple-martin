const $=id=>document.getElementById(id);
const MAX=8;let otros=[],asiste=null; // otros: nombres de quienes vienen con el invitado
let guardado={};
try{guardado=JSON.parse(localStorage.getItem('cumple-martin'))||{}}catch(e){}
if(!guardado.token)guardado.token=crypto.randomUUID();
// En computadora todo entra al lado del dibujo: alcanza con volver arriba
function irA(id){const b=calmo?'auto':'smooth';if(matchMedia('(min-width:900px)').matches)scrollTo({top:0,behavior:b});else $(id).scrollIntoView({behavior:b})}
function guardar(){try{localStorage.setItem('cumple-martin',JSON.stringify(guardado))}catch(e){}}

// Lugares de las velitas sobre la pizza, del centro hacia afuera
const LUGARES=[[170,158],[118,154],[222,156],[144,178],[198,180],[144,134],[198,134],[80,164],[262,166]];
const COLORES=['#C8102E','#151515'];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
function dibujar(){
  const n=asiste?otros.length+1:0,cont=$('velas');cont.textContent='';
  LUGARES.slice(0,n).map((p,i)=>({x:p[0],y:p[1],i})).sort((a,b)=>a.y-b.y).forEach(({x,y,i})=>{
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    if(i===n-1)g.setAttribute('class','vela');
    g.innerHTML=`<rect x="${x-3.5}" y="${y-56}" width="7" height="56" fill="${COLORES[i%2]}" stroke="#fff" stroke-width="2"/><path d="M${x} ${y-57}v-7" stroke="#151515" stroke-width="2"/>`+
      (asiste?`<path class="llama" d="M${x} ${y-86}q8 11 5 17q-5 6-10 0q-3-6 5-17z" fill="#C8102E"/>`:
       asiste===false?`<path d="M${x} ${y-73}q-9-9 0-17t0-17" fill="none" stroke="#151515" stroke-width="2" stroke-linecap="round" opacity=".7"/>`:'');
    cont.append(g);
  });
  $('resto').hidden=asiste===null;$('soloSi').hidden=!asiste;
  $('enviar').textContent=guardado.respuesta?'Guardar cambios':asiste?'Confirmar que voy':'Avisar que no voy';
}
function elegir(v){asiste=v;document.querySelectorAll('[name=asiste]').forEach(r=>r.checked=v!==null&&r.value===(v?'si':'no'));$('error').textContent='';dibujar()}
document.querySelectorAll('[name=asiste]').forEach(r=>r.addEventListener('change',()=>elegir(r.value==='si')));

// Un campo de nombre por cada acompañante
function pintarOtros(foco){
  const solo=!otros.length,c=$('otros');c.textContent='';
  document.querySelectorAll('[name=grupo]').forEach(r=>r.checked=(r.value==='solo')===solo);
  $('acompanantes').hidden=solo;$('sumar').hidden=otros.length>=MAX;
  otros.forEach((v,i)=>{
    const f=document.createElement('div'),l=document.createElement('label'),q=document.createElement('button'),x=document.createElement('input'),e=document.createElement('p');
    f.className='fila';l.htmlFor=x.id='otro'+i;l.textContent=otros.length===1?'Nombre y apellido de tu acompañante':`Acompañante ${i+1}`;
    f.append(l);
    if(otros.length>1){q.type='button';q.className='enlace';q.textContent='Quitar';q.setAttribute('aria-label',`Quitar acompañante ${i+1}`);q.onclick=()=>{otros.splice(i,1);pintarOtros();dibujar()};f.append(q)}
    x.maxLength=60;x.value=v;x.autocomplete='off';x.autocapitalize='words';e.className='error';e.id='errorOtro'+i;e.setAttribute('role','alert');x.setAttribute('aria-describedby',e.id);
    x.oninput=()=>{otros[i]=x.value;e.textContent='';x.removeAttribute('aria-invalid')};
    c.append(f,x,e);
  });
  if(foco)$('otro'+(otros.length-1)).focus();
}
document.querySelectorAll('[name=grupo]').forEach(r=>r.addEventListener('change',()=>{otros=r.value==='solo'?[]:[''];pintarOtros(r.value==='grupo');dibujar()}));
$('sumar').onclick=()=>{otros.push('');pintarOtros(true);dibujar()};

$('nombre').oninput=()=>{$('errorNombre').textContent='';$('nombre').removeAttribute('aria-invalid')};
function llenar(){const r=guardado.respuesta;$('nombre').value=r.nombre;$('comida').value=r.comida;$('dieta').value=r.dieta||'';verOtra();$('mensaje').value=r.mensaje;$('llegada').value=r.llegada||'20:00';otros=[...(r.otros||[])];pintarOtros();elegir(r.asiste)}
function dato(t,v){if(!v)return;const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=t;b.textContent=v;$('resumen').append(a,b)}
const textoComida=r=>r.dieta==='otra'?r.comida:r.dieta;
function verOtra(){$('otra').hidden=$('dieta').value!=='otra'}
$('dieta').onchange=()=>{verOtra();if($('dieta').value==='otra')$('comida').focus()};
$('comida').oninput=()=>{$('errorComida').textContent='';$('comida').removeAttribute('aria-invalid')};
// Se dibuja el tilde o la cruz; si viene, además saltan los corchos
function festejar(){
  const i=$('icono'),p=$('pizza'),va=guardado.respuesta.asiste;
  i.classList.remove('anima');p.classList.remove('brindis');i.getBoundingClientRect();
  i.classList.add('anima');if(va)p.classList.add('brindis');
}
$('icono').onclick=festejar;
// El sábado dice «mañana»; el domingo, «hoy»; siempre según la hora argentina
const fecha=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const saludo=()=>({'2026-12-26':'Nos vemos mañana','2026-12-27':'Nos vemos hoy'})[fecha()]||'¡Gracias por venir!';
const cuando={'2026-12-26':'mañana','2026-12-27':'hoy'}[fecha()];
if(cuando)$('plazo').textContent=`Tenés tiempo de confirmar hasta ${cuando}, domingo 27, a las 14 hs.`;
function mostrarListo(foco){
  const r=guardado.respuesta;
  $('form').hidden=true;$('listo').hidden=false;
  $('icono').setAttribute('class',r.asiste?'si':'no');
  $('listoTitulo').textContent=r.asiste?saludo():'Gracias por avisar';
  $('listoTexto').textContent=r.asiste?(r.otros.length?`Ya los anotamos a los ${r.otros.length+1}.`:'Ya quedaste en la lista.'):'Anotamos que no venís. Si al final podés, cambiá tu respuesta.';
  $('resumen').textContent='';dato('Nombre',r.nombre);
  if(r.asiste){dato('Con',r.otros.join(', '));dato('Llegada',r.llegada==='22:00'?'22:00 hs. o más tarde':r.llegada+' hs.');dato('Comida',textoComida(r))}
  dato('Mensaje',r.mensaje);
  $('agenda').hidden=!r.asiste;
  if(foco){$('listo').focus({preventScroll:true});irA('escena');festejar()}
}
$('cambiar').onclick=()=>{$('pizza').classList.remove('brindis');$('listo').hidden=true;$('form').hidden=false;$('volver').hidden=false;irA('form')};
$('volver').onclick=()=>{llenar();$('errorNombre').textContent='';mostrarListo(true)};

$('form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(asiste===null)return;
  const nombre=$('nombre').value.trim(),err=$('error');err.textContent='';
  if(nombre.length<2){$('errorNombre').textContent='Escribí tu nombre para saber quién sos.';$('nombre').setAttribute('aria-invalid','true');$('nombre').focus();return}
  if(asiste){const i=otros.findIndex(o=>o.trim().length<2);if(i>=0){$('errorOtro'+i).textContent='Escribí su nombre'+(otros.length>1?' o tocá Quitar.':' o elegí «Solo yo».');$('otro'+i).setAttribute('aria-invalid','true');$('otro'+i).focus();return}}
  if(asiste&&$('dieta').value==='otra'&&!$('comida').value.trim()){$('errorComida').textContent='Escribí cuál, o elegí «Ninguna».';$('comida').setAttribute('aria-invalid','true');$('comida').focus();return}
  const b=$('enviar'),texto=b.textContent;b.disabled=true;b.textContent='Enviando…';
  const van=asiste?otros.map(o=>o.trim()):[],dieta=asiste?$('dieta').value:'',comida=dieta==='otra'?$('comida').value.trim():'',mensaje=$('mensaje').value.trim(),llegada=asiste?$('llegada').value:'20:00';
  try{
    await llamar('responder',{p_token:guardado.token,p_nombre:nombre,p_asiste:asiste,p_otros:van,p_comida:textoComida({dieta,comida}),p_mensaje:mensaje,p_llegada:llegada});
    guardado.respuesta={nombre,asiste,otros:van,dieta,comida,mensaje,llegada};guardar();dibujar();mostrarListo(true);
  }catch(x){err.textContent='No se guardó tu respuesta. Revisá la conexión y tocá el botón de nuevo.';b.textContent=texto}
  b.disabled=false;
});

if(guardado.respuesta){llenar();mostrarListo()}
else{guardar();dibujar()}

const $=id=>document.getElementById(id);
let clave=location.hash.slice(1),filas=[],editando=false;
try{if(clave)localStorage.setItem('cumple-clave',clave);else clave=localStorage.getItem('cumple-clave')||''}catch(e){}
// Respuestas ya vistas en este dispositivo, para marcar las nuevas
let vistas=null;try{vistas=JSON.parse(localStorage.getItem('cumple-vistas'))}catch(e){}

const COMUNES=['Celíaco (sin TACC)','Vegetariano','Vegano','Sin lactosa'];
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const cuantos=(n,uno,varios)=>`${n} ${n===1?uno:varios}`;
const personas=l=>l.reduce((s,f)=>s+1+f.otros.length,0);
const hora=h=>h==='22:00'?'22:00 hs. o más tarde':h+' hs.';
const quien=f=>f.nombre+(f.otros.length?` (grupo de ${f.otros.length+1})`:'');
function agrupar(l,campo){const m=new Map();l.forEach(f=>m.set(f[campo],[...(m.get(f[campo])||[]),f]));return [...m]}
const porHora=van=>agrupar(van,'llegada').sort((a,b)=>a[0].localeCompare(b[0]));
const porComida=van=>agrupar(van.filter(f=>f.comida),'comida').sort((a,b)=>b[1].length-a[1].length);
const van=()=>filas.filter(f=>f.asiste).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
function el(tag,texto,clase){const e=document.createElement(tag);if(texto)e.textContent=texto;if(clase)e.className=clase;return e}

function mensaje(){
  const v=van(),com=porComida(v);
  return [`¡Hola! Les paso los números para el cumple de Martín, hoy domingo 27 a las 20 hs.`,'',
    `Somos ${cuantos(personas(v),'persona','personas')}.`,
    ...porHora(v).map(([h,l])=>`- ${hora(h)}: ${personas(l)}`),'',
    com.length?'Pedidos especiales:':'Sin pedidos especiales de comida.',
    ...com.map(([t,l])=>COMUNES.includes(t)?`- ${t}: ${l.length}`:`- ${t}`)].join('\n');
}
function fila(f){
  const li=el('li'),d=el('div','','persona'),t=el('div','','marcas');
  d.append(el('strong',f.nombre));
  if(f.otros.length)d.append(el('span','con '+f.otros.join(', '),'gris'));
  if(vistas&&!vistas.includes(f.id))t.append(el('span','Nueva','marca nueva'));
  if(f.asiste&&f.llegada!=='20:00')t.append(el('span',f.llegada==='22:00'?'22:00 hs. o más':hora(f.llegada),'marca'));
  if(f.comida)t.append(el('span',f.comida,'marca comida'));
  if(editando){
    const b=el('button','Borrar','enlace');b.setAttribute('aria-label','Borrar a '+f.nombre);
    b.onclick=async()=>{
      if(!confirm(`¿Borrar la respuesta de ${f.nombre}? No se puede deshacer.`))return;
      try{await llamar('borrar_respuesta',{p_clave:clave,p_id:f.id});cargar()}catch(e){$('estado').textContent='No se borró. Probá de nuevo.'}
    };
    t.append(b);
  }
  li.append(d);if(t.children.length)li.append(t);return li;
}
function llenar(id,l,vacio){const ul=$(id);ul.replaceChildren(...(l.length?l:[el('li',vacio,'gris')]))}
function pintar(){
  const v=van(),no=filas.filter(f=>!f.asiste),n=personas(v),com=porComida(v);
  $('total').textContent=n;$('totalTexto').textContent=n===1?'persona viene':'personas vienen';
  $('detalle').textContent=`${cuantos(v.length,'invitado confirmó','invitados confirmaron')} y ${cuantos(no.length,'avisó','avisaron')} que no. El total incluye acompañantes.`;
  const veces={};filas.forEach(f=>[f.nombre,...f.otros].forEach(x=>(veces[normal(x)]??=[]).push(x)));
  const rep=Object.values(veces).filter(x=>x.length>1).map(x=>x[0]);
  $('aviso').hidden=!rep.length;$('aviso').textContent=`Puede haber repetidos: ${rep.join(', ')}. Para borrar uno, tocá Editar.`;
  const d=$('datos');d.replaceChildren();
  const dato=(t,x)=>d.append(el('dt',t),el('dd',x));
  porHora(v).forEach(([h,l])=>dato('Llegan a las '+hora(h),personas(l)));
  if(!com.length)dato('Pedidos de comida','Ninguno');
  com.forEach(([t,l])=>{
    d.append(el('dt',COMUNES.includes(t)?t:`«${t}»`));const x=el('dd',COMUNES.includes(t)?String(l.length):'');d.append(x);
    d.append(el('dd',l.map(quien).join(', '),'quien gris'));
  });
  llenar('si',v.map(fila),'Todavía no confirmó nadie. Compartí el link de la invitación.');
  llenar('no',no.map(fila),'Nadie avisó que no.');
  const msj=filas.filter(f=>f.mensaje);$('conMensajes').hidden=!msj.length;
  llenar('mensajes',msj.map(f=>{const li=el('li','','carta');li.append(el('p',f.mensaje),el('span',f.nombre,'gris'));return li}),'');
  $('whatsapp').href='https://wa.me/?text='+encodeURIComponent(mensaje());
  $('copiarNombres').hidden=!v.length;
}
async function cargar(){
  if(!clave){$('estado').textContent='Abrí esta página con el link privado completo.';return}
  try{
    filas=await llamar('ver_lista',{p_clave:clave});pintar();$('cuentas').hidden=$('invitados').hidden=false;
    try{localStorage.setItem('cumple-vistas',JSON.stringify(filas.map(f=>f.id)))}catch(e){}
    $('estado').textContent='Actualizada a las '+new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})+' hs.';
  }catch(e){$('estado').textContent=e.message==='clave incorrecta'?'Este link no es válido. Revisá que esté completo.':'No se pudo cargar la lista. Revisá la conexión.'}
}
async function copiar(b,texto){
  const antes=b.dataset.texto??=b.textContent;
  try{await navigator.clipboard.writeText(texto);b.textContent='Copiado'}catch(e){b.textContent='No se pudo copiar'}
  setTimeout(()=>b.textContent=antes,2200);
}
$('actualizar').onclick=cargar;
$('copiar').onclick=e=>copiar(e.currentTarget,mensaje());
$('copiarNombres').onclick=e=>copiar(e.currentTarget,van().map(f=>'- '+[f.nombre,...f.otros].join(', ')).join('\n'));
$('editar').onclick=()=>{editando=!editando;$('editar').textContent=editando?'Listo':'Editar';$('editar').setAttribute('aria-pressed',editando);pintar()};
cargar();setInterval(()=>{if(!document.hidden)cargar()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cargar()});

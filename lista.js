const $=id=>document.getElementById(id);
let clave=location.hash.slice(1),filas=[];
try{if(clave)localStorage.setItem('cumple-clave',clave);else clave=localStorage.getItem('cumple-clave')||''}catch(e){}
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const personas=l=>l.reduce((s,f)=>s+1+f.otros.length,0);
const conAcomp=f=>f.nombre+(f.otros.length?` + ${f.otros.length}`:'');
const hora=f=>f.llegada==='22:00'?'22:00 hs. o más tarde':f.llegada+' hs.';
function linea(padre,texto){const p=document.createElement('p');p.textContent=texto;padre.append(p)}
function pintar(){
  const van=filas.filter(f=>f.asiste),no=filas.filter(f=>!f.asiste),total=personas(van);
  const veces={};filas.forEach(f=>[f.nombre,...f.otros].forEach(x=>{const n=normal(x);veces[n]=(veces[n]||0)+1}));
  $('total').textContent=total;
  $('detalle').textContent=`${total===1?'persona confirmada':'personas confirmadas'}, contando acompañantes. ${no.length} ${no.length===1?'avisó':'avisaron'} que no.`;
  [['si',van,'Todavía no confirmó nadie. Compartí el link de la invitación.'],['no',no,'Nadie avisó que no por ahora.']].forEach(([id,l,vacio])=>{
    const ul=$(id);ul.textContent='';
    if(!l.length){const li=document.createElement('li');li.textContent=vacio;ul.append(li)}
    l.forEach(f=>{
      const li=document.createElement('li'),s=document.createElement('strong');s.textContent=conAcomp(f);li.append(s);
      if(f.otros.length)linea(li,'Con '+f.otros.join(', '));
      if(f.asiste&&f.llegada!=='20:00')linea(li,'Llega a las '+hora(f));
      if(f.comida)linea(li,'Comida: '+f.comida);
      if(f.mensaje)linea(li,'«'+f.mensaje+'»');
      const rep=[f.nombre,...f.otros].filter(x=>veces[normal(x)]>1);
      if(rep.length)linea(li,'Aparece más de una vez: '+rep.join(', ')+'. Fijate si está repetido.');
      const b=document.createElement('button');b.className='enlace';b.textContent='Borrar';b.setAttribute('aria-label','Borrar a '+f.nombre);
      b.onclick=async()=>{if(!confirm(`¿Borrar la respuesta de ${f.nombre}? No se puede deshacer.`))return;try{await llamar('borrar_respuesta',{p_clave:clave,p_id:f.id});cargar()}catch(e){$('estado').textContent='No se borró. Probá de nuevo.'}};
      li.append(b);ul.append(li);
    });
  });
}
async function cargar(){
  if(!clave){$('estado').textContent='Abrí esta página con el link privado completo.';return}
  try{
    filas=await llamar('ver_lista',{p_clave:clave});pintar();$('todo').hidden=false;
    $('estado').textContent='Actualizada a las '+new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})+' hs.';
  }catch(e){$('estado').textContent=e.message==='clave incorrecta'?'Este link no es válido. Revisá que esté completo.':'No se pudo cargar la lista. Revisá la conexión y tocá Actualizar.'}
}
$('actualizar').onclick=cargar;
$('copiar').onclick=async()=>{
  const van=filas.filter(f=>f.asiste),com=van.filter(f=>f.comida).map(f=>`- ${f.nombre}: ${f.comida}`);
  const txt=`Cumple de Martín, domingo 27/12, 20 hs.\nConfirmados: ${personas(van)}\n`+van.map(f=>'- '+[f.nombre,...f.otros].join(', ')+(f.llegada!=='20:00'?`, llega ${hora(f)}`:'')).join('\n')+(com.length?`\n\nComida:\n${com.join('\n')}`:'');
  try{await navigator.clipboard.writeText(txt);$('copiar').textContent='Resumen copiado'}catch(e){$('copiar').textContent='No se pudo copiar'}
  setTimeout(()=>$('copiar').textContent='Copiar resumen',2500);
};
cargar();setInterval(()=>{if(!document.hidden)cargar()},60000);

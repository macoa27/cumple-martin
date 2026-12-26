// La clave de abajo es pública por diseño: solo permite enviar respuestas. La lista pide otra clave.
const API='https://lzorqdnwbtwqanqpkoqs.supabase.co/rest/v1/rpc/';
const CLAVE_PUBLICA='sb_publishable_d08LWZM-R_Y_SsN0Oh6jdA_RuzIelLR';
async function llamar(fn,datos){
  const r=await fetch(API+fn,{method:'POST',headers:{apikey:CLAVE_PUBLICA,'Content-Type':'application/json'},body:JSON.stringify(datos),signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined});
  if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}throw new Error(m||'http '+r.status)}
  const t=await r.text();return t?JSON.parse(t):null;
}

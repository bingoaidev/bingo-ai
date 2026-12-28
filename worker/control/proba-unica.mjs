// Control dedicat probei unice. Nicio rută nouă în aplicația principală.
import api, { accesPermis } from '../src/index.js';

const origin = 'https://localhost';
const question = 'Ce rol are filtrul de aer?';
const chatBody = JSON.stringify({message:question});
const cors = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, Authorization',
  'Access-Control-Max-Age':'0'
};
const empty = (status,allowed=true) => new Response(null,{status,headers:{
  'Cache-Control':'no-store',Vary:'Origin',...(allowed?cors:{})
}});

// Acceptăm numai octeții pe care îi generează butoanele din Setări.
// Nu parcurgem și nu memorăm un posibil profil, istoric, fișier sau text liber.
async function exact(request, text, until){
  const expected=new TextEncoder().encode(text);
  if(!request.body || request.headers.get('Content-Type')!=='application/json')return false;
  const reader=request.body.getReader();
  let i=0,done=false,timer;
  try{
    const timeout=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('timp')),Math.max(0,Math.min(3000,until-Date.now())));
    });
    while(true){
      const part=await Promise.race([reader.read(),timeout]);
      if(part.done){done=true;return i===expected.length}
      for(const byte of part.value)if(byte!==expected[i++])return false;
    }
  }catch{return false}
  finally{
    clearTimeout(timer);
    if(!done)reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

export async function probaUnica(request,env){
  const url=new URL(request.url);
  const state=url.pathname==='/api/stare';
  if(url.search||(!state&&url.pathname!=='/api/chat'))return empty(404,false);
  if(request.headers.get('Origin')!==origin)return empty(403,false);
  const until=Number(env.PROBA_PANA);
  const active=()=>Number.isSafeInteger(until)&&until>Date.now()&&until-Date.now()<=600000;
  if(!active())return empty(410);
  const secret=env.CONTROL_ACCES, counter=env.CONTOR_PROBA;
  if(typeof secret!=='string'||!/^[a-f0-9]{64}$/.test(secret)||
     typeof env.MODEL_PROBA!=='string'||!env.MODEL_PROBA.trim()||
     typeof counter?.idFromName!=='function'||typeof counter?.get!=='function'||
     typeof env.AI?.run!=='function'||typeof env.LIMITA_CHAT?.limit!=='function')return empty(503);
  if(request.method==='OPTIONS')return empty(204);
  if(request.method!=='POST')return empty(405);
  if(!accesPermis(request,{ACCES_TOKEN:secret}))return empty(401);
  const body=state?'{}':chatBody;
  if(!await exact(request,body,until))return empty(400);
  if(!active())return empty(410);
  // Un singur obiect pe durata probei, inclusiv peste miezul nopții UTC.
  // Rezervarea are loc înainte de apel și rămâne consumată la eroare.
  const isolated={
    ACCES_TOKEN:secret,ORIGINI_PERMISE:origin,LIMITA_CHAT:env.LIMITA_CHAT,
    CONTOR_ZILNIC:{
      idFromName:()=>counter.idFromName('proba-unica'),
      get:id=>counter.get(id)
    },
    AI_LIMITA_ZILNICA_UTILIZATOR:'1',AI_LIMITA_ZILNICA_GLOBALA:'1',
    AI_MODEL_SIMPLU:env.MODEL_PROBA,AI_MODEL_DIAGNOZA:env.MODEL_PROBA,
    AI_MODEL_REZERVA:'',AI_VIZUAL:'nu',
    AI:{run(model,options){
      if(!active()||state||model!==env.MODEL_PROBA||options.messages.length!==2||
          options.messages[1].content!==question)throw Error('probă oprită');
      return env.AI.run(model,{messages:options.messages,max_tokens:128});
    }}
  };
  const clean=new Request(url.href,{method:'POST',headers:{
    Origin:origin,Authorization:'Bearer '+secret,'Content-Type':'application/json'
  },body});
  const result=await api.fetch(clean,isolated);
  if(!active())return empty(410);
  // Un refuz este definitiv pentru probă, chiar dacă API-ul general sugerează reîncercarea.
  if(!result.ok)return empty(result.status);
  return result;
}

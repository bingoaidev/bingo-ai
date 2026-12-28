// Verificare temporară de transport, fără rută de inferență sau date de profil.
const origin = 'https://localhost';
const headers = {
  'Cache-Control':'no-store',
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, Authorization',
  'Access-Control-Max-Age':'0',
  'Vary':'Origin'
};
const empty = (status, cors = false) => new Response(null, {
  status, headers: cors ? headers : { 'Cache-Control':'no-store', 'Vary':'Origin' }
});
async function emptyObject(request){
  if(request.headers.get('Content-Type')!=='application/json'||!request.body)return false;
  const reader=request.body.getReader();
  let i=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)return i===2;
      for(const byte of value){
        if(i>1||byte!==(i===0?123:125)){await reader.cancel();return false}
        i++;
      }
    }
  }catch{return false}
  finally{reader.releaseLock()}
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if(url.pathname!=='/api/stare'||url.search)return empty(404);
    const left=Number(env.PROBA_PANA)-Date.now();
    if(!Number.isSafeInteger(left)||left<=0||left>600000||!env.CONTROL_ACCES)return empty(410);
    if(request.headers.get('Origin')!==origin)return empty(403);
    if(request.method==='OPTIONS')return empty(204,true);
    if(request.method!=='POST')return empty(405,true);
    const auth=request.headers.get('Authorization')||'';
    const expected='Bearer '+env.CONTROL_ACCES;
    let diff=auth.length^expected.length;
    for(let i=0;i<expected.length;i++)diff|=(auth.charCodeAt(i)||0)^expected.charCodeAt(i);
    if(diff!==0)return empty(401,true);
    if(!await emptyObject(request))return empty(400,true);
    const binding=typeof env.AI?.run==='function';
    return Response.json({service:'bingo',protocol:1,chat:false,photo:false,
      mode:'control',aiBinding:binding},{headers});
  }
};

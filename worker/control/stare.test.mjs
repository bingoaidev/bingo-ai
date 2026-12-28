import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import service from './stare.mjs';
let calls=0;
const env={CONTROL_ACCES:randomUUID(),PROBA_PANA:String(Date.now()+300000),AI:{run(){calls++;throw Error()}}};
const origin='https://localhost';
function send({path='/api/stare',method='POST',site=origin,access=env.CONTROL_ACCES,body='{}',config={}}={}){
  const headers={Origin:site,Authorization:'Bearer '+access,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))};
  return service.fetch(new Request('https://staging.example'+path,{method,headers,body:method==='POST'?body:undefined}),{...env,...config});
}
test('Originea Android, accesul temporar și corpul gol sunt obligatorii',async()=>{
  for(const [opts,status] of [[{method:'GET'},405],[{site:'null'},403],[{site:'https://alt.example'},403],
      [{access:''},401],[{body:'[]'},400],[{body:'{"q":"test"}'},400],[{method:'OPTIONS',access:''},204]]){
    const res=await send(opts);
    assert.equal(res.status,status);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),status===403?null:origin);
    assert.equal(await res.text(),'');
  }
});
test('Nicio altă rută, niciun acces după expirare sau fără configurare',async()=>{
  for(const path of ['/','/api/chat','/api/piesa','/api/club','/api/alerte','/api/stare?test=1'])
    assert.equal((await send({path})).status,404);
  for(const config of [{CONTROL_ACCES:''},...['',undefined,'abc',Date.now()-1,Date.now()+900000].map(PROBA_PANA=>({PROBA_PANA}))])
    assert.equal((await send({config})).status,410);
});
test('Numai starea conexiunii, niciun apel sau secret în răspuns',async()=>{
  for(const aiBinding of [true,false]){
    const res=await send({config:aiBinding?{}:{AI:undefined}});
    assert.equal(res.status,200);
    assert.equal(res.headers.get('cache-control'),'no-store');
    assert.deepEqual(await res.json(),{service:'bingo',protocol:1,chat:false,photo:false,mode:'control',aiBinding});
  }
  assert.equal(calls,0);
});

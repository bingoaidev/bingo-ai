// Verificări fără conexiune la furnizor. Un control de configurare nu e o cerere AI.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const url='https://garaj.example/api/stare';
const origin='https://localhost';
const secret='cod-local-exemplu';
function send(env={}, options={}){
  const headers={'Content-Type':'application/json',Origin:origin,Authorization:'Bearer '+secret,...options.headers};
  return worker.fetch(new Request(url,{method:options.method||'POST',headers}),
    {ORIGINI_PERMISE:origin,ACCES_TOKEN:secret,...env});
}
test('Starea nu apelează modelul sau contorul și nu expune codul',async()=>{
  let calls=0;
  const fail=()=>{calls++;throw Error('Serviciu invocat în timpul verificării')};
  const r=await send({AI:{run:fail},CONTOR_ZILNIC:{idFromName:fail,get:fail},AI_VIZUAL:'da'});
  assert.equal(r.status,200);
  assert.equal(r.headers.get('Cache-Control'),'no-store');
  assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
  assert.deepEqual(await r.json(),{service:'bingo',protocol:1,chat:true,photo:true});
  assert.equal(calls,0);
});
test('Starea distinge configurația absentă și analiza foto oprită',async()=>{
  for(const env of [{},{AI:{run(){}}},{CONTOR_ZILNIC:{get(){}}}]){
    const r=await send(env);
    assert.deepEqual(await r.json(),{service:'bingo',protocol:1,chat:false,photo:false})
  }
  const r=await send({AI:{run(){}},CONTOR_ZILNIC:{get(){}},AI_VIZUAL:'da',ACCES_TOKEN:''});
  assert.deepEqual(await r.json(),{service:'bingo',protocol:1,chat:true,photo:false});
});
test('Verificarea serverului respectă originea, metoda, accesul și limita scurtă',async()=>{
  assert.equal((await send({},{headers:{Origin:'https://alta.example'}})).status,403);
  assert.equal((await send({ORIGINI_PERMISE:'null'},{headers:{Origin:'null'}})).status,403);
  assert.equal((await send({},{headers:{Authorization:''}})).status,401);
  assert.equal((await send({},{method:'GET'})).status,405);
  assert.equal((await send({},{method:'OPTIONS',headers:{Authorization:''}})).status,204);
  assert.equal((await send({LIMITA_CHAT:{limit:async()=>({success:false})}})).status,429);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

// JPEG de control 2 × 2 creat în Chromium. Nicio fotografie personală.
const image='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBUODAsLDBkSEw8VHhsgHx4bHR0hJTApISMtJB0dKjkqLTEzNjY2ICg7Pzo0PjA1NjP/2wBDAQkJCQwLDBgODhgzIh0iMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzP/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJ/AB//Z';
const body={consent:true,image};
function fixture(answer='injector'){
  const calls=[];
  const env={AI_VIZUAL:'da',ACCES_TOKEN:'test-only',
    AI:{run:async(model,input)=>{calls.push({model,input});return {answer}}},
    CONTOR_ZILNIC:{idFromName:s=>s,get:()=>({fetch:async()=>Response.json({ok:true})})}};
  const post=(payload=body,headers={})=>worker.fetch(new Request('https://bingo.example/api/piesa',{
    method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer test-only',...headers},body:JSON.stringify(payload)
  }),env);
  return {calls,env,post}
}
test('Imaginea trece prin controlul accesului și al costului',async()=>{
 const {env,calls,post}=fixture();
 assert.equal((await post(body,{Authorization:''})).status,401);
 assert.equal((await post(body,{Origin:'null'})).status,403);
 env.AI_VIZUAL='nu';assert.equal((await post()).status,503);
 env.AI_VIZUAL='da';env.LIMITA_CHAT={limit:async()=>({success:false})};
 assert.equal((await post()).status,429);
 delete env.LIMITA_CHAT;env.CONTOR_ZILNIC.get=()=>({fetch:async()=>Response.json({ok:false})});
 assert.equal((await post()).status,429);
 delete env.CONTOR_ZILNIC;assert.equal((await post()).status,503);
 assert.equal(calls.length,0)
});
test('Refuză URL, date suplimentare, fișiere invalide și lipsa acordului',async()=>{
 const {post,calls}=fixture();
 for(const input of [{image},{...body,consent:false},{...body,vin:'test'},{...body,image:'https://test.example'},{...body,image:'data:image/jpeg;base64,AAAA'}])assert.equal((await post(input)).status,400);
 assert.equal((await post({...body,image:'x'.repeat(550000)})).status,413);
 assert.equal(calls.length,0)
});
test('Răspunsul conține numai o sugestie. Confirmarea rămâne manuală',async()=>{
 const {calls,post}=fixture();
 const r=await post();assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');
 assert.deepEqual(await r.json(),{family:'injector',confirmed:false});assert.equal(calls.length,1);
 assert.equal(calls[0].input.image,image);assert.equal(calls[0].input.task,'query');assert.equal(calls[0].input.reasoning,false);
 const unsafe=fixture('injector <b>instrucțiuni</b>');
 assert.deepEqual(await (await unsafe.post()).json(),{family:'unknown',confirmed:false});
 const err=fixture();err.env.AI.run=async()=>{throw Error('private')};
 const bad=await err.post();assert.equal(bad.status,502);assert.ok(!(await bad.text()).includes('private'))
});

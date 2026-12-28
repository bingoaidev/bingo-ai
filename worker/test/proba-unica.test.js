import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {probaUnica} from '../control/proba-unica.mjs';
import {contorSimulat} from './contor.mjs';

const origin='https://localhost';
const question='Ce rol are filtrul de aer?';
const chat=JSON.stringify({message:question});
function setup(){
  const code=randomBytes(32).toString('hex');
  const calls=[];
  const env={
    CONTROL_ACCES:code,PROBA_PANA:String(Date.now()+300000),MODEL_PROBA:'simulat',
    CONTOR_PROBA:contorSimulat(),LIMITA_CHAT:{limit:async()=>({success:true})},
    AI:{run:async(...args)=>{calls.push(args);return {response:'simulare'}}},
    AI_MODEL_REZERVA:'rezerva-interzisa',AI_VIZUAL:'da',AI_LIMITA_ZILNICA_GLOBALA:'100'
  };
  async function send({path='/api/chat',method='POST',site=origin,access=code,body=chat,
                       type='application/json',config={}}={}){
    const headers={'Content-Type':type};
    if(site)headers.Origin=site;
    if(access)headers.Authorization='Bearer '+access;
    const r=await probaUnica(new Request('https://bingo.example'+path,{
      headers,method,body:method==='POST'?body:undefined
    }),{...env,...config});
    assert.equal(r.headers.get('cache-control'),'no-store');
    assert(!(await r.clone().text()).includes(code));
    return r;
  }
  return {calls,env,send};
}

test('Probă privată · fără cod, limitator, contor, termen sau model nu există consum',async()=>{
  const {calls,env,send}=setup();
  for(const key of ['CONTROL_ACCES','MODEL_PROBA','CONTOR_PROBA','LIMITA_CHAT','AI']){
    assert.equal((await send({config:{[key]:undefined}})).status,503);
  }
  for(const value of [undefined,'invalid',0,Date.now()-1,Date.now()+700000]){
    assert.equal((await send({config:{PROBA_PANA:value}})).status,410);
  }
  for(const access of ['',randomBytes(32).toString('hex')])assert.equal((await send({access})).status,401);
  for(const site of ['null','','https://alta.example']){
    const r=await send({site});
    assert.equal(r.status,403);
    assert.equal(r.headers.has('access-control-allow-origin'),false);
  }
  assert.equal((await send({method:'GET'})).status,405);
  const pre=await send({method:'OPTIONS',access:''});
  assert.equal(pre.status,204);
  assert.equal(pre.headers.get('access-control-allow-origin'),origin);
  assert.equal((await send({config:{LIMITA_CHAT:{limit:async()=>({success:false})}}})).status,429);
  assert.equal(env.CONTOR_PROBA.obiecte.size,0);
  assert.equal(calls.length,0);
});

test('Probă privată · fără profil, istoric, fotografie, mesaje libere sau alte rute',async()=>{
  const {calls,env,send}=setup();
  for(const path of ['/','/api/piesa','/api/alerte','/api/club','/api/chat?x=1'])
    assert.equal((await send({path})).status,404);
  for(const body of ['','{}',chat+' ',chat+'x'.repeat(65536),JSON.stringify({message:'text liber'}),
    ...['car','vin','history','image','personality'].map(k=>JSON.stringify({message:question,[k]:'test'}))])
    assert.equal((await send({body})).status,400);
  assert.equal((await send({type:'text/plain'})).status,400);
  assert.equal((await send({path:'/api/stare'})).status,400);
  const state=await send({path:'/api/stare',body:'{}'});
  assert.deepEqual(await state.json(),{service:'bingo',protocol:1,chat:true,photo:false});
  assert.equal(env.CONTOR_PROBA.obiecte.size,0);
  assert.equal(calls.length,0);
});

test('Probă privată · întrebarea fixă are o singură rezervare și maximum 128 de tokeni de ieșire',async()=>{
  const {calls,env,send}=setup();
  const ok=await send();
  assert.equal(ok.status,200);
  assert.equal((await ok.json()).reply,'simulare');
  assert.equal((await send()).status,429);
  assert.equal((await send({path:'/api/stare',body:'{}'})).status,200);
  assert.deepEqual([...env.CONTOR_PROBA.obiecte.keys()],['proba-unica']);
  assert.equal(calls.length,1);
  const [name,opts]=calls[0];
  assert.equal(name,'simulat');
  assert.equal(opts.max_tokens,128);
  assert.equal(opts.messages.length,2);
  assert.equal(opts.messages[0].role,'system');
  assert.deepEqual(opts.messages[1],{role:'user',content:question});
});

test('Probă privată · fără rezervă sau a doua încercare chiar dacă furnizorul simulat eșuează',async()=>{
  const {calls,env,send}=setup();
  env.AI.run=async name=>{calls.push(name);throw Error('capacity')};
  const failed=await send();
  assert.ok(failed.status>=500);
  assert.equal(await failed.text(),'');
  const second=await send();
  assert.equal(second.status,429);
  assert.equal(second.headers.has('retry-after'),false);
  assert.deepEqual(calls,['simulat']);
});

test('Probă privată · expirarea în timpul rezervării oprește apelul',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.now()});
  const {calls,env,send}=setup();
  env.CONTOR_PROBA.get=()=>({fetch:async()=>{
    t.mock.timers.tick(300001);
    return Response.json({ok:true});
  }});
  assert.equal((await send()).status,410);
  assert.equal(calls.length,0);
});

test('Probă privată · miezul nopții UTC nu redeschide încercarea',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-28T23:59:59Z')});
  const {calls,send}=setup();
  assert.equal((await send()).status,200);
  t.mock.timers.tick(2000);
  assert.equal((await send()).status,429);
  assert.equal(calls.length,1);
});

test('Probă privată · răspunsul întârziat după expirare nu se afișează',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.now()});
  const {env,send}=setup();
  env.AI.run=async()=>{
    t.mock.timers.tick(300001);
    return {response:'răspuns întârziat'};
  };
  const r=await send();
  assert.equal(r.status,410);
  assert.equal(await r.text(),'');
});

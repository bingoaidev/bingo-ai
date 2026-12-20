import assert from 'node:assert/strict';
import test from 'node:test';
import {generateKeyPairSync, randomBytes} from 'node:crypto';
import worker from '../src/index.js';
import {AlarmeAuto,deliver,validTimes,validSubscription} from '../src/alerte.js';

const origin='https://bingo.example';
const day=86400000;
function keys(){
  const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  const pub=publicKey.export({format:'jwk'});
  return {pub:Buffer.concat([Buffer.of(4),Buffer.from(pub.x,'base64url'),Buffer.from(pub.y,'base64url')]).toString('base64url'),priv:privateKey.export({format:'jwk'}).d};
}
const pair=keys();
const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/TESTtoken0000000000',keys:{auth:randomBytes(16).toString('base64url'),p256dh:keys().pub}};
const secrets={VAPID_PRIVATE_KEY:pair.priv,VAPID_PUBLIC_KEY:pair.pub,VAPID_SUBJECT:'mailto:test@example.org',ACCES_TOKEN:randomBytes(24).toString('base64url')};
function fake(){
  const storage={
    async get(){return this.plan},
    async put(k,v){assert.equal(k,'plan');this.plan=v},
    async delete(){delete this.plan},
    async deleteAlarm(){delete this.alarm},
    async setAlarm(t){this.alarm=t}
  };
  const events=[];
  const alarms=new AlarmeAuto({storage,blockConcurrencyWhile:fn=>fn()},secrets);
  alarms.notify=async ()=>{events.push(1);return 201};
  const env={...secrets,ALARME:{idFromName:s=>s,get:n=>{assert.match(n,/^[a-f0-9]{64}$/);return {fetch:(url,opts)=>alarms.fetch(new Request(url,opts))}}}};
  const post=(times,extra={},headers={})=>worker.fetch(new Request(origin+'/api/alerte',{
    method:'POST',headers:{Origin:origin,Authorization:'Bearer '+secrets.ACCES_TOKEN,'Content-Type':'application/json',...headers},
    body:JSON.stringify({subscription,times,...extra})
  }),env);
  return {env,alarms,storage,events,post};
}
test('Configurarea expune doar cheia publică. Serviciul incomplet rămâne închis',async()=>{
  const {env}=fake(),req=new Request(origin+'/api/alerte/config');
  assert.equal((await worker.fetch(req,{})).status,503);
  assert.equal((await worker.fetch(req,{...env,ACCES_TOKEN:''})).status,503);
  assert.deepEqual(await (await worker.fetch(req,env)).json(),{publicKey:pair.pub});
});
test('Programarea cere cod, origine corectă și un program valid',async()=>{
  const {post,storage,env}=fake();
  assert.equal((await post([],{}, {Authorization:'Bearer gresit'})).status,401);
  assert.equal((await post([],{}, {Origin:'https://extern.example'})).status,403);
  assert.equal((await post([],{subscription:{}})).status,400);
  assert.equal((await post([Date.now()-day])).status,400);
  assert.equal((await post([],{text:'x'.repeat(5000)})).status,413);
  env.LIMITA_CHAT={limit:async()=>({success:false})};
  assert.equal((await post([])).status,429);
  assert.equal(storage.plan,undefined);
});
test('Datele duplicate, foarte apropiate sau prea îndepărtate sunt respinse',()=>{
  const t=Date.now();
  assert.ok(validTimes([t+day,t+47*3600000],t));
  for (const x of [null,{},'date',[t+day,t+day],[t+day,t+day+1],[t+1500*day],Array.from({length:25},(_,i)=>t+(i+1)*day)])assert.ok(!validTimes(x,t));
  assert.ok(validSubscription(subscription));
  for(const endpoint of ['https://alt.example/fcm/send/TESTtoken0000000000', 'http://fcm.googleapis.com/fcm/send/TESTtoken0000000000','https://fcm.googleapis.com:444/fcm/send/TESTtoken0000000000'])
    assert.ok(!validSubscription({...subscription,endpoint}));
});
test('Înlocuirea și anularea programului elimină alarmele vechi. Câmpurile străine sunt ignorate',async()=>{
  const {post,storage,alarms,events}=fake(),t=Date.now()+day;
  assert.equal((await post([t,t+day],{vin:'privat',car:'auto',text:'privat'})).status,200);
  assert.deepEqual(storage.plan,{times:[t,t+day],subscription});
  await post([t+day]);await alarms.alarm();
  assert.equal(storage.alarm,t+day);assert.equal(events.length,0);
  await post([]);await alarms.alarm();
  assert.equal(storage.plan,undefined);assert.equal(storage.alarm,undefined);assert.equal(events.length,0);
});
test('O livrare pentru termene simultane, reprogramare și curățare după ultimul termen',async()=>{
  const {alarms,storage,events}=fake(),now=Date.now();
  storage.plan={subscription,times:[now-day,now-10,now+day]};
  await alarms.alarm();await alarms.alarm();
  assert.equal(events.length,1);assert.equal(storage.alarm,now+day);
  storage.plan.times=[now-5];await alarms.alarm();assert.equal(events.length,2);
  assert.equal(storage.plan,undefined);assert.equal(storage.alarm,undefined);
});
test('Eroarea temporară permite o reîncercare. Abonamentul expirat se șterge',async()=>{
  const {alarms,storage}=fake(),now=Date.now();
  storage.plan={subscription,times:[now-1,now+day]};
  alarms.notify=async()=>503;await alarms.alarm();assert.ok(storage.plan.retryAt>=now+15*60000);
  storage.plan.retryAt=now-1;await alarms.alarm();assert.deepEqual(storage.plan.times,[now+day]);
  storage.plan.times=[now-5,now+day];alarms.notify=async()=>410;
  await alarms.alarm();assert.equal(storage.plan,undefined);
});
test('Biblioteca Web Push pregătește mesajul cu chei temporare și transport local',async()=>{
  const status=await deliver(subscription,secrets,async(url,request)=>{
    assert.equal(url,subscription.endpoint);assert.equal(request.redirect,'manual');
    assert.match(request.headers.authorization,/^vapid /);assert.equal(request.headers['content-encoding'],'aes128gcm');
    assert.ok(request.body.byteLength>0);
    return new Response(null,{status:201});
  });
  assert.equal(status,201);
});

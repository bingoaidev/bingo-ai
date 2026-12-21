// Integrare locală cu workerd. Transportul extern este interceptat integral.
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {generateKeyPairSync, randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
const keys=()=>{
 const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const p=publicKey.export({format:'jwk'});
 return {pub:Buffer.concat([Buffer.of(4),Buffer.from(p.x,'base64url'),Buffer.from(p.y,'base64url')]).toString('base64url'),priv:privateKey.export({format:'jwk'}).d};
};
const k=keys(), code=randomBytes(16).toString('hex'),sent=[];
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,scriptPath:'dist/worker.js',compatibilityDate:'2026-12-01',
 durableObjects:{ALARME:{className:'AlarmeAuto',useSQLite:true},CONTOR_ZILNIC:{className:'ContorZilnic',useSQLite:true}},
 bindings:{ACCES_TOKEN:code,VAPID_PRIVATE_KEY:k.priv,VAPID_PUBLIC_KEY:k.pub,VAPID_SUBJECT:'mailto:test@example.org'},
 outboundService:async request=>{sent.push({size:(await request.arrayBuffer()).byteLength,method:request.method});return new Response(null,{status:201})}
}));
try{
 const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/TESTtoken0000000000',keys:{auth:randomBytes(16).toString('base64url'),p256dh:keys().pub}};
 const post=async times=>{
  const r=await mf.dispatchFetch('https://bingo.example/api/alerte',{method:'POST',headers:{Origin:'https://bingo.example','Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify({subscription,times})});
  assert.deepEqual(await r.json(),{count:times.length});
  assert.equal(r.status,200)
 };
 await mf.ready;
 const check=await mf.dispatchFetch('https://bingo.example/api/stare',{
  method:'POST',headers:{Origin:'https://bingo.example','Content-Type':'application/json',Authorization:'Bearer '+code},body:'{}'
 });
 assert.equal(check.status,200);
 assert.deepEqual(await check.json(),{service:'bingo',protocol:1,chat:false,photo:false});
 assert.equal(sent.length,0);
 console.log('Server local disponibil, model neconectat, zero cereri externe la verificare.');
 await post([Date.now()+2400]);await post([]);await post([Date.now()+2900]);
 const limit=Date.now()+14000;
 while(!sent.length && Date.now()<limit)await new Promise(resolve=>setTimeout(resolve,200));
 await new Promise(resolve=>setTimeout(resolve,500));
 console.log('Livrări la transportul de test',sent);
 assert.equal(sent.length,1);assert.equal(sent[0].method,'POST');assert.ok(sent[0].size>0);
}finally{await mf.dispose()}

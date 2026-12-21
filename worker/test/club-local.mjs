// Exclusiv local. Cod unic generat în memorie, nicio cerere externă.
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
const code=randomBytes(24).toString('hex');
const mf=new Miniflare(convertV4MiniflareOptions({
 modules:true,scriptPath:'dist/worker.js',compatibilityDate:'2026-12-01',
 host:'127.0.0.1',port:0,
 durableObjects:{CLUBURI:{className:'ClubAuto',useSQLite:true}},
 ratelimits:{LIMITA_CLUB:{namespace_id:'1002',simple:{limit:30,period:60}}},
 bindings:{ACCES_TOKEN:code,CLUB_ACTIV:'da'},
 outboundService:()=>new Response(null,{status:403})
}));
try{
 const url=await mf.ready;
 if(process.argv.includes('--browser')){
  // Procesul părinte citește adresa temporară și închide stdin după test.
  process.stdout.write(JSON.stringify([url.origin,code])+'\n');
  process.stdin.resume();await new Promise(r=>process.stdin.once('end',r))
 }else{
  const a=randomBytes(32).toString('hex'),b=randomBytes(32).toString('hex');
  const profile={name:'Alfa',look:[1,2,3,4,0,1]};
  const post=async(fields={},status=200,token=code,origin='https://bingo.example')=>{
   const r=await mf.dispatchFetch('https://bingo.example/api/club',{method:'POST',
    headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({action:'list',make:'Volvo',model:'XC60',device:a,...fields})});
   const res=await r.json();assert.equal(r.status,status,JSON.stringify(res));
   if(status!==200)return;
   assert.equal(r.headers.get('cache-control'),'no-store');
   for(const secret of [a,b,code,'detaliu-privat'])assert(!JSON.stringify(res).includes(secret));
   return res.posts
  };
  await post({},403,code,'https://alt.example');
  await post({},401,'gresit');
  await post({device:'altul'},400);
  for(const score of [-1,0.5,26,60005,'25',null]){
   await post({action:'duoScore',code:'ABCD012345',score},400)
  }
  await post({action:'duoWin',code:'ABCD012345'},400);
  await post({model:'—'},400);
  await post({action:'post',message:'ABC12345678901234',profile},400);
  await post({action:'post',message:'Telefon 0700 222 333',profile},400);
  assert.deepEqual(await post(),[]);
  const [first]=await post({action:'post',message:'Ce anvelope folosiți?',profile:{...profile,vin:'detaliu-privat'},km:'detaliu-privat'});
  assert.equal(first.mine,true);
  await post({action:'post',message:'Dublu',profile},429);
  assert.deepEqual(await post({model:'XC90',device:b}),[]);
  assert.deepEqual(await post({make:'Alta',device:b}),[]);
  const [copy]=await post({model:'xc-60',make:' volvo ',device:b});
  assert.equal(copy.id,first.id);assert.equal(copy.mine,false);
  await post({action:'remove',id:first.id,device:b},403);
  const responses=await post({action:'post',message:'Am ales anvelope de iarnă.',profile,reply:first.id,device:b});
  assert.equal(responses[1].reply,first.id);
  assert.equal((await post({action:'report',id:responses[1].id})).length,1);
  assert.equal((await post({action:'remove',id:first.id})).length,0);
  assert.equal((await post({action:'remove',id:responses[1].id,device:b})).length,0);
  assert.deepEqual(await post(),[]);
  console.log('Club local OK · acces, izolare pe marcă și model, răspuns, raportare, ștergere, confidențialitate')
 }
}finally{await mf.dispose()}

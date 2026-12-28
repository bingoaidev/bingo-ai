// SQLite în workerd, furnizor simulat în procesul de test și transport extern blocat.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

const code=randomBytes(32).toString('hex');
const question='Ce rol are filtrul de aer?';
const source=`
  import isolated from './control/unica.mjs';
  export {ContorZilnic} from './src/index.js';
  export default {
    fetch(request,env){
      const AI={async run(model,input){
        const r=await env.SIMULARE.fetch('https://simulare.invalid/',{
          method:'POST',body:JSON.stringify({model,input})
        });
        return r.json();
      }};
      return isolated.fetch(request,{...env,AI});
    }
  };
`;
const bundle=await build({stdin:{contents:source,resolveDir:process.cwd()},
  bundle:true,format:'esm',target:'es2022',write:false});
const calls=[];
let outside=0;
const mf=new Miniflare(convertV4MiniflareOptions({
  modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-12-01',
  host:'127.0.0.1',port:0,
  durableObjects:{CONTOR_PROBA:{className:'ContorZilnic',useSQLite:true}},
  bindings:{CONTROL_ACCES:code,PROBA_PANA:String(Date.now()+300000)},
  ratelimits:{LIMITA_CHAT:{namespace_id:'1001',simple:{limit:10,period:60}}},
  serviceBindings:{SIMULARE:async request=>{
    calls.push(await request.json());
    return Response.json({response:'răspuns local'});
  }},
  outboundService:()=>{outside++;return new Response(null,{status:503})}
}));
try{
  await mf.ready;
  async function send(path,body,access=code){
    const headers={'Content-Type':'application/json',Origin:'https://localhost'};
    if(access)headers.Authorization='Bearer '+access;
    const r=await mf.dispatchFetch('https://bingo-ai-control-52269538376.workj2564.workers.dev/api/'+path,{
      method:'POST',headers,body:JSON.stringify(body)
    });
    assert.equal(r.headers.get('cache-control'),'no-store');
    assert.equal(r.headers.get('access-control-allow-origin'),'https://localhost');
    const text=await r.text();
    assert(!text.includes(code));
    return {status:r.status,text};
  }
  assert.equal((await send('chat',{message:question},'')).status,401);
  assert.equal((await send('stare',{})).status,200);
  assert.equal((await send('chat',{message:question,car:{model:'TEST'}})).status,400);
  assert.equal(calls.length,0);
  const responses=await Promise.all(Array.from({length:5},()=>send('chat',{message:question})));
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,429,429,429,429]);
  assert.equal(JSON.parse(responses.find(r=>r.status===200).text).reply,'răspuns local');
  assert.equal((await send('chat',{message:question})).status,429);
  assert.equal(calls.length,1);
  assert.equal(calls[0].model,'@cf/zai-org/glm-4.7-flash');
  assert.equal(calls[0].input.messages.length,2);
  assert.equal(calls[0].input.messages[1].content,question);
  assert.equal(calls[0].input.max_completion_tokens,128);
  assert(!JSON.stringify(calls).includes(code));
  assert.equal(outside,0);
  console.log('Proba unică · SQLite local, cinci cereri simultane, un răspuns simulat, patru refuzuri, repetarea refuzată, zero cereri externe.');
}finally{await mf.dispose()}

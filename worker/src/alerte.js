// BIN-38. Un singur program pe abonament Web Push. Fără VIN, numele mașinii,
// kilometraj, tipuri de documente, texte libere sau istoric de chat.
import { buildPushPayload } from '@block65/webcrypto-web-push';

const DAY = 86400000;
const urlKey = (s, n) => typeof s === 'string' && s.length === n && /^[a-zA-Z0-9_-]+$/.test(s);
const response = (status, data) => Response.json(data, {
  status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
});

function ready(env) {
  return !!env.ALARME && !!env.ACCES_TOKEN && urlKey(env.VAPID_PUBLIC_KEY,87)
    && urlKey(env.VAPID_PRIVATE_KEY,43) && /^mailto:[^@\s]+@[^@\s]+$/.test(env.VAPID_SUBJECT || '');
}

// Doar adrese de livrare cunoscute. Fără redirecturi, porturi sau URL-uri arbitrare.
export function validSubscription(sub) {
  if (!sub || typeof sub.endpoint !== 'string' || sub.endpoint.length > 2048) return false;
  const ok = /^https:\/\/(?:fcm\.googleapis\.com\/(?:fcm\/send|wp)|updates\.push\.services\.mozilla\.com\/wpush\/v[12]|web\.push\.apple\.com)\/[A-Za-z0-9_:-]{16,}$/.test(sub.endpoint);
  return ok && urlKey(sub.keys?.p256dh,87) && urlKey(sub.keys?.auth,22);
}

export function validTimes(times, now) {
  return Array.isArray(times) && times.length <= 24 && times.every((t,i) =>
    Number.isSafeInteger(t) && t > now && t <= now + 1462*DAY &&
    (i===0 || t-times[i-1] >= 20*3600000));
}

export async function alerte(request, env, authorized) {
  const url = new URL(request.url);
  if (!ready(env)) return response(503, {error:'indisponibil'});
  if (url.pathname === '/api/alerte/config') {
    return request.method === 'GET' ? response(200, {publicKey:env.VAPID_PUBLIC_KEY}) : response(405, {error:'metoda'});
  }
  if (request.method !== 'POST') return response(405, {error:'metoda'});
  if (request.headers.get('Origin') !== url.origin) return response(403, {error:'origine'});
  if (!authorized) return response(401, {error:'acces'});
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||'')) return response(415, {error:'tip'});
  if (request.headers.has('content-encoding') || Number(request.headers.get('content-length'))>4096) return response(413,{error:'lungime'});
  if (env.LIMITA_CHAT) {
    const {success}=await env.LIMITA_CHAT.limit({key:'alerte:'+ (request.headers.get('CF-Connecting-IP') || 'local')});
    if(!success)return response(429,{error:'limita'});
  }
  let body;
  try {
    let n=0, raw='';
    const decoder=new TextDecoder();
    for await(const part of request.body) {
      n+=part.byteLength;
      if(n>4096)return response(413,{error:'lungime'});
      raw+=decoder.decode(part,{stream:true});
    }
    body=JSON.parse(raw+decoder.decode());
  } catch {return response(400,{error:'json'})}
  if(!validSubscription(body?.subscription) || !validTimes(body?.times,Date.now()))return response(400,{error:'program'});
  const {endpoint,keys:{auth,p256dh}}=body.subscription;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(endpoint));
  const name=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  const stub=env.ALARME.get(env.ALARME.idFromName(name));
  return stub.fetch('https://alerte/program', {method:'POST', body:JSON.stringify({
    subscription:{endpoint,keys:{auth,p256dh}}, times:body.times
  })});
}

export async function deliver(subscription,env,send=fetch) {
  if(!validSubscription(subscription))return 410;
  const payload=await buildPushPayload({
    data:{tip:'TERMENE'},options:{ttl:21600,topic:'bingo-termene',urgency:'normal'}
  }, subscription, {publicKey:env.VAPID_PUBLIC_KEY,privateKey:env.VAPID_PRIVATE_KEY,subject:env.VAPID_SUBJECT});
  const result=await send(subscription.endpoint,{...payload,redirect:'manual',signal:AbortSignal.timeout(8000)});
  return result.status;
}

export class AlarmeAuto {
  constructor(state,env){this.state=state;this.env=env}
  async replace(plan){
    const storage=this.state.storage;
    // Operațiile de stocare lansate fără await intermediar sunt atomice în SQLite.
    if(!plan.times.length)await Promise.all([storage.delete('plan'),storage.deleteAlarm()]);
    else await Promise.all([storage.put('plan',plan),storage.setAlarm(plan.retryAt||plan.times[0])]);
  }
  async fetch(request){
    const plan=await request.json();
    await this.state.blockConcurrencyWhile(()=>this.replace(plan));
    return response(200,{count:plan.times.length});
  }
  async notify(sub){return deliver(sub,this.env)}
  async alarm(){
    // Nu suprascrie programul nou dacă utilizatorul editează în timpul livrării.
    await this.state.blockConcurrencyWhile(async()=>{
      const plan=await this.state.storage.get('plan');
      if(!plan)return;
      const now=Date.now();
      if((plan.retryAt||plan.times[0])>now)return this.replace(plan);
      const due=plan.times.filter(t=>t<=now).at(-1);
      const future=plan.times.filter(t=>t>now);
      if(due && now-due<6*3600000){
        let code;
        try{code=await this.notify(plan.subscription)}catch{code=503}
        if(code===404||code===410)return this.replace({times:[]});
        // O singură reîncercare la o eroare temporară, apoi păstrează termenele următoare.
        if(!plan.retryAt && (code===429||code>=500))return this.replace({...plan,retryAt:now+15*60000});
      }
      return this.replace({subscription:plan.subscription,times:future});
    });
  }
}

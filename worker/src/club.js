// Cluburi de test cu invitație. Un obiect SQLite separat pentru fiecare marcă + model.
const DAY=86400000, TTL=30*DAY;
const json=(value,status=200,headers={})=>Response.json(value,{status,headers:{
 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers
}});
const error=(msg,status,headers)=>json({error:msg},status,headers);
const text=v=>typeof v==='string'?v.normalize('NFKC').trim():'';
const vin=/\b[A-HJ-NPR-Z0-9]{17}\b/i;
const privateInfo=value=>vin.test(value)||/@|\d(?:[\s().+-]*\d){8}|https?:\/\/|www\.|[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/iu.test(value);
export function slug(raw){
 const s=text(raw);
 if(!/^[\p{L}\d][\p{L}\d .+&'’()/-]{0,39}$/u.test(s)||privateInfo(s))return '';
 return s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[\s.‐‑-]/gu,'').toLowerCase()
}
const validId=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s);
export function member(profile){
 const name=text(profile?.name),look=profile?.look;
 if(!/^[\p{L}\d][\p{L}\d _.’-]{1,23}$/u.test(name)||privateInfo(name))return null;
 const limits=[5,5,6,5,5,5];
 return Array.isArray(look)&&look.length===limits.length&&look.every((n,i)=>Number.isInteger(n)&&n>=0&&n<limits[i])?{name,look,pins:Array.isArray(profile.pins)?[...new Set(profile.pins.filter(n=>Number.isInteger(n)&&n>=0&&n<22))].slice(0,3):[]}:null
}
async function body(req){
 if(!req.body||Number(req.headers.get('content-length'))>6144)return null;
 const reader=req.body.getReader(),bytes=new Uint8Array(6144);
 let offset=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(offset+value.length>bytes.length){await reader.cancel();return null}
   bytes.set(value,offset);offset+=value.length
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0,offset)))
 }catch{return null}
}
export async function club(request,env,allowed,cors){
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(request.method!=='POST')return error('Folosește POST.',405,cors);
 if(env.CLUB_ACTIV!=='da'||!env.ACCES_TOKEN||!env.CLUBURI||!env.LIMITA_CLUB)return error('Cluburile nu sunt încă activate pe acest server.',503,cors);
 if(!allowed)return error('Verifică invitația și codul de acces din Setări.',401,cors);
 if(!/^application\/json\b/i.test(request.headers.get('content-type')||''))return error('Se acceptă doar JSON.',415,cors);
 const limit=await env.LIMITA_CLUB.limit({key:request.headers.get('CF-Connecting-IP')||'local'});
 if(!limit.success)return error('Prea multe cereri. Încearcă din nou peste un minut.',429,cors);
 const o=await body(request);
 if(!o||!['list','post','remove','report','duoCreate','duoJoin','duoScore','duoQuit'].includes(o.action)||typeof o.device!=='string'||!/^[\da-f]{64}$/.test(o.device))return error('Cerere de club invalidă.',400,cors);
 const make=slug(o.make),model=slug(o.model);
 if(!make||!model)return error('Verifică marca și modelul din Profil auto.',400,cors);
 const room=make+':'+model;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(room+':'+o.device));
 const author=Array.from(new Uint8Array(digest).slice(0,16),v=>v.toString(16).padStart(2,'0')).join('');
 // Nici cheia dispozitivului, nici codul de acces, nici câmpurile suplimentare nu ajung în stocare.
 const op={action:o.action,author};
 if(o.action==='post'){
  const profile=member(o.profile),message=text(o.message);
  if(!profile||!message||message.length>600||privateInfo(message))return error('Verifică pseudonimul și textul. Evită datele de contact, VIN-ul și linkurile.',400,cors);
  if(o.reply&&!validId(o.reply))return error('Răspuns invalid.',400,cors);
  Object.assign(op,{profile,message,reply:o.reply||null})
 }
 if(['remove','report'].includes(o.action)){
  if(!validId(o.id))return error('Identificator invalid.',400,cors);
  op.id=o.id
 }
 if(['duoJoin','duoScore','duoQuit'].includes(o.action)){
  if(typeof o.code!=='string'||!/^[A-F0-9]{10}$/.test(o.code))return error('Verifică codul duelului.',400,cors);
  op.code=o.code;
  if(o.action==='duoScore'){
   if(!Number.isInteger(o.score)||o.score<0||o.score>60000||o.score%5!==0)return error('Punctaj invalid.',400,cors);
   op.score=o.score
  }
 }
 const stub=env.CLUBURI.get(env.CLUBURI.idFromName(room));
 const response=await stub.fetch('https://club/mesaje',{method:'POST',body:JSON.stringify(op)});
 const result=new Response(response.body,response);
 for(const [k,v] of Object.entries(cors))result.headers.set(k,v);
 return result
}
export class ClubAuto{
 constructor(state){
  this.storage=state.storage;
  this.sql=state.storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS duo (code TEXT PRIMARY KEY, a TEXT UNIQUE, b TEXT UNIQUE, created INTEGER, seqA TEXT, seqB TEXT)');
  this.sql.exec("CREATE TABLE IF NOT EXISTS posts (id TEXT UNIQUE, author TEXT, profile TEXT, message TEXT, created INTEGER, reply TEXT, reports TEXT DEFAULT '[]')")
 }
 purge(){
  this.sql.exec('DELETE FROM posts WHERE created<=?',Date.now()-TTL);
  this.sql.exec('DELETE FROM duo WHERE created<=?',Date.now()-7*DAY)
 }
 team(author){
  return this.sql.exec('SELECT * FROM duo WHERE a=? OR b=?',author,author).toArray()[0]
 }
 progress(author){
  const row=this.team(author);if(!row)return null;
  // Înregistrările vechi au liste de runde. Acestea nu reprezintă punctaje auto.
  const read=v=>{const n=JSON.parse(v);return Number.isInteger(n)?n:null};
  const a=read(row.seqA),b=read(row.seqB);
  return {code:row.code,paired:!!row.b,me:row.a===author?a:b,friend:row.a===author?b:a,until:row.created+7*DAY}
 }
 updateDuo(op,now){
  const row=this.team(op.author);
  if(op.action==='duoCreate'){
   if(row)return 'Ai deja un duel activ.';
   if(this.sql.exec('SELECT COUNT(*) AS n FROM duo').one().n>=1000)return 'Clubul a ajuns la limita de dueluri.';
   const code=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
   this.sql.exec('INSERT INTO duo (code,a,created,seqA,seqB) VALUES(?,?,?,?,?)',code,op.author,now,'null','null')
  }else if(op.action==='duoJoin'){
   if(row)return 'Ai deja un duel activ.';
   const entry=this.sql.exec('SELECT b FROM duo WHERE code=?',op.code).toArray()[0];
   if(!entry||entry.b)return 'Cod indisponibil în acest club.';
   this.sql.exec('UPDATE duo SET b=? WHERE code=?',op.author,op.code)
  }else{
   if(!row||row.code!==op.code)return 'Duelul nu mai este disponibil.';
   if(op.action==='duoQuit')this.sql.exec('DELETE FROM duo WHERE code=?',row.code);
   else{
    if(!row.b)return 'Așteaptă să se alăture și prietenul.';
    const key=row.a===op.author?'seqA':'seqB';
    this.sql.exec('UPDATE duo SET '+key+'=? WHERE code=?',JSON.stringify(op.score),row.code)
   }
  }
 }
 async schedule(){
  const first=this.sql.exec('SELECT MIN(expiry) AS stamp FROM (SELECT MIN(created)+? AS expiry FROM posts UNION ALL SELECT MIN(created)+? AS expiry FROM duo)',TTL,7*DAY).one().stamp;
  if(first!=null)await this.storage.setAlarm(first);
  else await this.storage.deleteAlarm()
 }
 async alarm(){this.purge();await this.schedule()}
 async fetch(request){
  const op=await request.json(),now=Date.now();
  this.purge();
  if(op.action.startsWith('duo')){
   const warning=this.updateDuo(op,now);if(warning)return error(warning,409);
   await this.schedule()
  }
  if(op.action==='post'){
   const last=this.sql.exec('SELECT created FROM posts WHERE author=? ORDER BY rowid DESC LIMIT 1',op.author).toArray()[0];
   if(last&&now-last.created<3000)return error('Lasă câteva secunde între mesaje.',429);
   if(op.reply&&!this.sql.exec('SELECT id FROM posts WHERE id=?',op.reply).toArray().length)return error('Mesajul inițial nu mai există.',409);
   this.sql.exec('INSERT INTO posts (id,author,profile,message,created,reply) VALUES(?,?,?,?,?,?)',crypto.randomUUID(),op.author,JSON.stringify(op.profile),op.message,now,op.reply);
   this.sql.exec('DELETE FROM posts WHERE rowid NOT IN (SELECT rowid FROM posts ORDER BY rowid DESC LIMIT 100)');
   await this.schedule()
  }
  if(op.action==='remove'||op.action==='report'){
   const row=this.sql.exec('SELECT author,reports FROM posts WHERE id=?',op.id).toArray()[0];
   if(!row)return error('Mesajul nu mai există.',404);
   if(op.action==='remove'){
    if(row.author!==op.author)return error('Poți șterge doar propriile mesaje.',403);
    this.sql.exec('DELETE FROM posts WHERE id=?',op.id);await this.schedule()
   }else{
    if(row.author===op.author)return error('Îți poți șterge mesajul.',400);
    const flags=JSON.parse(row.reports);
    if(!flags.includes(op.author)&&flags.length<3){
     flags.push(op.author);
     this.sql.exec('UPDATE posts SET reports=? WHERE id=?',JSON.stringify(flags),op.id)
    }
   }
  }
  const posts=[];
  for(const row of this.sql.exec('SELECT * FROM posts ORDER BY rowid')){
   const {reports,profile,...item}=row;
   const flags=JSON.parse(reports);
   const mine=item.author===op.author;
   if(!mine&&(flags.length>=3||flags.includes(op.author)))continue;
   posts.push({...item,mine,profile:JSON.parse(profile)})
  }
  return json({posts,duo:this.progress(op.author)})
 }
}

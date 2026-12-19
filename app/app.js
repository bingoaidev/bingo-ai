const $=id=>document.getElementById(id);
const flags={ro:'linear-gradient(90deg,#002b7f 0 33.33%,#fcd116 33.33% 66.66%,#ce1126 66.66%)',de:'linear-gradient(#000 0 33.33%,#dd0000 33.33% 66.66%,#ffce00 66.66%)',fr:'linear-gradient(90deg,#002395 0 33.33%,white 33.33% 66.66%,#ed2939 66.66%)',it:'linear-gradient(90deg,#009246 0 33.33%,white 33.33% 66.66%,#ce2b37 66.66%)',es:'linear-gradient(#aa151b 0 25%,#f1bf00 25% 75%,#aa151b 75%)',en:'linear-gradient(90deg,#153a77,#b72436)'};
const welcome={ro:'Bun venit!',en:'Welcome!',de:'Willkommen!',fr:'Bienvenue !',it:'Benvenuto!',es:'¡Bienvenido!'};
// BIN-10: stocare robustă. Cheia bingo06 și formatul existent se păstrează; câmpurile necunoscute nu se șterg.
const KEY='bingo06',BACKUP='bingo06_backup',CORRUPT='bingo06_corupt',NEWER='bingo06_versiune_noua',SNAP='bingo06_inainte_import',SCHEMA=1,MAXCHAT=40,LANGS=Object.keys(flags);
const LIM={year:[1900,new Date().getFullYear()+1],km:[0,3000000],oil:[0,3000000],interval:[1000,100000]};
let data={},history=[],storageOk=true,saveFailed=false,snap=null;
function note(t){const n=$('notice');n.textContent=t||'';n.classList.toggle('hidden',!t)}
function readKey(k){try{return localStorage.getItem(k)}catch(e){storageOk=false;return null}}
function parse(raw){if(raw==null||raw==='')return null;try{const o=JSON.parse(raw);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}
const str=(v,max)=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,max):'';
function intStr(v,min,max){const s=str(v,12);if(s==='')return '';const n=Number(s);return Number.isInteger(n)&&n>=min&&n<=max?String(n):null}
function dateStr(v){const s=str(v,10);if(s==='')return '';if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s&&s>='1990'&&s<'2100'?s:null}
// Migrare versionată: schema 0 = formatul plat v0.6/v0.7 (fără câmpul schema). Schema 1 păstrează același format plat,
// pentru compatibilitate cu fișierul original v0.7, și adaugă doar câmpul schema. Pașii viitori se adaugă în MIGRARI.
const MIGRARI={0:o=>o};
function migrate(o){let v=Number.isInteger(o.schema)&&o.schema>=0?o.schema:0;const newer=v>SCHEMA;
while(v<SCHEMA){o=MIGRARI[v]({...o});v++}return {o:{...o,schema:SCHEMA},newer,from:Number.isInteger(o.schema)?o.schema:0}}
function clean(o){const d={...o},bad=[];
if(d.lang!==undefined&&!LANGS.includes(d.lang))delete d.lang;
if(d.car!==undefined){const c=d.car&&typeof d.car==='object'?d.car:{},y=intStr(c.year,...LIM.year),k=intStr(c.km,...LIM.km);if(y===null)bad.push('an fabricație');if(k===null)bad.push('kilometraj');d.car={...c,make:str(c.make,40),model:str(c.model,40),year:y??'',km:k??''}}
if(d.name!==undefined){d.name=str(d.name,30);if(!d.name)delete d.name}
if(d.endpoint!==undefined){d.endpoint=typeof d.endpoint==='string'?d.endpoint.trim().slice(0,500):''}
if(d.token!==undefined){d.token=str(d.token,200);if(!d.token)delete d.token}
for(const k of ['rca','itp','rov'])if(d[k]!==undefined){const v=dateStr(d[k]);if(v===null){bad.push(k.toUpperCase());delete d[k]}else d[k]=v}
for(const k of ['oil','interval'])if(d[k]!==undefined){const v=intStr(d[k],...LIM[k]);if(v===null){bad.push(k==='oil'?'ultimul schimb de ulei':'interval ulei');delete d[k]}else d[k]=v}
if(d.xp!==undefined){const x=Number(d.xp);d.xp=Number.isInteger(x)&&x>=0&&x<1e9?x:0}
if(d.chat!==undefined){d.chat=Array.isArray(d.chat)?d.chat.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,4000)})).slice(-MAXCHAT):[]}
return {d,bad}}
function load(){const raw=readKey(KEY);let o=parse(raw),msg='';
if(raw&&!o){try{localStorage.setItem(CORRUPT,raw)}catch(e){}o=parse(readKey(BACKUP));msg=o?'Datele salvate erau deteriorate și au fost restaurate din copia de siguranță.':'Datele salvate erau deteriorate. Aplicația a pornit cu date goale; conținutul vechi a fost păstrat separat ('+CORRUPT+').'}
else if(!raw){o=parse(readKey(BACKUP));if(o)msg='Datele au fost restaurate din copia de siguranță.'}
if(!storageOk)msg='Stocarea locală nu este disponibilă (mod privat sau blocată de browser). Datele nu vor fi păstrate după închidere; folosește exportul JSON.';
const m=migrate(o||{});if(m.newer){try{localStorage.setItem(NEWER,raw||readKey(BACKUP)||'')}catch(e){}msg=(msg?msg+' ':'')+'Datele au fost create de o versiune mai nouă a aplicației (schema '+o.schema+'). O copie neschimbată a fost păstrată separat ('+NEWER+').'}
const r=clean(m.o);if(r.bad.length)msg=(msg?msg+' ':'')+'Valori invalide ignorate: '+r.bad.join(', ')+'.';
return {d:r.d,msg}}
function persist(){if(!storageOk)return false;try{const s=JSON.stringify(data);localStorage.setItem(KEY,s);try{localStorage.setItem(BACKUP,s)}catch(e){}if(saveFailed){saveFailed=false;note('')}return true}catch(e){saveFailed=true;note(e&&(e.name==='QuotaExceededError'||e.code===22)?'Spațiul de stocare este plin. Ultimele modificări nu au fost salvate; exportă datele din Setări.':'Datele nu au putut fi salvate. Exportă datele din Setări.');return false}}
function show(id){['setup','intro','profile','app'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
// BIN-19: un singur temporizator de intro (fără suprapuneri la „↻ Intro” repetat), intro care poate fi sărit, durată scurtă la „mișcare redusă”
const INTRO_MS=4600,INTRO_REDUS_MS=800;let tmIntro=null;
function gataIntro(){clearTimeout(tmIntro);tmIntro=null;if(!$('intro').classList.contains('hidden'))show(data.car?'app':'profile')}
function start(){data.lang=$('lang').value;document.documentElement.lang=data.lang;persist();$('flag').style.setProperty('--flag',flags[data.lang]);$('welcome').textContent=welcome[data.lang];show('intro');clearTimeout(tmIntro);tmIntro=setTimeout(gataIntro,matchMedia('(prefers-reduced-motion: reduce)').matches?INTRO_REDUS_MS:INTRO_MS)}
$('intro').addEventListener('click',gataIntro);document.addEventListener('keydown',e=>{if(tmIntro&&(e.key==='Escape'||e.key==='Enter'||e.key===' '))gataIntro()});
function replay(){start()}
function saveProfile(){const c={...(data.car||{}),make:str($('make').value,40),model:str($('model').value,40),year:intStr($('year').value,...LIM.year),km:intStr($('km').value,...LIM.km)},e=[];
if(!c.make&&!c.model)e.push('completează marca sau modelul');if(c.year===null)e.push('anul trebuie să fie între '+LIM.year[0]+' și '+LIM.year[1]);if(c.km===null||$('km').validity.badInput)e.push('kilometrajul trebuie să fie un număr întreg între 0 și 3.000.000');
if(e.length){$('profileErr').textContent='Verifică: '+e.join('; ')+'.';return}
$('profileErr').textContent='';data.car=c;persist();render();show('app')}
function editProfile(){const c=data.car||{};for(const k of ['make','model','year','km'])$(k).value=c[k]||'';$('profileErr').textContent='';show('profile')}
function render(){if(data.car)$('car').textContent=[data.car.make,data.car.model,data.car.year].filter(Boolean).join(' · ');$('xp').textContent=data.xp||0;let lv=1+Math.floor((data.xp||0)/50);$('level').textContent=lv;$('reward').textContent=lv>=5?'coroană':lv>=3?'pelerină':lv>=2?'insignă':'standard';$('agentTitle').textContent='Asistent '+(data.name||'BINGO');$('agentName').value=data.name||'BINGO';$('endpoint').value=data.endpoint||'';$('token').value=data.token||'';for(let k of ['rca','itp','rov','oil','interval'])if(data[k]!==undefined)$(k).value=data[k];$('kmNow').value=data.car&&data.car.km!=null?data.car.km:'';updateOil();renderDocs();renderAlerte()}
function tab(id){['assistant','docs','maintenance','parts','settings'].forEach(x=>$(x).classList.toggle('hidden',x!==id));document.querySelectorAll('nav [data-on^="click:tab:"]').forEach(e=>e.toggleAttribute('aria-current',e.dataset.on==='click:tab:'+id))}
function saveSettings(){data.name=str($('agentName').value,30)||'BINGO';data.endpoint=$('endpoint').value.trim().slice(0,500);const tk=str($('token').value,200);if(tk)data.token=tk;else delete data.token;const ok=!data.endpoint||validEndpoint(data.endpoint);$('settingsStatus').textContent=ok?'':'Atenție: adresa serverului AI trebuie să înceapă cu https:// sau să fie /api/chat.';persist();render()}
function saveDates(){const bd=[],bo=[];for(const k of ['rca','itp','rov']){const v=dateStr($(k).value);if(v===null||$(k).validity.badInput)bd.push(k.toUpperCase());else data[k]=v}
for(const k of ['oil','interval']){const v=intStr($(k).value,...LIM[k]);if(v===null||$(k).validity.badInput)bo.push(k==='oil'?'ultimul schimb trebuie să fie între 0 și 3.000.000 km':'intervalul trebuie să fie între 1.000 și 100.000 km');else data[k]=v}
let atent='';if(data.car){const v=intStr($('kmNow').value,...LIM.km),prev=data.car.km;if(v===null||$('kmNow').validity.badInput)bo.push('kilometrajul actual trebuie să fie un număr întreg între 0 și 3.000.000 km');
else if(v!==String(prev??'')){if(v!==''&&prev!==''&&prev!=null&&Number(v)<Number(prev))atent=' Kilometrajul introdus ('+km(v)+') este mai mic decât cel salvat anterior ('+km(prev)+'). A fost salvat; verifică dacă este corect.';data.car={...data.car,km:v}}}
$('docErr').textContent=bd.length?'Dată invalidă (nesalvată): '+bd.join(', ')+'.':'';$('oilErr').textContent=((bo.length?'Valoare nesalvată: '+bo.join('; ')+'.':'')+atent).trim();persist();updateOil();renderDocs();renderAlerte()}
// BIN-18: calcul pentru expirarea documentelor și schimbul de ulei (funcții pure, fără rețea; merg offline).
// Datele type="date" sunt zile calendaristice: comparăm componentele locale (an, lună, zi) prin Date.UTC,
// deci rezultatul nu depinde de fusul orar sau de trecerea la ora de vară/iarnă.
function zileRamase(iso,azi=new Date()){const [y,m,d]=iso.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(azi.getFullYear(),azi.getMonth(),azi.getDate()))/864e5)}
function zile(n){return n===1?'1 zi':n+(n>=20&&(n%100===0||n%100>=20)?' de zile':' zile')}
const km=n=>Number(n).toLocaleString('ro-RO')+' km';
function stareDoc(iso,azi=new Date()){if(!iso||dateStr(iso)===null)return {t:'',c:'',n:null};const n=zileRamase(iso,azi);
const t=n<0?'EXPIRAT de '+zile(-n):n===0?'Expiră astăzi':n===1?'Expiră mâine':'Expiră în '+zile(n);return {t,c:n<=7?'bad':n<=30?'warn':'ok',n}}
function stareUlei(oil,interval,kmAct){if(oil===''||oil==null||intStr(oil,...LIM.oil)===null)return {t:'',c:''};const o=Number(oil),iv=intStr(interval,...LIM.interval)?Number(interval):10000,urm=o+iv;
if(kmAct===''||kmAct==null||intStr(kmAct,...LIM.km)===null)return {t:'Introdu kilometrajul actual ca să vezi câți km au rămas.',c:''};const k=Number(kmAct);
if(k<o)return {t:'Kilometrajul actual ('+km(k)+') este mai mic decât cel de la ultimul schimb de ulei ('+km(o)+'). Verifică valorile.',c:'bad',eroare:true};
const r=urm-k;return r<0?{t:'Schimbul de ulei este depășit cu '+km(-r)+'.',c:'bad',r}:r===0?{t:'Schimbul de ulei este scadent acum.',c:'bad',r}:r<=1000?{t:'Schimbul de ulei se apropie: au rămas '+km(r)+'.',c:'warn',r}:{t:'Au rămas '+km(r)+' până la schimbul de ulei.',c:'ok',r}}
function renderDocs(azi=new Date()){for(const k of ['rca','itp','rov']){const s=stareDoc(data[k],azi),el=$(k+'St');el.textContent=s.t;el.className='small'+(s.c?' st-'+s.c:'')}}
const NUME_DOC={rca:'RCA',itp:'ITP',rov:'Rovinietă'};
function renderAlerte(azi=new Date()){const l=[];let rau=false;for(const k of ['rca','itp','rov']){const s=stareDoc(data[k],azi);if(s.n!==null&&s.n<=30){l.push([NUME_DOC[k]+': '+(s.n<0?s.t:s.t.charAt(0).toLowerCase()+s.t.slice(1)),s.c]);rau=rau||s.c==='bad'}}
const u=stareUlei(data.oil,data.interval,data.car&&data.car.km);if(u.c==='warn'||u.c==='bad'){l.push(['Ulei: '+u.t,u.c]);rau=rau||u.c==='bad'}
const el=$('alerte');el.replaceChildren(...l.map(([t,c])=>{const d=document.createElement('div');d.textContent=t;d.className='st-'+c;return d}));el.className='small'+(l.length?(rau?' st-bad':' st-warn'):'')}
function refreshTermene(){renderDocs();renderAlerte()}
let tmTermene=null;function ceasTermene(){clearInterval(tmTermene);tmTermene=document.hidden?null:setInterval(refreshTermene,60000)}ceasTermene();document.addEventListener('visibilitychange',()=>{ceasTermene();if(!document.hidden)refreshTermene()});
function updateOil(){const s=stareUlei(data.oil,data.interval,data.car&&data.car.km),el=$('oilState');el.textContent=s.t;el.className='small'+(s.c?' st-'+s.c:'');let n=Number(data.oil)+Number(data.interval||10000);$('nextOil').textContent=data.oil?'Următorul schimb de ulei estimat: '+n.toLocaleString('ro-RO')+' km':'Introdu ultimul schimb de ulei.'}
function bubble(t,cls){let d=document.createElement('div');d.className='bubble '+cls;d.setAttribute('role','article');d.setAttribute('aria-label',cls==='me'?'Tu':(data.name||'BINGO'));d.textContent=t;$('chat').appendChild(d)}
function toInput(){const m=$('msg');if(!$('assistant').classList.contains('hidden')&&m.offsetParent)m.scrollIntoView({block:'nearest'})}
function renderChat(){const c=$('chat');while(c.children.length>1)c.lastChild.remove();for(const m of history)bubble(m.content,m.role==='user'?'me':'bot')}
// BIN-7: cereri AI cu limită de timp, fără trimiteri simultane, erori clare în română.
const TIMEOUT_MS=30000,ISTORIC_TRIMIS=20;let busy=false;
function aiEndpoint(){return data.endpoint||(/\.workers\.dev$/i.test(location.hostname)?'/api/chat':'')}
function validEndpoint(u){if(/^\/api\/[\w\/-]*$/.test(u))return true;try{return new URL(u).protocol==='https:'}catch(e){return false}}
function errMsg(status,j){const m=j&&j.error&&typeof j.error.message==='string'?j.error.message.slice(0,300):'';return m||({401:'Cod de acces lipsă sau greșit. Verifică Setările.',403:'Serverul AI a refuzat cererea.',404:'Adresa serverului AI nu există. Verifică Setările.',413:'Mesajul este prea lung.',429:'Prea multe mesaje într-un timp scurt. Așteaptă puțin și încearcă din nou.'}[status]||(status>=500?'Serverul AI are o problemă temporară. Încearcă din nou.':'Cererea către serverul AI a eșuat (cod '+status+').'))}
function setBusy(b){busy=b;const btn=$('chatForm').querySelector('button');btn.disabled=b;btn.setAttribute('aria-busy',b?'true':'false');$('state').textContent=b?'BINGO caută un răspuns…':''}
async function send(){if(busy)return;let message=$('msg').value.trim();if(!message)return;$('msg').value='';bubble(message,'me');toInput();if(!navigator.onLine){bubble('Ești offline. Datele mașinii rămân disponibile, dar AI necesită internet.','bot');toInput();return}const ep=aiEndpoint();if(!ep){bubble('Conexiunea AI nu este configurată. Adaugă adresa unui backend securizat în Setări.','bot');toInput();return}
if(!validEndpoint(ep)){bubble('Adresa serverului trebuie să înceapă cu https:// (sau să fie /api/chat pe Cloudflare Workers).','bot');toInput();return}
setBusy(true);const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),TIMEOUT_MS);try{const h={'Content-Type':'application/json'};if(data.token)h.Authorization='Bearer '+data.token;
let res=await fetch(ep,{method:'POST',headers:h,body:JSON.stringify({message,history:history.slice(-ISTORIC_TRIMIS),car:data.car}),signal:ctl.signal});let json=null;try{json=await res.json()}catch(e){}
if(!res.ok){bubble(errMsg(res.status,json),'bot');toInput();return}
if(!json||typeof json.reply!=='string'||!json.reply.trim()){bubble('Serverul AI a trimis un răspuns într-un format necunoscut.','bot');toInput();return}
bubble(json.reply,'bot');toInput();history.push({role:'user',content:message.slice(0,4000)},{role:'assistant',content:json.reply.slice(0,4000)});history=history.slice(-MAXCHAT);data.chat=history;data.xp=(data.xp||0)+10;persist();render()}
catch(e){bubble(e&&e.name==='AbortError'?'Serverul AI nu a răspuns în '+TIMEOUT_MS/1000+' de secunde. Încearcă din nou.':'Nu s-a putut contacta serverul AI. Verifică conexiunea la internet și adresa din Setări.','bot');toInput()}
finally{clearTimeout(tm);setBusy(false)}}
function findPart(){const q=$('partQuery').value.trim();if(!q)return;if(!navigator.onLine){$('partStatus').textContent='Nu există conexiune la internet.';return}const c=data.car||{};const term=[c.make,c.model,c.year,q,'piese auto'].filter(Boolean).join(' ');window.open('https://www.google.com/search?q='+encodeURIComponent(term),'_blank','noopener,noreferrer');$('partStatus').textContent='Căutarea a fost deschisă în browser.'}
function importData(inp){const f=inp.files&&inp.files[0],st=t=>$('settingsStatus').textContent=t;inp.value='';if(!f)return;if(f.size>1e6){st('Fișierul este prea mare (maximum 1 MB). Datele existente nu au fost modificate.');return}
const r=new FileReader();r.onerror=()=>st('Fișierul nu a putut fi citit.');r.onload=()=>{const o=parse(r.result);if(!o){st('Fișier JSON invalid. Datele existente nu au fost modificate.');return}
if(!confirm('Înlocuiești datele actuale cu cele din fișier? Exportă-le întâi dacă vrei să le păstrezi.'))return;
const c=clean(migrate(o).o);snap=JSON.stringify(data);try{localStorage.setItem(SNAP,snap)}catch(e){}
if(!c.d.token&&data.token)c.d.token=data.token; // exportul nu conține codul de acces; nu îl pierdem la reimport
data=c.d;history=data.chat||[];const ok=persist();if(data.lang){$('lang').value=data.lang;document.documentElement.lang=data.lang}render();renderChat();$('undoImport').classList.remove('hidden');
st('Datele au fost importate'+(c.bad.length?'; valori invalide ignorate: '+c.bad.join(', '):'')+'.'+(ok?'':' Atenție: nu au putut fi salvate permanent.')+' Datele anterioare pot fi recuperate cu „Anulează importul”.')};r.readAsText(f)}
function undoImport(){const o=parse(snap||readKey(SNAP));if(!o){$('settingsStatus').textContent='Nu există date anterioare importului.';return}
if(!confirm('Revii la datele de dinaintea importului?'))return;data=clean(migrate(o).o).d;history=data.chat||[];persist();if(data.lang)$('lang').value=data.lang;render();renderChat();
snap=null;try{localStorage.removeItem(SNAP)}catch(e){}$('undoImport').classList.add('hidden');$('settingsStatus').textContent='Datele de dinaintea importului au fost restaurate.'}
function exportData(){let a=document.createElement('a'),blob=new Blob([JSON.stringify({...data,token:undefined},null,2)],{type:'application/json'});a.href=URL.createObjectURL(blob);a.download='bingo-date.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const L=load();data=L.d;history=data.chat||[];note(L.msg);
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){const o=parse(e.newValue);if(o){data=clean(migrate(o).o).d;history=data.chat||[];render();renderChat()}}});
if(storageOk&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
// BIN-9: PWA. Service worker-ul ține interfața în cache; actualizarea se aplică doar când utilizatorul o cere.
let swNou=null,swCerut=false;
function aplicaActualizarea(){if(!swNou)return;persist();swCerut=true;$('updateBtn').disabled=true;swNou.postMessage({tip:'ACTUALIZEAZA'})}
if('serviceWorker' in navigator&&isSecureContext){
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(swCerut){swCerut=false;location.reload()}});
addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{
const ofera=w=>{if(w&&navigator.serviceWorker.controller){swNou=w;$('update').classList.remove('hidden')}};ofera(reg.waiting);
reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')ofera(w)})});
let ultVerif=Date.now();const verifSW=()=>{if(!document.hidden&&navigator.onLine&&Date.now()-ultVerif>=3600000){ultVerif=Date.now();reg.update().catch(()=>{})}};document.addEventListener('visibilitychange',verifSW);let tmSW=null;const ceasSW=()=>{clearInterval(tmSW);tmSW=document.hidden?null:setInterval(verifSW,600000)};ceasSW();document.addEventListener('visibilitychange',ceasSW)}).catch(()=>{})})}
if(data.lang){$('lang').value=data.lang;document.documentElement.lang=data.lang}render();renderChat();if(data.car)show('app');
// BIN-12: fără handlere inline (CSP script-src 'self'); legarea evenimentelor din atributele data-on="eveniment:funcție[:argument]"
(()=>{const ACT={aplicaActualizarea,start,saveProfile,replay,tab,saveDates,saveSettings,exportData,importData,editProfile,undoImport,send,findPart};
document.querySelector('nav [data-on="click:tab:assistant"]').setAttribute('aria-current','true');document.querySelectorAll('[data-on]').forEach(el=>{const [ev,fn,arg]=el.dataset.on.split(':');el.addEventListener(ev,e=>{if(ev==='submit')e.preventDefault();if(arg!==undefined)ACT[fn](arg);else if(fn==='importData')ACT[fn](el);else ACT[fn]()})})})();

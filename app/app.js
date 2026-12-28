const $=id=>document.getElementById(id);
const standalone=Boolean(document.querySelector('meta[name="bingo-mode"][content="standalone"]'));

const welcome={ro:'Bun venit!',en:'Welcome!',de:'Willkommen!',fr:'Bienvenue !',it:'Benvenuto!',es:'¡Bienvenido!'};
// BIN-10: stocare robustă. Cheia bingo06 și formatul existent se păstrează; câmpurile necunoscute nu se șterg.
const KEY='bingo06',BACKUP='bingo06_backup',CORRUPT='bingo06_corupt',NEWER='bingo06_versiune_noua',SNAP='bingo06_inainte_import',SCHEMA=1,MAXCHAT=40,LANGS=Object.keys(welcome);
const MAX_IMPORT=8_000_000;
const validVin=v=>/^[A-HJ-NPR-Z0-9]{17}$/.test(v);
const stiluri=['direct','friendly','expert'];
const LIM={year:[1886,new Date().getFullYear()+1],km:[0,3000000],oil:[0,3000000],interval:[1000,100000]};
let data={},history=[],storageOk=true,saveFailed=false,backupFailed=false;
function note(t){const n=$('notice');n.textContent=t||'';n.classList.toggle('hidden',!t)}
function readKey(k){try{return localStorage.getItem(k)}catch(e){storageOk=false;return null}}
function parse(raw){if(raw==null||raw==='')return null;try{const o=JSON.parse(raw);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}
const str=(v,max)=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,max):'';
function intStr(v,min,max){const s=str(v,12);if(s==='')return '';const n=Number(s);return Number.isInteger(n)&&n>=min&&n<=max?String(n):null}
function dateStr(v){const s=str(v,11);if(s==='')return '';if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s&&s>='1990'&&s<'2100'?s:null}
// Migrare versionată: schema 0 = formatul plat v0.6/v0.7 (fără câmpul schema). Schema 1 păstrează același format plat,
// pentru compatibilitate cu fișierul original v0.7, și adaugă doar câmpul schema. Pașii viitori se adaugă în MIGRARI.
const MIGRARI={0:o=>o};
function migrate(o){let v=Number.isInteger(o.schema)&&o.schema>=0?o.schema:0;const newer=v>SCHEMA;
while(v<SCHEMA){o=MIGRARI[v]({...o});v++}return {o:{...o,schema:SCHEMA},newer,from:Number.isInteger(o.schema)?o.schema:0}}
function clean(o){const d={...o},bad=[];
if(d.lang!==undefined&&!LANGS.includes(d.lang))delete d.lang;
if(d.car!==undefined){const c=d.car&&typeof d.car==='object'?d.car:{},y=intStr(c.year,...LIM.year),k=intStr(c.km,...LIM.km);if(y===null)bad.push('an fabricație');if(k===null)bad.push('kilometraj');d.car={...c,make:str(c.make,40),model:str(c.model,40),year:y??'',km:k??''}}
if(d.car?.vin!==undefined){
 const vin=str(d.car.vin,18).toUpperCase();
 if(validVin(vin))d.car.vin=vin;
 else{if(vin)bad.push('VIN');delete d.car.vin}
}
if(!stiluri.includes(d.personality))delete d.personality;
if(d.name!==undefined){d.name=str(d.name,30);if(!d.name)delete d.name}
if(d.endpoint!==undefined){d.endpoint=typeof d.endpoint==='string'?d.endpoint.trim().slice(0,500):''}
if(d.token!==undefined){d.token=str(d.token,200);if(!d.token)delete d.token}
for(const k of ['rca','itp','rov','service'])if(d[k]!==undefined){const v=dateStr(d[k]);if(v===null){bad.push(k.toUpperCase());delete d[k]}else d[k]=v}
for(const k of ['oil','interval'])if(d[k]!==undefined){const v=intStr(d[k],...LIM[k]);if(v===null){bad.push(k==='oil'?'ultimul schimb de ulei':'interval ulei');delete d[k]}else d[k]=v}
if(d.xp!==undefined){const x=Number(d.xp);d.xp=Number.isInteger(x)&&x>=0&&x<1e9?x:0}
if(d.chat!==undefined){d.chat=Array.isArray(d.chat)?d.chat.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,4000)})).slice(-MAXCHAT):[]}
return {d,bad}}
function load(){
 const raw=readKey(KEY);
 let source=raw,o=parse(raw),msg='';
 if(!o){
  source=readKey(BACKUP);o=parse(source);
  if(raw){
   msg='Datele salvate erau deteriorate. ';
   try{
    localStorage.setItem(CORRUPT,raw);
    msg+='Conținutul vechi a fost păstrat separat ('+CORRUPT+'). '
   }catch{
    storageOk=false;
    msg+='Copia conținutului deteriorat nu a putut fi creată. '
   }
  }
  if(o)msg+='Datele au fost restaurate din copia de siguranță.'
 }
 const m=migrate(o||{});
 if(m.newer){
  msg+=(msg?' ':'')+'Datele au fost create de o versiune mai nouă a aplicației (schema '+o.schema+'). ';
  try{
   localStorage.setItem(NEWER,source);
   msg+='O copie neschimbată a fost păstrată separat ('+NEWER+').'
  }catch{
   storageOk=false;
   msg+='Copia nu a putut fi creată. Datele originale sunt protejate împotriva suprascrierii.'
  }
 }
 if(!storageOk)msg+=(msg?' ':'')+'Stocarea locală nu este disponibilă pentru salvare. Exportă modificările JSON înainte de închidere și verifică spațiul sau permisiunile.';
 const r=clean(m.o);if(r.bad.length)msg=(msg?msg+' ':'')+'Valori invalide ignorate: '+r.bad.join(', ')+'.';
 return {d:r.d,msg}
}
function persist(next=data){
 if(!storageOk)return false;
 const s=JSON.stringify(next);
 try{localStorage.setItem(KEY,s)}
 catch(e){
  saveFailed=true;
  note(e&&(e.name==='QuotaExceededError'||e.code===22)?'Spațiul de stocare este plin. Ultimele modificări nu au fost salvate. Exportă datele din Setări.':'Datele nu au putut fi salvate. Exportă datele din Setări.');
  return false
 }
 try{
  localStorage.setItem(BACKUP,s);
  if(saveFailed||backupFailed){saveFailed=false;backupFailed=false;note('')}
 }catch{
  saveFailed=false;backupFailed=true;
  note('Datele au fost salvate, dar copia de siguranță nu a fost actualizată. Exportă datele din Setări.')
 }
 return true
}
function show(id){['setup','profile','app'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
function start(){
 data.lang=$('lang').value;document.documentElement.lang=data.lang;persist();
 show(data.car?'app':'profile');if(data.car)tab('garage');
}
function replay(){window.BingoIntro?.play(welcome[data.lang]||welcome.ro)}
// Cheia cu trei elemente rămâne proprietara istoricului vechi.
// Numai un profil suplimentar al aceluiași model primește un identificator opac.
const garageId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id);
function modelKey(c){
 const normal=value=>str(value,40).toUpperCase().replace(/[\s-]+/g,'');
 const make=normal(c?.make);
 return [make==='VW'?'VOLKSWAGEN':make,normal(c?.model),str(c?.year,4)]
}
function vehicleKey(c=data.car){
 const key=modelKey(c);
 if(garageId(c?.garageId))key.push(c.garageId);
 return JSON.stringify(key)
}
function previousKey(tag){
 try{
  const v=JSON.parse(tag);
  if(!Array.isArray(v)||!(v.length===3||v.length===4&&garageId(v[3])))return '';
  return vehicleKey({make:v[0],model:v[1],year:v[2],garageId:v[3]})
 }catch{return ''}
}
const sameModel=(a,b)=>JSON.stringify(modelKey(a))===JSON.stringify(modelKey(b));
const deadlines=['rca','itp','rov','oil','interval','service'];
const dict=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function garage(){
 const cars=new Map();
 if(data.car)cars.set(vehicleKey(),data.car);
 for(const [key,raw] of Object.entries(dict(data.garage))){
  const {d,bad}=clean({car:raw});
  if(!bad.length&&d.car?.make&&d.car.model&&d.car.year&&key===vehicleKey(d.car)&&!cars.has(key))cars.set(key,d.car)
 }
 // Și versiunile care salvau doar termene pot avea profiluri inactive.
 const keys=new Set([...Object.keys(dict(data.schedules)),...Object.keys(dict(data.logbook))]);
 if(Array.isArray(data.receipts))for(const r of data.receipts)keys.add(previousKey(r?.car));
 for(const key of keys){
  if(!key||cars.has(key)||key!==previousKey(key))continue;
  const [make,model,year,id]=JSON.parse(key),vin=data.schedules?.[key]?.vin;
  if(!make||!model||!intStr(year,...LIM.year))continue;
  const c={make,model,year};
  if(id)c.garageId=id;
  if(typeof vin==='string'&&validVin(vin))c.vin=vin;
  cars.set(key,c)
 }
 return cars
}
function switchSchedule(c){
 const next={...data,car:c},to=vehicleKey(c),from=vehicleKey();
 if(!data.car||from===to)return next;
 const cars={...dict(data.garage),[from]:data.car},schedules={...dict(data.schedules)};
 const saved=dict(schedules[to]),previous={...dict(schedules[from])};
 delete cars[to];next.garage=cars;
 for(const k of deadlines){
  delete previous[k];
  if(data[k]!=null&&data[k]!=='')previous[k]=data[k];
  delete next[k];
  const v=k==='interval'||k==='oil'?intStr(saved[k],...LIM[k]):dateStr(saved[k]);
  if(v)next[k]=v
 }
 delete previous.vin;
 if(data.car.vin)previous.vin=data.car.vin;
 delete previous.chat;
 if(data.chat?.length)previous.chat=data.chat;
 delete next.chat;
 if(Array.isArray(saved.chat))next.chat=clean({chat:saved.chat}).d.chat;
 if(Object.keys(previous).length)schedules[from]=previous;
 const rest={...saved};
 for(const k of [...deadlines,'vin','chat'])delete rest[k];
 if(Object.keys(rest).length)schedules[to]=rest;else delete schedules[to];
 if(Object.keys(schedules).length)next.schedules=schedules;else delete next.schedules;
 return next
}
let editing,editingKey,editGeneration=0,profileGeneration=0;
const carLabel=c=>garageId(c.garageId)?'Profil '+c.garageId.slice(-4).toUpperCase():'Profil inițial';
function editedDetails(base,c,target){
 return Object.keys(c).some(k=>!['make','model','year','vin','garageId'].includes(k)&&c[k]!==base[k]&&c[k]!==target[k])
}
function fillCar(){
 editingKey=$('garageChoice').value;
 const c=editing.get(editingKey)||{};
 $('vinStatus').textContent='';$('profileImage').value='';$('profileErr').textContent='';
 for(const k of ['make','model','year','km','vin'])$(k).value=c[k]??'';
 window.Atelier.edit(c);
 if(!editingKey&&data.car?.disableSearch)$('onlinePhoto').checked=false;
 $('historyChoice').value='';$('historyBox').hidden=true;
 $('garageHelp').textContent=editingKey?
  'Acest profil își păstrează jurnalul, punctele, actele și conversația. Pentru altă mașină, alege „Adaugă o mașină”.':
  'Profil nou, fără istoric. Mașinile salvate rămân în listă.'
}
$('garageChoice').onchange=fillCar;
function editProfile(){
 editing=garage();editGeneration=profileGeneration;
 const select=$('garageChoice');select.replaceChildren();
 for(const [key,c] of editing){
  const suffix=c.vin?'VIN …'+c.vin.slice(-4):[c.color,c.km?km(c.km):''].filter(Boolean).join(' · ')||'fără VIN';
  select.add(new Option([carLabel(c),'·',suffix,'·',c.make,c.model,c.year,key===vehicleKey()?'(activă)':''].join(' '),key))
 }
 select.add(new Option('＋ Adaugă o mașină',''));
 $('garageBox').hidden=!data.car;
 fillCar();$('anuleazaProfil').classList.toggle('hidden',!data.car);
 show('profile');window.scrollTo(0,0)
}
for(const id of ['make','model','year','vin'])$(id).addEventListener('input',()=>{
 $('historyChoice').value='';$('historyBox').hidden=true
});
function saveProfile(){
 const fail=t=>{$('profileErr').textContent=t};
 if(editing&&editGeneration!==profileGeneration)return fail('Garajul s-a schimbat. Anulează și redeschide profilul.');
 const base=editing?.get(editingKey),cars=editing||garage();
 let c={make:str($('make').value,40),model:str($('model').value,40),year:intStr($('year').value,...LIM.year),km:intStr($('km').value,...LIM.km)};
 const errors=[],vin=$('vin').value.trim().toUpperCase();
 if(!c.make||!c.model)errors.push('completează marca și modelul');
 if(!c.year||!/^\d{4}$/.test($('year').value))errors.push('anul trebuie să fie între '+LIM.year[0]+' și '+LIM.year[1]);
 if(!c.km||$('km').validity.badInput)errors.push('kilometrajul trebuie să fie între 0 și 3.000.000 km, fără zecimale');
 if(vin&&!validVin(vin))errors.push('VIN trebuie să conțină 17 litere sau cifre, fără I, O sau Q');
 if(errors.length)return fail(errors.join('. ')+'.');
 const same=base&&sameModel(base,c);
 const image=$('profileImage').files[0];
 if(same)c={...base,...c};
 if(!window.Atelier.readProfile(c))return;
 if(vin&&(same||base?.vin!==vin))c.vin=vin;else delete c.vin;
 const matching=[...cars.values()].filter(x=>sameModel(x,c));
 const found=c.vin&&[...cars.values()].find(x=>x.vin===c.vin&&x!==base);
 if(found){
  if(!same||!sameModel(found,c)||!found.km)return fail('VIN-ul există în garaj. Alege profilul salvat din „Mașinile mele”.');
  if(image||editedDetails(base,c,found))return fail('Alege întâi profilul salvat, apoi modifică detaliile sau fotografia.');
  c={...found}
 }else if(same&&base.vin!==c.vin){
  const saved=editingKey===vehicleKey()?data:data.schedules?.[editingKey];
  const hasJournal=data.logbook?.[editingKey]||
    Array.isArray(data.receipts)&&data.receipts.some(r=>previousKey(r?.car)===editingKey);
  const choice=$('historyChoice').value;
  const uncertain=hasJournal||base.vin&&(!c.vin||saved?.chat?.length||deadlines.some(k=>saved?.[k]));
  if(uncertain&&!choice){
   $('historyChoice').options[1].textContent=c.vin?'Păstrez istoricul la VIN …'+c.vin.slice(-4):'Elimin VIN-ul și păstrez istoricul';
   $('historyChoice').options[2].textContent='Altă mașină, fără istoricul vechi';
   $('historyBox').hidden=false;$('historyChoice').focus();
   return fail('Alege ce faci cu istoricul. Nu s-a schimbat nimic.')
  }
  if(choice==='new'){
   $('garageChoice').value='';fillCar();
   for(const k of ['make','model','year','vin'])$(k).value=c[k]||'';
   $('km').focus();return fail('Completează kilometrajul și detaliile noii mașini. Istoricul vechi rămâne intact.')
  }
  if(base.vin&&choice!=='keep'){
   c={make:c.make,model:c.model,year:c.year,vin:c.vin,km:c.km};
   if(!window.Atelier.readProfile(c))return;
   c.garageId=newGarageId()
  }
 }else if(!same&&matching.length){
  if(!base)c.garageId=newGarageId();
  else if(matching.length===1&&!c.vin){
   if(image||editedDetails(base,c,matching[0]))return fail('Alege profilul din „Mașinile mele” înainte de a modifica datele sau fotografia.');
   const old=matching[0];
   c=old.km?{...old}:{...c,...old}
  }else return fail('Există deja acest model. Alege mașina salvată sau „Adaugă o mașină”.')
 }
 const next=switchSchedule(c);
 if(!persist(next)&&(data.car||storageOk))return fail('Salvarea nu a reușit. Profilul anterior a fost păstrat.');
 $('profileErr').textContent='';editing=null;useProfile(next,false);show('app');tab('garage');
 $('profileImage').value='';$('savedImage').textContent='';
 if(image)window.BingoPhoto.save(image,true);
 else{
  window.Atelier.afterSave();
  if(same&&vehicleKey(base)===vehicleKey(c)&&base.vin!==c.vin)window.BingoPhoto.recoverVin(base)
 }
}
function newGarageId(){
 return Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
}
function openReminders(){tab('settings');$('reminders').focus();$('reminders').scrollIntoView({block:'start'})}
function cancelProfile(){show('app');window.scrollTo(0,0)}
function render(){
 const c=data.car||{};
 $('car').textContent=[c.make,c.model,c.year].filter(Boolean).join(' · ').toUpperCase();
 $('personality').value=data.personality||'direct';
 $('agentTitle').textContent='Asistent '+(data.name||'BINGO');
 $('agentName').value=data.name||'BINGO';
 $('msg').placeholder='Întreabă '+(data.name||'BINGO')+'…';
 window.Atelier?.refresh();window.Club?.refresh();window.BingoWeek?.refresh();window.BingoScan?.refresh();
 $('endpoint').value=data.endpoint||'';$('token').value=data.token||'';
 window.BingoChecks?.refresh();
 for(const k of ['rca','itp','rov','service','oil','interval'])$(k).value=data[k]??(k==='interval'?'10000':'');
 $('kmNow').value=c.km??'';
 updateOil();refreshTermene();refreshAI();
}
function refreshAI(){
 const ep=aiEndpoint(),ok=Boolean(ep&&validEndpoint(ep));
 $('aiInfo').textContent=location.protocol==='file:'?'Acest fișier oferă acces local la garaj. Pentru chatul BINGO folosește aplicația Android sau versiunea web.':!navigator.onLine?'Ești offline. Pentru chat ai nevoie de internet.':ok?'Înainte de a trimite, verifică dacă mesajul conține date personale.':'Adaugă adresa serverului în Setări pentru a primi răspunsuri AI.';
 $('configureAI').classList.toggle('hidden',ok||location.protocol==='file:')
}
function tab(id){
 const sections=['garage','assistant','docs','maintenance','parts','settings'];
 if(!sections.includes(id))return;
 for(const x of sections)$(x).classList.toggle('hidden',x!==id);
 document.querySelectorAll('nav button').forEach(el=>{
  if(el.dataset.on==='click:tab:'+id)el.setAttribute('aria-current','page');
  else el.removeAttribute('aria-current')
 });
 $('mapNotice').textContent='';
 $('chatForm').classList.toggle('selected',id==='assistant');
 if(id!=='assistant')window.BingoLocal?.clear();
 if(id!=='assistant'&&document.activeElement===$('msg'))$('msg').blur();
 window.scrollTo(0,0);
 if(id!=='settings')window.BingoChecks?.reset();
 if(id==='assistant'){refreshAI();if(history.length)toInput()}
}
addEventListener('online',refreshAI);addEventListener('offline',refreshAI);

function saveSettings(){data.personality=$('personality').value;data.name=str($('agentName').value,30)||'BINGO';const proposed=$('endpoint').value.trim().slice(0,500);
const oldEndpoint=data.endpoint||'',oldToken=data.token||'';
const changed=Boolean(data.token&&proposed!==(data.endpoint||''));
if(changed)$('token').value='';
data.endpoint=proposed;
const tk=str($('token').value,200);
if(oldEndpoint!==proposed||oldToken!==tk){stopChat();renderChat()}
if(tk)data.token=tk;else delete data.token;const ok=!data.endpoint||validEndpoint(data.endpoint);$('settingsStatus').textContent=ok?(changed?'Ai schimbat serverul. Introdu codul acestui server, dacă este necesar.':''):'Atenție: adresa serverului AI trebuie să înceapă cu https:// sau să fie /api/chat.';persist();render()}
function saveDates(){
const bd=[],bo=[];
for(const k of ['rca','itp','rov','service']){
 const v=dateStr($(k).value);
 if(v===null||$(k).validity.badInput){
  if(k==='service')bo.push('data reviziei este invalidă');
  else bd.push(k.toUpperCase());
 }else if(k==='service'&&!v)delete data.service;
 else data[k]=v
}
for(const k of ['oil','interval']){const v=intStr($(k).value,...LIM[k]);if(v===null||$(k).validity.badInput)bo.push(k==='oil'?'ultimul schimb trebuie să fie între 0 și 3.000.000 km':'intervalul trebuie să fie între 1.000 și 100.000 km');else data[k]=v}
let atent='';if(data.car){const v=intStr($('kmNow').value,...LIM.km),prev=data.car.km;if(v===null||$('kmNow').validity.badInput)bo.push('kilometrajul actual trebuie să fie un număr întreg între 0 și 3.000.000 km');
else if(v!==String(prev??'')){if(v!==''&&prev!==''&&prev!=null&&Number(v)<Number(prev))atent=' Kilometrajul introdus ('+km(v)+') este mai mic decât cel salvat anterior ('+km(prev)+'). A fost salvat; verifică dacă este corect.';data.car={...data.car,km:v}}}
$('docErr').textContent=bd.length?'Dată invalidă (nesalvată): '+bd.join(', ')+'.':'';$('oilErr').textContent=((bo.length?'Valoare nesalvată: '+bo.join('; ')+'.':'')+atent).trim();persist();updateOil();refreshTermene()}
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
function renderDocs(azi=new Date()){for(const k of ['rca','itp','rov','service']){const s=stareTermen(k,azi),el=$(k+'St');el.textContent=s.t;el.className='small'+(s.c?' st-'+s.c:'')}}
const NUME_DOC={rca:'RCA',itp:'ITP',rov:'Rovinietă'};
function stareTermen(k,azi){
 const s=stareDoc(data[k],azi);
 if(k==='service'&&s.n!==null)s.t=s.n<0?'Revizie depășită cu '+zile(-s.n):s.n===0?'Revizie astăzi':s.n===1?'Revizie mâine':'Revizie în '+zile(s.n);
 return s
}
function renderAlerte(azi=new Date()){const l=[];let rau=false;for(const k of ['rca','itp','rov','service']){const s=stareTermen(k,azi);if(s.n!==null&&s.n<=30){l.push([k==='service'?s.t:NUME_DOC[k]+': '+(s.n<0?s.t:s.t.charAt(0).toLowerCase()+s.t.slice(1)),s.c]);rau=rau||s.c==='bad'}}
const u=stareUlei(data.oil,data.interval,data.car&&data.car.km);if(u.c==='warn'||u.c==='bad'){l.push(['Ulei: '+u.t,u.c]);rau=rau||u.c==='bad'}
const el=$('alerte');el.replaceChildren(...l.map(([t,c])=>{const d=document.createElement('div');d.textContent=t;d.className='st-'+c;return d}));el.className='small'+(l.length?(rau?' st-bad':' st-warn'):'')}
function renderGarage(azi=new Date()){
 const c=data.car||{},fields=[c.make,c.model,c.year,c.km,data.rca,data.itp,data.rov,data.oil];
 const count=fields.filter(v=>v!=null&&v!=='').length;
 $('garageCar').textContent=[c.make,c.model].filter(Boolean).join(' ').toUpperCase()||'Profil auto';
 $('garageInfo').textContent=[data.garage?carLabel(c):'',c.year,str(c.generation,22),str(c.color,32),str(c.engine,36),str(c.drive,10),c.km!=null&&c.km!==''?km(c.km):'Adaugă kilometrajul'].filter(Boolean).join('  ·  ');
 $('garageBar').value=count;
 $('garageStatus').textContent=count+' / '+fields.length+' · '+Math.round(count*100/fields.length)+'%';
 const docs=Object.keys(NUME_DOC).filter(k=>data[k]).map(k=>({key:k,...stareDoc(data[k],azi)})).sort((a,b)=>a.n-b.n);
 const alerts=[];
 for(const d of docs){
  if(d.n>(d.key==='rca'?90:30))continue;
  const text=d.n>30?'Compară ofertele RCA. Polița expiră în '+zile(d.n)+'.':NUME_DOC[d.key]+' · '+d.t;
  alerts.push({text,level:d.n<=7?'bad':'warn',tab:'docs',field:d.key});
 }
 const service=stareTermen('service',azi);
 if(service.n!==null && service.n<=30)alerts.push({text:service.t,level:service.c,tab:'maintenance',field:'service'});
 const u=stareUlei(data.oil,data.interval,c.km);
 if(u.c==='warn'||u.c==='bad')alerts.push({text:u.t,level:u.c,tab:'maintenance',field:'kmNow'});
 alerts.sort((a,b)=>Number(b.level==='bad')-Number(a.level==='bad'));
 const critical=alerts.find(a=>a.level==='bad');
 $('urgent').classList.toggle('hidden',!critical);
 $('urgent').textContent=critical?critical.text+'  ›':'';
 $('urgent').onclick=critical?()=>{tab(critical.tab);$(critical.field).focus()}:null;
 const first=docs[0];
 $('garageDoc').textContent=first?NUME_DOC[first.key]+' · '+data[first.key].split('-').reverse().join('.')+'  ·  '+docs.length+'/3 salvate':'Adaugă RCA, ITP și rovinieta';
 $('garageOil').textContent=data.oil?'Următorul la '+km(Number(data.oil)+Number(data.interval||10000)):'Adaugă ultimul schimb și intervalul';
 $('garageCount').textContent=alerts.length?String(alerts.length):'';
 const box=$('garageAlerts');
 const signature=JSON.stringify([alerts,docs.length,Boolean(data.oil),Boolean(data.service)]);
 if(box.dataset.state===signature)return;
 box.dataset.state=signature;
 box.replaceChildren(...alerts.map(a=>{
  const btn=document.createElement('button');btn.type='button';btn.className='st-'+a.level;btn.textContent=a.text;
  btn.addEventListener('click',()=>{tab(a.tab);$(a.field).focus()});
  return btn
 }));
 if(!alerts.length){
  const n=document.createElement('p');n.className='muted';
  n.textContent=docs.length||data.oil||data.service?'Niciun termen apropiat în datele completate.':'Adaugă termenele pentru a primi atenționări aici.';
  box.append(n)
 }
}
function refreshTermene(){const today=new Date();renderDocs(today);renderAlerte(today);renderGarage(today);window.BingoAlerts?.refresh()}
let tmTermene=null;function ceasTermene(){clearInterval(tmTermene);tmTermene=document.hidden?null:setInterval(refreshTermene,60000)}ceasTermene();document.addEventListener('visibilitychange',()=>{ceasTermene();if(!document.hidden)refreshTermene()});
function updateOil(){const s=stareUlei(data.oil,data.interval,data.car&&data.car.km),el=$('oilState');el.textContent=s.t;el.className='small'+(s.c?' st-'+s.c:'');let n=Number(data.oil)+Number(data.interval||10000);$('nextOil').textContent=data.oil?'Următorul schimb de ulei estimat: '+n.toLocaleString('ro-RO')+' km':'Introdu ultimul schimb de ulei.'}
function bubble(t,cls){let d=document.createElement('div');d.className='bubble '+cls;d.setAttribute('role','article');d.setAttribute('aria-label',cls==='me'?'Tu':(data.name||'BINGO'));d.textContent=t;$('chat').appendChild(d)}
function toInput(){
 if(!$('assistant').classList.contains('hidden'))$('chat').lastElementChild?.scrollIntoView({block:'nearest'})
}
function openAssistant(){if($('assistant').classList.contains('hidden'))tab('assistant')}
for(const ev of ['focus','click'])$('msg').addEventListener(ev,openAssistant);
$('openMap').addEventListener('click',()=>{
 const status=$('mapNotice');
 if(!navigator.onLine){status.textContent='Hărțile necesită internet. Reconectează-te și încearcă din nou.';return}
 status.textContent='';
 window.open('https://www.google.com/maps/search/?api=1&query=service%20auto','_blank','noopener,noreferrer')
});
addEventListener('online',()=>{$('mapNotice').textContent=''});
function renderChat(){const c=$('chat');while(c.children.length>1)c.lastChild.remove();for(const m of history)bubble(m.content,m.role==='user'?'me':'bot')}
// O singură cerere activă. Bugetul include JSON-ul complet, măsurat în UTF-8.
const TIMEOUT_MS=30000,ISTORIC_TRIMIS=20,CHAT_BYTES=32*1024;
let activeChat=null;
function aiEndpoint(){return data.endpoint||(!standalone&&/\.workers\.dev$/i.test(location.hostname)?'/api/chat':'')}
function validEndpoint(u){if(/^\/api\/[\w\/-]*$/.test(u))return !standalone;try{const url=new URL(u);return url.protocol==='https:'&&!url.username&&!url.password&&!url.hash}catch(e){return false}}
function errMsg(status,j){
 const m=typeof j?.error?.message==='string'?j.error.message.slice(0,300):'';
 return m||({401:'Cod de acces lipsă sau greșit. Verifică Setările.',403:'Serverul AI a refuzat cererea.',404:'Adresa serverului AI nu există. Verifică Setările.',413:'Mesajul este prea lung.',429:'Prea multe mesaje într-un timp scurt. Așteaptă puțin și încearcă din nou.'}[status]||(status>=500?'Serverul AI are o problemă temporară. Încearcă din nou.':'Cererea către serverul AI a eșuat (cod '+status+').'))
}
function setBusy(b){
 const btn=$('chatForm').querySelector('[type=submit]');
 btn.disabled=b;btn.setAttribute('aria-busy',b?'true':'false');
 $('state').textContent=b?'BINGO caută un răspuns…':''
}
function stopChat(){
 const previous=activeChat;activeChat=null;
 previous?.abort();setBusy(false);
 $('msg').value='';$('chatContext').textContent='';
 window.BingoLocal?.clear()
}
function chatBody(message){
 const {make,model,year,km}=data.car||{};
 const payload={message,history:history.slice(-ISTORIC_TRIMIS),car:{make,model,year,km}};
 if(data.personality)payload.personality=data.personality;
 const encoder=new TextEncoder();
 let body=JSON.stringify(payload);
 // Eliminăm doar din copia de trimis. Nu lăsăm o replică fără întrebarea ei.
 while(encoder.encode(body).length>CHAT_BYTES&&payload.history.length){
  payload.history.shift();
  while(payload.history[0]?.role==='assistant')payload.history.shift();
  body=JSON.stringify(payload)
 }
 return {body,shortened:payload.history.length<Math.min(history.length,ISTORIC_TRIMIS)}
}
async function send(){
 if(activeChat)return;
 const input=$('msg'),draft=input.value,message=draft.trim();
 if(!message)return;
 openAssistant();
 $('chatContext').textContent='';
 if(message.length<=2000&&window.openLearning?.(message))return;
 const fail=t=>{
  if(!input.value)input.value=draft;
  bubble(t,'bot');toInput()
 };
 bubble(message.slice(0,2000)+(message.length>2000?'…':''),'me');toInput();
 if(message.length>2000)return fail('Mesajul depășește 2000 de caractere. Scurtează-l înainte de trimitere.');
 if(!navigator.onLine)return fail('Ești offline. Poți verifica datele din garaj fără internet. Mesajul rămâne aici până îl trimiți.');
 const ep=aiEndpoint();
 if(!ep)return fail('Conexiunea AI nu este configurată. Adaugă adresa unui backend securizat în Setări.');
 if(!validEndpoint(ep))return fail('Adresa serverului trebuie să înceapă cu https:// (sau să fie /api/chat pe Cloudflare Workers).');
 if(location.protocol==='file:'&&new URL(ep,location.href).pathname==='/api/chat')
  return fail('Pentru chatul BINGO deschide aplicația Android sau versiunea web. Fișierul local nu poate accesa serverul BINGO.');
 const {body,shortened}=chatBody(message);
 if(shortened)$('chatContext').textContent='Am inclus doar mesajele recente care încap în cerere. Istoricul local rămâne disponibil.';
 const ctl=activeChat=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),TIMEOUT_MS);
 input.value='';setBusy(true);
 try{
  const headers={'Content-Type':'application/json'};
  if(data.token)headers.Authorization='Bearer '+data.token;
  const res=await fetch(ep,{method:'POST',headers,body,signal:ctl.signal,redirect:'error',
   credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(activeChat!==ctl)return;
  const json=await res.json().catch(()=>null);
  if(activeChat!==ctl)return;
  if(ctl.signal.aborted)throw ctl.signal.reason;
  if(!res.ok)return fail(errMsg(res.status,json));
  if(typeof json?.reply!=='string'||!json.reply.trim())return fail('Serverul AI a trimis un răspuns într-un format necunoscut.');
  bubble(json.reply,'bot');toInput();
  history=[...history,{role:'user',content:message},{role:'assistant',content:json.reply.slice(0,4000)}].slice(-MAXCHAT);
  data.chat=history;persist();render()
 }catch{
  if(activeChat!==ctl)return;
  fail(ctl.signal.aborted?'Serverul AI nu a răspuns în '+TIMEOUT_MS/1000+' de secunde. Încearcă din nou.':'Nu s-a putut contacta serverul AI. Verifică conexiunea la internet și adresa din Setări.')
 }finally{
  clearTimeout(timer);
  if(activeChat===ctl){activeChat=null;setBusy(false)}
 }
}
function findPart(){const q=$('partQuery').value.trim();if(!q)return;if(!navigator.onLine){$('partStatus').textContent='Nu există conexiune la internet.';return}const c=data.car||{};const term=[c.make,c.model,c.year,q,'piese auto'].filter(Boolean).join(' ');window.open('https://www.google.com/search?q='+encodeURIComponent(term),'_blank','noopener,noreferrer');$('partStatus').textContent='Căutarea a fost deschisă în browser.'}
// Schimbăm profilul afișat numai după scrierea noii stări în cheia principală.
function useProfile(next,replacing=true){
 profileGeneration++;
 if(replacing||vehicleKey()!==vehicleKey(next.car)||data.car?.vin!==next.car?.vin||data.endpoint!==next.endpoint||data.token!==next.token){
  stopChat()
 }
 data=next;history=data.chat||[];
 if(data.lang){$('lang').value=data.lang;document.documentElement.lang=data.lang}
 render();renderChat()
}
function showUndo(){
 $('undoImport').classList.toggle('hidden',!parse(readKey(SNAP)))
}
function importData(inp){
 const f=inp.files&&inp.files[0],st=t=>$('settingsStatus').textContent=t;
 inp.value='';if(!f)return;
 if(f.size>MAX_IMPORT)return st('Fișierul este prea mare (maximum 8 MB). Datele existente nu au fost modificate.');
 const r=new FileReader();
 r.onerror=()=>st('Fișierul nu a putut fi citit.');
 r.onload=()=>{
  const o=parse(r.result);
  if(!o)return st('Fișier JSON invalid. Datele existente nu au fost modificate.');
  const m=migrate(o);
  if(m.newer)return st('Fișierul provine dintr-o versiune mai nouă. Actualizează aplicația înainte de import. Datele existente nu au fost modificate.');
  if(!confirm('Înlocuiești datele actuale cu cele din fișier? Exportă-le întâi dacă vrei să le păstrezi.'))return;
  const c=clean(m.o);
  // Un import nu poate muta un cod de acces salvat către alt server.
  delete c.d.token;
  if(data.token&&(data.endpoint||'')===(c.d.endpoint||''))c.d.token=data.token;
  const previous=readKey(SNAP);
  if(!storageOk)return st('Import oprit. Stocarea locală nu permite o copie de recuperare.');
  try{localStorage.setItem(SNAP,JSON.stringify(data))}
  catch{return st('Import oprit. Copia de recuperare nu a putut fi salvată. Verifică spațiul disponibil.')}
  if(!persist(c.d)){
   // Păstrăm inclusiv posibilitatea de a anula un import anterior.
   try{
    if(previous===null)localStorage.removeItem(SNAP);
    else localStorage.setItem(SNAP,previous)
   }catch{
    showUndo();
    return st('Import oprit. Profilul activ s-a păstrat, dar copia de recuperare anterioară nu a putut fi repusă.')
   }
   return st('Import oprit. Profilul activ nu a fost înlocuit. Verifică stocarea locală.')
  }
  useProfile(c.d);showUndo();
  st('Datele au fost importate'+(c.bad.length?'. Valori invalide ignorate: '+c.bad.join(', '):'')+'. Datele anterioare pot fi recuperate cu „Anulează importul”.')
 };
 r.readAsText(f)
}
function undoImport(){
 const st=t=>$('settingsStatus').textContent=t,o=parse(readKey(SNAP));
 if(!o)return st('Nu există date anterioare importului.');
 const m=migrate(o);
 if(m.newer)return st('Copia provine dintr-o versiune mai nouă. Actualizează aplicația înainte de restaurare.');
 if(!confirm('Revii la datele de dinaintea importului? Modificările făcute după import vor fi înlocuite.'))return;
 const next=clean(m.o).d;
 if(!persist(next))return st('Restaurarea nu a reușit. Copia a fost păstrată. Verifică spațiul și încearcă din nou.');
 useProfile(next);
 try{localStorage.removeItem(SNAP)}
 catch{return st('Datele au fost restaurate. Copia de recuperare nu a putut fi eliminată.')}
 showUndo();st('Datele de dinaintea importului au fost restaurate.')
}
function exportData(){let a=document.createElement('a'),blob=new Blob([JSON.stringify({...data,token:undefined},null,2)],{type:'application/json'});if(blob.size>MAX_IMPORT)note('Exportul depășește 8 MB. Păstrează și aplicația actuală. Fișierul nu poate fi reimportat aici.');a.href=URL.createObjectURL(blob);a.download='bingo-date.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const L=load();data=L.d;history=data.chat||[];note(L.msg);showUndo();
addEventListener('storage',e=>{if(e.key===SNAP||e.key===null)showUndo();if(e.key===KEY&&e.newValue){const o=parse(e.newValue);if(o){
 const m=migrate(o);
 if(m.newer){storageOk=false;profileGeneration++;stopChat();note('Date mai noi în altă filă. Salvarea este oprită. Actualizează aplicația.');return}
 useProfile(clean(m.o).d,false)
}}});
if(storageOk&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
// BIN-9: PWA. Service worker-ul ține interfața în cache; actualizarea se aplică doar când utilizatorul o cere.
let swNou=null,swCerut=false;
function aplicaActualizarea(){if(!swNou||!persist())return;swCerut=true;$('updateBtn').disabled=true;swNou.postMessage({tip:'ACTUALIZEAZA'})}
if(!standalone&&'serviceWorker' in navigator&&isSecureContext&&/^https?:$/.test(location.protocol)){
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(swCerut){swCerut=false;location.reload()}});
addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{
const ofera=w=>{if(w&&navigator.serviceWorker.controller){swNou=w;$('update').classList.remove('hidden')}};ofera(reg.waiting);
reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')ofera(w)})});
let ultVerif=Date.now();const verifSW=()=>{if(!document.hidden&&navigator.onLine&&Date.now()-ultVerif>=3600000){ultVerif=Date.now();reg.update().catch(()=>{})}};document.addEventListener('visibilitychange',verifSW);let tmSW=null;const ceasSW=()=>{clearInterval(tmSW);tmSW=document.hidden?null:setInterval(verifSW,600000)};ceasSW();document.addEventListener('visibilitychange',ceasSW)}).catch(()=>{})})}
if(data.lang){$('lang').value=data.lang;document.documentElement.lang=data.lang}render();renderChat();if(data.car)show('app');
// BIN-12: fără handlere inline (CSP script-src 'self'); legarea evenimentelor din atributele data-on="eveniment:funcție[:argument]"
(()=>{const ACT={aplicaActualizarea,start,saveProfile,cancelProfile,openReminders,replay,tab,saveDates,saveSettings,exportData,importData,editProfile,undoImport,send,findPart};
tab('garage');document.querySelectorAll('[data-on]').forEach(el=>{const [ev,fn,arg]=el.dataset.on.split(':');el.addEventListener(ev,e=>{if(ev==='submit')e.preventDefault();if(arg!==undefined)ACT[fn](arg);else if(fn==='importData')ACT[fn](el);else ACT[fn]()})})})();

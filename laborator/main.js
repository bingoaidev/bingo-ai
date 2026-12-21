import {template} from './panou.js';
import {lessons,refs} from './fise.js';
import {scene} from './scena.js';
import {reader,preview,classify} from './foto.js';

const $=id=>document.getElementById(id);
let lab,view,config,id,photo,mode,revision=0,controller,playing=false,anim,percent=100,available=false;
const ocr=reader(),motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const text=(name,value)=>$(name).textContent=value;
const status=v=>text('labStatus',v);
const pressed=(button,v)=>button.setAttribute('aria-pressed',String(v));
const clean=s=>s.toUpperCase().replace(/[\s.-]/g,'');
const looksVin=s=>/[A-HJ-NPR-Z0-9]{17}/.test(clean(s));
const known=s=>refs.find(([,brand,codes])=>codes.includes(clean(s))||codes.includes(clean(s).replace(new RegExp('^'+brand.toUpperCase()),'')));
const link=([title,url])=>{const a=document.createElement('a');a.textContent=title;a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a};
function select(i){
 const item=lessons[id]?.parts[i];if(!item)return;
 view.select(i,item[0]);
 const [name,role,where,life]=item;
 const buttons=$('componentList').children;
 [...buttons].forEach((el,j)=>pressed(el,j===i));
 const box=$('componentList'),btn=buttons[i];
 if(btn)box.scrollLeft=btn.offsetLeft-box.offsetLeft-(box.clientWidth-btn.offsetWidth)/2;
 text('labCount','REPER  '+String(i+1).padStart(2,'0')+' DIN '+buttons.length);text('labFamily',lessons[id].name);
 text('componentName',name);text('componentRole',role);text('componentPlace',where);text('componentLife',life)
}
function separate(value){
 percent=Math.round(value);$('labRange').value=percent;text('labPct',percent+'%');
 text('labExplode',percent>=50?'Reunește':'Separă');view.separate(percent/100)
}
function stop(){
 cancelAnimationFrame(anim);playing=false;text('labMovie','▶ Lecție animată')
}
function tween(end,done){
 const from=percent,start=performance.now();
 function step(now){
  const u=motion()?Math.max(0,Math.min(1,(now-start)/1050)):1;
  separate(from+(end-from)*(1-Math.cos(u*Math.PI))*.5);
  if(u<1)anim=requestAnimationFrame(step);else done?.()
 }
 anim=requestAnimationFrame(step)
}
function lesson(){
 if(playing)return stop();
 stop();playing=true;text('labMovie','Ⅱ Oprește');
 view.reset();pressed($('labMove'),false);separate(0);select(0);
 let start=0,last=0;
 tween(100,()=>{
  const tick=now=>{
   if(!start)start=now;
   const i=Math.floor((now-start)/4600);
   if(i>=lessons[id].parts.length){stop();tween(0);return}
   if(last!==i){select(i);last=i}
   anim=requestAnimationFrame(tick)
  };anim=requestAnimationFrame(tick)
 })
}
function setMode(m){
 stop();mode=m;view.style(mode);
 const onlyPhoto=['photo','sketch'].includes(m);
 $('labLayers').hidden=!photo;
 lab.querySelectorAll('[data-mode]').forEach(b=>{b.hidden=!id||!available?['metal','overlay'].includes(b.dataset.mode):false;pressed(b,m===b.dataset.mode)});
 $('labBoard').classList.toggle('tall',!!id&&id!=='starter'&&!onlyPhoto);
 $('labBoard').querySelector('.labTransform').hidden=onlyPhoto||!available;
 $('labMove').hidden=m!=='overlay';
 $('labAnim').hidden=!available||onlyPhoto;
 $('labPhotoActions').hidden=!photo;
 $('labScene').hidden=!photo&&!available;
 $('labGesture').textContent=m==='overlay'?'Ajustare manuală':'Trage pentru rotire';
 text('labSceneTitle',onlyPhoto?'Fotografia ta':lessons[id]?.name||'Piesă');
 text('labMode',({photo:'ORIGINAL',sketch:'CONTUR',overlay:'SUPRAPUNERE',metal:'MODEL DIDACTIC'})[m]);
 view.align(false);pressed($('labMove'),false)
}
function choose(next,auto=false){
 stop();id=next;available=view.change(id);
 const item=lessons[id];
 $('labLesson').hidden=!item;
 for(const el of lab.querySelectorAll('[data-model]'))pressed(el,el.dataset.model===id);
 $('componentList').replaceChildren();$('labGuide').open=$('mountInfo').open=false;
 status(item&&!available?'WebGL 2 nu este disponibil. Poți explora fișele componentelor.':'');
 if(item){
  for(const [i,[name]] of item.parts.entries()){
   const b=document.createElement('button');b.textContent=(i+1)+' · '+name;b.onclick=()=>{stop();select(i)};$('componentList').append(b)
  }
  text('labRisk',item.risk);text('labProcedure',item.guide);
  $('labSources').replaceChildren(link(item.source));if(item.more)$('labSources').append(link(item.more));
  select(0);separate(auto&&motion()?0:100)
 }
 setMode(photo?(available?'overlay':'photo'):'metal');
 if(auto&&available&&motion())tween(100)
}
function ask(){
 const value=$('labAsk').value.trim(),key=config.family(value);
 if(known(value)){$('labCode').value=value;verify();return}
 choose(key,true);
 text('labHint',key?'Model ales după cuvintele tale. Verifică tipul și codul de piesă.':'Selectează un ansamblu sau verifică numărul de piesă mai jos. Alte piese pot fi căutate după cod.');
 if(key&&/schimb|nlocui/i.test(value))$('labGuide').open=true
}
function clearPhoto(){
 revision++;controller?.abort();ocr.reset();photo=null;view.setPic(null);
 $('labOCR').disabled=$('labVision').disabled=false;
 $('labReading').hidden=true;$('labRaw').value='';$('labCode').value='';$('labResult').replaceChildren();
 status('');setMode('metal')
}
async function loadPhoto(e){
 const file=e.target.files[0];e.target.value='';if(!file)return;
 clearPhoto();const n=revision;status('Citesc fotografia pe dispozitiv…');
 try{
  const p=await preview(file);if(n!==revision)return;
  photo=p;view.setPic(p);setMode(id&&available?'overlay':'photo');status('');
  text('labHint',id?'Model orientativ. Folosește „Mută” și două degete pentru poziție, scară și unghi.':'Alege ansamblul, citește codul sau cere o identificare online.');
  if(available){view.reset();separate(0);if(motion())tween(100);else separate(100)}
 }catch{if(n===revision){text('labHint','Imagine indisponibilă. Încearcă JPG, PNG sau WebP sub 32 MB.');status('')}}
}
function readCode(){
 if(!photo)return;
 $('labOCR').disabled=true;status('Citesc marcajul pe dispozitiv…');
 ocr.run(photo,raw=>{
  $('labOCR').disabled=false;
  if(!raw)return status('Nu am putut citi codul. Fotografiază de aproape marcajul sau introdu-l manual.');
  $('labReading').hidden=false;$('labRaw').value=raw;
  const lines=raw.split('\n').map(s=>s.trim()).filter(s=>!looksVin(s)&&s.length<=40&&/\d/.test(s));
  const guess=lines.find(known)||lines.find(s=>/^[a-z0-9][a-z0-9 .-]{4,}$/i.test(s));
  $('labCode').value=guess?.toUpperCase()||'';$('labResult').replaceChildren();
  status('Verifică textul citit mai jos înainte să folosești codul.');
  $('labCode').scrollIntoView({block:'center'})
 })
}
async function vision(){
 if(!photo)return;
 const server=config.service();
 if(!server)return status('Configurează adresa HTTPS a serverului BINGO cu terminația /api/chat în Setări. Poți folosi aici citirea locală a codului.');
 if(!navigator.onLine)return status('Ești offline. Poți citi marcajul pe dispozitiv.');
 if(!confirm('Trimiți o copie micșorată a fotografiei la '+new URL(server.endpoint).host+' pentru analiză prin Cloudflare Workers AI? Verifică să nu apară persoane, numere sau VIN. Profilul și conversația nu se trimit.'))return;
 const n=revision,ctl=controller=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
 $('labVision').disabled=true;status('Analizez vizual piesa…');
 try{
  const family=await classify(photo,server,ctl.signal);if(n!==revision)return;
  const names={alternator:'alternator',belt:'curea',oil_filter:'filtru de ulei',spark_plug:'bujie',turbo:'turbocompresor',brake_disc:'disc de frână',battery:'baterie',bearing:'rulment',water_pump:'pompă de apă',shock_absorber:'amortizor'};
  const label=Object.hasOwn(lessons,family)?lessons[family].name:Object.hasOwn(names,family)?names[family]:'';
  if(!label)return status('Identificare incertă. Verifică marcajul sau alege tipul manual.');
  const ref=known($('labCode').value);
  if(ref&&ref[0]!==family)return status('Imaginea și codul indică familii diferite. Verifică reperul înainte să continui.');
  if(Object.hasOwn(lessons,family)&&confirm('Posibilă piesă · '+label+'. Confirmi că vrei această schemă didactică?'))choose(family,true);
  status('Sugestie AI · '+label+'. Confirmă prin cod.'+(Object.hasOwn(names,family)?' Această piesă nu are încă schemă 3D.':''))
 }catch(e){if(n===revision)status(ctl.signal.aborted?'Analiza a expirat.':e.message||'Analiza nu a reușit.')}
 finally{clearTimeout(timer);if(n===revision)$('labVision').disabled=false}
}
function verify(){
 const code=$('labCode').value.trim(),ref=known(code),out=$('labResult');
 out.replaceChildren();
 if(looksVin(code))return text('labResult','Pentru seria de șasiu folosește verificarea VIN din profil.');
 if(!ref)return text('labResult','Cod neconfirmat în setul local. Compară marcajul cu un catalog al producătorului și seria de șasiu.');
 if(id&&ref[0]!==id&&!confirm('Codul indică alt ansamblu. Deschizi '+lessons[ref[0]].name+'?'))return text('labResult','Nepotrivire între cod și modelul ales.');
 choose(ref[0],true);
 out.append('Referință '+ref[1]+' · '+lessons[id].name+'. Familia este cunoscută. Compatibilitatea cu vehiculul rămâne de verificat. ',link(['Sursa codului',ref[3]]));
 $('labBoard').scrollIntoView({block:'center'});text('labHint',ref[1]+' · '+code+' · Model generic pentru această familie.')
}
function bind(){
 lab=document.createElement('dialog');lab.id='lab';lab.setAttribute('aria-labelledby','labTitle');lab.innerHTML=template;document.body.append(lab);
 view=scene($('mechanic'),i=>{stop();select(i)});
 $('leaveLab').onclick=()=>lab.close();
 lab.addEventListener('close',()=>{
  stop();clearPhoto();view.clear();config=null;$('labAsk').value='';text('labCar','');text('labHint','')
 });
 for(const b of lab.querySelectorAll('[data-model]'))b.onclick=()=>{
  choose(b.dataset.model,true);text('labHint','Selecție manuală. Atinge o componentă pentru detalii.');
  $('labResult').replaceChildren()
 };
 for(const b of lab.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
 $('showLab').onclick=ask;$('labAsk').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ask()}};
 $('shootPart').onclick=()=>$('partCamera').click();$('choosePart').onclick=()=>$('partImage').click();
 $('partCamera').onchange=$('partImage').onchange=loadPhoto;
 $('labRemove').onclick=()=>{clearPhoto();text('labHint','Fotografie eliminată.')};
 $('labOCR').onclick=readCode;$('labVision').onclick=vision;
 $('labCheck').onclick=verify;$('labCode').oninput=e=>{e.target.value=e.target.value.toUpperCase();$('labResult').replaceChildren()};
 $('labVIN').onclick=()=>{lab.close();config.toVin()};
 $('labSearch').onclick=()=>{
  const q=$('labCode').value.trim();
  if(!/^[A-Z0-9 .-]{3,40}$/i.test(q)||looksVin(q)||!/\d/.test(q))return text('labResult','Introdu un cod de piesă valid, fără VIN.');
  if(!navigator.onLine)return text('labResult','Căutarea necesită internet.');
  if(confirm('Deschizi Google pentru codul „'+q+'”? Se va trimite doar acest cod.'))window.open('https://www.google.com/search?q='+encodeURIComponent('"'+q+'"'),'_blank','noopener,noreferrer')
 };
 $('labRange').oninput=e=>{stop();separate(+e.target.value)};
 $('labExplode').onclick=()=>{stop();tween(percent>=50?0:100)};
 $('labMovie').onclick=lesson;$('labReset').onclick=()=>{view.reset();pressed($('labMove'),false)};
 $('labMove').onclick=e=>{const v=e.currentTarget.getAttribute('aria-pressed')!=='true';pressed(e.currentTarget,v);view.align(v)};
 $('labMinus').onclick=()=>view.magnify(.82);$('labPlus').onclick=()=>view.magnify(1.22);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
}
window.Laborator=options=>{
 if(!lab)bind();if(lab.open)return;
 config=options;$('labAsk').value=options.q.slice(0,400);text('labCar',[options.car,options.vin&&'VIN '+options.vin].filter(Boolean).join(' · '));
 text('labVIN',options.vin?'Verifică VIN în profil':'Adaugă VIN în profil');
 text('labHint','Fotografia rămâne pe dispozitiv. Poți explora și fără poză.');
 lab.showModal();lab.scrollTop=0;
 if(options.q)ask();else choose(options.camera?'':'starter');
}

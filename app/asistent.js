// Legătura dintre conversația BINGO, profilul auto și modulul 3D încărcat la cerere.
(()=>{
 let loading,vinRequest;
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 function family(text){
  const q=plain(text),hits=Object.entries({starter:/\b(electro[ -]?motor|demaror|starter)/,injector:/\b(injecto|injekt|injection nozzle)/,piston:/\b(piston|pistoan|biel[ae])|segment.*piston/}).filter(([,re])=>re.test(q));
  return hits.length===1?hits[0][0]:''
 }
 function loadLab(){
  if(window.Laborator)return Promise.resolve();
  if(!loading)loading=new Promise((ok,fail)=>{
   const s=document.createElement('script');s.src='gen/laborator.js';s.onload=()=>window.Laborator?ok():fail();s.onerror=fail;document.head.append(s)
  });
  return loading
 }
 async function startLab(q='',camera=false){
  const n=$('mapNotice');n.textContent='Se deschide atelierul…';
  try{
   await loadLab();n.textContent='';
   const car=data.car||{};
   window.Laborator({q,camera,family,car:[car.make,car.model,car.year,car.engine,car.color].filter(Boolean).join(' · '),
    vin:car.vin?'•••• '+car.vin.slice(-4):'',toVin:()=>{editProfile();$('vin').focus();$('vin').scrollIntoView({block:'center'})},
    service:()=>{
     const ep=aiEndpoint();if(!ep||!validEndpoint(ep))return null;
     const u=new URL(ep,document.baseURI);
     if(!u.pathname.endsWith('/api/chat')||u.username||u.password||u.search||u.hash)return null;
     return {endpoint:u.origin+'/api/piesa',token:data.token}
    }
   })
  }catch{loading=null;n.textContent='Atelierul nu s-a încărcat. Pe web, prima deschidere necesită internet.'}
 }
 window.deseneazaPiesa=q=>startLab(q);
 $('labLink').onclick=()=>startLab();
 $('openPartLab').onclick=()=>startLab($('partQuery').value.trim(),true);
 $('pinCamera').onclick=()=>{openAssistant();startLab($('msg').value.trim(),true)};
 window.openLearning=message=>{
  const q=plain(message);
  if(!(/\b3[ -]?d\b|vedere explodata|schema explodata|descompune|dezasambl/.test(q)||family(q)&&/\b(arata|vizuali|animat|cum (se )?(face |schimb|inlocui|functioneaza|monte|demon)|schimbul|inlocuirea)/.test(q)))return false;
  openAssistant();$('msg').value='';bubble(message,'me');bubble('Atelier local · Alege piesa și atinge componentele pentru explicații.','bot');toInput();startLab(message);return true
 };
 $('vin').addEventListener('input',()=>{vinRequest?.abort();$('vinStatus').textContent=''});
 $('vinLookup').onclick=async()=>{
  const vin=$('vin').value.trim().toUpperCase(),note=t=>$('vinStatus').textContent=t;
  if(!validVin(vin))return note('Introdu seria completă, cu 17 caractere.');
  if(!navigator.onLine)return note('Decodarea online necesită internet.');
  if(!confirm('Trimiți seria VIN completă la NHTSA (SUA) pentru verificarea vehiculului? Acoperirea mașinilor europene poate fi limitată.'))return;
  const controller=vinRequest=new AbortController(),tm=setTimeout(()=>controller.abort(),12500);
  $('vinLookup').disabled=true;note('Verific seria în vPIC…');
  try{
   const url='https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+encodeURIComponent(vin)+'?format=json';
   const res=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
   if(!res.ok)throw Error();
   const v=(await res.json()).Results?.[0];
   if(vin!==$('vin').value.trim().toUpperCase()||controller.signal.aborted||$('profile').classList.contains('hidden'))return;
   if(!v||String(v.ErrorCode)!=='0'||![v.Make,v.Model,v.ModelYear].every(Boolean)||!/^(\d{4})$/.test(v.ModelYear)||(v.VIN&&v.VIN.toUpperCase()!==vin))return note('vPIC nu a confirmat complet vehiculul. Verifică talonul sau un catalog al producătorului.');
   const values={make:v.Make,model:v.Model,year:v.ModelYear},label=Object.values(values).join(' · ');
   const diff=Object.keys(values).filter(k=>$(k).value&&plain($(k).value)!==plain(String(values[k])));
   if(diff.length)return note('vPIC indică '+label+'. Există diferențe față de profil. Verifică actele înainte să salvezi.');
   if(confirm('vPIC indică '+label+'. Completezi câmpurile libere?')){
    for(const k in values)if(!$(k).value)$(k).value=String(values[k]).toUpperCase().slice(0,40)
   }
   note('Date din vPIC · '+label+'. Culoarea se completează separat.')
  }catch{if(vin===$('vin').value.trim().toUpperCase())note('Verificarea VIN nu a reușit. Poți continua manual.')}
  finally{clearTimeout(tm);$('vinLookup').disabled=false}
 }
})();

// Aceste răspunsuri vin exclusiv din profilul activ. Nu ajung în istoricul AI.
window.BingoLocal=(()=>{
 const controls=[...document.querySelectorAll('#quickGarage [data-local]')];
 const box=$('garageAnswer'),summary=$('garageSummary'),action=$('garageAction');
 const date=iso=>iso.split('-').reverse().join('.');
 let selected='';
 function clear(){
  selected='';box.hidden=true;summary.textContent='';action.onclick=null;
  for(const btn of controls)btn.setAttribute('aria-expanded','false')
 }
 function showLocal(id){
  const closing=selected===id;
  clear();
  if(closing)return;
  selected=id;
  for(const btn of controls)btn.setAttribute('aria-expanded',String(btn.dataset.local===id));
  let lines=[];
  if(id==='docs'){
   const due=['rca','itp','rov','service'].map(k=>({key:k,...stareTermen(k)}))
    .filter(x=>x.n!==null).sort((a,b)=>a.n-b.n);
   lines=due.map(x=>(NUME_DOC[x.key]||'Revizie')+' · '+date(data[x.key])+'\n'+x.t);
   if(!lines.length)lines.push('Nu ai încă termene salvate pentru această mașină.');
   action.textContent='Vezi actele și polițele';action.onclick=()=>tab('docs')
  }else if(id==='oil'){
   const oil=stareUlei(data.oil,data.interval,data.car?.km);
   if(data.oil)lines.push('Ultimul schimb · '+km(data.oil));
   if(oil.r!=null)lines.push('Următorul schimb · '+km(Number(data.car.km)+oil.r)+
    (data.interval?'':' (interval implicit de 10.000 km)'));
   lines.push(oil.t||'Adaugă kilometrajul de la ultimul schimb și intervalul potrivit mașinii tale.');
   action.textContent='Verifică intervalul în Revizii';action.onclick=()=>tab('maintenance')
  }else{
   const row=window.BingoWeek.latest();
   lines.push(row?'Ultima lucrare · '+date(row.date)+'\n'+row.job+(row.meter?' · '+km(row.meter):''):'Nu ai înregistrat încă lucrări pentru această mașină.');
   action.textContent=row?'Deschide jurnalul':'Înregistrează o lucrare';
   action.onclick=()=>row?$('openLog').click():$('garage').querySelector('.logWork').click()
  }
  box.hidden=false;summary.textContent=lines.join('\n\n')
 }
 for(const btn of controls)btn.onclick=()=>showLocal(btn.dataset.local);
 return {clear}
})();

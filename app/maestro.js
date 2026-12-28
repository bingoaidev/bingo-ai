// Punctele se calculează din lucrările confirmate. Valorile vechi din joc rămân doar în copie.
window.BingoWeek=(()=>{
 const node=(type,value,cls)=>{const n=document.createElement(type);n.textContent=value;if(cls)n.className=cls;return n};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const kinds={part:'Piesă montată',mod:'Modificare',service:'Revizie',oil:'Schimb de ulei'};
 const points={part:25,mod:20,service:40,oil:40};
 const tiers=['Bronz','Argint','Aur','Platină','Diamant'];
 const badges=['◆ Recrut','✦ Pasionat','◈ Constructor','✪ Tehnician','✧ Specialist','⬡ Strateg','◎ Expert','❖ Arhitect','♛ Maestro','✷ Legendă'];
 const trials=[0,1,7,14,30];
 const level=x=>Math.min(10,1+Math.floor(x/100));
 const tier=l=>l>=10?4:l>=7?3:l>=4?2:l>=2?1:0;
 const duration=d=>d===1?'24 de ore':zile(d);
 const tag=()=>vehicleKey();
 const book=()=>obj(data.logbook);
 const stats=()=>obj(book()[tag()]);
 const valid=r=>r&&Object.hasOwn(kinds,r.kind)&&typeof r.job==='string'&&r.job.length<=80&&r.job.trim()&&dateStr(r.date)&&zileRamase(r.date)<=0&&intStr(r.meter,...LIM.km)!==null;
 const rows=()=>Array.isArray(stats().entries)?stats().entries.filter(valid).slice(0,1000):[];
 const value=r=>points[r.kind]+(r.bonus===true&&['oil','service'].includes(r.kind)?20:0);
 const total=list=>list.reduce((v,r)=>v+value(r),0);
 const score=()=>total(rows());
 const put=changes=>{data.logbook={...book(),[tag()]:{...stats(),...changes}}};
 const day=86400000;
 function local(offset=0){
  const d=new Date();d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 }
 const stamp=d=>String(d).split('-').reverse().join('.');
 const money=n=>Number(n).toLocaleString('ro-RO',{minimumFractionDigits:2,maximumFractionDigits:2})+' lei';
 const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 function repeated(item,list){
  return list.some(r=>{
   const sameKm=r.meter!==''&&item.meter!==''&&Number(r.meter)===Number(item.meter);
   if(item.kind==='oil'&&r.kind==='oil')return sameKm||r.date===item.date;
   if(item.kind==='service'&&r.kind==='service'&&r.date===item.date)return true;
   return norm(item.job)===norm(r.job)&&(sameKm||item.date===r.date)
  })
 }
 function record(entry,prev){
  const list=rows();
  if(!valid(entry)||list.length>=1000||repeated(entry,list))return 0;
  let bonus=false;
  if(entry.kind==='oil'&&prev.oil!=null&&prev.oil!==''){
   const diff=Number(entry.meter)-Number(prev.oil);
   bonus=diff>0&&diff<=Number(prev.interval||10000)
  }
  if(entry.kind==='service'&&prev.service&&entry.date<=prev.service&&!list.some(r=>r.deadline===prev.service)){
   bonus=true;entry.deadline=prev.service
  }
  const row={...entry,bonus};
  put({entries:[row,...list]});
  return value(row)
 }
 function invoice(row,isOil,prev){
  if(row.meter!==''&&Number(row.meter)>Number(prev.car.km))return 0;
  return record({job:row.job,date:row.date,meter:row.meter,amount:row.amount||'',kind:isOil?'oil':'service',invoice:true},prev)
 }
 function hint(){
  const kind=$('workKind').value;
  $('workNextRow').hidden=kind!=='service';
  const info=kind==='oil'?' Actualizăm ultimul schimb de ulei. Bonusul depinde de intervalul anterior în kilometri.':
   kind==='service'?' Bonusul se acordă o singură dată pentru termenul anterior. Adaugă următorul termen pentru a actualiza alerta.':'';
  $('workHint').textContent=points[kind]+' XP pentru înregistrare.'+info;
  if(['oil','service'].includes(kind))$('workJob').value=kinds[kind];
  else if([kinds.oil,kinds.service].includes($('workJob').value))$('workJob').value=''
 }
 $('workKind').onchange=hint;
 let workGeneration;
 for(const btn of document.querySelectorAll('.logWork'))btn.onclick=()=>{
  workGeneration=profileGeneration;
  btn.closest('dialog')?.close();$('workForm').reset();
  $('workError').textContent='';$('workDate').max=$('workDate').value=local();
  $('workDate').min=Math.max(1990,Number(data.car.year)||1990)+'-01-01';
  $('workKm').max=$('workKm').value=data.car.km;hint();$('work').showModal()
 };
 $('workForm').onsubmit=e=>{
  e.preventDefault();
  const fail=text=>{$('workError').textContent=text};
  if(workGeneration!==profileGeneration)return fail('Profilul s-a schimbat. Redeschide jurnalul.');
  const item={kind:$('workKind').value,job:str($('workJob').value,80),date:dateStr($('workDate').value),meter:intStr($('workKm').value,...LIM.km)};
  const raw=$('workCost').value.trim().replace(',','.'),next=dateStr($('workNext').value);
  if(!valid(item)||!item.meter||Number(item.meter)>Number(data.car.km))return fail('Verifică lucrarea, data și kilometrajul.');
  if(raw&&!/^\d{1,8}(\.\d{1,2})?$/.test(raw))return fail('Verifică valoarea costului.');
  if(raw)item.amount=Number(raw).toFixed(2);
  if(item.kind==='oil'&&Number(item.meter)<Number(data.oil||0))return fail('Kilometrajul este anterior ultimului schimb înregistrat.');
  if(item.kind==='service'&&next&&next<=item.date)return fail('Alege o dată după intervenție.');
  if(rows().length>=1000)return fail('Jurnalul a atins limita de 1.000 de lucrări.');
  const old=data;data={...old};
  const gained=record(item,old);
  if(!gained){data=old;return fail('Lucrarea apare deja în jurnal. Punctajul a rămas neschimbat.')}
  if(item.kind==='oil')data.oil=item.meter;
  if(item.kind==='service'&&next)data.service=next;
  if(!persist()){data=old;return fail('Nu am putut salva. Verifică spațiul disponibil.')}
  render();$('work').close();journal(gained)
 };
 // Trofeele 12–21 sunt separate de trofeele vechilor versiuni de Club.
 const pins=()=>Array.isArray(stats().pins)?[...new Set(stats().pins.filter(i=>Number.isInteger(i)&&i>=12&&i<12+level(score())))].slice(0,3):[];
 const displayPins=arr=>Array.isArray(arr)?arr.filter(i=>Number.isInteger(i)&&badges[i-12]).slice(0,3).map(i=>badges[i-12]).join(' · '):'';
 function medals(){
  const selected=pins(),l=level(score());
  $('medals').replaceChildren(...badges.map((badge,i)=>{
   const label=node('label','','tick'),input=node('input','');input.type='checkbox';input.value=i+12;
   input.checked=selected.includes(i+12);input.disabled=i>=l;
   input.onchange=()=>{
    if($('medals').querySelectorAll('input:checked').length>3){input.checked=false;$('avatarError').textContent='Alege cel mult trei trofee.'}
    else $('avatarError').textContent=''
   };
   label.append(input,node('span',badge+(i>=l?' · nivel '+(i+1):'')));return label
  }))
 }
 function saveMedals(){
  put({pins:[...$('medals').querySelectorAll('input:checked:not(:disabled)')].map(e=>Number(e.value)).slice(0,3)});refresh()
 }
 const claims=()=>Array.isArray(stats().trials)?stats().trials.filter(t=>Number.isInteger(t)&&t>0&&t<5):[];
 const expires=()=>Number.isSafeInteger(stats().expires)?stats().expires:0;
 const active=()=>expires()>Date.now();
 const available=()=>trials.findIndex((d,i)=>d&&i<=tier(level(score()))&&!claims().includes(i));
 function benefits(){
  const index=available();
  const next=trials.findIndex((n,i)=>n&&i>tier(level(score())));
  $('trialState').textContent=(active()?'Plus activ până la '+new Date(expires()).toLocaleString('ro-RO')+'. ':'')+
   (index>0?tiers[index]+' · '+duration(trials[index])+' disponibile.':next>0?'Următoarea perioadă se deblochează la '+tiers[next]+'.':'Ai folosit toate perioadele câștigate.');
  $('activateTrial').hidden=index<1;
  $('activateTrial').textContent=index>0?(active()?'Prelungește cu ':'Activează pentru ')+duration(trials[index]):'';
  if($('journal').open)costs()
 }
 $('activateTrial').onclick=()=>{
  const i=available();if(i<1)return;
  const old=data;data={...old};put({trials:[...claims(),i],expires:Math.max(Date.now(),expires())+trials[i]*day});
  if(!persist()){data=old;$('trialState').textContent='Perioada nu a fost activată. Verifică stocarea locală.';return}
  refresh()
 };
 let timer;
 function watch(){
  clearTimeout(timer);
  if(!$('maestro').open&&!$('journal').open)return;
  benefits();
  if(active())timer=setTimeout(watch,Math.min(3600000,Math.max(1,expires()-Date.now()+10)))
 }
 for(const id of ['maestro','journal'])$(id).addEventListener('close',watch);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)watch()});
 function refresh(){
  const list=rows(),xp=total(list),l=level(xp),t=tier(l);
  document.documentElement.dataset.skin='rank'+t;
  $('rankBadge').textContent=badges[l-1][0]+' '+tiers[t];
  $('garageXP').textContent=xp+' XP';
  $('preview').textContent='Nivel '+l+' / 10'+(l<10?' · încă '+(100-xp%100)+' XP':' · maxim');
  $('xp').textContent=xp;$('level').textContent=l;$('reward').textContent=badges[l-1].slice(2);
  $('workCount').textContent=list.length===1?'1 lucrare':list.length+' lucrări';
  $('medalSeal').textContent=l;
  $('rankName').textContent=badges[l-1].slice(2)+' · '+tiers[t];$('rankPoints').textContent=xp+' XP';
  $('rankBar').value=l===10?100:xp%100;
  $('rankNext').textContent=l===10?'Ai ajuns la nivelul 10. Poți continua să aduni XP.':(100-xp%100)+' XP până la '+badges[l].slice(2)+'.';
  $('showcase').textContent=displayPins(pins())||'Alege până la trei insigne în profilul avatarului.';
  $('levels').replaceChildren(...badges.map((b,i)=>{
   const t=tier(i+1),unlock=i&&t!==tier(i)?' · Plus '+duration(trials[t]):'';
   const el=node('div','',i+1===l?'step here':'step');
   el.append(node('b',(i<l?'✓ ':'')+(i+1)+' · '+b),node('small',tiers[t]+' · '+(i*100)+' XP'+unlock,'muted'));return el
  }));
  watch();week()
 }
 $('openRank').onclick=()=>{$('maestro').showModal();refresh();$('maestro').scrollTop=0};
 $('showcase').onclick=()=>{$('maestro').close();$('myAvatar').click();$('medalsPanel').open=true;$('medalsPanel').scrollIntoView({block:'center'})};
 $('logRank').onclick=()=>{$('journal').close();$('openRank').click()};
 $('goWeek').onclick=()=>{$('maestro').close();$('openWeek').click()};
 function costs(){
  $('analysis').hidden=!active();
  $('expenses').replaceChildren();
  if(!active())return;
  const list=rows().filter(r=>r.amount&&Number.isFinite(Number(r.amount))&&Number(r.amount)>=0);
  const sum=kind=>list.filter(r=>!kind||r.kind===kind).reduce((n,r)=>n+Math.round(Number(r.amount)*100),0)/100;
  $('expenses').append(node('strong',money(sum())+' · costuri declarate'));
  for(const kind of Object.keys(kinds)){
   const n=sum(kind),bar=node('progress','');bar.max=sum()||1;bar.value=n;
   const label=node('label',kinds[kind]+' · '+money(n));label.append(bar);$('expenses').append(label)
  }
 }
 function csv(){
  if(!active())throw Error('Plus inactiv');
  const cell=v=>'"'+String(v??'').replace(/^[\s]*[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const lines=rows().map(r=>[r.date,kinds[r.kind],r.job,r.meter,r.amount,value(r)].map(cell).join(';'));
  return '\uFEFFData;Tip;Lucrare;Kilometraj;Cost RON;XP\r\n'+lines.join('\r\n')
 }
 $('csv').onclick=()=>{
  if(!active())return watch();
  const a=node('a','');a.href=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));a.download='BINGO-jurnal.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 };
 function journal(gained=0){
  const list=rows(),xp=total(list),l=level(xp);
  $('earned').textContent=gained?'+'+gained+' XP'+(gained===60?' · la timp':'')+(l>level(xp-gained)?' · Medalie nouă! '+badges[l-1]:''):'Nivel '+l+' · '+xp+' XP';
  $('entries').replaceChildren(...list.map(r=>{
   const el=node('div','','entry stack');
   el.append(node('small',stamp(r.date)+' · '+kinds[r.kind]+(r.invoice?' · Factură':''),'muted'),node('strong',r.job),
    node('span',[r.meter!==''?km(r.meter):'',r.amount?money(r.amount):'','+'+value(r)+' XP'+(r.bonus?' · la timp':'')].filter(Boolean).join(' · ')));
   return el
  }));
  if(!list.length)$('entries').append(node('p','Înregistrează o piesă montată, o modificare sau o revizie. Facturile de service confirmate aici intră automat în jurnal.','muted'));
  $('journal').showModal();$('journal').scrollTop=0;watch()
 }
 $('openLog').onclick=()=>journal();

 let past=false;
 const monday=()=>-((new Date().getDay()+6)%7);
 function week(){
  const list=rows(),first=monday(),start=first-(past?7:0);
  const recent=list.filter(r=>r.date>=local(first));
  $('weekTease').textContent=(recent.length===1?'1 intervenție':recent.length+' intervenții')+' · '+total(recent)+' XP';
  if(!$('week').open)return;
  $('weeklyOpt').checked=data.weekly===true;
  const labels=['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
  const values=labels.map((_,i)=>total(list.filter(r=>r.date===local(start+i)))),peak=Math.max(...values);
  const filtered=list.filter(r=>r.date>=local(start)&&r.date<=local(start+6));
  $('weekRange').textContent=stamp(local(start))+' – '+stamp(local(start+6));
  $('weekSummary').textContent=total(filtered)+' XP · '+filtered.filter(r=>r.bonus).length+' intervenții la timp';
  $('weeklyGraph').replaceChildren(...values.map((n,i)=>{
   const el=node('div',''),bar=node('progress','');bar.max=peak||1;bar.value=n;bar.setAttribute('aria-label',labels[i]+' · '+n+' XP');
   el.append(node('small',labels[i]),bar,node('b',n));return el
  }));
  $('highlights').textContent=peak?'Cea mai activă zi · '+labels[values.indexOf(peak)]+' cu '+peak+' XP.':'Nu ai înregistrat lucrări pentru această săptămână.';
  $('pastWeek').textContent=past?'Săptămâna curentă':'Săptămâna trecută'
 }
 $('openWeek').onclick=()=>{past=false;$('week').showModal();week();$('week').scrollTop=0};
 $('pastWeek').onclick=()=>{past=!past;week()};
 $('weeklyOpt').onchange=e=>{data.weekly=e.target.checked;persist();refreshTermene()};
 $('weekSettings').onclick=()=>{$('week').close();openReminders()};
 $('openDuel').onclick=()=>{
  $('myScore').value='BINGO-'+score()+'-'+rows().length;
  $('comparison').textContent='';$('peerScore').value='';$('duel').showModal()
 };
 $('copyScore').onclick=async()=>{
  try{await navigator.clipboard.writeText($('myScore').value);$('comparison').textContent='Cod copiat.'}
  catch{$('myScore').focus();$('myScore').select();$('comparison').textContent='Folosește opțiunea Copiază pe textul selectat.'}
 };
 $('compare').onclick=()=>{
  const m=/^BINGO-(\d{1,5})-(\d{1,4})$/i.exec($('peerScore').value.trim()),me=score(),xp=Number(m?.[1]),n=Number(m?.[2]);
  const box=$('comparison');box.replaceChildren();
  if(!m||n>1000||xp%5||xp>n*60||xp<n*20){box.textContent='Cod invalid. Cere codul complet al prietenului.';return}
  for(const [name,v] of [['Tu',me],['Prieten',xp]]){
   const el=node('label',name+' · '+v+' XP · '+badges[level(v)-1]),bar=node('progress','');
   bar.max=Math.max(me,xp,1);bar.value=v;el.append(bar);box.append(el)
  }
  box.append(node('strong',me===xp?'Egalitate':me>xp?'Conduci cu '+(me-xp)+' XP.':'Mai ai '+(xp-me)+' XP până la egalitate.'))
 };
 $('duelClub').onclick=()=>{$('duel').close();$('openClub').click()};
 refresh();
 function latest(){
  const item=rows().reduce((best,row)=>!best||row.date>best.date?row:best,null);
  return item?{job:item.job,date:item.date,meter:item.meter}:null
 }
 return {refresh,medals,saveMedals,displayPins,pins,invoice,score,csv,latest}
})();

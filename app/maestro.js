// Progres local. Nicio recompensă nu condiționează accesul la funcțiile auto.
window.BingoWeek=(()=>{
 const stages=[[0,'Recrut','◇'],[50,'Pilot','◆'],[150,'Strateg','✦'],[350,'Arhitect','⬡'],[700,'Maestro','♛']];
 const badges=['◆ Prima victorie','✦ Designer','◉ Observator','◇ Fără greșeală','★ Cinci la rând','☾ Atelier nocturn','❖ Explorator','♛ Maestro','◈ Partener','⬡ Arhivist','✧ Norocos','◌ Colecționar'];
 const actions={docs:'Verifică actele',maintenance:'Verifică reviziile',watch:'Urmărește un clip până la capăt',design:'Salvează o configurație',round:'Încheie o rundă',scan:'Confirmă un document',duo:'Încheie o misiune Duo'};
 const tasks=['docs','maintenance','round'];
 const node=(type,value,cls)=>{const n=document.createElement(type);n.textContent=value;if(cls)n.className=cls;return n};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const num=(v,max=1e8)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
 const choose=a=>a[Math.floor(Math.random()*a.length)];
 const stats=()=>obj(data.maestro);
 const wins=()=>num(data.game?.wins);
 function local(day=0){
  const d=new Date();d.setDate(d.getDate()+day);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 }
 const monday=()=>-((new Date().getDay()+6)%7);
 const weekId=()=>local(monday());
 function daily(offset=0){return obj(stats().days?.[local(offset)])}
 function log(key,details={}){
  const s=stats(),today=local(),days={...obj(s.days)},d={...daily()};
  if(key)d[key]=num(d[key])+1;
  if(key==='docs'||key==='maintenance'){
   const ids=key==='docs'?['rca','itp','rov']:['service'];
   const nearby=ids.filter(k=>dateStr(data[k])&&zileRamase(data[k])<=(k==='rca'?90:30)).length;
   const oil=key==='maintenance'&&['warn','bad'].includes(stareUlei(data.oil,data.interval,data.car?.km).c);
   if(nearby||oil)d.warnings=num(d.warnings)+1
  }
  if(details.points)d.points=num(d.points)+details.points;
  if(details.n){
   const k='time'+details.n;
   d[k]=Math.min(num(d[k])||details.ms,details.ms);
   d.streak=Math.max(num(d.streak),details.streak)
  }
  days[today]=d;
  for(const key of Object.keys(days))if(key<local(-20)||key>today)delete days[key];
  s.days=days;
  if(key)s.totals={...obj(s.totals),[key]:num(s.totals?.[key])+1};
  data.maestro=s
 }
 function mark(key){
  if(!Object.hasOwn(actions,key)||!data.car)return;
  if(['docs','maintenance'].includes(key)&&daily()[key])return;
  log(key);persist();refresh()
 }
 const total=k=>num(stats().totals?.[k]);
 const unlocked=()=>[wins()>0,total('design')>0,total('watch')>=3,stats().perfect===true,stats().five===true,
  stats().night===true,wins()>=5,(data.xp||0)>=700,total('duo')>0,total('scan')>0,num(stats().lucky)>0,wins()>=25];
 const pins=()=>Array.isArray(stats().pins)?stats().pins.filter(i=>Number.isInteger(i)&&unlocked()[i]).slice(0,3):[];
 const displayPins=arr=>Array.isArray(arr)?arr.filter(i=>Number.isInteger(i)&&badges[i]).slice(0,3).map(i=>badges[i]).join(' · '):'';
 function medals(){
  const selected=pins();
  $('medals').replaceChildren(...unlocked().map((yes,i)=>{
   const label=node('label','','tick'),input=node('input','');input.type='checkbox';input.value=i;
   input.checked=selected.includes(i);input.disabled=!yes;
   input.onchange=()=>{
    if($('medals').querySelectorAll('input:checked').length>3){input.checked=false;$('avatarError').textContent='Alege cel mult trei trofee.'}
    else $('avatarError').textContent=''
   };
   label.append(input,node('span',yes?badges[i]:[3,4,5].includes(i)?'Insignă secretă':badges[i]+' · blocat'));return label
  }))
 }
 function saveMedals(){
  data.maestro={...stats(),pins:[...$('medals').querySelectorAll('input:checked')].map(e=>Number(e.value)).filter(i=>unlocked()[i]).slice(0,3)};
  refresh()
 }
 const chance=()=>[8,12,16,24,34,50,75,100][Math.min(7,num(stats().miss))];
 function addXP(points){data.xp=Math.min(999999999,num(data.xp,999999999)+points);log(null,{points})}
 const theme=()=>{
  const rank=stages.filter(([threshold])=>threshold<=(data.xp||0)).length-1;
  const s=stats(),pick=s.theme;
  const skin=pick==='copper'||pick==='neon'&&wins()>=5||pick==='ice'&&s.ice===true?pick:'auto';
  document.documentElement.dataset.skin=skin==='auto'?'rank'+rank:skin;
  $('palette').value=skin;$('palette').options[2].disabled=wins()<5;$('palette').options[3].disabled=s.ice!==true;
  $('audioPack').value=['soft','low'].includes(s.audio)?s.audio:'off';
  return rank
 };
 function tree(){
  const paths=[
   ['Stilist',total('design'),[1,3,7],'configurații salvate'],
   ['Colecționar',wins(),[1,3,5,10,25],'runde încheiate'],
   ['Curios',total('watch'),[1,3,9],'clipuri urmărite'],
   ['Organizator',total('scan'),[1,2,5],'documente confirmate'],
   ['Coechipier',total('duo'),[1,2,4],'misiuni încheiate']
  ];
  $('tree').replaceChildren(...paths.map(([name,value,limits,unit])=>{
   const row=document.createElement('div'),target=limits.find(n=>n>value);
   row.append(node('b',name+' · '+limits.map(n=>value>=n?'◆':'◇').join(' ─ ')),node('p',value+' '+unit+(target?' · încă '+(target-value)+' până la nivelul următor':' · ramură completă'),'muted'));
   return row
  }));
  const story=[
   [0,'01 · Schița','Un coupé fără emblemă ajunge în atelier. Sub parasolar se ascunde o mostră de vopsea. Ce ascunde culoarea?'],
   [1,'02 · Cupru','În lumină, mostra dezvăluie o imagine a unor jante de bronz. O spiță are un număr gravat…'],
   [3,'03 · Numărul 5','Numărul deschide un sertar din atelier. În el găsești o cheie cu margini luminoase.'],
   [5,'04 · Neon','Cheia pornește luminile de prezentare. Activează tema Neon și alege nuanța pentru următorul proiect.']
  ];
  $('chapters').replaceChildren(...story.map(([cut,title,story])=>{
   const row=document.createElement('div');row.append(node('b',title),node('p',wins()>=cut?story:'Se deschide la '+cut+' victorii.','muted'));return row
  }))
 }
 function drawRewards(){
  const s=stats(),chests=num(s.chests),vault=num(s.vault),tokens=num(s.cards);
  $('dropInfo').textContent='Cufere · '+chests+'. Șansă la următoarea victorie · '+chance()+'%. Cufăr garantat până la a opta victorie de la ultima surpriză.';
  $('openChest').disabled=!chests;$('vault').disabled=vault<5;
  $('vaultMeter').value=Math.min(5,vault);
  $('vaultInfo').textContent='Seif · '+vault*5+' XP. Poți ridica 25 XP pentru fiecare 5 runde terminate.';
  $('meritInfo').textContent='Carduri · '+tokens+'. Primești unul după cele trei activități săptămânale. O singură schimbare de premiu pe săptămână.';
  $('scratch').disabled=!tokens||!!s.offer;
  $('scratchOffer').classList.toggle('hidden',!s.offer);
  $('offered').textContent='Premiu · '+num(s.offer)+' XP';
  $('reroll').disabled=s.reroll===weekId()
 }
 function refresh(){
  const r=theme(),[min,rank,icon]=stages[r],next=stages[r+1],points=data.xp||0;
  $('rankBadge').textContent=icon+' '+rank;$('reward').textContent=rank;
  $('rankName').textContent=icon+' '+rank;$('rankPoints').textContent=points+' XP';
  $('garageXP').textContent=points+' XP';
  const w=wins(),left=25-w%25;
  const prizes=['Noir','Bronz','Carbon'];
  const hint=w<3?'1 victorie · '+prizes[w]:w<5?(5-w)+' până la Neon':left+' până la prag';
  $('preview').textContent=hint;
  $('openRank').setAttribute('aria-label',rank+', '+points+' XP. '+hint+'. Deschide progresul și recompensele.');
  $('rankBar').value=next?Math.floor(100*(points-min)/(next[0]-min)):100;
  $('rankNext').textContent=next?'Încă '+(next[0]-points)+' XP până la rangul '+next[1]+'.':'Ai atins rangul maxim.';
  $('milestone').value=w%25||Math.min(w,25);
  $('near').textContent=left===1?'96% · Încă o sesiune și treci pragul.':(w&&w%25===0?'100% · Prag atins!':(w%25)+' / 25 runde · '+(4*(w%25))+'%');
  $('showcase').textContent=displayPins(pins())||'Alege până la trei trofee în profilul avatarului.';
  $('gameRank').textContent=rank+' · '+points+' XP · '+(num(stats().chests)?'Cufăr disponibil':'Premii');
  tree();drawRewards();week()
 }
 $('openRank').onclick=$('gameRank').onclick=()=>{
  refresh();$('maestro').showModal();$('maestro').scrollTop=0;
  $('startGame').textContent=$('game').open?'Înapoi la joc':'Joacă Perechi auto'
 };
 $('startGame').onclick=()=>{$('maestro').close();if(!$('game').open)$('openGame').click()};
 $('goWeek').onclick=()=>{$('maestro').close();$('openWeek').click()};
 function commit(s,msg){
  data.maestro=s;persist();render();$('prizeStatus').textContent=msg
 }
 $('openChest').onclick=()=>{
  const s=stats();if(!num(s.chests))return;
  s.chests--;
  if(!s.ice){s.ice=true;s.theme='ice';commit(s,'Ai primit tema Gheață.')}
  else if(Math.random()<.5){s.bonus=num(s.bonus)+1;commit(s,'Următoarea rundă primește 15 XP bonus.')}
  else{addXP(20);commit(s,'Ai primit 20 XP.')}
 };
 $('vault').onclick=()=>{const s=stats();if(num(s.vault)<5)return;s.vault-=5;addXP(25);commit(s,'Ai ridicat 25 XP din seif.')};
 const offers=[10,15,20,30];
 let scratchX=null;
 $('scratch').onpointerdown=e=>{scratchX=e.clientX;$('scratch').setPointerCapture(e.pointerId)};
 $('scratch').onpointermove=e=>{
  if(scratchX!==null&&Math.abs(e.clientX-scratchX)>48){scratchX=null;$('scratch').click()}
 };
 $('scratch').onpointerup=$('scratch').onpointercancel=()=>{scratchX=null};
 $('scratch').onclick=()=>{
  const s=stats();if(!num(s.cards)||s.offer)return;
  s.cards--;s.offer=choose(offers);commit(s,'Premiul este dezvăluit.');$('offered').classList.add('revealed')
 };
 $('reroll').onclick=()=>{
  const s=stats();if(!offers.includes(s.offer)||s.reroll===weekId())return;
  s.offer=choose(offers.filter(v=>v!==s.offer));s.reroll=weekId();commit(s,'Premiul a fost schimbat.')
 };
 $('accept').onclick=()=>{
  const s=stats();if(!offers.includes(s.offer))return;
  const value=s.offer;delete s.offer;addXP(value);commit(s,'Ai primit '+value+' XP.')
 };
 $('palette').onchange=e=>commit({...stats(),theme:e.target.value},'');
 $('audioPack').onchange=e=>{commit({...stats(),audio:e.target.value},'');sound(true)};
 let audio;
 function sound(special){
  const kind=stats().audio;
  if(!['soft','low'].includes(kind)||document.hidden)return;
  try{
   audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
   const start=audio.currentTime;
   for(const [i,tone] of (special?[1,1.25,1.5]:[1]).entries()){
    const src=audio.createOscillator(),gain=audio.createGain(),t=start+i*.06;
    src.type='sine';src.frequency.value=(kind==='low'?185:510)*tone;
    gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
    src.connect(gain);gain.connect(audio.destination);src.start(t);src.stop(t+.15)
   }
  }catch{}
 }
 document.addEventListener('click',e=>{if(e.target.closest('button'))sound(false)});
 let past=false;
 const daysOfWeek=offset=>Array.from({length:7},(_,i)=>daily(monday()+offset+i));
 function week(){
  const days=daysOfWeek(0),done=tasks.filter(k=>days.some(d=>num(d[k]))),claimed=stats().claimed===weekId();
  $('weekTease').textContent=claimed?'Recompensă ridicată':done.length+' / 3 activități · 25 XP și un card';
  $('weeklyOpt').checked=data.weekly===true;
  if(!$('week').open)return;
  const offset=past?-7:0,weekDays=daysOfWeek(offset);
  const sum=k=>weekDays.reduce((v,d)=>v+num(d[k]),0);
  const display=day=>local(monday()+offset+day).split('-').reverse().join('.');
  $('weekRange').textContent=display(0)+' – '+display(6);
  $('weekSummary').textContent=sum('round')+' runde · '+sum('points')+' XP din provocări · '+sum('watch')+' vizionări';
  const values=weekDays.map(d=>Object.keys(actions).reduce((a,k)=>a+num(d[k]),0)),peak=Math.max(...values);
  const labels=['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
  $('weeklyGraph').replaceChildren(...values.map((n,i)=>{
   const el=node('div',''),bar=document.createElement('progress');bar.max=peak||1;bar.value=n;bar.setAttribute('aria-label',labels[i]+' · '+n);
   el.append(node('small',labels[i]),bar,node('b',n));return el
  }));
  const best=Math.max(...weekDays.map(d=>num(d.streak)));
  const useful=sum('docs')+sum('maintenance');
  $('highlights').textContent=peak?'Vârf de activitate · '+labels[values.indexOf(peak)]+' ('+peak+'). Cea mai lungă serie · '+best+' perechi. Ai consultat actele sau reviziile de '+useful+' ori. '+(sum('lucky')?'Ai descoperit '+sum('lucky')+' cufere.':''):'Nicio activitate înregistrată în această săptămână.';
  const times=[4,6,8].map(n=>{const t=weekDays.map(d=>num(d['time'+n])).filter(Boolean);return t.length?n+' perechi în '+(Math.min(...t)/1000).toFixed(1)+' s':''}).filter(Boolean);
  if(times.length)$('highlights').textContent+=' Recorduri · '+times.join(', ')+'.';
  if(sum('warnings'))$('highlights').textContent+=' Ai verificat secțiuni cu alerte active de '+sum('warnings')+' ori.';
  $('pastWeek').textContent=past?'Săptămâna curentă':'Săptămâna trecută';
  $('quests').replaceChildren(...tasks.map(k=>{
   const b=node('button',(done.includes(k)?'✓ ':'○ ')+actions[k],'secondary');
   b.onclick=()=>{$('week').close();if($('game').open)$('game').close();if($('studio').open)$('studio').close();if(k==='round')$('openGame').click();else tab(k)};
   return b
  }));
  $('quests').classList.toggle('hidden',past);$('claim').classList.toggle('hidden',past);
  $('claim').disabled=claimed||done.length!==tasks.length;
  $('claim').textContent=claimed?'Recompensă ridicată':'Ridică 25 XP și un card'
 }
 $('openWeek').onclick=()=>{past=false;$('week').showModal();week();$('week').scrollTop=0};
 $('pastWeek').onclick=()=>{past=!past;week()};
 $('claim').onclick=()=>{
  if(stats().claimed===weekId()||!tasks.every(k=>daysOfWeek(0).some(d=>num(d[k]))))return;
  const s=stats();s.claimed=weekId();s.cards=num(s.cards)+1;addXP(25);commit(s,'Card câștigat.');
  $('week').close();$('openRank').click();$('rewardsList').open=true;$('scratch').scrollIntoView({block:'center'})
 };
 $('weeklyOpt').onchange=e=>{data.weekly=e.target.checked;persist();refreshTermene()};
 $('weekSettings').onclick=()=>{for(const id of ['week','game','studio'])if($(id).open)$(id).close();openReminders()};

 // Timpul activ este măsurat între acțiuni. Timpul de gândire este limitat la 45 s per interacțiune.
 let active=0,last=null,n=4,chain=0,streak=0,bonus=0,until=0,tick,trace=[],pairs=[],started=0,finished=false,replayTimer;
 const mult=()=>active>=2400000?2:active>=1200000?1.5:active>=600000?1.2:1;
 const seconds=ms=>(ms/1000).toFixed(1)+' s';
 const clock=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
 function best(){
  const v=stats().best?.[n];
  if(!v||!Array.isArray(v.trace)||!Array.isArray(v.pairs)||v.pairs.length!==n||!num(v.ms))return null;
  if(!v.trace.every(x=>Array.isArray(x)&&x.length===3&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<n*2&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<n&&Number.isFinite(x[2])))return null;
  return v.pairs.every(Number.isFinite)?v:null
 }
 function session(){
  const now=performance.now();
  if(last!==null)active+=Math.min(45000,Math.max(0,now-last));
  last=now
 }
 function flashRemaining(){return Math.max(0,Math.min(900000,num(stats().flashEnd,1e14)-Date.now()))}
 function timer(){
  const flash=flashRemaining(),left=Math.max(0,until-performance.now());
  $('flashStart').disabled=!!flash||stats().flashDay===local();
  $('flashTime').textContent=flash?'Flash · '+clock(flash):stats().flashDay===local()?'Eveniment încheiat. Un nou Flash va fi disponibil mâine.':'Disponibil astăzi.';
  $('boost').textContent=clock(active)+' · ×'+mult()+(flash?' · Flash '+clock(flash):'');
  $('combo').textContent=finished?'Serie maximă · '+streak:left?'Serie '+chain+' · '+Math.ceil(left/1000)+' s':'Serie · 0';
  $('game').classList.toggle('charged',left>0&&chain>=2&&!finished)
 }
 $('flashStart').onclick=()=>{
  if(flashRemaining()||stats().flashDay===local())return;
  data.maestro={...stats(),flashDay:local(),flashEnd:Date.now()+900000};persist();timer()
 };
 function resetTimer(){
  clearInterval(tick);
  if(!document.hidden){timer();tick=setInterval(timer,500)}
 }
 function end(){
  clearInterval(tick);clearInterval(replayTimer);active=0;last=null;chain=0;until=0;
  $('game').classList.remove('charged')
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)end();
  else if($('game').open)resetTimer()
 });
 function begin(count){
  n=count;streak=chain=bonus=until=0;trace=[];pairs=[];started=0;finished=false;
  clearInterval(replayTimer);$('echoBoard').replaceChildren();$('echoFrame').textContent='';
  const b=best(),yesterday=num(daily(-1)['time'+n]);
  $('ghost').textContent=yesterday?'Ieri · '+seconds(yesterday)+'. Îți poți bate timpul.':b?'Cel mai bun timp · '+seconds(b.ms):'Prima rundă încheiată devine reperul tău.';
  $('bestTime').textContent=b?'Record la '+n+' perechi · '+seconds(b.ms):'Încheie o rundă la această dificultate pentru a vedea reluarea.';
  $('playEcho').disabled=!b;resetTimer()
 }
 function flip(i,face,prev){
  session();
  const now=performance.now();
  if(!started)started=now;
  const elapsed=Math.max(1,Math.round(now-started));
  if(trace.length<600)trace.push([i,face,elapsed]);
  if(prev===undefined)return;
  if(prev!==face){chain=0;until=0;timer();return}
  pairs.push(elapsed);
  chain=until>=now?chain+1:1;
  streak=Math.max(streak,chain);until=now+12000;
  if(chain>1){bonus+=2;sound(true)}
  const target=best()?.pairs[pairs.length-1];
  if(target)$('ghost').textContent='Perechea '+pairs.length+' · '+seconds(Math.abs(elapsed-target))+(elapsed<=target?' în avans':' în urmă');
  timer()
 }
 function finish(count,moves,base){
  const s=stats(),ms=pairs.at(-1)||1,b=best(),yesterday=num(daily(-1)['time'+count]);
  let message='';
  const eligible=flashRemaining()>0&&moves<=2*count;
  const boost=num(s.bonus)>0?15:0;
  if(boost)s.bonus--;
  const points=Math.round(base*mult()*(eligible?2:1))+bonus+boost;
  if(eligible)message+='Flash dublu. ';
  if(bonus)message+='Seria a adăugat '+bonus+' XP. ';
  if(boost)message+='Bonus de cufăr +15 XP. ';
  if(moves===count)s.perfect=true;
  if(streak>=5){s.five=true;if(new Date().getHours()===3)s.night=true}
  if((!b||ms<b.ms)&&trace.length===moves*2){
   s.best={...obj(s.best),[n]:{ms,trace,pairs}};
   message+='Record · '+seconds(ms)+'. '
  }
  if(yesterday&&ms<yesterday)message+='Mai rapid cu '+seconds(yesterday-ms)+' față de ieri. ';
  s.vault=num(s.vault)+1;
  const lucky=Math.random()*100<chance();
  if(lucky){s.miss=0;s.chests=num(s.chests)+1;s.lucky=num(s.lucky)+1;message+='Ai primit un cufăr! '}
  else s.miss=num(s.miss)+1;
  data.maestro=s;
  log('round',{points,n,ms,streak});
  if(lucky)log('lucky');
  data.xp=Math.min(999999999,num(data.xp,999999999)+points);
  $('bestTime').textContent=best()?'Record la '+n+' perechi · '+seconds(best().ms):'Încheie o rundă mai scurtă pentru reluare.';
  $('playEcho').disabled=!best();
  finished=true;until=0;timer();sound(true);
  window.Club?.completed?.();
  return {points,message}
 }
 $('playEcho').onclick=()=>{
  const b=best();if(!b)return;
  clearInterval(replayTimer);
  const el=$('echoBoard'),frames=b.trace;
  el.replaceChildren(...Array.from({length:2*n},()=>node('span','·')));
  let i=0;
  const gaps=b.pairs.map((ms,k)=>ms-(b.pairs[k-1]||0)),fast=gaps.indexOf(Math.min(...gaps));
  $('bestTime').textContent='Cea mai rapidă pereche · '+(fast+1)+' în '+seconds(gaps[fast]);
  replayTimer=setInterval(()=>{
   if(i>=frames.length){clearInterval(replayTimer);return}
   if(i%2===0&&i>0&&frames[i-2][1]!==frames[i-1][1]){
    for(const f of frames.slice(i-2,i))el.children[f[0]].textContent='·'
   }
   const [idx,face,t]=frames[i++];el.children[idx].textContent=String(face+1);
   $('echoFrame').textContent='Atingerea '+i+' / '+frames.length+' · '+seconds(t)+(b.pairs[fast]===t?' · cea mai rapidă pereche':'')
  },Math.max(65,Math.min(400,12000/frames.length)))
 };
 refresh();return {mark,refresh,medals,saveMedals,pins,displayPins,begin,flip,finish,end}
})();

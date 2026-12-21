// Feed local. Clasamentul se schimbă la trecerea la următorul clip.
(()=>{
 $('wordmark').onclick=()=>$('initials').showModal();
 const topics=['Mecanică','Piese','Mașina mea','Infrastructură'];
 const clips=[
  ['injector',0,'Cum lucrează un injector?','De la impulsul electric la pulverizare. Urmărește cele șase repere sau explorează-le în 3D.'],
  ['motor',0,'Cum lucrează pistonul','Biela leagă pistonul de arborele cotit. Observă cum mișcarea alternativă și rotația se sincronizează.'],
  ['wheels',1,'Câte spițe alegi?','Compară jantele cu 5, 10 și 16 spițe.'],
  ['history',2,'Ce versiune ai?','Anul, motorizarea și echiparea te ajută să găsești experiențe relevante pentru mașina ta.'],
  ['gears',0,'De ce se rotesc invers?','Când două roți dințate exterioare se angrenează, cea mai mică face mai multe rotații.'],
  ['paint', 1, 'Cum schimbi filtrul de habitaclu?', 'La un filtru marcat AIR FLOW, săgeata indică sensul aerului. Verifică instrucțiunile pentru mașina ta.'],
  ['mileage',2,'Când urmează revizia?','La kilometrajul ultimului schimb adaugi intervalul ales. Exemplul animat folosește un interval de 8.000 km.'],
  ['timing',0,'Transmisie prin curea','O curea transmite mișcarea între două fulii. Urmărește reperele când diametrele diferă.'],
  ['roof', 3, 'De ce există rosturi pe poduri?', 'Privește spațiul dintre segmente când temperatura se schimbă. Mișcarea e amplificată în animație.'],
  ['trim', 1, 'Cum se prinde ștergătorul?', 'Exemplu cu prindere în cârlig. Adaptoarele diferă. Verifică tipul brațului și instrucțiunile lamelei.']
 ].map(([id,topic,title,body])=>({id,topic,title,body}));
 const feed=$('reels'),dialog=$('shorts');
 const known=id=>clips.some(c=>c.id===id);
 let order=[],current=-1,viewed=false,since=0,timer,playing=false,paused=false;
 function prefs(){
  const raw=data.taste||{};
  return {version:2,likes:Array.isArray(raw.likes)?[...new Set(raw.likes.filter(i=>known(i)&&(raw.version===2||!['paint','roof','trim'].includes(i))))]:[],
   focus:topics.map((_,i)=>(raw.version===2||i!==1)&&raw.focus?.[i]===true),
   weight:topics.map((_,i)=>raw.version!==2&&i===1?0:Number(intStr(raw.weight?.[i],-15,15)||0))}
 }
 function adjust(fn){
  const p=prefs();fn(p);
  data.taste=p;persist()
 }
 function signals(){
  const p=prefs();
  return topics.map((_,i)=>p.weight[i]+(p.focus[i]?7:0)+clips.filter(c=>c.topic===i&&p.likes.includes(c.id)).length*5)
 }
 function ranked(unseen){
  const weights=signals();
  return unseen.map(c=>({c,score:weights[c.topic]+Math.random()*1.5})).sort((a,b)=>b.score-a.score).map(o=>o.c)
 }
 function start(){
  const scores=signals();
  const top=ranked(clips);
  if(scores.every(s=>s===0)){
   const trio=topics.map((_,i)=>i===0?clips.find(c=>c.id==='injector'):top.find(c=>c.topic===i));
   order=[...trio,...top.filter(c=>!trio.includes(c))]
  }else order=top;
  current=-1;feed.replaceChildren(...order.map(card));
  if(!dialog.open)dialog.showModal();
  feed.scrollTop=0;activate(0)
 }
 function setWeight(c,delta){
  adjust(p=>{p.weight[c.topic]=Math.max(-15,Math.min(15,p.weight[c.topic]+delta))})
 }
 function reorder(){
  const rest=ranked(order.slice(current+1));
  if(!rest.length)return;
  if(current>=1&&order[current]?.topic===order[current-1]?.topic){
   const diff=rest.findIndex(c=>c.topic!==order[current]?.topic);
   if(diff>0)rest.unshift(rest.splice(diff,1)[0])
  }
  order.splice(current+1,rest.length,...rest);
  const old=feed.scrollTop;
  while(feed.childElementCount>current+1)feed.lastChild.remove();
  for(const item of rest)feed.append(card(item));
  feed.scrollTop=old
 }
 function related(c){
  const {make,model,year}=data.car||{};
  const car=[make,model,year].filter(Boolean).join(' ');
  const tutorial={paint:'schimb filtru habitaclu',trim:'înlocuire lamele ștergătoare',roof:'poduri rost de dilatație'};
  if(tutorial[c.id])return [c.topic===3?'Vezi exemple':'Caută montajul pentru mașina ta','https://www.youtube.com/results?search_query='+encodeURIComponent((c.topic===3?'':car+' ')+tutorial[c.id])];
  if(c.id==='motor')return ['Explicații · La Garaj Show','https://www.youtube.com/watch?v=zmBy2DnYgbA'];
  if(c.topic===2&&/^volvo xc[- ]?60\b/i.test(car)&&Number(year)<2017)return ['Prezentare · Volvo XC60','https://www.youtube.com/watch?v=dDxGsURSNCw'];
  if(c.topic===2&&/^dacia logan mcv\b/i.test(car)&&Number(year)<2021)return ['Test · Logan MCV','https://www.youtube.com/watch?v=t-VTQ0h9FUQ'];
  return ['Caută prezentări video','https://www.youtube.com/results?search_query='+encodeURIComponent(car+' '+(c.topic===2?'test drive':topics[c.topic])+' română')]
 }
 function card(c){
  const el=document.createElement('article');
  el.className='reel';el.dataset.id=c.id;el.dataset.topic=c.topic;
  el.innerHTML=`<div class="section-head"><span class="eyebrow"></span><small></small></div>
   <div class="film"><video muted playsinline preload="none"></video><button class="play" aria-label="Redă clipul"></button></div>
   <div class="caption"><h3></h3><p></p><a target="_blank" rel="noopener noreferrer"></a></div>
   <div class="videoActions"><button class="like"></button><button class="less">Mai rar</button><button class="next" aria-label="Clipul următor">↓</button></div>`;
  const find=s=>el.querySelector(s),v=find('video');
  find('small').textContent=(order.indexOf(c)+1)+' / '+clips.length;
  find('.eyebrow').textContent=c.topic===2?[data.car?.make,data.car?.model].filter(Boolean).join(' '):topics[c.topic];
  find('h3').textContent=c.title;find('p').textContent=c.body;
  if(c.id==='injector'||c.id==='motor'){
   const explore=document.createElement('button');explore.className='link explorePart';explore.textContent='Deschide în Atelier 3D ›';
   explore.onclick=()=>{stop();dialog.close();window.deseneazaPiesa(c.id==='injector'?'Injector':'Piston')};
   find('a').replaceWith(explore)
  }else{
   const [label,url]=related(c);
   find('a').textContent=label+' · YouTube ›';find('a').href=url
  }
  v.setAttribute('aria-label',c.title);v.muted=true;
  if(c.id==='injector'){
   const full=document.createElement('button');full.className='expandVideo';full.textContent='⛶';
   full.setAttribute('aria-label','Vezi lecția pe tot ecranul');
   full.onclick=async()=>{
    try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await find('.film').requestFullscreen()
    }catch{find('small').textContent='Ecran complet indisponibil'}
   };
   if(document.fullscreenEnabled)find('.film').append(full)
  }
  const updateLike=()=>{
   const yes=prefs().likes.includes(c.id);
   find('.like').textContent=yes?'♥ Apreciat':'♡ Îmi place';find('.like').setAttribute('aria-pressed',String(yes))
  };
  updateLike();
  find('.like').onclick=()=>{
   adjust(p=>{p.likes=p.likes.includes(c.id)?p.likes.filter(id=>id!==c.id):[...p.likes,c.id]});
   updateLike();reorder()
  };
  find('.next').onclick=()=>{
   if(current===order.length-1)start();
   else feed.scrollTo({top:(current+1)*feed.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  };
  find('.less').onclick=()=>{setWeight(c,-4);reorder();find('.next').click()};
  find('.play').onclick=v.onclick=()=>{
   if(v.paused){paused=false;v.play().catch(()=>{})}else{paused=true;v.pause()}
  };
  v.onplay=()=>{
   if(el!==feed.children[current]||!visible()){v.pause();return}
   playing=true;find('.play').setAttribute('aria-label','Pauză')
  };
  v.onpause=()=>{find('.play').setAttribute('aria-label','Redă clipul')};
  v.onended=()=>{
   if(el!==feed.children[current])return;
   if(!viewed){
    viewed=true;setWeight(c,2);reorder()
   }
   if(visible()&&!paused)v.play().catch(()=>{})
  };
  v.onerror=()=>{find('small').textContent='Video indisponibil';find('.play').disabled=true};
  return el
 }
 function visible(){return dialog.open&&!document.hidden&&!$('taste').open&&!$('intro').open}
 function stop(){
  for(const v of feed.querySelectorAll('video'))if(!v.paused)v.pause()
 }
 function activate(i){
  if(current===i||!dialog.open||!feed.children[i])return;
  if(current>=0&&playing&&!viewed&&performance.now()-since<1700&&i>current)setWeight(order[current],-1);
  stop();current=i;playing=false;paused=false;viewed=false;since=performance.now();
  const v=feed.children[i].querySelector('video'),id=order[i].id;
  const raw=$('video-'+id);
  if(!v.getAttribute('src'))v.src=raw?'data:video/webm;base64,'+raw.textContent:'clipuri/'+id+'.webm';
  v.currentTime=0;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{})
 }
 feed.addEventListener('scroll',()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>activate(Math.round(feed.scrollTop/feed.clientHeight)),110)
 },{passive:true});
 $('openReels').onclick=start;
 dialog.addEventListener('close',()=>{clearTimeout(timer);stop();current=-1;feed.replaceChildren()});
 function resume(){
  if(!paused&&visible()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   feed.children[current]?.querySelector('video').play().catch(()=>{})
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop():resume());
 $('intro').addEventListener('close',resume);
 $('videoOptions').onclick=()=>{
  stop();$('topics').replaceChildren();
  topics.forEach((name,i)=>{
   const b=document.createElement('button');b.className='secondary';
   const refresh=()=>{
    b.textContent=(prefs().focus[i]?'✓ ':'+ ')+name;b.setAttribute('aria-pressed',String(prefs().focus[i]))
   };
   refresh();b.onclick=()=>{adjust(p=>p.focus[i]=!p.focus[i]);refresh();reorder()};
   $('topics').append(b)
  });
  $('taste').showModal()
 };
 $('taste').addEventListener('close',resume);
 $('restartFeed').onclick=()=>{delete data.taste;persist();$('taste').close();start()}
})();

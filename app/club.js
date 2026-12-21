// Clubul nu deschide conexiuni înainte de intrarea voluntară.
window.Club=(()=>{
 const controls=['hair','hairColor','skin','extra','jacket','backdrop'];
 const fixed=[0,0,1,0,0,0];
 function look(values){
  return controls.map((k,i)=>Number.isInteger(values?.[i])&&values[i]>=0&&values[i]<$(k).options.length?values[i]:fixed[i])
 }
 const profile=()=>({name:str(data.driver?.name,24),look:look(data.driver?.look)});
 const values=()=>controls.map(k=>$(k).selectedIndex);
 const validName=s=>/^[\p{L}\d][\p{L}\d _.’-]{1,23}$/u.test(s)&&!/\d(?:[ .-]*\d){8}|\b[A-HJ-NPR-Z0-9]{17}\b/i.test(s);
 function avatar(el,values){
  const [cut,h,s,access,j,b]=look(values);
  const hair=['#201d21','#663e2c','#e4b85e','#ac4b2f','#c4c6ce'][h];
  const skin=['#ffe2ce','#f7c49c','#dfa071','#b57550','#925436','#5d3828'][s];
  const jacket=['#292c33','#a85429','#264568','#832f40','#205645'][j];
  const bg=['#e59b66','#ae96d7','#8da9c7','#efd2a6','#9ac6a0'][b];
  const beard=access>=3;
  const haircuts=[
   'M23 45Q14 9 44 13 57 7 72 16L66 20Q80 25 76 46L67 34Q47 27 33 34Z',
   'M24 49Q8 38 18 28 15 15 30 17 33 5 45 12 57 2 65 16 81 12 78 28 89 37 75 49L69 32Q59 40 55 31 43 40 36 31L27 36Z',
   'M19 54Q12 10 50 11 89 13 79 56L75 70 68 37Q48 35 44 25 41 36 28 38L25 69Z',
   '',
   'M22 44 22 32Q21 14 51 14 79 15 76 45L70 36H28Z'
  ];
  el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">
   <rect width="100" height="100" rx="50" fill="${bg}"/>
   <path d="M7 74 75 7 90 19 18 89Z" fill="#ffffff1f"/>
   ${cut===2?`<path d="M19 36Q16 62 12 76 47 94 87 76L79 32Z" fill="${hair}"/>`:''}
   <path d="M10 102Q12 77 41 73L59 73Q88 77 90 102Z" fill="${jacket}"/>
   <path d="M41 63H59V77L50 90 41 77Z" fill="${skin}"/>
   <path d="M32 75 50 94 68 75 63 88 55 101H45L37 89Z" fill="#fff" opacity=".23"/>
   <g fill="${skin}"><circle cx="26" cy="50" r="7"/><circle cx="74" cy="50" r="7"/>
   <path d="M24 40Q24 15 50 15T76 40L73 56Q69 74 50 75 31 74 27 56Z"/></g>
   <path d="${haircuts[cut]}" fill="${hair}"/>
   ${cut===4?`<path d="M20 33Q24 10 50 10 77 10 79 34Z" fill="${jacket}"/><path d="M19 33 42 27Q78 25 87 37L74 38Z" fill="#202327"/><path d="M42 16h13l-6 7H36Z" fill="${bg}"/>`:''}
   ${beard?`<path d="M26 50Q26 74 50 77 74 74 74 50L65 61Q48 53 35 61Z" fill="${hair}"/><ellipse cx="50" cy="63" rx="9" ry="5" fill="${skin}"/>`:''}
   <path d="M32 41q5-4 11-2m14 0q6-2 11 2" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
   <circle cx="38" cy="48" r="2.8" fill="#211c20"/><circle cx="62" cy="48" r="2.8" fill="#211c20"/>
   <path d="M50 49 48 55h4" fill="none" stroke="#351f1944" stroke-width="2"/>
   <path d="M43 61q7 6 14 0" fill="none" stroke="#592f2c" stroke-width="2.4" stroke-linecap="round"/>
   ${[1,2,4].includes(access)?`<g stroke="#191d26" stroke-width="3" fill="${access===2?'#292d38':'#ffffff21'}"><rect x="26" y="42" width="21" height="14" rx="6"/><rect x="53" y="42" width="21" height="14" rx="6"/><path d="M47 46h6"/></g>`:''}
  </svg>`
 }
 function editor(){
  window.BingoWeek?.medals();
  const p=profile();$('nickname').value=p.name;
  controls.forEach((k,i)=>$(k).selectedIndex=p.look[i]);
  $('avatarError').textContent='';avatar($('portrait'),p.look);
  $('driver').showModal();$('driver').scrollTop=0
 }
 $('myAvatar').onclick=$('clubProfile').onclick=editor;
 $('avatarForm').oninput=()=>avatar($('portrait'),values());
 $('avatarForm').onsubmit=e=>{
  e.preventDefault();
  const name=$('nickname').value.trim().normalize('NFKC');
  if(!validName(name)){$('avatarError').textContent='Folosește între 2 și 24 de caractere, fără date de contact.';return}
  data.driver={name,look:values()};window.BingoWeek.saveMedals();persist();refresh();$('driver').close()
 };
 const model=()=>[str(data.car?.make,40),str(data.car?.model,40)];
 const title=()=>model().filter(Boolean).join(' ');
 // Versiunea web rămâne pe originea ei. Android folosește serverul HTTPS ales explicit în Setări.
 function server(){
  if(!standalone)return location.origin;
  if(location.protocol==='file:'||location.origin==='null')return '';
  try{
   const url=new URL(data.endpoint);
   if(url.protocol==='https:'&&url.pathname==='/api/chat'&&!url.username&&!url.password)return url.origin
  }catch{}
  return ''
 }
 let live=null,conversation=[],reply=null,muted=new Set(),pending=null,interval=null;
 function refresh(){
  const p=profile();
  avatar($('myAvatar'),p.look);avatar($('clubAvatar'),p.look);
  $('alias').textContent=p.name||'Creează avatarul';
  $('clubLabel').textContent=model()[1]||'Comunitate';
  $('clubTitle').textContent='Club '+title();
  const origin=server();
  if(live&&(live.origin!==origin||live.token!==data.token||live.car!==JSON.stringify(model())))leave();
  $('clubHost').textContent=origin?'Serverul clubului · '+origin+'. Acces pe bază de invitație.':
   location.protocol==='file:'?'În fișierul local poți crea avatarul. Discuțiile între membri necesită aplicația conectată la serverul clubului.':
   'Pentru club este necesară adresa HTTPS a serverului BINGO în Setări.';
  $('joinClub').disabled=!origin;
  $('joinClub').textContent=!origin?'Club online indisponibil':p.name?'Intră în club':'Creează avatarul pentru club'
 }
 function device(origin){
  const key='bingo.club.device.'+origin;
  let id=readKey(key);
  if(!/^[a-f0-9]{64}$/.test(id)){
   id=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   localStorage.setItem(key,id)
  }
  return id
 }
 const status=s=>{$('clubStatus').textContent=s};
 const node=(type,value,cls)=>{
  const el=document.createElement(type);el.textContent=value||'';if(cls)el.className=cls;return el
 };
 const action=(label,fn)=>{const b=node('button',label,'link');b.type='button';b.onclick=fn;return b};
 function target(post){
  reply=post?.id||null;
  $('replyTo').classList.toggle('hidden',!reply);
  $('replyTo').textContent=post?'Răspunzi lui '+post.profile.name+'  ×':''
 }
 $('replyTo').onclick=()=>target(null);
 function draw(scroll){
  const feed=$('feed'),offset=feed.scrollTop,nearEnd=offset+feed.clientHeight>=feed.scrollHeight-60;
  const visible=conversation.filter(p=>!muted.has(p.author));
  if(!visible.some(p=>p.id===reply))target(null);
  const items=visible.map(post=>{
   const item=node('article','','post'+(post.mine?' mine':''));
   const stamp=new Date(post.created).toLocaleString('ro-RO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   const info=node('div','','postHead'),picture=node('span');
   avatar(picture,post.profile.look);
   info.append(picture,node('strong',post.profile.name+(post.mine?' · Tu':' · '+post.author.slice(0,5))),node('small',stamp));
   item.append(info);
   const medals=window.BingoWeek.displayPins(post.profile.pins);if(medals)item.append(node('small',medals,'muted'));
   if(post.reply){
    const src=visible.find(p=>p.id===post.reply);
    item.append(node('blockquote',src?src.profile.name+' · '+src.message.slice(0,92):'Mesaj indisponibil'))
   }
   const actions=node('div','','actions');
   actions.append(action('Răspunde',()=>{target(post);$('postText').focus()}));
   if(post.mine)actions.append(action('Șterge',()=>{if(confirm('Ștergi mesajul tău din club?'))request('remove',{id:post.id})}));
   else actions.append(action('Ascunde autorul',()=>{
    muted.add(post.author);
    try{localStorage.setItem(live.hideKey,JSON.stringify([...muted].slice(-150)))}catch{}
    draw(false)
   }),action('Raportează',()=>{if(confirm('Raportezi mesajul ca abuziv și îl ascunzi?'))request('report',{id:post.id})}));
   item.append(node('p',post.message),actions);
   return item
  });
  feed.replaceChildren(...items);
  if(!items.length)feed.append(node('p',muted.size?'Nu ai mesaje vizibile.':'Nu sunt încă mesaje. Începe o discuție despre modelul tău.','muted'));
  $('unmute').classList.toggle('hidden',!muted.size);
  feed.scrollTop=scroll||nearEnd?feed.scrollHeight:offset
 }
 function poll(){
  clearInterval(interval);
  if(live&&live.joined&&$('club').open&&!document.hidden&&navigator.onLine)
   interval=setInterval(()=>request('list',{},true),20000)
 }
 let team=null,playingFor='',eventId='';
 function drawTeam(pair){
  team=pair;
  $('duoEntry').classList.toggle('hidden',!!team);
  $('duoTeam').classList.toggle('hidden',!team);
  if(!team){playingFor='';eventId='';$('invite').textContent='';$('duoInfo').textContent='';return}
  $('invite').textContent=team.paired?'Echipă formată':'Cod pentru prieten · '+team.code;
  const count=Math.min(team.me,team.friend);
  $('duoMeter').value=count;
  $('duoInfo').textContent='Tu · '+team.me+'/2. Partener · '+team.friend+'/2. '+(count===2?'Misiune îndeplinită!':'Până la '+new Date(team.until).toLocaleDateString('ro-RO')+'.');
  $('teamPlay').disabled=!team.paired||team.me>=2;
  const finishedKey='bingo.club.final.'+live.origin;
  if(count===2&&readKey(finishedKey)!==team.code){
   try{localStorage.setItem(finishedKey,team.code);window.BingoWeek.mark('duo')}catch{}
  }
 }
 $('makeDuo').onclick=()=>request('duoCreate');
 $('joinDuo').onclick=()=>request('duoJoin',{code:$('duoCode').value.trim().toUpperCase()});
 $('cancelDuo').onclick=()=>{if(confirm('Închei această misiune pentru amândoi?'))request('duoQuit',{code:team.code})};
 $('teamPlay').onclick=()=>{
  if(!team?.paired||team.me>=2||pending)return;
  if(eventId){request('duoWin',{code:team.code,event:eventId});return}
  playingFor=team.code;$('duoGame').textContent='La victorie, confirmarea rundei merge la echipă.';
  $('openGame').click()
 };
 $('game').addEventListener('close',()=>{playingFor='';$('duoGame').textContent=''});
 function completed(){
  if(!team||!playingFor||playingFor!==team.code)return;
  const code=playingFor;playingFor='';
  eventId=crypto.randomUUID();$('teamPlay').textContent='Reîncearcă sincronizarea rundei';
  $('duoGame').textContent='Verifică progresul echipei în Club.';
  request('duoWin',{code,event:eventId})
 }
 function leave(){
  drawTeam(null);$('duoCode').value='';$('teamNotice').textContent='';$('teamPlay').textContent='Joacă pentru echipă';
  live=null;pending?.abort();pending=null;clearInterval(interval);
  conversation=[];muted.clear();target(null);
  $('feed').replaceChildren();$('social').classList.add('hidden');
  $('joinPanel').classList.remove('hidden');$('postText').value='';
  $('publish').disabled=false;$('joinClub').disabled=!server();status('')
 }
 async function request(action,extra={},quiet=false){
  if(!live||pending)return;
  if(!navigator.onLine){status('Ești offline. Niciun mesaj nu se trimite automat la reconectare.');return}
  if(quiet&&playingFor)return;
  const session=live,ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),12000);
  pending=ctl;
  if(!quiet){status('Se conectează…');$('joinClub').disabled=$('publish').disabled=true}
  try{
   const response=await fetch(session.origin+'/api/club',{
    method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
    signal:ctl.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.token},
    body:JSON.stringify({action,make:session.make,model:session.model,device:session.device,...extra})
   });
   const result=await response.json();
   if(session!==live)return;
   if(!response.ok||!Array.isArray(result.posts))throw Error(typeof result.error==='string'?result.error:'Nu s-a putut accesa clubul.');
   const changed=!session.joined||JSON.stringify(conversation)!==JSON.stringify(result.posts);
   conversation=result.posts;
   if(action==='duoWin'||action==='duoQuit'){
    eventId='';$('teamPlay').textContent='Joacă pentru echipă';
    if(action==='duoWin')$('duoGame').textContent='Rundă înregistrată pentru echipă.'
   }
   $('teamNotice').textContent='';drawTeam(result.duo);
   if(!session.joined){
    session.joined=true;$('joinPanel').classList.add('hidden');$('social').classList.remove('hidden');poll()
   }
   if(action==='post'){if($('postText').value.trim()===extra.message)$('postText').value='';target(null)}
   if(changed)draw(action==='post');
   if(!quiet||$('clubStatus').dataset.network==='1'){
    status(action==='report'?'Raportare înregistrată. Mesajul a fost ascuns.':'');
    $('clubStatus').dataset.network='0'
   }
  }catch(err){
   if(session===live){
    const msg=err instanceof TypeError||err instanceof SyntaxError||ctl.signal.aborted?'Clubul nu răspunde. Verifică legătura și reîncearcă.':str(err.message,160);
    if(action.startsWith('duo'))$('teamNotice').textContent=msg;
    status(msg);$('clubStatus').dataset.network=quiet?'1':'0'
   }
  }finally{
   clearTimeout(timeout);
   if(pending===ctl){pending=null;$('joinClub').disabled=$('publish').disabled=false}
  }
 }
 $('joinClub').onclick=()=>{
  if(!validName(profile().name)){editor();return}
  if(!server()||!model().every(Boolean)){status('Verifică serverul și profilul mașinii.');return}
  if(!data.token){status('Acces pe bază de invitație. Adaugă codul de acces în Setări.');return}
  if(!standalone&&data.endpoint&&(!validEndpoint(data.endpoint)||new URL(data.endpoint,location.href).origin!==server())){
   status('Codul de acces aparține altui server. Verifică Setările.');return
  }
  try{
   const origin=server(),[make,modelName]=model(),hideKey='bingo.club.hidden.'+origin;
   live={origin,make,model:modelName,car:JSON.stringify(model()),token:data.token,device:device(origin),hideKey};
   const saved=JSON.parse(readKey(hideKey)||'[]');
   muted=new Set(Array.isArray(saved)?saved:[])
  }catch{status('Activează stocarea locală pentru a păstra accesul la mesajele tale.');return}
  request('list')
 };
 $('compose').onsubmit=e=>{
  e.preventDefault();
  const message=$('postText').value.trim();
  if(!message){status('Scrie un mesaj înainte de publicare.');return}
  if(!validName(profile().name)){editor();return}
  if(pending){status('Se actualizează discuția. Încearcă din nou.');return}
  request('post',{message,profile:{...profile(),pins:window.BingoWeek.pins()},reply})
 };
 $('unmute').onclick=()=>{muted.clear();try{localStorage.removeItem(live.hideKey)}catch{}draw(false)};
 $('readClub').onclick=()=>request('list');
 $('leaveClub').onclick=leave;
 $('club').addEventListener('close',leave);
 $('openClub').onclick=()=>{leave();refresh();$('club').showModal();$('club').scrollTop=0};
 document.addEventListener('visibilitychange',poll);
 addEventListener('offline',()=>{poll();if(live)status('Ești offline. Mesajele nu se actualizează.')});
 addEventListener('online',()=>{poll();if(live?.joined)request('list')});
 refresh();
 return {refresh,completed}
})();

// Atelierul desenează o siluetă parametrică. Geometria și materialele sunt locale.
window.Atelier=(()=>{
 const fields=['bodyType','colorCode','engine','cc','hp','drive','fuel','gear','trim'];
 const styles={suv:'SUV',sedan:'Sedan',hatch:'Hatchback',wagon:'Break',coupe:'Coupé',pickup:'Pick-up'};
 const base='#ba7347';
 const color=(x,fallback=base)=>/^#[0-9a-f]{6}$/i.test(String(x))?String(x):fallback;
 function type(c){
  if(Object.hasOwn(styles,c.bodyType))return c.bodyType;
  const m=str(c.model,40).toLowerCase().replace(/[\s-]/g,'');
  if(/^(xc\d|ex[349]|x[1-7]|q[1-9]|gle|glc|rx\d|nx\d|crv|rav4|outlander|forester|tiguan|touareg|kodiaq|karoq|bigster|duster|santafe|tucson|sorento|sportage|captur|qashqai|cx\d|vitara|stelvio|range|modely|modelx|xtrail|palisade|koleos)/.test(m))return 'suv';
  if(/^(v[45679]0|v40|octaviacombi|passatvariant)|break|touring|wagon|avant|combi|mcv/.test(m))return 'wagon';
  if(/^(fiesta|golf|polo|clio|yaris|corsa|focus|sandero|c30|cooper|i20|i30|leon|fabia)/.test(m))return 'hatch';
  if(/^(hilux|ranger|f150|amarok|navara|ram|l200)/.test(m))return 'pickup';
  if(/^(911|mustang|brz|tt|gr86|supra|camaro)/.test(m))return 'coupe';
  return 'sedan'
 }
 function readProfile(c){
  for(const id of ['cc','hp'])if(!$(id).validity.valid){
   $('moreCar').open=true;$(id).reportValidity();return false
  }
  for(const id of fields){
   const value=$(id).value.trim();
   if(value)c[id]=value;else delete c[id]
  }
  if($('paint').value!==base||$('paint').dataset.chosen)c.paint=color($('paint').value);
  else delete c.paint;
  const old=data.car;
  if(old&&[old.make,old.model,old.year].join('|').toLowerCase()!==[c.make,c.model,c.year].join('|').toLowerCase())delete data.kit;
  return true
 }
 function edit(c){
  for(const id of fields)$(id).value=str(c[id],40);
  $('paint').value=color(c.paint);
  $('paint').dataset.chosen=c.paint?'1':'';
  $('moreCar').open=false;
  profilePreview()
 }
 function profilePreview(){
  const c={model:$('model').value,year:$('year').value,bodyType:$('bodyType').value,paint:$('paint').value};
  scene('profileScene',c,{})
 }
 for(const id of ['model','year','bodyType','paint'])$(id).addEventListener('input',()=>{
  if(id==='paint')$('paint').dataset.chosen='1';
  if($('moreCar').open)profilePreview()
 });
 $('moreCar').addEventListener('toggle',()=>{if($('moreCar').open)profilePreview()});
 for(const b of document.querySelectorAll('.dismiss'))b.onclick=()=>b.closest('dialog').close();
 function shade(hex,k){
  return '#'+hex.slice(1).match(/../g).map(pair=>{
   const channel=parseInt(pair,16);
   return Math.round(channel+Math.abs(k)*((k>0?255:0)-channel)).toString(16).padStart(2,'0')
  }).join('')
 }
 // Conturul plafonului, al geamurilor și reperele pentru bare.
 const roof={
  suv:['M48 143 59 104 89 53Q105 43 159 42L350 42Q399 43 428 63L510 117','M86 113 108 60Q113 54 146 54H350Q391 54 421 73L486 116Z',48,120],
  wagon:['M41 145 50 113 96 67Q120 58 169 58L350 58Q395 59 424 78L512 127','M77 119 111 74Q120 70 160 70H355Q389 70 418 85L484 124Z',64,122],
  sedan:['M46 145 59 122 121 113 207 73Q223 65 270 65H348Q393 65 424 83L507 124','M147 116 218 81Q236 76 274 76H348Q386 76 419 92L480 123Z',71,210],
  hatch:['M78 144 88 100 124 56Q154 51 212 51L350 51Q393 51 425 74L506 121','M112 115 143 68Q145 63 206 63H344Q391 63 418 83L480 121Z',57,163],
  coupe:['M49 147 60 126 116 116 225 82Q265 70 305 70H336Q375 70 411 88L499 131','M141 118 226 92Q261 80 310 80H332Q369 80 403 96L470 128Z',76,246],
  pickup:['M32 147 38 116 199 116 202 50Q212 42 261 42H353Q388 42 416 64L492 117','M219 111 220 58Q227 54 276 54H351Q384 54 407 74L469 115Z',48,230]
 };
 function scene(id,c,kit){
  const t=type(c),[line,glass,h,r]=roof[t],tall=t==='suv'||t==='pickup',sweep=t==='coupe';
  const recent=+c.year>=2016,metal=color(kit.tint,color(c.paint)),a=shade(metal,-.58),d=shade(metal,.55);
  const x=t==='hatch'?181:162,front=561,R=tall?57:51;
  const cabin=t==='pickup'?207:t==='hatch'?100:sweep?197:199;
  const edge=t==='hatch'?78:t==='pickup'?32:46;
  const sill=sweep?218:215;
  const grad=(name,stops,attr='x2="0" y2="1"')=>`<linearGradient id="${id+name}" ${attr}>${stops.map(([offset,value])=>`<stop offset="${offset}%" stop-color="${value}"/>`).join('')}</linearGradient>`;
  const fill=name=>'url(#'+id+name+')';
  const spokes=kit.sport?16:recent?10:5,accent=kit.bronze?'#dca064':'#c6ccd1';
  const tire=`<circle r="53" fill="#060708" stroke="#18181c" stroke-width="5"/><circle r="50" fill="#16171a" stroke="#48494e" stroke-width=".8" stroke-dasharray="3 2"/>
    <circle r="43" fill="#050607" stroke="#29292c" stroke-width="2"/><circle r="39" fill="#121317" stroke="${fill('rim')}" stroke-width="3"/>
    <circle r="30" fill="#55565a" stroke="#84858a" stroke-width="1"/><circle r="26" fill="none" stroke="#1b1b20" stroke-width="2.5" stroke-dasharray="2 5"/>
    <path d="M22-17Q36-17 33 12L21 15Z" fill="${kit.sport?'#d04d32':'#27282a'}"/>
    ${Array.from({length:spokes},(_,i)=>`<path transform="rotate(${360*i/spokes})" fill="${fill('rim')}" stroke="#0f1215" stroke-width="1" d="${spokes>10?'M-3-7 -2-39 3-39 3-7Z':'M-6-4 -9-38 -3-39 0-22 5-39 9-37 5-5Z'}"/>`).join('')}
    <circle r="11" fill="${accent}" stroke="#292b2e" stroke-width="2"/><circle r="6" fill="#17181a" stroke="#606267"/>
    ${[0,72,144,216,288].map(i=>`<circle transform="rotate(${i})" cy="-8.5" r="1.5" fill="#36373c"/>`).join('')}`;
  const shape=`${line} Q602 123 646 144L667 160 669 175 678 184 675 208 655 217H625L620 ${sill}H${edge+23}L${edge-5} 202  ${edge-10} 176 ${edge} 166Z`;
  const wheelX=[x,front];
  const bars=kit.cargo||kit.bars;
  const overview=`<svg viewBox="0 0 720 284" aria-hidden="true"><defs>
    ${grad('paint',[[0,d],[6,metal],[22,a],[39,metal],[48,shade(metal,.35)],[50,d],[52,metal],[65,shade(metal,-.32)],[80,metal],[88,shade(metal,.18)],[92,a],[100,'#111215']])}
    ${grad('glass',[[0,'#1c212b'],[33,'#46525f'],[40,'#303a47'],[42,'#171c24'],[76,'#0e1117'],[100,'#353e47']],'x1="0" x2=".8" y2="1"')}
    ${grad('rim',[[0,'#fdfbf4'],[32,accent],[43,'#676668'],[58,'#343639'],[75,accent],[100,'#67696c']],'x1=".2" x2=".6" y2="1"')}
    <radialGradient id="${id}shade"><stop stop-color="#000"/><stop offset=".7" stop-color="#050506" stop-opacity=".85"/><stop offset="1" stop-opacity="0"/></radialGradient>
    <pattern id="${id}carbon" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 0H6V6H0Z" fill="#15171b"/><path d="M0 4 4 0M3 6 6 3" stroke="#42464b" stroke-width="2"/></pattern>
    <clipPath id="${id}outline"><path d="${shape}"/></clipPath>
    <clipPath id="${id}windows"><path d="${glass}"/></clipPath>
   </defs>
   <ellipse cx="360" cy="252" rx="353" ry="25" fill="${fill('shade')}"/>
   <g transform="translate(0 ${tall?0:6})">
   <path d="${shape}" fill="${fill('paint')}" stroke="${shade(metal,.12)}" stroke-width="1.3"/>
   <g clip-path="${fill('outline')}">
    <path d="M0 0H529V126L451 122 104 116 0 92Z" fill="${kit.noir?'#101115':'transparent'}"/>
    <path d="${line}" fill="none" stroke="#fff" stroke-opacity=".46" stroke-width="4"/>
    <path d="M${edge} 138Q264 120 657 149L617 155Q302 134 107 147Z" fill="#fff" opacity=".23"/>
    <path d="M93 159Q319 144 663 155L489 167 372 176 288 182Z" opacity=".1"/>
    <path d="M98 189Q294 202 537 180L463 194 263 198Z" fill="#fff" opacity=".24"/>
    ${kit.carbon?`<path d="M488 114 690 133 665 147 512 131ZM${edge-10} 90h24v88h-24Z" fill="${fill('carbon')}"/>`:''}
    <path d="M494 128Q563 125 640 144L518 132Z" fill="#fff" opacity=".6"/>
    <path d="M0 191 119 202 522 202 685 194V238H0Z" fill="#131418"/>
    <path d="M${x+59} 207H498L488 211H${x+72}Z" fill="${kit.sport?accent:'#666a6f'}"/>
    <path d="M213 115Q206 121 211 148L236 199H472Q493 168 479 123M${sweep?275:313} 118  ${sweep?280:319} 200" stroke="#1b1617" opacity=".73" stroke-width="1.8" fill="none"/>
    <path d="M${edge} 122  ${edge+42} 125  ${edge+53} 145  ${edge} 147Z" fill="#840e13"/>
    <path d="M${edge} 126h38l5 8h-43" fill="#ff4236"/>
    <path d="M${edge} 137h36" stroke="#ffb6a1" stroke-width="3"/>
    <path d="M596 145Q629 140 655 146L670 164H631Z" fill="#202630" stroke="#090a0d" stroke-width="2"/>
    <path d="${recent?'M604 148 651 150 664 161H630Z':'M611 148Q633 144 649 149L661 160H633Z'}" fill="#b1c6d9"/>
    <path d="M607 148 649 151 659 159" stroke="white" fill="none" stroke-width="3"/>
    <path d="M642 174 668 171 675 183 645 186Z" fill="#090b0e"/><path d="M649 177h15" stroke="#d7dded" stroke-width="2"/>
    <path d="M41 191H84" stroke="#b62921" stroke-width="5"/>
    ${wheelX.map(pos=>`<circle cx="${pos}" cy="199" r="${R+10}" fill="#101114" stroke="${a}" stroke-width="2"/><circle cx="${pos}" cy="199" r="${R+5}" fill="#050509" stroke="#27292d" stroke-width="3"/>`).join('')}
   </g>
   <path d="${glass}" fill="${fill('glass')}" stroke="${kit.noir?'#06080b':'#c3c4c6'}" stroke-width="3" stroke-linejoin="round"/>
   <g clip-path="${fill('windows')}">
    <path d="M269 25h75l-135 110h-37Zm92 3h7L248 132h-14Z" fill="#fbfcff" opacity=".065"/>
    <path d="M${sweep?292:336} 39  ${sweep?267:310} 127" stroke="#090b0f" stroke-width="16"/>
    <path d="M${sweep?300:344} 39  ${sweep?275:318} 127" stroke="#737781" stroke-width="1.7"/>
    ${!sweep&&t!=='pickup'?`<path d="M${cabin+22} 45  ${cabin} 120" stroke="#101115" stroke-width="10"/>`:''}
   </g>
   <path d="M452 117 470 126 475 119 456 107Z" fill="#090d11"/><path d="M431 111Q433 97 453 102L465 113 461 119H439Z" fill="${kit.noir?'#24262b':metal}" stroke="#171819" stroke-width="2"/><path d="M436 110H459" stroke="#edeae6" stroke-width="2"/>
   ${(sweep?[309]:[254,355]).map(px=>`<rect x="${px}" y="138" width="31" height="7" rx="3" fill="${a}"/><rect x="${px}" y="138" width="28" height="4" rx="2" fill="${kit.noir?'#161719':d}"/>`).join('')}
   ${bars?`<path d="M${r+7} ${h-5}v-10H365v10" fill="none" stroke="#1f232a" stroke-width="6"/><path d="M${r+7} ${h-16}H365" stroke="#bbbec1" stroke-width="2"/>`:''}
   ${kit.cargo?`<g transform="translate(0 ${h-16})"><path d="M${r-32} -13Q${r-25} -33 308 -29Q383 -26 425 -8L411 -1H${r-16}Z" fill="${fill('glass')}" stroke="#101317" stroke-width="2"/><path d="M${r-19} -12 406 -7" stroke="#a2aab5" stroke-width="2"/></g>`:''}
   ${wheelX.map(pos=>`<g transform="translate(${pos} 199) scale(${R/56})">${tire}</g>`).join('')}
   </g></svg>`;
  const el=$(id);
  el.setAttribute('role','img');
  el.setAttribute('aria-label','Simulare '+styles[t]+', culoare '+metal+catalog.filter(k=>kit[k.id]).map(k=>', '+k.name).join(''));
  el.innerHTML=overview
 }

 const catalog=[
  {id:'sport',name:'Sport',text:'Jante multispită și praguri satinate',ref:'OZ Superturismo GT',url:'https://www.ozracing.com/alloy-wheels/oz-racing/sport/superturismo-gt'},
  {id:'bars',name:'Touring',text:'Bare transversale',ref:'Thule WingBar Evo',url:'https://www.thule.com/en-ro/roof-rack/car-roof-racks/thule-wingbar-evo-_-711xxx'},
  {id:'cargo',name:'Expediție',text:'Cutie de plafon și bare',ref:'Thule Motion 3 M',url:'https://www.thule.com/en-ro/cargo-carrier/car-top-carrier/thule-motion-3-m-_-639200'},
  {id:'noir',name:'Noir',text:'Plafon, oglinzi și mânere negre',wins:1},
  {id:'bronze',name:'Bronz',text:'Finisaj bronz pentru jante',wins:2},
  {id:'carbon',name:'Carbon',text:'Hayon și capotă cu textură de carbon',wins:3}
 ];
 const prizes=catalog.filter(k=>k.wins);
 const game=()=>data.game&&typeof data.game==='object'&&!Array.isArray(data.game)?data.game:{};
 const victories=()=>Number(intStr(game().wins,0,999999)||0);
 const score=()=>Number(data.xp)||0;
 function current(){
  const o=data.kit||{},k={};
  if(o.tint)k.tint=color(o.tint,color(data.car?.paint));
  for(const item of catalog)if(o[item.id]===true&&!(item.wins>victories()))k[item.id]=true;
  if(k.cargo)k.bars=true;
  return k
 }
 function refresh(){
  $('garageXP').textContent=score()+' XP';
  $('gameTease').textContent=victories()?'Victorii · '+victories():'Recompense';
  if(data.car)scene('garageScene',data.car,current());
  window.BingoPhoto?.refresh()
 }
 let draft,carKey;
 const identity=()=>JSON.stringify([data.car?.make,data.car?.model,data.car?.year]);
 function display(){
  scene('studioScene',data.car,draft);
  $('tint').value=color(draft.tint,color(data.car.paint));
  for(const b of $('finishes').children)b.setAttribute('aria-pressed',String(b.value===$('tint').value));
  for(const item of catalog){
   const b=$('kit_'+item.id);
   b.setAttribute('aria-pressed',String(Boolean(draft[item.id])));
   b.querySelector('small').textContent=b.disabled?item.wins+' '+(item.wins===1?'victorie':'victorii'):draft[item.id]?'Activ':'Adaugă'
  }
 }
 for(const [name,hex] of [['Cupru',base],['Argintiu','#b8bec8'],['Negru','#26262b'],['Roșu','#b22e35'],['Albastru','#345780'],['Verde','#2f6553']]){
  const b=document.createElement('button');b.value=hex;b.setAttribute('aria-label',name);
  b.innerHTML=`<svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="17" fill="${hex}" stroke="#909294"/><path d="M5 21a16 16 0 0 1 32 0Z" fill="#ffffff38"/></svg>`;
  b.onclick=()=>{draft.tint=hex;display()};$('finishes').append(b)
 }
 function studio(resume=false){
  if(!resume||identity()!==carKey)draft=current();
  carKey=identity();
  const c=data.car;
  $('studioNote').textContent='';
  $('studioType').textContent=styles[type(c)];
  $('studioModel').textContent=[c.make,c.model,c.year].join(' ');
  $('kitList').replaceChildren();
  for(const k of catalog){
   const row=document.createElement('div'),b=document.createElement('button');
   b.className='kit';b.id='kit_'+k.id;b.disabled=k.wins>victories();
   b.innerHTML=`<span>${k.name}<span>${k.text}</span></span><small></small>`;
   b.onclick=()=>{
    draft[k.id]=!draft[k.id];
    if(k.id==='bars'&&!draft.bars)draft.cargo=false;
    if(draft.cargo)draft.bars=true;
    display()
   };
   row.append(b);
   if(k.ref){
    const link=document.createElement('a');
    link.href=k.url;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent='Catalog · '+k.ref+' ›';row.append(link)
   }
   $('kitList').append(row)
  }
  display();$('studio').showModal();$('studio').scrollTop=0
 }
 $('openStudio').onclick=()=>studio();
 $('tint').oninput=e=>{draft.tint=e.target.value;display()};
 $('factory').onclick=()=>{draft={};display()};
 $('saveKit').onclick=()=>{
  if(carKey!==identity()){studio();$('studioNote').textContent='Profil schimbat. Verifică noua configurație.';return}
  data.kit={...draft};refresh();
  if(persist()){window.BingoWeek.mark('design');$('studio').close()}
  else $('studioNote').textContent='Modificarea este vizibilă doar în această sesiune.'
 };
 const symbols=[
  ['Roată','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 6v12M6 12h12'],
  ['Baterie','M2 7h20v13H2ZM5 4h3m8 0h3M5 13h4m-2-2v4m8-2h4'],
  ['Cheie','M4 20a3 3 0 0 1 0-4l8-8A6 6 0 0 1 19 2l-4 4 3 3 4-4a6 6 0 0 1-7 7l-8 8a3 3 0 0 1-3 0Z'],
  ['Pompă','M3 21V4h11v17M1 21h15M6 7h5v4H6Zm8 6q4 0 4 3t3 0V8l-4-4'],
  ['Ulei','M2 9h11l4 4 4-5 2 2-6 7H6ZM6 5h6M9 5v4M2 9v5h3'],
  ['Volan','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 11Q12 7 22 11M2 13q9-1 9 9m2 0q1-10 9-9M11 12h2'],
  ['Far','M14 5q16 7 0 14H9Q6 12 9 5ZM2 9l4-2m-5 7 4-2m-3 7 4-2'],
  ['Vitezometru','M4 18a10 10 0 1 1 16 0H4ZM12 15l5-6M5 12h2m5-7v2']
 ];
 const rewards={4:25,6:40,8:60};
 let first=null,found=0,moves=0,lock=false,turnTimer=null,n=4,resume=false;
 function stats(){
  const best=intStr(game()['best'+n],n,10000);
  $('record').textContent='Record · '+(best||'–');
  $('moves').textContent=found+'/'+n+' perechi · '+moves+' mutări';
  const next=prizes.find(k=>victories()<k.wins);
  $('nextPrize').textContent='Victorii · '+victories()+'   /   '+score()+' XP. '+(next?'Câștigă încă o rundă pentru pachetul '+next.name+'.':'Ai toate pachetele. Încearcă să îți îmbunătățești recordul.')
 }
 function finish(){
  lock=true;
  const before=victories(),key='best'+n;
  data.game={...game(),wins:Math.min(999999,before+1),[key]:Math.min(Number(intStr(game()[key],n,10000))||moves,moves)};
  const prize=window.BingoWeek.finish(n,moves,rewards[n]);
  const saved=persist(),gift=prizes.find(k=>k.wins===before+1);
  $('result').textContent='Ai câștigat '+prize.points+' XP! '+prize.message+(gift?'Ai deblocat pachetul '+gift.name+'. ':'')+(saved?'':'Progresul rămâne doar în această sesiune.');
  $('newRound').textContent='Joacă iar';
  render();stats()
 }
 function round(){
  clearTimeout(turnTimer);first=null;found=0;moves=0;lock=false;
  n=Number($('difficulty').value);
  window.BingoWeek.begin(n);
  const deck=Array.from({length:2*n},(_,i)=>i%n);
  for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  $('board').replaceChildren();
  $('result').textContent='';$('newRound').textContent='Reia jocul';
  stats();
  deck.forEach((face,i)=>{
   const b=document.createElement('button');
   const cover=()=>{b.textContent='?';b.setAttribute('aria-label','Cartea '+(i+1));b.className='back'};
   cover();
   b.onclick=()=>{
    if(lock||b.disabled||first?.b===b)return;
    const [label,path]=symbols[face];
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    b.setAttribute('aria-label',label);b.className='front';
    window.BingoWeek.flip(i,face,first?.face);
    if(!first){first={b,face,cover};return}
    moves++;
    if(first.face===face){
     first.b.disabled=b.disabled=true;first=null;found++;stats();
     if(found===n)finish()
    }else{
     lock=true;stats();
     turnTimer=setTimeout(()=>{first.cover();cover();first=null;lock=false},800)
    }
   };
   $('board').append(b)
  })
 }
 function play(fromStudio){
  resume=fromStudio;
  round();$('game').showModal();$('game').scrollTop=0
 }
 $('openGame').onclick=()=>play(false);
 $('earn').onclick=()=>play(true);
 $('difficulty').onchange=round;
 $('newRound').onclick=round;
 $('game').addEventListener('close',()=>{window.BingoWeek.end();clearTimeout(turnTimer);if(resume&&$('studio').open)studio(true)});
 $('tune').onclick=()=>{$('game').close();if(!resume)studio()};
 refresh();
 return {edit,readProfile,refresh}
})();
// O singură fotografie pe dispozitiv. Fișierul nu intră în profil, export sau Club.
(()=>{
 let db,record,selected='',run=0;
 const model=()=>JSON.stringify([data.car?.make,data.car?.model,data.car?.year]);
 const hint=t=>{$('photoStatus').textContent=t};
 function openDB(){
  if(!db)db=new Promise((resolve,reject)=>{
   const req=indexedDB.open('bingo-garage',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('pictures');
   req.onerror=req.onblocked=()=>reject(Error());
   req.onsuccess=()=>resolve(req.result)
  });
  return db
 }
 async function stored(action,value){
  const database=await openDB();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('pictures',action==='get'?'readonly':'readwrite'),store=tx.objectStore('pictures');
   const request=action==='put'?store.put(value,'car'):store[action]('car');
   tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(Error())
  })
 }
 function showPhoto(on){
  const available=record?.model===model();
  $('photoSwitch').hidden=!available;
  $('deletePhoto').hidden=!record;
  $('photoView').hidden=!(on&&available);
  $('garageScene').hidden=on&&available;
  $('photoSwitch').textContent=on?'Vezi simularea':'Vezi fotografia';
 }
 async function draw(){
  const id=++run;
  if(!data.car)return;
  selected=model();showPhoto(false);
  if(!record||record.model!==selected)return;
  const bitmap=await createImageBitmap(record.file);
  if(id===run){
   const canvas=$('photoView'),scale=Math.min(1,1200/bitmap.width,800/bitmap.height);
   canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);showPhoto(true)
  }
  bitmap.close()
 }
 $('photoFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>12*1024*1024)return hint('Alege JPG, PNG sau WebP de cel mult 12 MB.');
  if(record&&!confirm('Înlocuiești fotografia păstrată pe acest dispozitiv?'))return;
  try{
   const next={model:model(),file},b=await createImageBitmap(file);b.close();
   await stored('put',next);record=next;await draw();hint('Fotografia a fost salvată în Garaj.')
  }catch{hint('Fotografia nu a putut fi stocată în acest browser.')}
 };
 $('photoSwitch').onclick=()=>showPhoto($('photoView').hidden);
 $('deletePhoto').onclick=async()=>{
  if(!confirm('Elimini fotografia din BINGO?'))return;
  try{await stored('delete');record=null;run++;$('photoView').width=0;showPhoto(false);hint('Fotografie eliminată.')}
  catch{hint('Ștergerea fotografiei nu a reușit.')}
 };
 $('saveKit').addEventListener('click',()=>showPhoto(false));
 window.BingoPhoto={refresh:()=>{if(selected!==model())draw().catch(()=>showPhoto(false))}};
 stored('get').then(r=>{record=r;return draw()}).catch(()=>showPhoto(false))
})();

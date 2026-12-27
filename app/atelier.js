// Catalog local pentru profilul mașinii. Nicio cerere externă la simpla deschidere a garajului.
window.Atelier=(()=>{
 const fields=['bodyType','color','generation','colorCode','engine','cc','hp','drive','fuel','gear','trim'];
 const upper=value=>str(value,240).toLocaleUpperCase('ro-RO');
 const key=value=>upper(value).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}0-9]+/gu,' ').trim();
 const compact=v=>key(v).replaceAll(' ','');
 const shades=[
  ['NEGRU','BLACK','NEAGRA','SCHWARZ'],['ALB','WHITE','ALBA','WEISS'],['GRI','GREY','GRAY','GRAU'],
  ['ARGINTIU','SILVER','ARGINTIE','SILBER'],['ALBASTRU','BLUE','ALBASTRA','BLAU'],['ROȘU','RED','ROSIE','ROT'],
  ['BRONZ','BRONZE'],['VERDE','GREEN','GRUN'],['BEJ','BEIGE'],['MARO','BROWN'],['GALBEN','YELLOW','GALBENA']
 ];
 const bodyNames={wagon:'VARIANT BREAK',sedan:'SEDAN',suv:'SUV',coupe:'COUPE',pickup:'PICKUP',hatch:'HATCHBACK'};
 for(const id of ['make','model','generation','color','colorCode','trim','engine','vin']){
  const input=$(id);
  input.autocapitalize='characters';
  input.addEventListener('input',()=>{
   const a=input.selectionStart,b=input.selectionEnd;
   if(!input.value)return;
   input.value=input.value.toLocaleUpperCase('ro-RO').slice(0,input.maxLength>0?input.maxLength:80);
   if(a!==null)input.setSelectionRange(a,b)
  })
 }
 function readProfile(c){
  for(const id of ['cc','hp'])if(!$(id).validity.valid){
   $('moreCar').open=true;$(id).reportValidity();return false
  }
  c.make=upper(c.make);c.model=upper(c.model);
  for(const id of fields){
   const el=$(id),value=el.tagName==='SELECT'?el.value:upper(el.value);
   if(value)c[id]=value;else delete c[id]
  }
  if($('onlinePhoto').checked)delete c.disableSearch;else c.disableSearch=true;
  return true
 }
 function edit(c){
  for(const id of ['make','model',...fields]){
   const el=$(id);el.value=el.tagName==='SELECT'?str(c[id],40):upper(c[id])
  }
  $('onlinePhoto').checked=!c.disableSearch;$('moreCar').open=false
 }
 for(const b of document.querySelectorAll('.dismiss'))b.onclick=()=>b.closest('dialog').close();
 $('openStudio').onclick=()=>{$('photoStatus').textContent='';$('studio').showModal()};
 function describe(c){
  let make=upper(c.make),model=upper(c.model),generation=upper(c.generation),body=Object.hasOwn(bodyNames,c.bodyType)?c.bodyType:'';
  const year=c.year,shade=upper(c.color),colors=shades.find(group=>group.some(x=>key(shade).split(' ').includes(key(x))))||[shade,shade];
  let series='';
  if(['VW','VOLKSWAGEN'].includes(compact(make))&&/^PASSAT(?:\b|B\d)/.test(model)){
   make='VOLKSWAGEN';
   if(!body&&/VARIANT|BREAK|WAGON/.test(model))body='wagon';
   const raw=compact(generation)||(compact(model).match(/B\d(?:5)?/)||[])[0]||'';
   generation=raw.replace(/^([789])$/,'B$1')||(year>=2024?'B9':year>=2015?'B8':year>=2011?'B7':'');
   if(['B7','B8','B9'].includes(generation)&&!(/ALLTRACK|CC\b|GTE\b/.test(model)))series='PASSAT '+generation
  }else if(compact(make)==='VOLVO'&&/^XC60/.test(compact(model))){
   const explicit=compact(generation)||compact(model).slice(4).match(/^(II|I|2|1)\b/)?.[0]||'';
   const second=explicit?/^(II|2|SPA)$/.test(explicit):year>=2018;
   if(!explicit||/^(I|1|II|2|SPA|Y20|IFL|1FL)$/.test(explicit)){
    generation=second?'II':'I';
    if(year>=2008)series='XC60 '+generation+(!second&&(year>=2014||explicit.endsWith('FL'))?' FL':'')
   }
  }
  const car=[make,model,(generation&&!compact(model).endsWith(compact(generation)))?generation:'',year,body?bodyNames[body]:'',shade].filter(Boolean).join(' ');
  return {make,model,year,generation,series,colors,body,car}
 }
 function match(d){
  return window.BingoCatalog.find(x=>x.model===d.series&&(!d.body||x.body===d.body)&&(!d.colors[0]||x.color===d.colors[0]))
 }
 const photo=$('catalogPhoto'),caption=$('photoCaption'),credit=$('credit');
 let active='',controller,current,blobURL;
 function link(href,label){
  const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 const unavailable='Nu am găsit o fotografie potrivită. Alege una din galerie sau deschide Google Imagini.';
 function display(item,message=unavailable){
  if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}
  current=item;credit.replaceChildren();caption.textContent=message;
  photo.hidden=true;photo.removeAttribute('src');photo.alt='';
  if(!item)return;
  photo.alt=[item.model,item.color].filter(Boolean).join(' · ');
  credit.append(link(item.source,item.by), ' · ',link(item.terms,item.license));
  photo.onload=()=>{if(current===item)photo.hidden=false};
  photo.onerror=()=>{if(current===item)display(null,'Fotografia nu s-a încărcat. Verifică internetul sau folosește galeria.')};
  photo.src=item.file?(blobURL=URL.createObjectURL(item.file)):item.src
 }
 function local(d){
  const item=match(d);
  if(!item)return display(null,unavailable);
  display(item,'Foto de referință · '+item.model+' · '+item.color+' · '+({wagon:'BREAK',sedan:'SEDAN',suv:'SUV'})[item.body])
 }
 function refresh(){
  if(!data.car){active='';controller?.abort();return}
  const d=describe(data.car),id=JSON.stringify(d);
  if(active!==id){
   controller?.abort();controller=null;active=id;local(d);
   if(!current)restore(id);
   $('googlePhoto').href='https://www.google.com/search?tbm=isch&q='+encodeURIComponent(d.car+' mașină exterior fundal alb garaj')
  }
  window.BingoPhoto?.refresh()
 }
 // Se acceptă numai fotografii de pe serverele Wikimedia și licențe cu atribuire clară.
 function candidate(entry,d){
  const file=String(entry.title||'').replace(/^File:/,''),name=key(file),info=entry.imageinfo?.[0],meta=info?.extmetadata;
  if(!info||!meta||!/\.(jpe?g|png|webp)$/i.test(file)||!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(info.thumburl))return;
  if(/\b(INTERIOR|ENGINE|WHEEL|LIGHT|LOGO|DASHBOARD|COCKPIT|MOTOR|BADGE|DRAWING|DIAGRAM|RENDER|TOY|CRASH)\b/.test(name))return;
  const has=q=>(' '+name+' ').includes(' '+key(q)+' ');
  if(!(has(d.make)||(d.make==='VOLKSWAGEN'&&has('VW')))||!has(d.model))return;
  if(d.generation&&!has(d.generation))return;
  if(!d.generation&&d.year&&!has(d.year))return;
  if(d.colors[0]&&!d.colors.some(has))return;
  if(d.body==='sedan'&&/\b(WAGON|ESTATE|VARIANT|BREAK|COMBI|MCV)\b/.test(name))return;
  if(d.body==='wagon'&&!/\b(WAGON|ESTATE|VARIANT|BREAK|COMBI|MCV|TOURING)\b/.test(name))return;
  const license=str(meta.LicenseShortName?.value,42);
  if(!/^(CC BY(-SA)? \d\.\d( [a-z]+)?|CC0|Public domain)$/i.test(license))return;
  const source='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_'));
  const terms=str(meta.LicenseUrl?.value,160).replace(/^(https?:)?\/\//,'https://');
  const by=String(meta.Artist?.value||'').replace(/<[^>]*>/g,'').trim().slice(0,125);
  if(!by&&license.startsWith('CC BY'))return;
  return {model:file,by:by||'Wikimedia Commons',license,source,terms:/^https:\/\/creativecommons\.org\//.test(terms)?terms:source,
    src:info.thumburl.split('?utm_source=')[0],score:(has(d.year)?5:0)+(d.generation&&has(d.generation)?5:0)+(has('front')?2:0)+(info.width>info.height?1:0)}
 }
 // O singură miniatură memorată local. Nu este inclusă în export sau în conversații.
 async function restore(id){
  try{
   const row=await window.BingoPhoto?.catalog('get');
   if(active===id&&!current&&!controller&&row?.id===id&&row.file instanceof Blob&&row.file.type.startsWith('image/')&&
     /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(row.source)&&/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//.test(row.terms))
    display(row,'Sugestie Wikimedia · salvată pe dispozitiv')
  }catch{}
 }
 async function remember(item,id,ctl){
  try{
   const res=await fetch(item.src,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
   if(!res.ok||Number(res.headers.get('content-length'))>3e6)return;
   const file=await res.blob();
   if(!/^image\/(jpeg|webp|png)$/.test(file.type)||file.size>3e6||!file.size)return;
   if(active!==id||controller!==ctl)return;
   item.file=file;
   window.BingoPhoto?.catalog('put',{...item,id}).catch(()=>{})
  }catch{}
 }
 async function search(){
  if(!data.car)return;
  const d=describe(data.car),id=active;
  controller?.abort();
  if(!navigator.onLine){if(!current)display(null,'Ești offline. Poți alege o fotografie din galerie.');return}
  if(!d.make||!d.model)return;
  const ctl=new AbortController();controller=ctl;
  const timeout=setTimeout(()=>ctl.abort(),9000),base=[d.make,d.model].join(' ');
  if(!current)caption.textContent='Caut fotografia pe Wikimedia Commons…';
  let found,failed=false;
  try{
   const title=s=>'intitle:"'+key(s)+'"';
   const terms=[base,d.generation,d.colors[1]].filter(Boolean).map(title);
   const full=[...terms,title(d.year)].join(' ');
   const alternative=d.generation?terms.join(' '):[title(base),title(d.year)].join(' ');
   for(const query of new Set([full,alternative])){
    const qs=new URLSearchParams({action:'query',generator:'search',gsrsearch:query,gsrnamespace:'6',gsrlimit:'18',prop:'imageinfo',iiprop:'url|extmetadata|size',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl',iiurlwidth:'960',format:'json',origin:'*'});
    const r=await fetch('https://commons.wikimedia.org/w/api.php?'+qs,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    if(!r.ok)throw Error();
    const result=await r.json();if(result.error)throw Error();
    const hits=Object.values(result.query?.pages||{}).map(e=>candidate(e,d)).filter(Boolean);
    found=hits.sort((a,b)=>b.score-a.score)[0];
    if(found){await remember(found,id,ctl);break}
   }
  }catch{failed=true}finally{clearTimeout(timeout)}
  if(id!==active||controller!==ctl)return;
  if(found)display(found,'Sugestie Wikimedia · verifică anul, caroseria și nuanța.');
  else if(!current)display(null,failed?'Căutarea nu a răspuns. Încearcă Google Imagini sau galeria.':unavailable);
  else caption.textContent='Am păstrat fotografia din catalog. Nu am găsit o altă potrivire.'
 }
 function afterSave(){
  if(data.car.disableSearch){controller?.abort();controller=null;local(describe(data.car));if(!current)restore(active);return}
  if(!current&&$('photoView').hidden)search()
 }
 $('retryPhoto').onclick=()=>{$('studio').close();if(!$('photoView').hidden)$('photoSwitch').click();search()};
 return {edit,readProfile,refresh,afterSave}
})();

// Fotografie separată pe vehicul, doar în baza locală. Fișierul nu intră în profil, export sau Club.
(()=>{
 let db,record,selected='',run=0;
 const model=(c=data.car||{})=>{
  return 'garaj:'+JSON.stringify([vehicleKey(c),c.vin||'',c.generation||'',c.bodyType||'',c.color||'',c.colorCode||''])
 };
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
 async function stored(action,value,key='car'){
  const database=await openDB();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('pictures',action==='get'?'readonly':'readwrite'),store=tx.objectStore('pictures');
   const request=action==='put'||action==='add'?store[action](value,key):store[action](key);
   tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(Error())
  })
 }
 function showPhoto(on){
  const available=!!record&&record.model===model();
  $('photoSwitch').hidden=!available;
  $('deletePhoto').hidden=!record;
  $('photoView').hidden=!(on&&available);
  $('garageScene').hidden=on&&available;
  $('photoSwitch').textContent=on?'Vezi catalogul':'Vezi fotografia';
 }
 async function draw(){
  const id=++run;
  if(!data.car)return;
  const key=selected=model();record=null;showPhoto(false);$('recoverPicture').hidden=true;
  const [saved,legacy]=await Promise.all([stored('get',null,key),stored('get')]);
  if(id!==run||model()!==key)return;
  $('recoverPicture').hidden=!!saved||!legacy||previousKey(legacy.model)!==vehicleKey();
  record=saved;
  if(!record||record.model!==key)return;
  const bitmap=await createImageBitmap(record.file);
  if(id===run){
   const canvas=$('photoView'),scale=Math.min(1,1200/bitmap.width,800/bitmap.height);
   canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);showPhoto(true)
  }
  bitmap.close()
 }
 async function save(file,profile=false){
  const key=model(),info=t=>{if(key===model())profile?$('savedImage').textContent=t:hint(t)};
  if(!['image/jpeg','image/webp','image/png','image/heic','image/heif'].includes(file.type)||file.size>32*1024*1024)return info('Alege o fotografie JPG, PNG sau WebP de cel mult 32 MB.');
  try{
   const next={model:key,file},bitmap=await createImageBitmap(file);bitmap.close();
   if(await stored('get',null,key)&&!confirm('Înlocuiești fotografia acestei mașini?'))return;
   if(key!==model())return;
   await stored('put',next,key);if(key!==model())return;
   await draw();info(profile?'':'Fotografia a fost salvată în Garaj.');return true
  }catch{info('Mașina rămâne în profil. Nu am putut salva fotografia. Încearcă un JPG sau un PNG mai mic.')}
 }
 $('takeCarPhoto').onchange=$('photoFile').onchange=e=>{
  const file=e.target.files[0];e.target.value='';if(file)save(file)
 };
 $('recoverPicture').onclick=async()=>{
  try{
   const old=await stored('get');
   if(!old||previousKey(old.model)!==vehicleKey())return;
   if(confirm('Păstrezi fotografia veche pentru vehiculul curent?')&&await save(old.file))await stored('delete')
  }catch{hint('Recuperarea fotografiei nu a reușit.')}
 };
 $('photoSwitch').onclick=()=>showPhoto($('photoView').hidden);
 $('deletePhoto').onclick=async()=>{
  if(!confirm('Elimini fotografia din BINGO?'))return;
  const key=model();try{await stored('delete',null,key);if(model()!==key)return;record=null;run++;$('photoView').width=0;showPhoto(false);hint('Fotografie eliminată.')}
  catch{hint('Ștergerea fotografiei nu a reușit.')}
 };
 // O corecție de VIN nu mută și nu șterge imaginea de la cheia veche.
 async function recoverVin(previous){
  const to=model(),from=model(previous);
  try{
   const [old,now]=await Promise.all([stored('get',null,from),stored('get',null,to)]);
   if(!old||old.model!==from||now||to!==model())return;
   if(!confirm('Folosești și fotografia de dinainte de corectarea VIN-ului? Originalul rămâne salvat.'))return;
   await stored('add',{file:old.file,model:to},to);
   if(to===model())await draw()
  }catch{if(to===model())$('savedImage').textContent='Fotografia anterioară a rămas la seria inițială.'}
 }
 window.BingoPhoto={save,recoverVin,catalog:(action,value)=>stored(action,value,'catalog'),refresh:()=>{if(selected!==model())draw().catch(()=>showPhoto(false))}};

})();
window.Atelier.refresh();

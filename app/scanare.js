// Fotografiile și textul brut nu se salvează în profil sau în jurnal.
window.BingoScan=(()=>{
 let running,source,timeout,revision=0,scanGeneration,carTag;
 const tag=()=>vehicleKey();
 const list=()=>Array.isArray(data.receipts)?data.receipts.filter(r=>r&&typeof r==='object'):[];
 const displayDate=s=>dateStr(s)?s.split('-').reverse().join('.'):'';
 const status=t=>{$('scanStatus').textContent=t};
 const warn=t=>{$('reviewError').textContent=t};
 function stop(){
  revision++;clearTimeout(timeout);running?.terminate();running=null;
  if(source)URL.revokeObjectURL(source);source=null;
  $('scanFile').disabled=false
 }
 function reset(){
  stop();
  for(const id of ['scanText','scanFile','expiry','issued','job','meter','later','amount'])$(id).value='';
  $('review').classList.add('hidden');
  $('wasOil').checked=false;$('manualScan').open=false;
  status('');warn('')
 }
 for(const button of document.querySelectorAll('button.scan'))button.onclick=()=>{
  reset();scanGeneration=profileGeneration;carTag=tag();$('kind').value=button.closest('#docs')?'rca':'invoice';
  $('scanner').showModal();$('scanner').scrollTop=0
 };
 $('scanner').addEventListener('close',reset);
 function amount(v){
  const n=String(v).replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');
  return /^\d{1,8}(\.\d{1,2})?$/.test(n)?Number(n).toFixed(2):''
 }
 function extract(value){
  const t=value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const kind=/\brca\b|asigurare|polita/.test(t)?'rca':/factur|deviz|service/.test(t)?'invoice':$('kind').value;
  const dates=[];
  for(const m of t.matchAll(/\b(\d{1,2}|\d{4})[./-](\d{1,2})[./-](\d{4}|\d{1,2})\b/g)){
   let [,d,month,y]=m;if(d.length===4)[y,d]=[d,y];
   const iso=dateStr([y,month.padStart(2,'0'),d.padStart(2,'0')].join('-'));
   if(iso)dates.push({iso,before:t.slice(Math.max(0,m.index-55),m.index).split(/\d{4}\b/).pop()})
  }
  const expiry=dates.find(d=>/pana|expir|sfarsit|valabilitate.*la\s*$/.test(d.before)&&!/de la\s*$/.test(d.before));
  const later=dates.find(d=>/urmatoar|viitoare|scadenta revizi/.test(d.before));
  const issued=dates.find(d=>/emis|factur|data document/.test(d.before))||dates.find(d=>d!==later);
  const sum=t.match(/(?:total\s*(?:de plata|general|cu tva|factura)|prima de asigurare|prima totala|(?:^|\n)\s*total\b)[^\d\n]{0,20}(\d[\d. ,]*)(?:lei|ron|\n|$)/);
  const km=t.match(/(?:kilometraj|odometru|rulaj|km la bord|km\s*:)\D{0,8}(\d[\d. ]{0,10})/)||t.match(/\b(\d{1,3}(?:[. ]\d{3}){1,2}|\d{4,7})\s*km\b/);
  const job=/schimb(?:are)?(?: de)? ulei/.test(t)?'Schimb de ulei':/revizie/.test(t)?'Revizie':'';
  return {kind,expiry:expiry?.iso||'',issued:issued?.iso||'',later:later?.iso||'',amount:sum?amount(sum[1]):'',meter:km?intStr(km[1].replace(/\D/g,''),...LIM.km)||'':'',job}
 }
 function review(){
  const policy=$('kind').value==='rca';
  $('expiryRow').classList.toggle('hidden',!policy);
  $('invoiceRows').classList.toggle('hidden',policy);
  const lines=[];
  if(policy){
   if(data.rca)lines.push('RCA salvată până la '+displayDate(data.rca)+'.');
   const d=dateStr($('expiry').value);
   lines.push(d?stareDoc(d).t+'. Alertele se calculează începând cu 90 de zile înainte de expirare.':'Verifică data de sfârșit a poliței. Data emiterii poate fi diferită.')
  }else{
   if($('wasOil').checked){
    const meter=intStr($('meter').value,...LIM.km);
    if(data.oil)lines.push('Ultimul schimb salvat la '+km(data.oil)+'.');
    if(meter)lines.push('Următorul schimb estimat la '+km(Number(meter)+Number(data.interval||10000))+'.')
   }
   if(data.service)lines.push('Revizia salvată este pe '+displayDate(data.service)+'.');
   lines.push($('later').value?'Alertele se vor recalcula pentru noua dată.':'Lasă data reviziei liberă pentru a păstra termenul existent.')
  }
  $('scanPreview').textContent=lines.join(' ');warn('')
 }
 function analyze(){
  const parsed=extract($('scanText').value);
  for(const [key,value] of Object.entries(parsed))$(key).value=value;
  $('wasOil').checked=false;
  $('review').classList.remove('hidden');$('manualScan').open=false;
  review()
 }
 $('analyze').onclick=()=>{stop();analyze()};
 $('review').addEventListener('input',review);
 $('scanFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  reset();
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>12*1024*1024){
   status('Alege o imagine JPG, PNG sau WebP de cel mult 12 MB.');return
  }
  const id=revision;
  const fail=()=>{
   if(id!==revision)return;
   stop();status('Scanarea nu a reușit. Pe web, prima citire necesită internet. Poți lipi textul sau completa datele manual.');$('manualScan').open=true
  };
  $('scanFile').disabled=true;status('Citesc documentul pe dispozitiv…');
  timeout=setTimeout(fail,60000);
  try{
   const bmp=await createImageBitmap(file);
   if(id!==revision){bmp.close();return}
   const scale=Math.min(1.7,2100/Math.max(bmp.width,bmp.height));
   const can=document.createElement('canvas'),width=can.width=Math.round(bmp.width*scale),height=can.height=Math.round(bmp.height*scale);
   const context=can.getContext('2d',{alpha:false});
   context.fillStyle='white';context.fillRect(0,0,width,height);context.drawImage(bmp,0,0,width,height);bmp.close();
   const rgba=context.getImageData(0,0,width,height).data,pixels=new Uint8Array(width*height);
   for(let i=0;i<pixels.length;i++)pixels[i]=(rgba[4*i]*77+rgba[4*i+1]*150+rgba[4*i+2]*29)>>8;
   can.width=can.height=0;
   const inline=$('ocrSource');
   if(inline)source=URL.createObjectURL(new Blob([inline.textContent],{type:'text/javascript'}));
   running=new Worker(source||'ocr/engine.js');
   running.onerror=fail;
   running.onmessage=({data:r})=>{
    if(id!==revision)return;
    if(r.error){fail();return}
    stop();$('scanText').value=r.text.slice(0,16000);
    analyze();status(r.text.trim()?(r.quality<70?'Citire incertă. Verifică atent toate câmpurile.':'Verifică rezultatul pe documentul original.'):'Nu am detectat text. Încearcă o fotografie mai clară sau completează manual.')
   };
   running.postMessage({width,height,pixels},[pixels.buffer])
  }catch{fail()}
 };
 $('confirmScan').onclick=()=>{
  if(scanGeneration!==profileGeneration||tag()!==carTag)return warn('Profilul s-a schimbat. Redeschide scanarea.');
  const policy=$('kind').value==='rca',row={kind:$('kind').value,car:tag()};
  const changes={},total=$('amount').value.trim(),old=data;
  if(total){row.amount=amount(total);if(!row.amount)return warn('Verifică suma în lei.')}
  if(policy){
   row.date=dateStr($('expiry').value);
   if(!row.date)return warn('Completează data expirării poliței.');
   changes.rca=row.date
  }else{
   row.date=dateStr($('issued').value);row.job=str($('job').value,80)||'Factură de service';
   if(!row.date||zileRamase(row.date)>0)return warn('Verifică data facturii. Trebuie să fie cel târziu astăzi.');
   row.meter=intStr($('meter').value,...LIM.km);
   if(row.meter===null||$('meter').validity.badInput)return warn('Verifică kilometrajul de pe factură.');
   if($('wasOil').checked){
    if(!row.meter||Number(row.meter)>Number(data.car.km)||Number(row.meter)<Number(data.oil||0))return warn('Verifică valoarea de pe factură, ultimul schimb și kilometrajul actual în Revizii.');
    changes.oil=row.meter
   }
   if($('later').value){
    const d=dateStr($('later').value);
    if(!d||d<=row.date)return warn('Următoarea revizie trebuie să fie după data facturii.');
    changes.service=d
   }
  }
  if(list().some(x=>JSON.stringify({...x,car:previousKey(x.car)})===JSON.stringify(row)))return warn('Acest document este deja în istoric.');
  if(list().filter(r=>previousKey(r.car)===tag()).length>=100)return warn('Ai deja 100 de documente pentru această mașină. Exportă o copie și eliberează un loc.');
  if(Object.keys(changes).some(k=>data[k]&&data[k]!==changes[k])&&!confirm('Înlocuiești datele existente și recalculezi alertele?'))return;
  data={...data,...changes,receipts:[row,...list()]};
  const gained=policy?0:window.BingoWeek.invoice(row,$('wasOil').checked,old);
  if(!persist()){data=old;return warn('Salvarea nu a reușit. Datele anterioare au fost păstrate.')}
  render();$('scanner').close();tab(policy?'docs':'maintenance');
  for(const el of document.querySelectorAll('.receiptStatus'))el.textContent='';
  $(policy?'docs':'maintenance').querySelector('.receiptStatus').textContent='Salvat. '+(Object.keys(changes).length?'Alertele au fost recalculate.':'Termenele anterioare au fost păstrate.')+(policy?'':gained?' Jurnal · +'+gained+' XP.':' Nu s-au adăugat puncte. Verifică jurnalul și kilometrajul.')
 };
 function refresh(){
  const box=$('receipts');box.replaceChildren();
  list().forEach(r=>{
   if(previousKey(r.car)!==tag())return;
   const card=document.createElement('div'),b=document.createElement('button'),p=document.createElement('p');
   card.className='entry';p.textContent=[r.kind==='rca'?'RCA · expirare':str(r.job,80),displayDate(str(r.date,10)),r.meter?km(r.meter):'',r.amount?str(r.amount,16)+' lei':''].filter(Boolean).join(' · ');
   b.className='link';b.textContent='Șterge';
   b.onclick=()=>{
    if(!confirm('Elimini această înregistrare din istoric? Termenele salvate rămân neschimbate.'))return;
    if(previousKey(r.car)!==tag()||!list().includes(r))return;
    const next={...data,receipts:list().filter(x=>x!==r)};
    if(persist(next)){data=next;refresh()}
   };
   card.append(p,b);box.append(card)
  });
  if(!box.children.length)box.textContent='Aici apar facturile și polițele pe care le confirmi.'
 }
 refresh();return {refresh,extract}
})();

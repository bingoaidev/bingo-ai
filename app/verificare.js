// Verificări manuale. Testele locale folosesc numai chei temporare proprii.
(() => {
 const panel=$('deviceCheck'),verify=$('checkServer'),probe=$('tryChat');
 let localRun=0, controller=null, bound=null;
 const set=(id,label,state='')=>{
  $(id).textContent=label;
  $(id).dataset.state=state;
 };
 function photoStorage(){
  return new Promise(resolve=>{
   const name='bingo-check-'+Date.now()+'-'+Math.random().toString(36).slice(2);
   let db,done=false;
   const remove=()=>{try{db?.close();indexedDB.deleteDatabase(name)}catch{}};
   const end=ok=>{
    if(!done){done=true;clearTimeout(timer);resolve(ok)}
    remove()
   };
   const timer=setTimeout(()=>end(false),3500);
   try{
    const req=indexedDB.open(name,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('check');
    req.onerror=()=>end(false);
    req.onsuccess=()=>{
     db=req.result;
     if(done){remove();return}
     try{
      const tx=db.transaction('check','readwrite'), store=tx.objectStore('check');
      store.put(new Blob(['OK']),'sample');
      const read=store.get('sample');
      tx.oncomplete=()=>end(read.result?.size===2);
      tx.onabort=()=>end(false)
     }catch{end(false)}
    }
   }catch{end(false)}
  })
 }
 async function local(){
  if(!panel.open)return;
  const n=++localRun;
  const file=location.protocol==='file:',android=!!window.BingoAndroidCheck;
  set('checkEdition','BINGO 0.7.9 · '+(android?'Android':file?'Fișier local':'Web')+' · '+(navigator.onLine?'Rețea detectată':'Offline'));
  const k='bingo-test-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  let ok=false;
  try{
   localStorage.setItem(k,'test');
   ok=localStorage.getItem(k)==='test'&&storageOk&&!saveFailed&&!backupFailed
  }catch{}finally{try{localStorage.removeItem(k)}catch{ok=false}}
  set('checkStorage',ok?'Scriere și citire reușite':'Salvarea nu este sigură. Exportă datele.',ok?'ok':'warn');
  const motion=window.BingoIntro;
  set('checkMotion',!motion?'Indisponibilă':matchMedia('(prefers-reduced-motion: reduce)').matches?'Siglă fixă · mișcare redusă':'Activă · '+(motion.duration/1000).toLocaleString('ro-RO')+' s',motion?'ok':'warn');
  set('checkPhotos','Verific spațiul local…');
  set('checkAlerts',android?'Verific permisiunea…':file?'Folosește calendarul din Setări':!('Notification' in window)?'Indisponibile în browser':Notification.permission==='granted'?'Permise în browser':Notification.permission==='denied'?'Blocate în browser':'Permisiune neacordată');
  if(android)window.BingoAndroidCheck.status()
   .then(value=>{if(n===localRun)set('checkAlerts',value)})
   .catch(()=>{if(n===localRun)set('checkAlerts','Nu am putut citi starea','warn')});
  const photo=await photoStorage();
  if(n===localRun)set('checkPhotos',photo?'Stocare locală disponibilă':'Stocarea imaginilor nu a fost confirmată',photo?'ok':'warn')
 }
 panel.addEventListener('toggle',()=>panel.open?local():++localRun);
 $('checkAgain').onclick=local;
 function reset(){
  controller?.abort();controller=null;bound=null;
  verify.disabled=probe.disabled=false;
  $('testQuestion').classList.add('hidden');
  set('serverResult','');set('answerTest','')
 }
 function sameSettings(){
  return bound&&bound.url===aiEndpoint()&&bound.token===data.token
 }
 function refresh(){if(bound&&!sameSettings())reset()}
 function offline(){reset();if(panel.open)local()}
 addEventListener('offline',offline);
 addEventListener('online',offline);
 for(const id of ['endpoint','token'])$(id).addEventListener('input',reset);
 async function check(ask){
  if(controller)return;
  if(ask&&(!sameSettings()||!bound.ready)){reset();return}
  if(!ask)reset();
  const ep=aiEndpoint();
  const issue=msg=>set('serverResult',msg,'warn');
  if(!ep)return issue('Adaugă adresa HTTPS a serverului BINGO mai sus.');
  if(!validEndpoint(ep))return issue('Verifică adresa HTTPS a serverului.');
  if(location.protocol==='file:')return issue('Fișierul local permite verificările dispozitivului. Pentru server, deschide aplicația Android sau versiunea web BINGO.');
  if(!navigator.onLine)return issue('Ești offline. Reconectează-te pentru a verifica serverul.');
  const url=new URL(ep,location.href);
  if(url.pathname!=='/api/chat'||url.search)return issue('Verificarea este disponibilă pentru serverele BINGO cu adresa terminată în /api/chat.');
  if(!ask)bound={url:ep,token:data.token,ready:false};
  const what=ask?'answerTest':'serverResult';
  const ctrl=controller=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),ask?TIMEOUT_MS:8000);
  verify.disabled=probe.disabled=true;
  set(what,ask?'Aștept răspunsul la întrebare…':'Verific accesul…');
  try{
   const headers={'Content-Type':'application/json'};
   if(bound.token)headers.Authorization='Bearer '+bound.token;
   if(!ask)url.pathname='/api/stare';
   const res=await fetch(url.href,{method:'POST',headers,body:JSON.stringify(ask?{message:'Ce rol are filtrul de aer?'}:{}),
    redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
   if(controller!==ctrl||!sameSettings())return;
   if(!res.ok){
    const errors={401:'Verifică din nou codul de acces.',403:'Această aplicație nu are acces la server.',404:'Verifică adresa și versiunea serverului BINGO.',429:'Limita de cereri a fost atinsă. Încearcă mai târziu.'};
    return set(what,errors[res.status]||'Serverul nu a putut finaliza verificarea.','warn')
   }
   const result=await res.json().catch(()=>null);
   if(controller!==ctrl||!sameSettings())return;
   if(ctrl.signal.aborted)throw ctrl.signal.reason;
   if(ask){
    const reply=typeof result?.reply==='string'?result.reply.trim().slice(0,600):'';
    return set(what,reply?'Răspuns de probă · '+reply:'Serverul nu a returnat un răspuns valid.',reply?'ok':'warn')
   }
   if(result?.service!=='bingo'||result.protocol!==1||typeof result.chat!=='boolean'||typeof result.photo!=='boolean')
    return issue('Serverul nu a confirmat versiunea BINGO pentru această verificare.');
   if(result.mode==='control'){
    if(result.chat||result.photo||result.aiBinding!==true)return issue('Conexiune stabilită. Configurarea de test este incompletă.');
    return set(what,'Conexiune verificată. Chatul și analiza foto sunt oprite în acest test. Nu s-a apelat modelul AI.','ok')
   }
   if(!result.chat)return issue('Serverul a răspuns. Configurarea AI este incompletă.');
   bound.ready=true;
   set(what,'Server accesibil. Chat configurat. Analiză foto '+(result.photo?'configurată.':'oprită.')+' Răspunsul AI se verifică separat.','ok');
   $('testQuestion').classList.remove('hidden')
  }catch{
   if(controller===ctrl&&sameSettings())set(what,ctrl.signal.aborted?'Serverul a răspuns prea târziu.':'Conexiunea a eșuat. Verifică internetul, adresa și permisiunea serverului.','warn')
  }finally{
   clearTimeout(timer);
   if(controller===ctrl){controller=null;verify.disabled=probe.disabled=false}
  }
 }
 verify.onclick=()=>check(false);
 probe.onclick=()=>check(true);
 window.BingoChecks={local,refresh,reset};
})();

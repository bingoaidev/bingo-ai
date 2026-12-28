// BIN-38. Zile locale la 09:00, inclusiv după trecerea la ora de vară/iarnă.
// Preferința push este a browserului, nu face parte din exportul/importul profilului.
(() => {
  const PREF = 'bingo_push_v1';
  const labels = {rca:'RCA',itp:'ITP',rov:'Rovinietă',service:'Revizie'};
  const btn = $('pushToggle'), status = $('pushStatus');
  const supported = !standalone && location.protocol !== 'file:' && isSecureContext && 'Notification' in window &&
    'serviceWorker' in navigator && 'PushManager' in window;
  let busy = false, pending = false, lastSync = '', timer;
  const pad = x => String(x).padStart(2,'0');
  const day = d => String(d.getFullYear())+pad(d.getMonth()+1)+pad(d.getDate());
  const pref = () => readKey(PREF);
  function setPref(value) {
    if (value) localStorage.setItem(PREF,value);
    else localStorage.removeItem(PREF);
  }

  function plan(profile, now = new Date()) {
    const events = [];
    for (const [key,label] of Object.entries(labels)) {
      const iso = dateStr(profile[key]);
      if (!iso) continue;
      const [y,m,d] = iso.split('-').map(Number);
      for (const lead of key==='rca' ? [90,60,30,7,1,0] : [30,7,1,0]) {
        const when = new Date(y,m-1,d-lead,9);
        if (when>now) events.push({key,label,iso,lead,when});
      }
    }
    if(profile.weekly===true){
      const base=new Date(now.getFullYear(),now.getMonth(),now.getDate()+(8-now.getDay())%7,9);
      if(base<=now)base.setDate(base.getDate()+7);
      for(let i=0;i<4;i++){
        const when=new Date(base);when.setDate(base.getDate()+i*7);
        events.push({key:'weekly',label:'Bilanț săptămânal',iso:day(when),lead:0,when})
      }
    }
    return events.sort((a,b)=>a.when-b.when);
  }

  function calendar(events) {
    const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const suffix=garageId(data.car?.garageId)?'-'+data.car.garageId:'';
    const rows = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BINGO AI//Garaj//RO','CALSCALE:GREGORIAN'];
    for (const {key,iso,when,lead,label} of events) {
      const title = 'BINGO - '+label+' '+(lead ? 'peste '+zile(lead) : 'astăzi');
      rows.push('BEGIN:VEVENT','UID:bingo-'+key+'-'+iso+'-'+lead+suffix+'@garaj.invalid','DTSTAMP:'+stamp,
        'DTSTART:'+day(when)+'T090000','DTEND:'+day(when)+'T091500','SUMMARY:'+title,
        'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+title,
        'TRIGGER:PT0S','END:VALARM','END:VEVENT');
    }
    return rows.concat(['END:VCALENDAR','']).join('\r\n');
  }

  $('calendarDownload').addEventListener('click', () => {
    const events = plan(data);
    if (!events.length) return refresh();
    const file = new Blob([calendar(events)],{type:'text/calendar;charset=utf-8'});
    const a = document.createElement('a');
    a.href=URL.createObjectURL(file);a.download='BINGO-termene.ics';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),1500);
    $('calendarStatus').textContent='Fișier pregătit pentru import. Evenimente incluse – '+events.length+'.';
  });

  function redraw() {
    btn.disabled=busy;
    btn.textContent=busy?'Se actualizează…':pref()==='off'?'Reîncearcă dezactivarea':
      pref()==='on'?'Dezactivează notificările':'Activează notificările';
    btn.hidden=!supported;
    $('consent').hidden=!supported;
    if (!supported) status.textContent='În această versiune, folosește calendarul pentru alertele din afara aplicației.';
  }
  function timesNow() {
    return [...new Set(plan(data).map(e=>e.when.getTime()))];
  }
  function refresh() {
    const times=timesNow();
    const msg=times.length?'Prima alertă programabilă pe '+new Date(times[0]).toLocaleDateString('ro-RO')+' la 09:00.':
      'Adaugă un termen viitor la Acte sau Revizii.';
    if ($('reminderPlan').textContent!==msg) {
      $('reminderPlan').textContent=msg;
      $('calendarStatus').textContent='';
    }
    $('calendarDownload').disabled=!times.length;
    redraw();
    if (!supported || !pref()) return;
    if (busy) { pending=true;return }
    if (pref()==='on' && JSON.stringify(times)===lastSync && Notification.permission==='granted') return;
    clearTimeout(timer);
    timer=setTimeout(()=>sync(false),300);
  }

  async function post(subscription,times) {
    const response=await fetch('/api/alerte',{
      method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.token},
      body:JSON.stringify({subscription:subscription.toJSON(),times})
    });
    if(response.status===401)throw new Error('cod');
    if(!response.ok || (await response.json()).count!==times.length)throw new Error('server');
  }

  async function sync(userGesture) {
    if(busy||!supported)return;
    const prev=pref();
    if(!userGesture && !prev)return;
    const stop=prev==='off'||(userGesture && prev==='on');
    const times=timesNow();
    let created=null;
    clearTimeout(timer);
    busy=true;redraw();
    try {
      if(!storageOk || saveFailed)throw new Error('stocare');
      if(stop)setPref('off');
      if(!navigator.onLine)throw new Error('offline');
      if(!stop && !prev && !times.length)throw new Error('termene');
      if(!stop && times.at(-1)>Date.now()+1462*86400000)throw new Error('departe');
      if(!data.token||!aiEndpoint()||new URL(aiEndpoint(),location.href).origin!==location.origin)throw new Error('cod');
      const registration=await navigator.serviceWorker.getRegistration();
      if(!registration?.active)throw new Error('server');
      let sub=await registration.pushManager.getSubscription();
      if(stop) {
        if(sub) {
          await post(sub,[]);
          const removed=await sub.unsubscribe();
          // Unele browsere întorc false dacă abonamentul a dispărut deja.
          // Păstrăm cererea de oprire până la confirmarea ambelor operații.
          if(!removed && await registration.pushManager.getSubscription())throw new Error('abonament');
        }
        setPref(null);lastSync='';
        status.textContent='Notificările acestui browser sunt oprite.';
        return;
      }
      if(!userGesture&&(!sub||Notification.permission!=='granted')) {
        if(sub)await post(sub,[]);
        setPref(null);lastSync='';
        status.textContent='Abonamentul a expirat sau permisiunea a fost retrasă. Activează din nou dacă dorești.';
        return;
      }
      if(userGesture) {
        const cfg=await fetch('/api/alerte/config',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
        if(!cfg.ok)throw new Error('server');
        const {publicKey}=await cfg.json();
        if(!/^[a-zA-Z0-9_-]{87}$/.test(publicKey))throw new Error('server');
        if(Notification.permission==='denied' || await Notification.requestPermission()!=='granted')throw new Error('permisiune');
        if(!sub) {
          sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
          created=sub;
        }
      }
      await post(sub,times);
      setPref('on');lastSync=JSON.stringify(times);
      status.textContent=times.length?'Notificări active. O singură alertă pe zi, chiar dacă ai mai multe termene.':
        'Notificări active. Deocamdată nu ai termene viitoare.';
    }catch(error) {
      if(created)await created.unsubscribe().catch(()=>{});
      const messages={
        abonament:'Programul a fost șters de pe server, dar browserul a păstrat abonamentul.',
        stocare:'Datele nu pot fi salvate pe dispozitiv.',
        cod:'Ai nevoie de serverul BINGO pe aceeași adresă și de codul de acces din Setări.',
        server:'Serverul de notificări nu este configurat sau nu răspunde.',
        offline:'Ești offline.',
        termene:'Adaugă mai întâi o dată viitoare la Acte sau Revizii.',
        departe:'Pentru termene la mai mult de patru ani folosește calendarul.',
        permisiune:'Permisiunea nu a fost acordată. O poți schimba din setările browserului.'
      };
      status.textContent=(messages[error.message]||'Conexiunea pentru notificări a eșuat.')+
        (stop?' Oprirea nu este confirmată. Reîncearcă online.':prev?' Modificările sunt în așteptare.':' Poți folosi exportul pentru calendar.');
    }finally{
      busy=false;redraw();
      if(pending){pending=false;refresh()}
    }
  }

  btn.addEventListener('click',()=>sync(true));
  addEventListener('online',refresh);
  addEventListener('storage',e=>{if(e.key===PREF){lastSync='';refresh()}});
  if(supported)navigator.serviceWorker.addEventListener('message',e=>{
    if(e.data?.tip==='GARAJ' && data.car && !$('app').classList.contains('hidden')) {
      tab('garage');refreshTermene();
    }
  });
  window.BingoAlerts={plan,calendar,refresh};
  refresh();
})();

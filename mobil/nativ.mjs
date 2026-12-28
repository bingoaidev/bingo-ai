import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { program, syncNotifications, notificationStatus, sendSample } from './alarme.mjs';

// Acest adaptor se încarcă exclusiv în pachetul de test Android.
// Datele și calculele calendarului provin din aceeași aplicație web.
if (Capacitor.getPlatform()==='android') init();

function init(){
  const alerts=window.BingoAlerts;
  window.BingoAndroidCheck={status:()=>notificationStatus(LocalNotifications)};
  const sample=$('sampleAlert');
  sample.classList.remove('hidden');
  sample.onclick=async()=>{
    if(sample.disabled)return;
    sample.disabled=true;
    try{$('sampleResult').textContent=await sendSample(LocalNotifications)}
    catch{$('sampleResult').textContent='Android nu a confirmat proba. Verifică permisiunea și canalul de notificări.'}
    finally{sample.disabled=false;window.BingoChecks?.local()}
  };
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='localToggle';toggle.className='secondary';
  $('pushToggle').before(toggle);
  const info=document.createElement('p');
  info.className='muted';info.id='localInfo';
  info.textContent='Android păstrează programările pe telefon. Poți primi atenționări și fără internet. Ora depinde de modul de economisire a bateriei.';
  toggle.before(info);toggle.setAttribute('aria-describedby',info.id);
  const status=document.createElement('p');
  status.id='localStatus';status.className='small';status.setAttribute('role','status');
  toggle.after(status);$('pushStatus').hidden=true;
  const pref='bingo_alarme_android_v1';
  const enabled=()=>readKey(pref)==='on';
  let last='',busy=false,queued=false,timer;
  const label=()=>{toggle.textContent=enabled()?'Oprește notificările locale':'Activează notificările locale'};
  const upcoming=()=>program(alerts.plan(data));
  const signature=items=>JSON.stringify(items.map(n=>[n.id,n.schedule.at.getTime()]));
  async function apply(pressed=false){
    if(busy){queued=true;return}
    const start=pressed?!enabled():enabled();
    if(!start&&!pressed)return;
    const items=start?upcoming():[];
    const key=signature(items);
    if(!pressed&&key===last)return;
    if(pressed&&start&&!items.length){
      status.textContent='Adaugă mai întâi un termen viitor la Acte sau Revizii.';return
    }
    busy=true;toggle.disabled=true;
    try{
      if(start&&(!storageOk||saveFailed))throw Error('Salvează datele pe dispozitiv înainte de activare.');
      const count=await syncNotifications(LocalNotifications,items,pressed&&start);
      if(start)localStorage.setItem(pref,'on');else localStorage.removeItem(pref);
      last=start?key:'';
      status.textContent=start?'Notificări locale active. Zile programate – '+count+'.':'Notificările locale au fost oprite.';
    }catch(error){
      last='';
      status.textContent=error.message?.startsWith('Permite')?error.message:'Actualizarea programului nu a fost confirmată. Verifică permisiunile din Android.';
    }finally{
      label();toggle.disabled=false;busy=false;window.BingoChecks?.local();
      if(queued){queued=false;refresh()}
    }
  }
  function refresh(){
    // Prima permisiune poate fi încă în așteptare când se schimbă profilul.
    // Recalculăm după răspuns, fără a solicita din nou accesul.
    if(busy){queued=true;return}
    if(!enabled())return;
    clearTimeout(timer);
    timer=setTimeout(()=>apply(),250);
  }
  const original=alerts.refresh;
  alerts.refresh=()=>{original();refresh()};
  toggle.addEventListener('click',()=>apply(true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last='';refresh()}});
  LocalNotifications.addListener('localNotificationActionPerformed',({notification})=>{
    if(notification.extra?.dest==='garage'&&data.car&&!$('app').classList.contains('hidden')){
      tab('garage');refreshTermene();
    }
  }).catch(()=>{});
  label();refresh();

  function exportFile(button,statusId,path,makeContent){
    button.addEventListener('click',async event=>{
      event.stopImmediatePropagation();
      if(button.disabled)return;
      button.disabled=true;
      try{
        const saved=await Filesystem.writeFile({path,data:makeContent(),directory:Directory.Cache,encoding:Encoding.UTF8});
        await Share.share({title:path,files:[saved.uri],dialogTitle:'Salvează sau trimite fișierul'});
        $(statusId).textContent='Am deschis meniul de partajare Android.';
      }catch{
        $(statusId).textContent='Exportul a fost anulat sau nu a putut fi finalizat.';
      }finally{button.disabled=false}
    },true);
  }
  if($('csv'))exportFile($('csv'),'earned','BINGO-jurnal.csv',()=>window.BingoWeek.csv());
  exportFile($('calendarDownload'),'calendarStatus','BINGO-termene.ics',()=>alerts.calendar(alerts.plan(data)));
  exportFile(document.querySelector('[data-on="click:exportData"]'),'settingsStatus','BINGO-date.json',
    ()=>JSON.stringify({...data,token:undefined},null,2));
}

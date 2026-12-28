// Rezervăm numai seria de ID-uri 1AAAALLZZ pentru termenele BINGO.
// La o modificare programăm mai întâi alertele noi și apoi le retragem pe cele vechi.
const isOurs = id => Number.isInteger(id) && id>=119900101 && id<=120991231;
export function program(events){
  const perDay=new Map();
  for(const {when} of events){
    const id=100000000+when.getFullYear()*10000+(when.getMonth()+1)*100+when.getDate();
    if(!isOurs(id))throw Error('Data nu poate fi programată.');
    perDay.set(id,{
      id,title:'BINGO AI',body:'Verifică termenele din Garaj.',
      schedule:{at:when},isExactNotification:false,extra:{dest:'garage'}
    });
  }
  return [...perDay.values()];
}
export async function syncNotifications(plugin,notifications,askPermission=false){
  if(notifications.length){
    let perm=await plugin.checkPermissions();
    if(askPermission && perm.display!=='granted')perm=await plugin.requestPermissions();
    if(perm.display!=='granted')throw Error('Permite notificările din setările Android.');
  }
  const current=(await plugin.getPending()).notifications.filter(n=>isOurs(n.id));
  const wanted=new Set(notifications.map(n=>n.id));
  const cancel=current.filter(n=>!wanted.has(n.id)).map(({id})=>({id}));
  if(notifications.length){
    const res=await plugin.schedule({notifications});
    const ids=new Set(res.notifications.map(n=>n.id));
    if(!notifications.every(n=>ids.has(n.id)))throw Error('Unele notificări nu au putut fi confirmate.');
  }
  if(cancel.length){
    await plugin.cancel({notifications:cancel});
    const pending=(await plugin.getPending()).notifications;
    if(pending.some(n=>isOurs(n.id)&&!wanted.has(n.id))){
      throw Error('Anularea notificărilor vechi nu a fost confirmată.');
    }
  }
  return notifications.length;
}

// Proba are un singur ID separat de calendar. O atingere repetată o înlocuiește.
export const PROBA = 9079;
export async function notificationStatus(plugin) {
  const {display}=await plugin.checkPermissions();
  if(display!=='granted')return display==='denied'?'Blocate în Android':'Permisiune neacordată';
  const {notifications}=await plugin.getPending();
  const count=notifications.filter(n=>isOurs(n.id)).length;
  return count?'Permise · zile programate '+count:'Permise · fără programări';
}
export async function sendSample(plugin) {
  let {display}=await plugin.checkPermissions();
  if(display!=='granted')({display}=await plugin.requestPermissions());
  if(display!=='granted')return 'Permite notificările în setările Android pentru a primi proba.';
  // Capacitor 8.3.2 verifică implicit accesul la alarme exacte chiar și pentru o probă imediată.
  const result=await plugin.schedule({notifications:[{
    id:PROBA,isExactNotification:false,title:'BINGO AI',body:'Notificare de probă. Termenele tale au rămas neschimbate.'
  }]});
  if(!result.notifications.some(item=>item.id===PROBA))throw Error('Proba neconfirmată');
  return 'Proba a fost trimisă către Android. Verifică panoul de notificări.';
}

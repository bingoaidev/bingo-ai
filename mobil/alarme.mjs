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
  if(cancel.length)await plugin.cancel({notifications:cancel});
  return notifications.length;
}

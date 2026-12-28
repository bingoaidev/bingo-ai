import test from 'node:test';
import assert from 'node:assert/strict';
import {program,syncNotifications} from '../alarme.mjs';
function plugin(granted=true){
  const pending=new Map([[9,{id:9}]]);
  let requests=0;
  return {
    pending,requests:()=>requests,
    getPending:async()=>({notifications:[...pending.values()]}),
    checkPermissions:async()=>({display:granted?'granted':'denied'}),
    requestPermissions:async()=>{requests++;return {display:'denied'}},
    schedule:async({notifications})=>{for(const n of notifications)pending.set(n.id,n);return {notifications}},
    cancel:async({notifications})=>{for(const n of notifications)pending.delete(n.id)}
  };
}
const event=d=>({when:new Date(2028,1,d,9)});
test('Un singur memento discret pe zi, inclusiv în an bisect',()=>{
 const list=program([event(29),event(29),event(27)]);
 assert.equal(list.length,2);
 assert.equal(list[0].id,120280229);
 assert.equal(list[0].schedule.at.getHours(),9);
 assert.equal(list[0].isExactNotification,false);
 assert.equal(list[0].extra.dest,'garage');
});
test('Reprogramarea și anularea păstrează notificări străine',async()=>{
 const p=plugin();
 await syncNotifications(p,program([event(27),event(28)]));
 await syncNotifications(p,program([event(28),event(29)]));
 assert.deepEqual([...p.pending.keys()],[9,120280228,120280229]);
 await syncNotifications(p,[]);
 assert.deepEqual([...p.pending.keys()],[9]);
});
test('Refuzul permisiunii este respectat și nu se repetă cererea în fundal',async()=>{
 const p=plugin(false);
 await assert.rejects(syncNotifications(p,program([event(25)]),true),/Permite/);
 await assert.rejects(syncNotifications(p,program([event(25)])),/Permite/);
 assert.equal(p.requests(),1);
 assert.deepEqual([...p.pending.keys()],[9]);
});
test('O eroare la programare păstrează alarmele anterioare',async()=>{
 const p=plugin();
 await syncNotifications(p,program([event(20)]));
 p.schedule=async()=>({notifications:[]});
 await assert.rejects(syncNotifications(p,program([event(21)])),/confirmate/);
 assert.ok(p.pending.has(120280220));
});

import { PROBA, notificationStatus, sendSample } from '../alarme.mjs';
test('Verificarea permisiunii nu cere acces și proba respectă refuzul',async()=>{
 const p=plugin(false);
 assert.match(await notificationStatus(p),/Blocate/);
 assert.equal(p.requests(),0);
 assert.match(await sendSample(p),/Permite/);
 assert.equal(p.requests(),1);
 assert.deepEqual([...p.pending.keys()],[9]);
});
test('Proba separată nu activează, nu anulează și nu dublează termenele',async()=>{
 const p=plugin();
 await syncNotifications(p,program([event(29)]));
 await sendSample(p);
 await sendSample(p);
 assert.deepEqual([...p.pending.keys()],[9,120280229,PROBA]);
 assert.equal(p.pending.get(PROBA).schedule,undefined);
 assert.equal(p.pending.get(PROBA).isExactNotification,false);
 assert.match(await notificationStatus(p),/programate 1$/);
 await syncNotifications(p,[]);
 assert.deepEqual([...p.pending.keys()],[9,PROBA]);
});
test('O anulare incompletă nu confirmă oprirea și poate fi repetată',async()=>{
 const p=plugin();
 await syncNotifications(p,program([event(15),event(17)]));
 const cancel=p.cancel;
 p.cancel=async()=>{};
 await assert.rejects(syncNotifications(p,[]),/Anularea/);
 assert.equal(p.pending.size,3);
 p.cancel=cancel;
 assert.equal(await syncNotifications(p,[]),0);
 assert.deepEqual([...p.pending.keys()],[9]);
});

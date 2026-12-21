// Geometrii didactice originale. Unități relative, fără cote de execuție.
// Fiecare grup pornește din poziția asamblată. Vectorul de separare e explicit.
import * as T from 'three';
const pi=Math.PI, turn=pi*2, x=[0,0,-pi/2], z=[pi/2,0,0];
const silver=0xd7e2eb,steel=0x9caec0,carbon=0x48566a,black=0x222b37,bronze=0xfe9653,gold=0xf6c783;
export function model(id,matcap){
 const root=new T.Group(),parts=[];let group;
 function part(at,move,focus=[0,0,0]){
  group=new T.Group();root.add(group);
  group.position.fromArray(at);
  parts.push({group,base:new T.Vector3(...at),move:new T.Vector3(...move),focus:new T.Vector3(...focus)});
 }
 function mesh(geo,color,p,rot=[]){
  const mat=new T.MeshMatcapMaterial({matcap,color,side:T.DoubleSide});
  const m=new T.Mesh(geo,mat);m.position.fromArray(p);m.rotation.set(...(rot.length?rot:[0,0,0]));
  m.userData.index=parts.length-1;m.userData.color=mat.color.clone();group.add(m);return m
 }
 function lathe(profile,c,p=[0,0,0],rot=[],sides=48,arc=turn){
  return mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides,0,arc),c,p,rot)
 }
 function tube(r,h,c,p=[0,0,0],rot=[],inner=0,sides=48,arc=turn){
  const b=Math.min(.025,h/5,(r-inner)/4),d=h/2;
  return lathe([[inner,-d],[r-b,-d],[r,-d+b],[r,d-b],[r-b,d],[inner,d],[inner,-d]],c,p,rot,sides,arc)
 }
 function box(w,h,d,c,p,rot=[]){return mesh(new T.BoxGeometry(w,h,d),c,p,rot)}
 function cable(p,r,c){
  const curve=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));
  mesh(new T.TubeGeometry(curve,Math.max(14,p.length*2),r,7,false),c,[0,0,0])
 }
 function spring(r,height,y,turns){
  const path=[];
  for(let i=0;i<=turns*14;i++)path.push([r*Math.cos(i*turn/14),y+height*i/(turns*14),r*Math.sin(i*turn/14)]);
  cable(path,.038,silver)
 }
 function around(n,fn){for(let i=0;i<n;i++)fn(i*turn/n)}
 function axle(r,h,c,a,inner=0){return tube(r,h,c,[a,0,0],x,inner)}
 function bolt(a,b,d){tube(.083,.09,silver,[a,b,d],x,0,6);tube(.032,.01,black,[a+.05,b,d],x,0,6)}
 if(id==='starter'){
  part([.67,1.255,0],[.75,.95,0],[0,.32,0]); // contactor
  axle(.45,1.45,steel,0);axle(.46,.13,carbon,.63);axle(.34,.36,black,-.82);
  axle(.30,.5,silver,.84);axle(.16,.3,bronze,1.18);
  for(const a of [-.65,.54])axle(.466,.043,silver,a);
  for(const b of [-.2,.2]){
   tube(.074,.36,bronze,[-1.10,b,0],x);
   tube(.13,.115,gold,[-1.08,b,0],x,0,6)
  }
  cable([[-1,-.18,.02],[-1.32,-.28,.14],[-1.4,-.54,.23],[-1.36,-.75,.32]],.065,bronze);
  part([1.51,.64,0],[1.84,.5,0]);
  for(const d of [-.25,.25])box(.095,1.29,.129,steel,[0,0,d],[0,0,.2]);
  tube(.143,.71,bronze,[0,0,0],z,.053);tube(.104,.68,silver,[-.12,.6,0],z,.044);
  part([1.77,0,0],[3.1,0,0],[.32,.34,0]); // roată liberă + pinion
  axle(.425,.62,carbon,-.24,.177);axle(.455,.12,silver,-.49,.18);axle(.32,.68,steel,.35,.155);
  around(10,a=>box(.54,.155,.14,silver,[.36,.363*Math.cos(a),.363*Math.sin(a)],[a,0,0]));
  axle(.21,.1,bronze,.71,.143);
  part([-.25,0,0],[.23,0,0],[0,.54,0]); // indus
  axle(.122,4.07,steel,.4);axle(.58,1.47,carbon,0);
  around(18,a=>{
   const v=Math.cos(a),u=Math.sin(a);
   box(1.38,.073,.135,steel,[0,.562*v,.562*u],[a,0,0]);
   cable([[-.936,.222*v,.222*u],[-.77,.5*v,.5*u],[-.69,.55*v,.55*u],[.69,.55*v,.55*u],[.78,.5*v,.5*u],[.95,.2*v,.2*u]],.062,bronze);
   box(.43,.074,.096,bronze,[-1.132,.321*v,.321*u],[a,0,0])
  });
  axle(.265,.13,gold,.988);axle(.31,.43,black,-1.13);
  part([-.25,0,0],[-2.61,0,0],[.04,.74,0]); // carcasă
  axle(.82,2.18,carbon,0,.68);
  for(const a of [-1.04,-.94,.94,1.04])axle(.842,.055,steel,a,.665);
  around(4,a=>{box(1.68,.076,.26,steel,[0,.665*Math.cos(a),.665*Math.sin(a)],[a,0,0])});
  for(const a of [.51,2.56,3.7,5.75])tube(.046,2.18,silver,[0,.839*Math.cos(a),.839*Math.sin(a)],x);
  part([-1.57,0,0],[-3.127,0,0],[0,.55,0]); // perii
  axle(.735,.12,black,0,.458);
  around(4,a=>box(.27,.29,.26,bronze,[.093,.525*Math.cos(a),.525*Math.sin(a)],[a,0,0]));
  axle(.752,.118,steel,-.139,.166);axle(.3,.153,carbon,-.249,.137);
  part([.98,0,0],[1.44,.01,-.01],[0,-.64,0]); // flanșă
  axle(.891,.215,silver,0,.48);axle(.702,.21,steel,.176,.47);
  for(const a of [.3,2.4,4.54]){
   const b=.926*Math.cos(a),d=.926*Math.sin(a);
   tube(.204,.205,silver,[0,b,d],x,.105);bolt(.145,b,d)
  }
 }else if(id==='injector'){
  part([0,2.09,0],[0,2.29,0],[.33,.22,0]);
  tube(.465,.91,carbon);tube(.511,.14,silver,[0,-.419,0]);tube(.29,.24,black,[0,.501,0]);
  box(.61,.35,.38,black,[.347,.57,0],[0,0,.23]);box(.4,.108,.41,steel,[.457,.735,0],[0,0,.23]);
  for(let i=0;i<8;i++)tube(.473,.057,bronze,[0,-.262+.071*i,0],[],.434);
  part([0,1.242,0],[0,1.54,0]);
  tube(.32,.165,steel);tube(.156,.595,carbon);spring(.159,.321,.095,5);tube(.187,.096,bronze,[0,-.293,0]);
  part([0,.021,0],[0,1.051,0],[.37,0,0]);
  tube(.447,1.866,steel,[0,0,0],[],.177);
  tube(.547,.35,carbon,[0,.664,0],[],.178,6);
  for(const y of [-.832,-.642,.46,.908])tube(.467,.068,silver,[0,y,0],[],.178);
  tube(.214,.676,silver,[.536,.151,0],[0,0,-.777],.09);
  tube(.256,.239,steel,[.713,.332,0],[0,0,-.777],.094,6);
  for(let i=0;i<5;i++)tube(.167,.041,silver,[.835+i*.037,.457+i*.037,0],[0,0,-.777],.073);
  part([0,-1.611,0],[0,-.501,0]);
  lathe([[0,-.953],[.05,-.818],[.063,-.382],[.125,-.223],[.125,.393],[.162,.395],[.162,.554],[0,.554]],silver);
  spring(.169,.432,.51,6);
  part([0,-1.829,0],[0,-2.047,0],[.22,-.229,0]);
  lathe([[.189,.81],[.362,.81],[.387,.768],[.387,-.26],[.22,-.41],[.183,-.74],[.095,-.91],[.06,-.91],[.069,-.562],[.189,-.164],[.189,.81]],steel);
  tube(.409,.26,carbon,[0,.567,0],[],.185,6);
  for(let i=0;i<3;i++)tube(.394,.045,silver,[0,.133+i*.081,0],[],.19);
  part([0,-2.332,0],[0,-2.956,0]);
  tube(.396,.107,bronze,[0,0,0],[],.212)
 }else{
  part([0,1.303,0],[0,.743,0],[.34,.953,0]); // piston tubular
  lathe([[.88,-1.011],[.994,-1.011],[1,-.936],[1,.294],[.947,.316],[.947,.397],[1,.423],[1,.501],[.94,.504],[.94,.592],[1,.595],[1,.667],[.94,.67],[.94,.766],[1,.769],[1,.953],[.941,1],[.599,1],[.52,.829],[0,.814],[0,.645],[.847,.645],[.88,-1.011]],silver);
  for(const i of [-1,1]){
   tube(.322,.11,carbon,[0,-.293,i*.952],z,.233);tube(.239,.033,black,[0,-.293,i*.993],z)
  }
  for(const h of [.353,.553,.721])tube(.952,.083,carbon,[0,h,0],[],.928);
  part([0,2.024,0],[0,2.054,0]);tube(1.02,.089,steel,[0,0,0],[],.913,64,turn-.135);
  part([0,1.85,0],[0,1.76,0]);tube(1.022,.083,carbon,[0,0,0],[],.909,64,turn-.12);
  part([0,1.657,0],[0,1.475,0]);tube(1.023,.107,bronze,[0,0,0],[],.927,64,turn-.137);
  for(let i of [-1,1])tube(1.029,.026,steel,[0,.051*i,0],[],.932,64,turn-.137);
  part([0,1.01,0],[0,.15,2.16]);tube(.228,1.883,silver,[0,0,0],z,.142);
  part([0,1.01,0],[0,-1.298,0],[0,-1.4,0]);
  tube(.385,.52,steel,[0,0,0],z,.263);tube(.263,.523,gold,[0,0,0],z,.228);
  box(.438,2.04,.185,steel,[0,-1.297,0]);
  for(const i of [-1,1])box(.106,2.097,.371,silver,[i*.225,-1.302,0],[0,0,i*.05]);
  tube(.7,.61,steel,[0,-2.846,0],z,.502);tube(.502,.624,silver,[0,-2.846,0],z,.432);
  for(const i of [-1,1]){
   box(.25,.68,.48,carbon,[i*.648,-2.817,0]);tube(.137,.165,silver,[i*.648,-3.221,0],[],0,6)
  }
 }
 return {root,parts}
}

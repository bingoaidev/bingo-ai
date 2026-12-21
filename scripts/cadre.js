// Animații pentru lecțiile scurte BINGO. Fiecare cadru este construit din geometrie vectorială.
async ({name,frames,width,height})=>{
 const can=document.createElement('canvas'), ctx=can.getContext('2d');
 can.width=width;can.height=height;
 const W=width,H=height,tau=2*Math.PI;
 const warm='#ffbc84',copper='#cc7644',steel='#aeb8c8',ink='#13151a',white='#fffcf6';
 const circle=(x,y,r,color,stroke,w=1)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(color){ctx.fillStyle=color;ctx.fill()}
  if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
 };
 const line=(x,y,a,b,color,w)=>{
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
 };
 const rect=(x,y,w,h,r,c)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()};
 const label=(s,x,y,px,c=white)=>{ctx.textAlign='center';ctx.font='bold '+px+'px Arial';ctx.fillStyle=c;ctx.fillText(s,x,y)};
 const metal=ctx.createLinearGradient(-84,-40,70,30);
 ['#4c545e','#eef0f4','#949fae','#eaeff5','#626773'].forEach((c,i)=>metal.addColorStop(i/4,c));
 const gears=(x,y,r,n,a,c)=>{
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  for(let i=0;i<n;i++){ctx.rotate(tau/n);rect(-6,-r-7,12,15,2,c)}
  circle(0,0,r-4,c);circle(0,0,r-14,ink);
  for(let i=0;i<6;i++){ctx.rotate(tau/6);rect(-4,0,8,r-10,2,c)}
  circle(0,0,r*.3,c);circle(0,0,r*.16,ink);circle(0,-r+10,4,white);ctx.restore()
 };
 const wheel=(a,n,c)=>{
  circle(0,0,132,'#090a0d','#484a51',2);
  circle(0,0,123,null,'#25272a',8);
  circle(0,0,104,'#0c0d0f',metal,5);
  circle(0,0,86,'#57595e','#888e96',2);
  ctx.save();ctx.rotate(a);
  for(let i=0;i<36;i++){ctx.rotate(tau/36);circle(0,74,2,ink);circle(6,64,2,ink);line(0,112,0,124,'#46484f',1)}
  ctx.restore();rect(53,-42,31,84,12,'#ba462d');
  ctx.save();ctx.rotate(a);
  for(let i=0;i<n;i++){
   ctx.rotate(tau/n);line(0,0,8,103,c,n>10?8:14);
   if(n<11)line(0,38,-13,102,c,6)
  }
  ctx.restore();circle(0,0,26,ink,c,4);circle(0,0,13,c)
 };
 const out=[];
 for(let frame=0;frame<frames;frame++){
  const t=frame/frames,angle=t*tau,phase=Math.floor(t*3),frac=t*3-phase;
  const g=ctx.createRadialGradient(W/2,H*.42,0,W/2,H*.42,W*.86);
  g.addColorStop(0,'#4b382d');g.addColorStop(.65,'#212126');g.addColorStop(1,'#141519');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=20)for(let x=0;x<W;x+=20)circle(x,y,1,'#ffffff14');
  ctx.save();ctx.translate(W/2,H/2-5);
  if(name==='motor'){
   const a=angle*4,x=50*Math.sin(a),y=81+50*Math.cos(a);
   const pin=y-Math.sqrt(135*135-x*x);
   const pct=(pin+104)/100;
   rect(-70,-175,140,183,12,'#181a1f');
   rect(-60,-165,120,143,6,'#32343b');
   rect(-53,-157,106,135,0,ink);
   rect(-53,-157,106,pin+136,0,'rgba(249,149,68,'+(.18+.65*(1-pct))+')');
   circle(0,81,62,ink,'#777c83',3);
   line(0,81,x,y,copper,26);
   circle(0,81,14,metal);
   line(x,y,0,pin,metal,15);circle(x,y,16,steel);circle(x,y,7,ink);
   rect(-52,pin-22,104,48,4,metal);
   line(-52,pin-14,52,pin-14,ink,3);line(-52,pin-8,52,pin-8,ink,2);
   circle(0,pin+6,10,ink,'#84868d',3);
   label('PISTON   /   BIELĂ',0,180,14,warm)
  }else if(name==='gears'){
   gears(-53,-43,90,20,angle*2,steel);
   const phi=Math.atan2(111,111);
   const offset=phi+Math.PI+Math.PI/2+((phi+Math.PI/2)*20+Math.PI)/15;
   gears(58,68,67.5,15,offset-angle*2*20/15,copper);
   label('20  :  15',0,176,24,warm)
  }else if(name==='wheels'){
   wheel(angle*.5,[5,10,16][phase],phase===2?warm:metal);
   label([5,10,16][phase]+' SPIȚE',0,177,20,warm)
  }else if(['paint','roof','trim'].includes(name)){
   // Identificatorii istorici ai fișierelor rămân valabili pentru pachetele offline.
   const slide=(1-Math.cos(Math.PI*Math.min(frac*1.35,1)))/2;
   const chapter=(title,steps)=>{
    label(title,0,-155,15,warm);label(steps[phase],0,151,17,white);
    for(let i=0;i<3;i++){rect(i*83-120,178,74,4,2,'#ffffff2e');rect(i*83-120,178,74*(i===phase?frac:i<phase?1:0),4,2,warm)}
   };
   if(name==='paint'){
    chapter('01   /   FILTRU DE HABITACLU',['Scoaterea filtrului vechi','Sensul fluxului de aer','Introducerea filtrului nou']);
    rect(-134,-95,201,187,14,metal);rect(-126,-87,194,171,10,ink);
    function filter(x,dirty){
     rect(x-88,-74,176,145,5,dirty?'#a69076':white);
     for(let i=-80;i<85;i+=10)line(x+i,-68,x+i,65,dirty?'#63503b':'#b4bdc8',5);
     rect(x-88,40,176,31,3,'#212831');label('AIR FLOW   ↓',x,61,15,warm)
    }
    filter(phase===0?-29+330*slide:phase===1?10:10-39*slide,phase===0);
    if(phase===1){
     for(const x of [-48,10,68]){
      const y=-117+frac*110;
      line(x,y,x,y+34,copper,4);line(x,y+34,x-9,y+22,copper,4);line(x,y+34,x+9,y+22,copper,4)
     }
    }
   }else if(name==='roof'){
    chapter('02   /   ROST DE DILATAȚIE',['Podul se încălzește','Distanța se micșorează','La răcire, rostul se lărgește']);
    const d=phase===0?37-slide*15:phase===1?22-12*slide:10+slide*27;
    for(const dir of [-1,1]){
     ctx.save();ctx.scale(dir,1);
     rect(d,-55,200,79,4,'#a4a8ae');rect(d,-55,200,18,3,ink);
     rect(d,-42,10,66,2,metal);for(let i=0;i<6;i++)circle(d+22+i*23,-6,5,'#747885');
     rect(80,24,57,9,3,'#67594b');rect(70,33,78,87,2,'#737a85');
     const x=phase===2?120:48;
     line(120,-91,48,-91,warm,3);for(const j of [1,-1])line(x,-91,x+(phase===2?-12:12),-91+j*9,warm,3);
     line(0,5,d,-40,'#ffb56f',4);ctx.restore()
    }
    label('Mișcare amplificată',0,94,12,steel)
   }else{
    chapter('03   /   LAMELĂ CU CÂRLIG',['Deblocarea adaptorului','Separarea lamelei vechi','Fixarea lamelei noi']);
    rect(-150,-18,207,18,8,metal);
    ctx.beginPath();ctx.arc(57,14,23,-Math.PI/2,Math.PI/2);ctx.strokeStyle=steel;ctx.lineWidth=17;ctx.stroke();line(57,37,-11,37,steel,17);
    const offset=phase===0?0:phase===1?slide:1-slide;
    ctx.save();ctx.translate(-90*offset,53*offset);
    rect(-115,60,267,13,6,'#090a0d');rect(-116,46,268,16,5,phase===2?copper:'#777e8e');
    rect(-54,8,26,42,6,'#313845');rect(-53,4,104,21,6,'#313845');circle(49,14,10,warm);
    const click=phase===0?slide:phase===1?1:1-slide;
    rect(-12,10+click*7,30,18,4,warm);ctx.restore()
   }
  }else if(name==='timing'){
   const a=angle*2;
   line(-74,-103,-48,107,steel,7);line(74,-103,48,107,steel,7);
   ctx.beginPath();ctx.arc(0,-103,74,Math.PI,2*Math.PI);ctx.stroke();
   ctx.beginPath();ctx.arc(0,107,48,0,Math.PI);ctx.stroke();
   gears(0,-103,68,24,a,copper);gears(0,107,42,15,a*24/15,steel);
   for(let i=0;i<9;i++){
    const p=(i/9+t*4)%1;
    circle(74-26*p,-103+210*p,3,warm);circle(-48-26*p,107-210*p,3,warm)
   }
  }else if(name==='history'){
   for(let i=0;i<3;i++){
    const y=-135+i*105,active=i<=phase;
    rect(-141,y,282,84,15,active?'#453326':'#242730');
    circle(-101,y+42,13,active?warm:'#50525b');
    if(active){line(-108,y+41,-102,y+47,ink,3);line(-102,y+47,-94,y+37,ink,3)}
    label(['AN','MOTOR','ECHIPARE'][i],23,y+39,19,active?white:steel);
    rect(-63,y+55,170,4,2,'#696261');rect(-63,y+55,170*Math.max(.01,Math.min(1,t*3-i)),4,2,warm)
   }
  }else if(name==='mileage'){
   ctx.beginPath();ctx.arc(0,0,134,Math.PI*.75,Math.PI*2.25);ctx.lineWidth=7;ctx.strokeStyle='#4e4b4d';ctx.stroke();
   const p=(1-Math.cos(angle))/2;
   ctx.beginPath();ctx.arc(0,0,134,Math.PI*.75,Math.PI*(.75+1.5*p));ctx.strokeStyle=warm;ctx.stroke();
   for(let i=0;i<31;i++){
    const a=Math.PI*(.75+1.5*i/30);line(114*Math.cos(a),114*Math.sin(a),126*Math.cos(a),126*Math.sin(a),steel,2)
   }
   label(Math.round(100000+t*8000).toLocaleString('ro-RO'),0,8,43);
   label('KILOMETRI',0,42,15,warm);label('EXEMPLU',0,143,14,steel)
  }
  ctx.restore();
  out.push(can.toDataURL('image/jpeg',.91).split(',')[1])
 }
 return out
}

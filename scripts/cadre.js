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
 const car=async cfg=>{
  const box=document.createElement('div');box.id='art'+document.querySelectorAll('div').length;document.body.append(box);
  window.Atelier.scene(box.id,{bodyType:'suv',year:'2018'},cfg);
  const svg=box.firstElementChild;svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  svg.setAttribute('width','720');svg.setAttribute('height','284');
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML);
  await img.decode();box.remove();return img
 };
 const carOptions={
  paint:[{tint:'#773125'},{tint:'#bf8250'},{tint:'#2c5361'}],
  roof:[{},{bars:true},{bars:true,cargo:true}],
  trim:[{tint:'#b3bbc8'},{tint:'#b3bbc8',noir:true},{tint:'#b3bbc8',noir:true,sport:true,bronze:true}]
 };
 const cars=await Promise.all((carOptions[name]||[]).map(car));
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
  }else if(cars.length){
   const f=Math.min(1,frac*3),size=335+frac*21;
   ctx.save();ctx.scale(size/720,size/720);
   ctx.drawImage(cars[Math.max(0,phase-1)],-360,-140);
   ctx.globalAlpha=f;ctx.drawImage(cars[phase],-360,-140);ctx.restore();
   const texts={paint:['VIȘINIU','CUPRU','PETROL'],roof:['STANDARD','BARE','CUTIE DE PLAFON'],trim:['ARGINTIU','PLAFON NEGRU','JANTE BRONZ']};
   label(texts[name][phase],0,125,18,warm);
   for(let i=0;i<3;i++)circle((i-1)*25,159,6,i===phase?warm:'#777277')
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

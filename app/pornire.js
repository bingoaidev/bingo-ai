// BINGO · Desen vectorial local. Timpul este în milisecunde, independent de numărul de cadre.
(()=>{
 const dialog=document.getElementById('intro'),screen=document.getElementById('goCanvas');
 const ctx=screen.getContext('2d',{alpha:false});
 if(!ctx)return;
 const duration=1860,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const limit=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
 function smooth(x){x=limit(x);return x*x*(3-2*x)}
 const B=new Path2D('M0 0H142C212 0 222 67 172 88C224 107 211 182 136 182H0ZM58 39V71H126C151 71 154 39 127 39ZM58 109V142H127C154 142 154 109 127 109Z');
 const I=new Path2D('M225 0H284V182H225Z');
 const N=new Path2D('M306 0H373L458 105V0H516V182H454L364 78V182H306Z');
 // Cele două litere se închid în cercuri și devin roțile mașinii.
 function wheel(c,x,y,k,spin,isG){
  c.save();c.translate(x,y);
  c.transform(1,0,-.224*(1-k),1,0,0);
  const rx=lerp(103,39,k),ry=lerp(96,39,k),hole=lerp(47,29,k);
  c.fillStyle='#fff';c.beginPath();
  c.ellipse(0,0,rx,ry,0,0,2*Math.PI);
  c.ellipse(0,0,hole,lerp(49,29,k),0,0,2*Math.PI);
  c.fill('evenodd');
  if(isG&&k<1){
   const v=1-k;
   c.fillStyle='#000';c.fillRect(0,-48*v,rx+1,42*v);
   c.fillStyle='#fff';c.fillRect(rx-100*v,-6*v,100*v,39*v);
   c.fillRect(rx-33*v,23*v,33*v,66*v)
  }
  if(k>.38){
   c.rotate(spin);
   const p=smooth((k-.38)/.62);
   c.globalAlpha=p;c.fillStyle='#fff';
   c.beginPath();c.arc(0,0,7*p,0,Math.PI*2);c.fill();
   for(let j=0;j<5;j++){
    c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(-2,2);
    c.lineTo(0,-30*p);c.lineTo(6,-30*p);c.lineTo(3,-5);c.closePath();c.fill()
   }
  }
  c.restore()
 }
 // Conturul superior al literelor se desface în pavilion, capotă și aripile mașinii.
 function coupe(c,k){
  if(k<=0)return;
  const f=(a,b)=>lerp(a,b,k);
  c.save();
  c.fillStyle='#fff';c.globalAlpha=smooth(k*3.3);
  c.beginPath();
  c.moveTo(f(564,529),f(64,101));
  c.bezierCurveTo(f(603,556),f(3,95),f(645,611),f(4,86),f(675,665),f(16,54));
  c.bezierCurveTo(f(721,710),f(27,28),f(747,773),f(42,27),f(780,807),f(28,45));
  c.lineTo(f(831,863),f(14,79));
  c.bezierCurveTo(f(886,921),f(3,84),f(963,971),f(10,92),f(965,985),f(67,110));
  c.lineTo(996,f(79,134));c.lineTo(991,f(81,151));c.lineTo(f(948,934),f(77,157));
  c.bezierCurveTo(f(940,934),f(47,89),f(796,837),f(43,89),f(796,837),f(87,158));
  c.lineTo(f(702,669),f(87,158));
  c.bezierCurveTo(f(700,668),f(31,88),f(594,572),f(34,89),f(584,572),f(78,157));
  c.lineTo(f(575,535),f(77,148));c.lineTo(f(571,524),f(75,131));
  c.lineTo(f(574,530),f(66,114));c.closePath();c.fill();
  const v=smooth((k-.23)/.77);
  c.globalAlpha=v;
  c.fillStyle='#000';
  c.save();c.translate(739,f(62,70));c.scale(v,v);c.translate(-739,-70);
  c.fill(new Path2D('M632 87L679 59Q703 46 741 46L732 86Z M743 86L751 46Q778 46 800 57L845 83L752 86Z'));
  c.restore();
  c.beginPath();c.moveTo(920,f(77,100));c.quadraticCurveTo(964,f(84,101),976,f(83,116));c.lineTo(949,f(88,115));c.closePath();c.fill();
  c.fillRect(526,f(73,109),35*v,7*v);
  c.beginPath();c.moveTo(678,f(86,149));c.lineTo(821,f(84,129));c.lineTo(810,f(86,147));c.closePath();c.fill();
  c.fillRect(692,f(84,99),18*v,3.8);
  c.restore()
 }
 function paint(canvas,t){
  const c=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height;
  const u=Math.min(w*.782/1015,h/344);
  const k=smooth((t-790)/415),join=smooth((t-1020)/358);
  const speed=limit((t-1390)/423),run=speed*speed*(w/u/2+321);
  const sway=Math.sin(Math.PI*limit((t-1210)/240));
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,w,h);
  c.translate(w*.5,h*.5);c.scale(u,u);c.translate(-504,-91);
  // Scrierea are o muchie înclinată, paralelă cu literele.
  function write(offset,start,width,draw){
   const a=limit((t-offset)/207);if(!a)return;
   c.save();
   if(a<1){
    const x=start-32+(width+64)*(1-(1-a)**1.55);
    c.beginPath();c.moveTo(-270,-150);c.lineTo(x+53,-150);c.lineTo(x-54,335);c.lineTo(-270,335);c.closePath();c.clip()
   }
   draw();c.restore()
  }
  const fade=smooth((t-933)/286);
  if(fade<1){
   c.save();c.globalAlpha=1-fade;
   c.translate(41-210*fade,0);c.transform(1,0,-.224,1,0,0);c.fillStyle='#fff';
   write(-16,0,203,()=>c.fill(B,'evenodd'));
   write(94,225,59,()=>c.fill(I));write(153,306,211,()=>c.fill(N));c.restore()
  }
  const cx=752-246*join-15*sway+run,cy=91-15*join;
  const z=1+join*.34;
  c.save();c.translate(cx,cy);c.scale(z,z);c.translate(-752,-91);
  if(speed>.015&&speed<.97){
   c.save();c.globalAlpha=.88*Math.sin(Math.PI*speed);c.fillStyle='#fff';
   for(const [x,y,length,size] of [[552,142,360,4],[599,184,510,4.5],[800,194,595,2.4],[539,114,208,2]]){
    const back=x-length*Math.sin(speed*2.7);
    c.beginPath();c.moveTo(back,y+size);c.lineTo(x,y);c.lineTo(x-6,y+size);c.closePath();c.fill()
   }
   c.restore()
  }
  const spin=k*.88+run/(39*z);
  write(266,545,239,()=>wheel(c,lerp(660,620,k),91+61*k,k,spin,true));
  write(366,770,245,()=>wheel(c,lerp(889,886,k),91+61*k,k,spin,false));
  c.translate(752,148+1.6*sway);c.rotate(-.015*sway-.009*Math.sin(speed*Math.PI));c.translate(-752,-148);
  coupe(c,k);
  c.restore()
 }
 let raf=0,timeout=0,waiting=document.hidden;
 function finish(){
  clearTimeout(timeout);cancelAnimationFrame(raf);raf=timeout=0;
  if(dialog.open)dialog.close()
 }
 function play(greeting=''){
  if(document.hidden){waiting=true;return}
  cancelAnimationFrame(raf);clearTimeout(timeout);
  document.getElementById('welcome').textContent=greeting;
  dialog.classList.remove('keyboard');
  if(!dialog.open)dialog.showModal();
  const ms=reduce.matches?620:duration;
  const start=performance.now();
  function frame(){
   if(!dialog.open)return;
   const t=performance.now()-start;
   if(t>=ms){finish();return}
   const r=Math.min(devicePixelRatio||1,3,2000/Math.max(1,screen.clientWidth));
   const w=Math.round(screen.clientWidth*r),h=Math.round(screen.clientHeight*r);
   if(w>0&&h>0){
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
    paint(screen,reduce.matches?675:t)
   }
   if(!reduce.matches)raf=requestAnimationFrame(frame)
  }
  timeout=setTimeout(finish,ms);frame()
 }
 function pause(){waiting=true;finish()}
 function resume(){if(waiting&&!document.hidden){waiting=false;play()}}
 dialog.addEventListener('keydown',e=>{if(e.key==='Tab')dialog.classList.add('keyboard')});
 dialog.addEventListener('click',finish);
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish()});
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 window.addEventListener('pagehide',pause);window.addEventListener('pageshow',resume);
 window.BingoIntro={play,paint,duration};
 if(!waiting)play()
})();

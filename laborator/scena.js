import * as T from 'three';
import {model} from './modele.js';

// Reflexii de studio calculate o singură dată. Scena se redesenează doar la schimbare.
function studio(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),im=g.createImageData(256,256);
 for(let i=0;i<65536;i++){
  const x=(i%256-127.5)/128,y=(Math.floor(i/256)-127.5)/128,n=Math.sqrt(Math.max(0,1-x*x-y*y));
  const u=x*2*n,v=y*2*n,z=n*n*2-1;
  const band=(val,a,w)=>Math.exp(-((val-a)**2)/(w*w));
  const l=.24+.37*(1-y)+.26*(1-n)+.31*band(v,-.68,.22)+.38*band(u,.82,.16)+.85*band(v+.28*u,-.37,.085)+.41*band(v,.8,.08)+.48*band(z,.12,.17)-.29*band(v,.27,.25);
  im.data.set([255*l,255*l,255*l,255],i*4)
 }
 g.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
function outline(src){
 const c=document.createElement('canvas'),s=Math.min(1,1240/Math.max(src.width,src.height));
 const w=c.width=Math.round(src.width*s),h=c.height=Math.round(src.height*s);
 const ctx=c.getContext('2d');ctx.drawImage(src,0,0,w,h);
 const im=ctx.getImageData(0,0,w,h),a=im.data,p=new Uint8Array(w*h);
 for(let i=0;i<p.length;i++)p[i]=(77*a[4*i]+150*a[4*i+1]+29*a[4*i+2])>>8;
 for(let i=0;i<p.length;i++){
  const dx=p[i-w+1]+2*p[i+1]+p[i+w+1]-p[i-w-1]-2*p[i-1]-p[i+w-1];
  const dy=p[i+w-1]+2*p[i+w]+p[i+w+1]-p[i-w-1]-2*p[i-w]-p[i-w+1];
  const val=(i<w||i>p.length-w-2)?255:Math.max(14,255-.95*Math.sqrt(dx*dx+dy*dy)-.1*(255-p[i]));
  a[4*i]=a[4*i+1]=a[4*i+2]=val;a[4*i+3]=255
 }
 ctx.putImageData(im,0,0);return c
}
export function scene(canvas,pick){
 const ctx=canvas.getContext('2d',{alpha:false}),world=new T.Scene(),ray=new T.Raycaster();
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.z=30;
 let renderer,shader,assembly,id,sel=0,t=1,yaw,pitch,roll,zoom,tx,ty,mode='metal',pic,sketch,move=false,raf=0;
 let title='',width,height,scale,touches=new Map(),gesture=null;
 function gpu(){
  if(renderer)return true;
  const surface=document.createElement('canvas');
  const gl=surface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false});
  if(!gl)return false;
  renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:true});
  renderer.setClearColor(0,0);shader=studio();return true
 }
 function dispose(){
  if(!assembly)return;
  world.remove(assembly.root);assembly.root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});
  assembly=null
 }
 function reset(){
  yaw=id==='starter'?-.435:id==='piston'?-.66:-.46;pitch=.246;roll=0;zoom=1;tx=0;ty=0;move=false
 }
 function change(key){
  dispose();id=key;sel=0;t=1;reset();
  if(id&&gpu()){assembly=model(id,shader);world.add(assembly.root)}
  schedule();return !!assembly
 }
 function setPic(value){pic=value;sketch=null;mode=pic?'overlay':'metal';schedule()}
 function style(value){mode=value;if(mode==='sketch'&&pic&&!sketch)sketch=outline(pic);schedule()}
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 function draw(){
  raf=0;
  width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
  scale=Math.min(2,window.devicePixelRatio||1,1280/Math.max(width,height));
  const W=Math.round(width*scale),H=Math.round(height*scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  ctx.setTransform(scale,0,0,scale,0,0);
  const midX=width/2,midY=height/2;
  const bg=ctx.createRadialGradient(midX,midY,0,midX,midY,Math.max(width,height)*.65);
  bg.addColorStop(0,'#2b333e');bg.addColorStop(1,'#0c1016');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  if(pic&&mode!=='metal'){
   const src=mode==='sketch'?sketch:pic,fit=Math.min(width/src.width,height/src.height);
   const w=src.width*fit,h=src.height*fit;
   ctx.drawImage(src,midX-w/2,midY-h/2,w,h);
   if(mode==='overlay'&&assembly){ctx.fillStyle='rgba(6,10,17,.47)';ctx.fillRect(0,0,width,height)}
  }else{
   ctx.fillStyle='#92abc539';
   for(let x=midX%19;x<width;x+=19)for(let y=midY%19;y<height;y+=19)ctx.fillRect(x,y,1.15,1.15)
  }
  if(!assembly||mode==='photo'||mode==='sketch')return;
  const {root,parts}=assembly;
  const vertical=id!=='starter',span=id==='starter'?5.4+t*5.87:id==='injector'?6.4+t*5.35:5.74+t*3.1;
  const unit=Math.min((vertical?height:width)*.914/span,(vertical?width:height)*.88/(id==='piston'?5.4:4.7))*zoom;
  root.rotation.set(pitch,yaw,roll,'ZXY');
  root.position.set(tx*width/unit,ty*height/unit+(id==='starter'?-.57-.33*t:id==='piston'?-.36:0),0);
  for(const [i,p] of parts.entries()){
   p.group.position.copy(p.base).addScaledVector(p.move,t);
   p.group.traverse(m=>{
    if(!m.isMesh)return;
    m.material.color.copy(m.userData.color);
    if(i===sel)m.material.color.lerp(new T.Color(0xff9439),.43)
   })
  }
  cam.right=width/(2*unit);cam.left=-cam.right;cam.top=height/(2*unit);cam.bottom=-cam.top;cam.updateProjectionMatrix();
  if(renderer.domElement.width!==W||renderer.domElement.height!==H)renderer.setSize(W,H,false);
  renderer.render(world,cam);ctx.drawImage(renderer.domElement,0,0,width,height);
  const mark=parts[sel].group.localToWorld(parts[sel].focus.clone()).project(cam);
  const x=(mark.x+1)*midX,y=(1-mark.y)*midY;
  const bx=clamp(x+(vertical?(x<midX?-60:60):25),18,width-18),by=clamp(y+(vertical?-18:y<midY?-52:52),18,height-18);
  ctx.strokeStyle='#ffbb77';ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.stroke();
  ctx.fillStyle='#ffbb77';for(const [a,b,r] of [[x,y,3.8],[bx,by,13]]){ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#241205';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';ctx.fillText(String(sel+1).padStart(2,'0'),bx,by);
  if(title){
   ctx.font='600 12px system-ui';
   const length=ctx.measureText(title).width+16;
   const start=clamp(bx+(bx+length+19<width?16:-length-16),4,width-length-4);
   const lineY=(start<bx+15&&start+length>bx-15)?(by>46?by-29:by+29):by;
   ctx.fillStyle='#0c1016e8';ctx.fillRect(start,lineY-11,length,22);
   ctx.fillStyle='#ffcb9f';ctx.fillText(title,start+length/2,lineY+.5)
  }
 }
 function hit(e){
  if(!assembly||mode==='photo'||mode==='sketch')return;
  const box=canvas.getBoundingClientRect();
  const v=new T.Vector2((e.clientX-box.left)*2/box.width-1,1-(e.clientY-box.top)*2/box.height);
  ray.setFromCamera(v,cam);
  const target=ray.intersectObject(assembly.root,true)[0];if(target)pick(target.object.userData.index)
 }
 function start(){
  const [a,b]=[...touches.values()];if(!a){gesture=null;return}
  gesture={x:a.x,y:a.y,yaw,pitch,tx,ty,zoom,roll,pinch:b&&Math.hypot(a.x-b.x,a.y-b.y),angle:b&&Math.atan2(b.y-a.y,b.x-a.x),moved:!!b}
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});start()
 };
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId)||!gesture)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const [a,b]=[...touches.values()],dx=a.x-gesture.x,dy=a.y-gesture.y;
  if(Math.abs(dx)+Math.abs(dy)>4)gesture.moved=true;
  if(b&&gesture.pinch){
   zoom=clamp(gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/gesture.pinch,.3,4);
   roll=gesture.roll-Math.atan2(b.y-a.y,b.x-a.x)+gesture.angle
  }else if(move){
   tx=clamp(gesture.tx+dx/width,-.48,.48);ty=clamp(gesture.ty-dy/height,-.48,.48)
  }else{yaw=gesture.yaw+dx*.012;pitch=gesture.pitch+dy*.012}
  schedule()
 };
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(gesture&&!gesture.moved&&e.type==='pointerup')hit(e);
  touches.delete(e.pointerId);start();if(gesture)gesture.moved=true
 };
 const observer=new ResizeObserver(schedule);observer.observe(canvas);
 return {change,setPic,style,select(i,name){sel=i;title=name;schedule()},separate(v){t=v;schedule()},align(v){move=v},
  magnify(f){zoom=clamp(zoom*f,.3,4);schedule()},reset(){reset();schedule()},
  turn(a,b){yaw+=a;pitch+=b;schedule()},
  clear(){cancelAnimationFrame(raf);raf=0;touches.clear();gesture=null;dispose();renderer?.renderLists.dispose();pic=sketch=null;canvas.width=1;canvas.height=1}}
}

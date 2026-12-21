// Lecție verticală originală. Geometria și funcțiile pieselor provin din atelier.
import * as T from 'three';
import {model} from '../laborator/modele.js';
const frames=[
 [0,-1,'Ce face injectorul?','Transformă motorina sub presiune într-un jet fin, la momentul ales de calculatorul motorului.'],
 [4.6,2,'Corpul și racordul','Motorina vine din rampa comună. Prin racordul lateral intră în canalele din corpul injectorului.'],
 [9.4,0,'Bobina','Impulsul electric dat de calculator creează în bobină câmpul magnetic care acționează supapa.'],
 [14.3,1,'Supapa de control','Când supapa se deschide, presiunea din camera de comandă scade. Acul se poate ridica.'],
 [19.2,3,'Acul duzei','Când acul se ridică, motorina poate trece. Când se așază din nou pe scaun, injecția se oprește.'],
 [24.2,4,'Duza','Motorina trece prin orificii foarte mici. Jetul se desface în picături fine în cilindru.'],
 [29,5,'Șaiba de etanșare','La baza injectorului, șaiba etanșează contactul cu chiulasa și împiedică ieșirea gazelor de ardere.'],
 [34,-1,'Siguranța în atelier','Presiunea poate rămâne ridicată după oprirea motorului. Nu desface conductele. Cere verificarea în service.']
];
const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false});
canvas.width=720;canvas.height=1280;
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.setSize(720,760,false);renderer.setClearColor(0,0);
const w=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.z=30;
const {root,parts}=model('injector',null);w.add(root);
root.traverse(m=>{
 if(!m.isMesh)return;
 const mat=new T.MeshPhongMaterial({color:m.userData.color,shininess:47,specular:0x707886,side:T.DoubleSide});
 m.material.dispose();m.material=mat
});
const light=(x,y,z,c,intensity)=>{const a=new T.DirectionalLight(c,intensity);a.position.set(x,y,z);w.add(a)};
w.add(new T.HemisphereLight(0xfffaf3,0x8994a2,1.08));
light(-3,6,3,0xffeee0,2.4);light(4,3,-4,0x9acfff,3.8);light(3,-1,2,0xecf5ff,.72);light(-4,-2,-1,0xff924b,1.7);
const cream='#f7f5f0',orange='#ffb778',soft='#c4ccd7',dark='#0b1016';
function label(s,x,y,size,color=cream,weight=500,font='Inter'){
 g.font=weight+' '+size+'px "'+font+'",sans-serif';g.fillStyle=color;g.fillText(s,x,y)
}
function rule(x,y,u,v,col,width=1){
 g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>.5-.5*Math.cos(clamp(t)*Math.PI);
const bg=g.createRadialGradient(330,524,65,344,605,685);
bg.addColorStop(0,'#2c3643');bg.addColorStop(.58,'#141c27');bg.addColorStop(1,dark);
window.frame=t=>{
 const i=frames.findLastIndex(([start])=>start<=t),[start,num,title,body]=frames[i];
 const f=ease((t-1.6)/2.8)*(1-ease((t-33.8)/2.9)),unit=100-43*f;
 const transition=ease((t-start)/.45);
 g.globalAlpha=1;g.fillStyle=bg;g.fillRect(0,0,720,1280);
 for(let u=52;u<=672;u+=28)for(let v=180;v<880;v+=28)dot(u,v,1.12,'#8ba4c739');
 for(let k=0;k<8;k++)rule(44+80*k,35,44+80*k+70,35,k<=i?orange:'#343d4a',5);
 label('BINGO',42,99,42,cream,850);label('ATELIER  3D',211,98,24,orange,650);
 label('0'+(i+1)+'   /   08',559,97,22,soft,600);
 label('INJECTOR DIESEL     •     COMMON RAIL',45,146,23,soft,630);
 root.rotation.set(.195+.15*Math.sin(.63*t),-.59+.47*Math.sin(.326*t+.4)+.065*t*(1-f),.13*Math.cos(.28*t)+.21*(1-f),'ZXY');
 root.position.set(-1.06*f,.13*f,0);
 for(const [j,p] of parts.entries()){
  p.group.position.copy(p.base).addScaledVector(p.move,f);
  p.group.traverse(m=>{if(m.isMesh){
   m.material.color.copy(m.userData.color);
   if(j===num)m.material.color.lerp(new T.Color(0xff872e),.7*transition);
   m.material.emissive.setHex(j===num?0x542000:0x000000)
  }})
 }
 cam.right=360/unit;cam.left=-cam.right;cam.top=380/unit;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 renderer.render(w,cam);g.drawImage(renderer.domElement,0,143);
 if(num>=0){
  const piece=parts[num],anchor=piece.group.localToWorld(piece.focus.clone()).project(cam);
  const x=360*(1+anchor.x),y=143+380*(1-anchor.y);
  const y2=Math.max(227,Math.min(821,y+(num%2?54:-54)));
  g.globalAlpha=transition;
  rule(x,y,443,y2,orange,2);rule(443,y2,642,y2,orange,2);dot(x,y,13,'#ffb77850');dot(x,y,6,orange);
  label('REPER   0'+(num+1),475,y2-12,22,orange,680);
 }
 label('SCHEMĂ DIDACTICĂ',46,892,19,soft,650);
 rule(46,921,674,921,'#54606f',1.3);
 g.globalAlpha=i===0?1:transition;const dy=i===0?0:15*(1-transition);
 label(title,43,993+dy,title.length>18?47:54,i===7?orange:cream,750);
 g.font='500 29px "Inter",sans-serif';g.fillStyle=soft;
 let line='',yy=1053+dy;
 for(const word of body.split(' ')){
  if(g.measureText(line+' '+word).width>622){g.fillText(line,45,yy);yy+=41;line=''}
  line+=(line?' ':'')+word
 }
 g.fillText(line,45,yy);
 g.globalAlpha=1;
 label('BOSCH MOBILITY   /   DELPHI',45,1230,18,'#96a5b6',630);
 rule(462,1223,672,1223,'#465364',4);rule(462,1223,462+210*clamp(t/39.5),1223,orange,4);
 return canvas.toDataURL('image/jpeg',.952).split(',')[1]
}

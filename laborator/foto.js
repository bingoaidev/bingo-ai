export function reader(){
 let url,worker,timer;
 function reset(){
  clearTimeout(timer);worker?.terminate();worker=null;
  if(url)URL.revokeObjectURL(url);url=null
 }
 function run(pic,done){
  reset();
  const finish=text=>{reset();done(text)};
  try{
   const width=pic.width,height=pic.height,a=pic.getContext('2d').getImageData(0,0,width,height).data,pixels=new Uint8Array(width*height);
   for(let i=0;i<pixels.length;i++)pixels[i]=(a[4*i]*77+a[4*i+1]*150+a[4*i+2]*29)>>8;
   const inline=document.getElementById('ocrSource');
   if(inline)url=URL.createObjectURL(new Blob([inline.textContent],{type:'text/javascript'}));
   worker=new Worker(url||'ocr/engine.js');timer=setTimeout(()=>finish(''),60000);
   worker.onerror=()=>finish('');worker.onmessage=e=>finish(e.data.text?.trim()?.slice(0,1000)||'');
   worker.postMessage({width,height,pixels},[pixels.buffer])
  }catch{finish('')}
 }
 return {run,reset}
}
export async function preview(file){
 if(!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)||file.size>32*1024*1024)throw Error();
 const bmp=await createImageBitmap(file);
 try{
  const c=document.createElement('canvas'),s=Math.min(1,2100/Math.max(bmp.width,bmp.height));
  c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(bmp,0,0,c.width,c.height);
  return c
 }finally{bmp.close()}
}
export async function classify(pic,{endpoint,token},signal){
 const c=document.createElement('canvas'),s=Math.min(1,896/Math.max(pic.width,pic.height));
 c.width=Math.max(1,Math.round(pic.width*s));c.height=Math.max(1,Math.round(pic.height*s));
 c.getContext('2d').drawImage(pic,0,0,c.width,c.height);
 const image=c.toDataURL('image/jpeg',.74);c.width=c.height=1;
 if(image.length>540000)throw Error('Imagine prea mare. Alege o fotografie mai simplă.');
 const headers={'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;
 const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({image,consent:true}),signal,redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 if(!res.ok)throw Error(({401:'Verifică accesul la server în Setări.',429:'Limita de cereri a fost atinsă. Încearcă mai târziu.',503:'Analiza foto nu este activă pe acest server.'})[res.status]||'Analiza online nu este disponibilă.');
 return (await res.json()).family
}

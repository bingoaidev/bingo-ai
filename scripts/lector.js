// Worker dedicat, o singură pagină. Nu deschide conexiuni și nu scrie în stocare.
self.onmessage=async e=>{
 try{
  const {pixels,width,height}=e.data;
  if(!width||!height||width*height>5000000||pixels.length!==width*height)throw Error();
  const core=await TesseractCore({TesseractProgress:()=>{},print:()=>{},printErr:()=>{}});
  const binary=atob(RON),model=new Uint8Array(binary.length);
  for(let i=0;i<model.length;i++)model[i]=binary.charCodeAt(i);
  core.FS.writeFile('ron.traineddata',model);
  const api=new core.TessBaseAPI();
  if(api.Init(null,'ron',1)!==0)throw Error();
  api.SetPageSegMode(core.PSM_SINGLE_BLOCK);
  const ptr=core._malloc(pixels.length);
  core.HEAPU8.set(pixels,ptr);
  api.SetImage(ptr,width,height,1,width);
  api.SetSourceResolution(250);
  const text=api.GetUTF8Text(),quality=api.MeanTextConf();
  api.End();core._free(ptr);
  self.postMessage({text,quality})
 }catch{self.postMessage({error:true})}
}

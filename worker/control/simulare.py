"""Transport în memorie, cu rețeaua oprită. Concurența se verifică separat în SQLite."""
from intrebare import verify
import json,secrets,subprocess
from pathlib import Path

def local(route,code):
    req=route.request
    program="""
import worker from './unica.mjs';
import {contorSimulat} from '../test/contor.mjs';
import {readFileSync} from 'node:fs';
globalThis.fetch=()=>{throw Error('interzis')};
const {url,headers,body,code}=JSON.parse(readFileSync(0,'utf8'));
const env={AI:{run:async()=>({choices:[{message:{content:'Simulare locală pentru filtrul de aer, praf și motor.'}}]})},
  LIMITA_CHAT:{limit:async()=>({success:true})},CONTOR_PROBA:contorSimulat(),
  PROBA_PANA:Date.now()+60000,CONTROL_ACCES:code};
const response=await worker.fetch(new Request(url,{method:'POST',headers,body}),env);
process.stdout.write(JSON.stringify({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()}));
"""
    result=subprocess.run(['node','--input-type=module','-e',program],cwd=Path(__file__).parent,check=True,
        text=True,input=json.dumps(dict(url=req.url,headers=req.all_headers(),body=req.post_data,code=code)),capture_output=True,timeout=10)
    route.fulfill(**json.loads(result.stdout))

verify(secrets.token_hex(32),local)

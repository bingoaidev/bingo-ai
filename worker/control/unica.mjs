// Doar pentru serviciul de test existent. O singură întrebare, fără fotografie sau istoric.
import {probaUnica} from './proba-unica.mjs';
export {ContorZilnic} from '../src/index.js';

const model='@cf/zai-org/glm-4.7-flash';
export default {
  async fetch(request,env){
    const target=new URL(request.url);
    if(target.origin!=='https://bingo-ai-control-52269538376.workj2564.workers.dev')
      return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
    if(typeof env.AI?.run!=='function')
      return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
    let sent=false;
    const AI={async run(id,options){
      if(sent||id!==model||options.max_tokens!==128)throw Error('refuz');
      sent=true;
      const messages=[
        {role:'system',content:options.messages[0].content+' Răspunde în română în maximum două propoziții despre filtrul de aer al motorului, fără liste.'},
        options.messages[1]
      ];
      try{
        return await env.AI.run(model,{messages,max_completion_tokens:128,chat_template_kwargs:{enable_thinking:false}});
      }catch(e){
        // Nu înregistrăm corpul erorii externe.
        throw Error(Number(e?.status)===429?'429':'serviciu indisponibil');
      }
    }};
    return probaUnica(request,{AI,MODEL_PROBA:model,CONTROL_ACCES:env.CONTROL_ACCES,
      PROBA_PANA:env.PROBA_PANA,CONTOR_PROBA:env.CONTOR_PROBA,LIMITA_CHAT:env.LIMITA_CHAT});
  }
};

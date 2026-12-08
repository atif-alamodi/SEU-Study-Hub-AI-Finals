import {CreateMLCEngine,prebuiltAppConfig} from "https://esm.sh/@mlc-ai/web-llm@0.2.89";
let engine=null,model="";
self.onmessage=async({data})=>{const send=(type,value)=>postMessage({id:data.id,type,value});try{
 if(!engine||model!==data.model){if(engine){await engine.unload();engine=null}if(!prebuiltAppConfig.model_list.some(x=>x.model_id===data.model))throw Error("النموذج غير موجود في إصدار المحرك");engine=await CreateMLCEngine(data.model,{initProgressCallback:r=>send("progress",r.text||String(r.progress))},{context_window_size:4096});model=data.model}
 send("ready",true);
 const chunks=await engine.chat.completions.create({messages:data.messages,temperature:.25,max_tokens:Math.min(600,Math.max(100,data.maxTokens||320)),stream:true,extra_body:{enable_thinking:false}});
 let result="";for await(const c of chunks){let t=c.choices?.[0]?.delta?.content||"";if(t){result+=t;send("token",t)}}send("done",result);
 }catch(e){send("error",String(e?.message||e))}
};
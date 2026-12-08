(function(){
let engine=null,engineId="",cpu=null,active=false;
async function local(messages,mode,status){
 if(mode==="cpu"){if(!cpu){status("تحميل نموذج Qwen2.5-0.5B (CPU)؛ قد يستغرق وقتا.");const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2");env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;cpu=await pipeline("text-generation","onnx-community/Qwen2.5-0.5B-Instruct",{device:"wasm",dtype:"q4",progress_callback:p=>{if(p.status==="progress")status("تحميل النموذج الخفيف: "+Math.round(p.progress||0)+"%")}})}
 status("يولّد النموذج المحلي الخفيف الإجابة...");let r=await cpu(messages,{max_new_tokens:320,do_sample:false,return_full_text:false});let o=r?.[0]?.generated_text;return Array.isArray(o)?o[o.length-1]?.content:String(o||"")}
 if(!navigator.gpu)throw Error("WebGPU غير متاح في هذا المتصفح. اختر النموذج الخفيف CPU أو استخدم Chrome حديثا.");
 let adapter=await navigator.gpu.requestAdapter();if(!adapter)throw Error("لم تتوفر بطاقة WebGPU؛ اختر CPU.");
 let size=mode==="large"?"7B":"1.5B",quant=adapter.features.has("shader-f16")?"q4f16_1":"q4f32_1",id="Qwen2.5-"+size+"-Instruct-"+quant+"-MLC";
 if(engine&&engineId!==id){await engine.unload();engine=null;engineId=""}
 if(!engine){status("تحميل Qwen2.5 "+size+" لأول مرة؛ تحفظ الأوزان في المتصفح.");const webllm=await import("https://esm.run/@mlc-ai/web-llm@0.2.89");engine=await webllm.CreateMLCEngine(id,{initProgressCallback:p=>status(p.text||("تحميل "+Math.round((p.progress||0)*100)+"%"))},{context_window_size:4096});engineId=id}
 status("يولّد Qwen2.5 "+size+" الإجابة من المقاطع المسترجعة...");let r=await engine.chat.completions.create({messages,temperature:.2,max_tokens:600});return r.choices?.[0]?.message?.content||"";
}
async function remote(messages,key,status){if(!key)throw Error("أدخل مفتاح OpenRouter الخاص بك أولا. لن يحفظه الموقع.");status("اتصال بنموذج Qwen2.5-7B عبر OpenRouter...");let res=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify({model:"qwen/qwen-2.5-7b-instruct",messages,temperature:.2,max_tokens:850}),signal:AbortSignal.timeout(90000)});let d=await res.json();if(!res.ok)throw Error(d.error?.message||"خطأ من خدمة النموذج: "+res.status);return d.choices?.[0]?.message?.content||""}
async function generate(messages,mode,key,status){if(active)throw Error("هناك طلب قيد التنفيذ.");active=true;try{let result=mode==="remote"?await remote(messages,key,status):await local(messages,mode,status);if(!result.trim())throw Error("لم ينتج النموذج إجابة.");return result}finally{active=false}}
window.SEUModel={generate};
})();
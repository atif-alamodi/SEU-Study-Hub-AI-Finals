// Vercel serverless endpoint. Configure TUTOR_ACCESS_CODE before deploying.
export const config={runtime:"edge"};
export default async function handler(req){
 const origin=req.headers.get("origin"),allowed="https://atif-alamodi.github.io";
 const headers={"Access-Control-Allow-Origin":allowed,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Cache-Control":"no-store"};
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 const err=(status,message)=>new Response(JSON.stringify({error:{message}}),{status,headers:{...headers,"Content-Type":"application/json"}});
 if(req.method!=="POST"||origin!==allowed)return err(403,"Origin not allowed");
 const secret=process.env.TUTOR_ACCESS_CODE;
 if(!secret||req.headers.get("authorization")!=="Bearer "+secret)return err(401,"Tutor access code required");
 const token=process.env.AI_GATEWAY_API_KEY||req.headers.get('x-vercel-oidc-token')||process.env.VERCEL_OIDC_TOKEN;
 if(!token)return err(503,"AI Gateway is not configured");
 let body;try{const raw=await req.text();if(raw.length>28000)return err(413,"Request too large");body=JSON.parse(raw)}catch(e){return err(400,"Invalid request")}
 if(!Array.isArray(body.messages)||body.messages.length>12||body.messages.some(m=>!["system","user","assistant"].includes(m.role)||typeof m.content!=="string"))return err(400,"Invalid messages");
 const upstream=await fetch("https://ai-gateway.vercel.sh/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({model:"alibaba/qwen-3-30b",messages:body.messages,stream:true,temperature:.25,max_tokens:1200})});
 return new Response(upstream.body,{status:upstream.status,headers:{...headers,"Content-Type":upstream.headers.get("content-type")||"text/event-stream"}});
}
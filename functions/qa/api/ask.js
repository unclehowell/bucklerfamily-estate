import { loadQa, json, slim, score } from "./_shared.js";
export async function onRequestOptions(){return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS"}});}
export async function onRequestGet(ctx){
 const q=new URL(ctx.request.url).searchParams.get("q")||"";
 if(!q.trim())return json({error:"Add ?q= with a search term."},400);
 try{const {items}=await loadQa(ctx);const rows=items.map(x=>[score(q,x),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||String(b[1].answered||"").localeCompare(String(a[1].answered||"")));
 return json({q,source:"base snapshot + correspondence supplement",count:rows.length,results:rows.slice(0,40).map(x=>slim(x[1]))});}
 catch(e){return json({error:"qa_dataset_unavailable"},503,"no-store");}
}
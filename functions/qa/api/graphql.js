import { loadQa, json, cors, slim, score } from "./_shared.js";
export async function onRequestOptions(){return new Response(null,{status:204,headers:cors});}
export async function onRequestGet(){return json({schema:{queries:{search:{args:["q","limit?"],returns:"Record[]"},qa:{args:["id"],returns:"Record"},parties:{args:[],returns:"PartyCount[]"},open:{args:["limit?"],returns:"Record[]"}},Record:["id","body","question","answer","status","kind","reference","asked","answered","due","sources"]},note:"POST JSON with query: search | qa | parties | open",example:{query:"search",q:"WA231076",limit:10}});}
export async function onRequestPost(ctx){
 let b;try{b=await ctx.request.json();}catch{return json({errors:[{message:"invalid JSON body"}]},400);}
 try{const {items}=await loadQa(ctx),op=b.query||b.operationName||"";
  if(op==="qa"){const id=b.id||b.variables&&b.variables.id,x=items.find(r=>r.id===id);return x?json({data:{qa:slim(x)}}):json({data:{qa:null},errors:[{message:"not found"}]},404);}
  if(op==="search"){const q=String(b.q||b.variables&&b.variables.q||""),limit=Math.min(50,Math.max(1,Number(b.limit||b.variables&&b.variables.limit)||20)),hits=items.map(x=>[score(q,x),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);return json({data:{search:hits.slice(0,limit).map(x=>slim(x[1]))}});}
  if(op==="parties"){const m=new Map();items.forEach(x=>{const k=x.body||"Unspecified",v=m.get(k)||{body:k,count:0};v.count++;m.set(k,v);});return json({data:{parties:[...m.values()].sort((a,b)=>b.count-a.count)}});}
  if(op==="open"){const limit=Math.min(100,Math.max(1,Number(b.limit||b.variables&&b.variables.limit)||30)),hits=items.filter(x=>["pending","no reply","open"].includes(x.status)).sort((a,b)=>String(b.asked||"").localeCompare(String(a.asked||"")));return json({data:{open:hits.slice(0,limit).map(slim)}});}
  return json({errors:[{message:"Unknown query. Use search | qa | parties | open"}]},400);
 }catch{return json({errors:[{message:"dataset unavailable"}]},503,"no-store");}
}
import { loadQa, json, cors, slim, score } from "./_shared.js";
const TOOLS=[
 {name:"search_qa",description:"Search questions and answers by keyword, public-body name, reference or natural language.",inputSchema:{type:"object",properties:{q:{type:"string"},limit:{type:"integer"}},required:["q"]}},
 {name:"get_qa",description:"Fetch one question-and-answer record by its stable ID.",inputSchema:{type:"object",properties:{id:{type:"string"}},required:["id"]}},
 {name:"list_parties",description:"List organisations and research lanes with record counts.",inputSchema:{type:"object",properties:{}}},
 {name:"list_open",description:"List pending, no-reply and open questions; withdrawn records are excluded.",inputSchema:{type:"object",properties:{limit:{type:"integer"}}}}
];
export async function onRequestOptions(){return new Response(null,{status:204,headers:cors});}
export async function onRequestGet(){return json({protocol:"webmcp",version:"0.1",name:"bucklerfamily-qa",description:"Public Q&A register for Great House Farm / Tŷ Mawr, Llandough.",tools:TOOLS,endpoints:{tools_list:"GET /qa/api/mcp",tools_call:"POST /qa/api/mcp",ask:"GET /qa/api/ask?q=",dump:"GET /qa/api/qa.json",graphql:"POST /qa/api/graphql"}});}
export async function onRequestPost(ctx){
 let body;try{body=await ctx.request.json();}catch{return json({error:"invalid_json"},400);}
 const method=body.method||"tools/call";if(method==="tools/list"||method==="initialize")return json({protocol:"webmcp",version:"0.1",tools:TOOLS});
 const name=body.name||body.params&&body.params.name,args=body.arguments||body.params&&body.params.arguments||body.params||{};
 if(!name)return json({error:"tool name required"},400);
 try{const {items}=await loadQa(ctx);let result;
  if(name==="search_qa"){const q=String(args.q||"").trim();if(!q)return json({error:"q is required"},400);const hits=items.map(x=>[score(q,x),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||String(b[1].answered||"").localeCompare(String(a[1].answered||"")));result={count:hits.length,results:hits.slice(0,Math.min(50,Math.max(1,Number(args.limit)||20))).map(x=>slim(x[1]))};}
  else if(name==="get_qa"){const id=String(args.id||"");const hit=items.find(x=>x.id===id);result=hit?slim(hit):{error:"not_found",id};}
  else if(name==="list_parties"){const m=new Map();items.forEach(x=>{const k=x.body||"Unspecified",v=m.get(k)||{body:k,count:0};v.count++;m.set(k,v);});result={parties:[...m.values()].sort((a,b)=>b.count-a.count||a.body.localeCompare(b.body))};}
  else if(name==="list_open"){const hits=items.filter(x=>["pending","no reply","open"].includes(x.status)).sort((a,b)=>String(b.asked||"").localeCompare(String(a.asked||"")));result={count:hits.length,results:hits.slice(0,Math.min(100,Math.max(1,Number(args.limit)||30))).map(slim)};}
  else result={error:"unknown_tool",name};
  return json({ok:!result.error,tool:name,result});
 }catch{return json({ok:false,error:"qa_dataset_unavailable"},503,"no-store");}
}
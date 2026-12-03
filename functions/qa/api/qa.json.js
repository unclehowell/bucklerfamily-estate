import { loadQa, json } from "./_shared.js";
export async function onRequestOptions(){return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, OPTIONS"}});}
export async function onRequestGet(ctx){
 try{const data=await loadQa(ctx);return json({schema:"bucklerfamily-qa/1",...data});}
 catch(e){return json({error:"qa_dataset_unavailable",detail:String(e&&e.message||e)},503,"no-store");}
}
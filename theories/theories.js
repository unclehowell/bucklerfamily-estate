/* Theories v0.5.0 (25 Dec 2026) - Cedwyn editors.
   The page is server-rendered from data/theories.json by tools/theories_sync.py; this script adds the filters, the changelog
   modal, the page name in the header, and WebMCP tools for agents. Theories has no N-of-59 slot yet (v0.2.0). */
(function(){
var d=document,NAME="Theories";
function num(){var n=d.querySelector(".ghf-v2-chain .ghf-v2-name");if(!n)return false;
 var b=n.querySelector("b");if(b&&b.textContent!==NAME)b.textContent=NAME;
 return true;}
function strip(){var up=d.querySelector(".ghf-v2-up");if(!up)return false;
 var want=up.classList.contains("cw-gdn-on")?"":"none";
 if((up.style.getPropertyValue("display")||"")!==want){
  if(want){up.style.setProperty("display","none","important");up.setAttribute("aria-hidden","true");}
  else{up.style.removeProperty("display");up.removeAttribute("aria-hidden");}
  try{window.dispatchEvent(new Event("resize"));}catch(e){}}
 return true;}
function both(){var a=num(),b=strip();return a&&b;}
var n=0,iv=setInterval(function(){if(both()||++n>150){clearInterval(iv);var h=d.querySelector(".ghf-v2");
 if(h)new MutationObserver(both).observe(h,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});}},100);
d.addEventListener("ghf-lang-change",function(){setTimeout(both,0);});
})();
(function(){
var d=document,nav=d.querySelector(".th-filter"),cards=[].slice.call(d.querySelectorAll(".th-card"));
if(nav&&cards.length){nav.hidden=false;
 nav.addEventListener("click",function(ev){var b=ev.target.closest("button[data-f]");if(!b)return;var f=b.getAttribute("data-f");
  [].forEach.call(nav.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
  cards.forEach(function(c){var s=c.getAttribute("data-status");c.hidden=!(f==="all"||s===f);});});}
var dlg=d.getElementById("th-changelog"),opener=null;
d.addEventListener("click",function(ev){var o=ev.target.closest("[data-th-info]");if(o&&dlg&&dlg.showModal){ev.preventDefault();opener=o;dlg.showModal();}
 if(ev.target.closest("[data-th-close]")&&dlg)dlg.close();if(ev.target===dlg)dlg.close();});
if(dlg)dlg.addEventListener("close",function(){if(opener&&opener.focus)opener.focus();});
var db=null;function load(){if(db)return Promise.resolve(db);return fetch("data/theories.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(j){db=j;return j;});}
var mc=(navigator&&navigator.modelContext)||d.modelContext;
if(mc&&typeof mc.registerTool==="function"){try{
 mc.registerTool({name:"theories_list",description:"List the family's working theories (each not checked), with status, the evidence IDs each rests on, what cuts against it and what would test it. Optional filter status: 'open', 'tested' or 'archived'.",
  inputSchema:{type:"object",properties:{status:{type:"string",enum:["open","tested","archived"]}}},
  execute:function(a){return load().then(function(j){var e=j.theories.filter(function(x){return !a||!a.status||x.status===a.status;});return {content:[{type:"text",text:JSON.stringify(e)}]};});}});
 mc.registerTool({name:"theories_get",description:"Return one working theory by id (TH-01, TH-02, ...).",
  inputSchema:{type:"object",properties:{id:{type:"string"}},required:["id"]},
  execute:function(a){return load().then(function(j){var e=j.theories.filter(function(x){return x.id===(a&&a.id);});return {content:[{type:"text",text:JSON.stringify(e[0]||null)}]};});}});
}catch(e){}}
})();

/* v0.3.0 dashboard: gauges/bars derived from the cards in the page; tap opens the full existing text in a modal. */
(function(){
var d=document,dlg=d.getElementById("th-detail");if(!dlg||!dlg.showModal)return;
var body=d.getElementById("th-detail-body"),title=d.getElementById("th-detail-title"),opener=null;
var cards=[].slice.call(d.querySelectorAll(".th-list .th-card"));
function counts(card){return{f:card.querySelectorAll(".th-for .th-ev").length,
 a:card.querySelectorAll(".th-against li:not(.th-none)").length,
 t:card.querySelectorAll(".th-test .th-ev").length};}
/* Re-derive the visible gauges/bars from the cards so they stay truthful after a data sync. */
var tot={f:0,a:0,t:0},open=0,tested=0,archived=0,max=1;
cards.forEach(function(c){var n=counts(c);tot.f+=n.f;tot.a+=n.a;tot.t+=n.t;max=Math.max(max,n.f+n.a);
 var s=c.getAttribute("data-status");if(s==="tested")tested++;else if(s==="archived")archived++;else open++;});
function setGauge(kind,n,p){var g=d.querySelector('[data-th-gauge="'+kind+'"]');if(!g)return;
 var num=g.querySelector(".th-ring-n");if(num)num.textContent=n;
 var ring=g.querySelector(".th-ring");if(ring)ring.style.setProperty("--p",p);}
setGauge("all",cards.length,100);
setGauge("open",open,cards.length?Math.round(100*open/cards.length):0);
setGauge("tested",tested,cards.length?Math.round(100*tested/cards.length):0);
setGauge("archived",archived,cards.length?Math.round(100*archived/cards.length):0);
/* records ring % (share in the central catalogue) stays as server-rendered; only its number is re-derived */
(function(){var g=d.querySelector('[data-th-gauge="records"] .th-ring-n');if(g)g.textContent=tot.f+tot.t;})();
setGauge("against",tot.a,100);
cards.forEach(function(c){var bar=d.querySelector('[data-th-open="'+c.id+'"]');if(!bar)return;var n=counts(c);
 var f=bar.querySelector(".th-seg-for"),a=bar.querySelector(".th-seg-against"),lab=bar.querySelector(".th-bar-n");
 if(f)f.style.width=Math.round(100*n.f/max)+"%";if(a)a.style.width=Math.round(100*n.a/max)+"%";
 if(lab)lab.textContent=n.f+" for · "+n.a+" against";});
function show(head,node){title.textContent=head;body.innerHTML="";body.appendChild(node);
 if(!dlg.open)dlg.showModal();body.scrollTop=0;}
function hyp(){var p=d.createElement("p");p.className="th-hyp";
 p.textContent="Hypothesis — not a finding. Shown with what cuts against it and what would test it.";return p;}
function openTheory(id,src){var card=d.getElementById(id);if(!card)return;opener=src||opener;
 var wrap=d.createElement("div");wrap.appendChild(hyp());
 var clone=card.cloneNode(true);clone.removeAttribute("id");clone.hidden=false;wrap.appendChild(clone);
 var idEl=card.querySelector(".th-id");
 show((idEl?idEl.textContent+" · ":"")+"Hypothesis, not a finding",wrap);
 try{history.replaceState(null,"","#"+id);}catch(e){}}
function pickList(list){var wrap=d.createElement("div");wrap.appendChild(hyp());
 list.forEach(function(c){var b=d.createElement("button");b.type="button";b.className="th-pick";
  var id=c.querySelector(".th-id"),h=c.querySelector("h3"),st=c.querySelector(".th-st");
  b.innerHTML="<b></b> · <span></span><br><small></small>";
  b.querySelector("b").textContent=id?id.textContent:"";
  b.querySelector("span").textContent=h?h.textContent:"";
  b.querySelector("small").textContent=st?st.textContent:"";
  b.addEventListener("click",function(){openTheory(c.id,b);});wrap.appendChild(b);});
 return wrap;}
function openGauge(kind,src){opener=src||opener;
 if(kind==="open"||kind==="tested"||kind==="archived"){
  var head=kind==="open"?"Open hypotheses":(kind==="tested"?"Tested hypotheses":"Archived theories");
  show(head,pickList(cards.filter(function(c){return c.getAttribute("data-status")===kind;})));return;}
 if(kind==="records"||kind==="against"){var wrap=d.createElement("div");wrap.appendChild(hyp());
  var p=d.createElement("p");
  p.textContent=kind==="records"
   ?(tot.f+tot.t)+" record IDs are cited: "+tot.f+" records the theories rest on and "+tot.t+
    " records named as tests. Tap a theory bar to see each one."
   :tot.a+" points are recorded against the theories. Tap a theory bar to read them in full.";
  wrap.appendChild(p);wrap.appendChild(pickList(cards));
  show(kind==="records"?"Records cited":"Points against",wrap);return;}
 var wrap2=d.createElement("div");
 [".th-lede",".th-scope",".th-how"].forEach(function(sel){var el=d.querySelector(sel);
  if(el)wrap2.appendChild(el.cloneNode(true));});
 wrap2.appendChild(pickList(cards));
 show(cards.length+" hypotheses, not findings",wrap2);}
d.addEventListener("click",function(ev){
 var bar=ev.target.closest("[data-th-open]");if(bar){openTheory(bar.getAttribute("data-th-open"),bar);return;}
 var g=ev.target.closest("[data-th-gauge]");if(g){openGauge(g.getAttribute("data-th-gauge"),g);return;}
 if(ev.target.closest("[data-th-detail-close]"))dlg.close();
 if(ev.target===dlg)dlg.close();});
dlg.addEventListener("close",function(){try{history.replaceState(null,""," ");}catch(e){}
 if(opener&&opener.focus)opener.focus();});
function fromHash(){var id=(location.hash||"").slice(1);
 if(id&&d.getElementById(id)&&d.getElementById(id).classList.contains("th-card"))openTheory(id,null);}
window.addEventListener("hashchange",fromHash);fromHash();
})();

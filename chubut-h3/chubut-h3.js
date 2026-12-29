/* Header: the header's third row shows only the shared Garden banner. v0.2.3 (4 Dec 2026, bucklerfamily-estate#141): the page no longer writes its own name and position number into the header; the shared header owns the number. - Cedwyn editors */
(function(){
var d=document;
function strip(){var up=d.querySelector(".ghf-v2-up");if(!up)return false;
 var want=up.classList.contains("cw-gdn-on")?"":"none";
 if((up.style.getPropertyValue("display")||"")!==want){
  if(want){up.style.setProperty("display","none","important");up.setAttribute("aria-hidden","true");}
  else{up.style.removeProperty("display");up.removeAttribute("aria-hidden");}
  try{window.dispatchEvent(new Event("resize"));}catch(e){}}
 return true;}
function both(){return strip();}
var n=0,iv=setInterval(function(){if(both()||++n>150){clearInterval(iv);var h=d.querySelector(".ghf-v2");
 if(h)new MutationObserver(both).observe(h,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});}},100);
d.addEventListener("ghf-lang-change",function(){setTimeout(both,0);});
})();

/* v0.3.0 (27 Dec 2026): map and controls only, per the 23 Dec purge — but working.
   Tapping a field opens its detail in a map popup (the purge had removed the panel
   the click wrote into, so taps did nothing). One map, Chubut coast / Llandough
   switch. Outline and catalogue slice are cached on the visitor's device and used
   as a fallback, so the page still opens from the mirror if the main address is down. */
(function(){
var d=document,BLUE="#1f4f7a",HEX="#4E8CC8",GOLD="#C8900E",RES=12,DATA=null,SIDE="chubut";
var map=null,renderer=null,outGroup=null,hexGroup=null,seaGroup=null,osm=null,img=null,selected=null;
function fmt(n){return n.toLocaleString("en-GB");}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
/* v0.2.1: the {s} host form is the one the site build's allowed_tile_templates lists (themes.json); the bare host form of v0.1.1
   was rewritten by the build into an archive link, so no tiles loaded on the live page. */
/* v0.2.2: the Chubut site is open steppe that OpenStreetMap has not mapped in detail, so from zoom 15 its standard tiles there
   are one plain land colour (103-byte PNGs, all HTTP 200): the map looked pale and blank after zooming in, with only the seams
   between identical tiles showing. Satellite / Street map switch; Chubut opens on satellite imagery (the World Imagery
   template the site build already allows, as on /maps/; real imagery to zoom 17, enlarged beyond), Llandough on street map. */
function makeTiles(){
 var o={referrerPolicy:"strict-origin-when-cross-origin",maxZoom:19};
 osm=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",L.extend({subdomains:"abc",maxNativeZoom:19,attribution:"© OpenStreetMap contributors"},o));
 img=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",L.extend({maxNativeZoom:17,attribution:"Imagery: Esri, Maxar, Earthstar Geographics and the GIS User Community"},o));
}
function setBase(sat){
 var want=sat?img:osm,other=sat?osm:img;
 if(map.hasLayer(other))map.removeLayer(other);
 if(!map.hasLayer(want))want.addTo(map);
}
/* Field size from its own outline (spherical excess, good to well under 1% at field scale). */
function ringAreaM2(rg){
 var R=6378137,total=0;
 for(var i=0;i<rg.length;i++){
  var a=rg[i],b=rg[(i+1)%rg.length];
  total+=(b[1]-a[1])*Math.PI/180*(2+Math.sin(a[0]*Math.PI/180)+Math.sin(b[0]*Math.PI/180));
 }
 return Math.abs(total*R*R/2);
}
function parcelAreaHa(p){
 var m2=0;p.parts.forEach(function(rg){m2+=ringAreaM2(rg);});
 return m2/10000;
}
function show(p,ll,layer){
 if(selected&&selected!==layer)selected.setStyle({color:GOLD,weight:1.6,fillOpacity:.04});
 selected=layer;
 layer.setStyle({color:BLUE,weight:2.6,fillOpacity:.18});
 var ha=parcelAreaHa(p),ac=ha*2.47105;
 var cell=(window.h3&&RES)?h3.latLngToCell(ll.lat,ll.lng,RES):"";
 var html="<div class=\"ch3-pop\"><b>Field "+esc(p.no)+"</b>"+
  "<div>"+(SIDE==="chubut"?"Chubut coast (transposed outline)":"Llandough (Tithe H3 map)")+"</div>"+
  "<div>Size from its outline: "+ha.toFixed(2)+" ha ("+ac.toFixed(2)+" acres)</div>"+
  (cell?"<div>H3 res "+RES+": <code>"+esc(cell)+"</code></div>":"")+
  "<div class=\"ch3-pop-links\"><a href=\"https://cedwyn.bucklerfamily.estate/dartboard/tithe-h3/\">Tithe H3</a> · "+
  "<a href=\"https://bucklerfamily.estate/catalogue/?id=EV-0211\">EV-0211 plan</a> · "+
  "<a href=\"https://bucklerfamily.estate/catalogue/?id=EV-0215\">EV-0215 tithe</a></div></div>";
 L.popup({maxWidth:300}).setLatLng(ll).setContent(html).openOn(map);
}
function cellsFor(S,res){
 var set={};
 if(res===8){S.parcels.forEach(function(p){set[h3.latLngToCell(p.c[0],p.c[1],8)]=1;});}
 else S.parcels.forEach(function(p){p.parts.forEach(function(rg){h3.polygonToCells(rg,res).forEach(function(c){set[c]=1;});});});
 return Object.keys(set);
}
function drawHex(){
 hexGroup.clearLayers();
 var st=d.getElementById("h3stat");
 if(!RES||!window.h3){if(st)st.textContent="";return;}
 var cs=cellsFor(DATA[SIDE],RES);
 cs.forEach(function(c){L.polygon(h3.cellToBoundary(c),{renderer:renderer,color:HEX,weight:RES>=13?.4:.8,fillColor:HEX,fillOpacity:.45,interactive:false}).addTo(hexGroup);});
 if(st)st.textContent="res "+RES+": "+fmt(cs.length)+" cells · "+(SIDE==="chubut"?"Chubut coast":"Llandough");
}
function renderSide(fit){
 var S=DATA[SIDE];
 outGroup.clearLayers();seaGroup.clearLayers();selected=null;
 var all=[];
 S.parcels.forEach(function(p){p.parts.forEach(function(rg){
  var pl=L.polygon(rg,{renderer:renderer,color:GOLD,weight:1.6,fill:true,fillOpacity:.04,fillColor:GOLD});
  pl.on("click",function(e){show(p,e.latlng,pl);});
  pl.addTo(outGroup);all.push(pl);
 });});
 L.polyline([S.centre,S.coast],{color:BLUE,weight:2.5,dashArray:"6 6"}).addTo(seaGroup);
 L.circleMarker(S.centre,{radius:5,color:"#fff",weight:2,fillColor:BLUE,fillOpacity:1}).addTo(seaGroup);
 L.circleMarker(S.coast,{radius:4,color:"#fff",weight:2,fillColor:BLUE,fillOpacity:1}).addTo(seaGroup);
 var mid=[(S.centre[0]+S.coast[0])/2,(S.centre[1]+S.coast[1])/2];
 L.tooltip({permanent:true,direction:"center",className:"ch3-lbl",interactive:false})
  .setLatLng(mid).setContent((S.d_centre_m/1000).toFixed(2)+" km to the sea").addTo(seaGroup);
 var ob=d.getElementById("l-out");
 if(ob&&!ob.checked&&map.hasLayer(outGroup))map.removeLayer(outGroup);
 if(ob&&ob.checked&&!map.hasLayer(outGroup))outGroup.addTo(map);
 setBase(SIDE==="chubut");
 if(fit){
  var b=L.latLngBounds([S.coast]);
  all.forEach(function(x){b.extend(x.getBounds());});
  map.fitBounds(b,{padding:[18,18]});
 }
 drawHex();
}
function setSide(side){
 SIDE=side;
 d.getElementById("side-chubut").setAttribute("aria-pressed",side==="chubut"?"true":"false");
 d.getElementById("side-wales").setAttribute("aria-pressed",side==="wales"?"true":"false");
 if(DATA&&map)renderSide(true);
}
/* Device cache: fresh copy when the network answers, last good copy when it does not. */
function cachedJSON(url,key){
 return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
 .then(function(j){try{localStorage.setItem(key,JSON.stringify(j));}catch(e){}return j;})
 .catch(function(){
  try{var s=localStorage.getItem(key);if(s)return JSON.parse(s);}catch(e){}
  return null;
 });
}
function start(){
 if(!window.L||!window.h3){return setTimeout(start,60);}
 map=L.map("map",{preferCanvas:true,zoomControl:true,scrollWheelZoom:false});
 makeTiles();
 L.control.layers({"Satellite":img,"Street map":osm},null,{collapsed:true,position:"topright"}).addTo(map);
 L.control.scale({imperial:true,metric:true}).addTo(map);
 renderer=L.canvas({padding:.3});
 seaGroup=L.layerGroup().addTo(map);
 hexGroup=L.layerGroup().addTo(map);
 outGroup=L.layerGroup().addTo(map);
 /* Wheel zoom only after the visitor clicks into the map, so page scrolling is never trapped. */
 map.on("click focus",function(){map.scrollWheelZoom.enable();});
 map.getContainer().addEventListener("mouseleave",function(){map.scrollWheelZoom.disable();});
 d.getElementById("side-chubut").addEventListener("click",function(){setSide("chubut");});
 d.getElementById("side-wales").addEventListener("click",function(){setSide("wales");});
 var sel=d.getElementById("l-res");
 sel.addEventListener("change",function(){RES=+sel.value;if(DATA)drawHex();});
 var ob=d.getElementById("l-out");
 ob.addEventListener("change",function(){
  if(ob.checked)outGroup.addTo(map);else map.removeLayer(outGroup);
 });
 var full=d.getElementById("ch3-full");
 full.addEventListener("click",function(){
  var el=d.getElementById("map");
  if(d.fullscreenElement)d.exitFullscreen();
  else if(el.requestFullscreen)el.requestFullscreen();
 });
 d.addEventListener("fullscreenchange",function(){setTimeout(function(){map.invalidateSize();},80);});
 cachedJSON("data/outline.json?v=0.1.0","ch3-outline-v0.1.0").then(function(j){
  var st=d.getElementById("h3stat");
  if(!j){if(st)st.textContent="The outline could not be loaded. Check your connection and reload.";return;}
  DATA=j;renderSide(true);
 });
}
start();
})();

/* Records: this webapp's own catalogue slice, data/slice.json (built by tools/build_slice.py
   from data/sources.json + data/central.json, which tools/sync_central.py refreshes read-only
   from the central catalogue every 6 h). Shown in the About box, not under the map.
   Cached on the device; the page works without it. */
(function(){
var d=document,ul=d.getElementById("recs-list"),note=d.getElementById("slice-note");
if(!ul)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function render(slice){
 if(!slice||!slice.records||!slice.records.length){
  ul.innerHTML="<li>EV-0211 (Stewart survey plan, 1824) and EV-0215 (1841 tithe apportionment) — see the catalogue.</li>";
  return;
 }
 ul.innerHTML=slice.records.map(function(r){
  var c=r.central||{};
  return "<li><a href=\"https://bucklerfamily.estate/catalogue/?id="+encodeURIComponent(r.id)+"\">"+esc(r.id)+
   (c.date_display?" ("+esc(c.date_display)+")":"")+"</a>"+
   (c.title?": "+esc(c.title):"")+
   (c.status?" <small>· "+esc(c.status)+"</small>":"")+
   (r.used_for?"<span class=\"u\">Used for "+esc(r.used_for)+".</span>":"")+"</li>";
 }).join("");
 if(note&&slice.generated_utc){
  note.textContent="This webapp's own copy of the catalogue, made "+slice.generated_utc.slice(0,10)+
   " from the central catalogue. The centre stays the source of truth; this copy is refreshed by the webapp's update cycle.";
 }
}
fetch("data/slice.json?v=0.3.0").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
.then(function(j){try{localStorage.setItem("ch3-slice-v0.3.0",JSON.stringify(j));}catch(e){}render(j);})
.catch(function(){
 try{var s=localStorage.getItem("ch3-slice-v0.3.0");if(s){render(JSON.parse(s));return;}}catch(e){}
 render(null);
});
})();

/* About + changelog dialogs. */
(function(){
var d=document;
function wire(id,openers){
 var m=d.getElementById(id);if(!m)return;
 function op(e){if(e)e.preventDefault();if(m.showModal){if(!m.open)m.showModal();}else m.setAttribute("open","");}
 function cl(){if(m.close)m.close();else m.removeAttribute("open");}
 Array.prototype.forEach.call(d.querySelectorAll(openers),function(b){b.addEventListener("click",op);});
 Array.prototype.forEach.call(m.querySelectorAll("[data-ch3-close]"),function(b){b.addEventListener("click",cl);});
 m.addEventListener("click",function(e){if(e.target===m)cl();});
 if(location.hash==="#"+id)op();
}
wire("about","[data-ch3-about]");
wire("changelog","[data-ch3-info]");
})();

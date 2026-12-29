(function(){
var S={1:'Before the 1897 trials',2:'Williams and Marconi',3:'The German observer',4:'War Ag and Parcel B',5:'Crichel Down, 1958',0:'Later context'};
var st={strand:'all',label:'all'},data=[],meta={};
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* Sort by the first year named in the free-text date, so entries added
   later (MIL-036 to MIL-040) sit in their true place, not at the end. */
function yearOf(e){var m=String(e.date||'').match(/\d{4}/);return m?parseInt(m[0],10):9999}
function btns(id,opts,key){var el=document.getElementById(id);el.innerHTML='';opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.textContent=o[1];b.setAttribute('aria-pressed',String(st[key]==o[0]));b.onclick=function(){st[key]=o[0];draw()};el.appendChild(b)})}
function tiles(){
  var rec=data.filter(function(e){return e.label=='record'}).length;
  var tes=data.filter(function(e){return e.label=='testimony'}).length;
  var hyp=data.filter(function(e){return e.label=='hypothesis'}).length;
  var ids=data.filter(function(e){return e.ids&&e.ids.length}).length;
  var years=data.map(yearOf).filter(function(y){return y<9999});
  var span=years.length?Math.min.apply(null,years)+'–'+Math.max.apply(null,years):'—';
  var t=[[data.length,'entries',null],[rec,'record','record'],[tes,'testimony','testimony'],[hyp,'hypothesis','hypothesis'],[ids+' of '+data.length,'with a catalogue record',null],[span,'years covered',null]];
  document.getElementById('tiles').innerHTML=t.map(function(x,i){
    return '<button type="button" class="tile" data-tile="'+i+'"'+(x[2]?' data-label="'+x[2]+'"':'')+'><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></button>'}).join('');
  Array.prototype.forEach.call(document.querySelectorAll('#tiles .tile'),function(b){
    b.onclick=function(){var l=b.getAttribute('data-label');st.label=l?(st.label==l?'all':l):'all';st.strand='all';draw()}});
}
function draw(){
  btns('f-strand',[['all','All strands']].concat([1,2,3,4,5,0].map(function(k){return [String(k),S[k]]})),'strand');
  btns('f-label',[['all','All labels'],['record','Record'],['testimony','Testimony'],['hypothesis','Hypothesis']],'label');
  var rows=data.filter(function(e){return (st.strand=='all'||String(e.strand)==st.strand)&&(st.label=='all'||e.label==st.label)});
  document.getElementById('count').textContent='Showing '+rows.length+' of '+data.length+' entries, oldest first';
  document.getElementById('tl').innerHTML=rows.map(function(e){
    var src=esc(e.source)+(e.url?' · <a href="'+esc(e.url)+'" rel="noopener">'+esc(e.url)+'</a>':'');
    var idtag=(e.ids&&e.ids.length)?'<span class="lab st">'+esc(e.ids.join(', '))+'</span>':'<span class="lab gap">no catalogue record yet</span>';
    return '<li class="ev '+esc(e.label)+'" id="'+esc(e.id)+'"><div class="d">'+esc(e.date)+' · '+esc(S[e.strand])+' · '+esc(e.id)+'</div><h2>'+esc(e.title)+'</h2><div><span class="lab '+esc(e.label)+'">'+esc(e.label)+'</span>'+idtag+'</div>'+(e.quote?'<blockquote>'+esc(e.quote)+'</blockquote>':'')+'<p class="src">'+src+'</p><p class="meta"><b>Cuts against:</b> '+esc(e.cuts)+'</p><p class="meta"><b>Would settle it:</b> '+esc(e.next)+'</p></li>'}).join('');
}
function use(j,fromCache){
  meta=j;data=(j.entries||[]).slice().sort(function(a,b){return yearOf(a)-yearOf(b)||String(a.id).localeCompare(String(b.id))});
  document.getElementById('asof').textContent='Data as of '+j.generated_utc+' · version '+j.version+(fromCache?' · showing the copy saved in this browser because the live data could not be loaded':'');
  document.getElementById('ver').textContent='Military Involvement v0.3.0 · data v'+j.version+' · '+j.generated_utc;
  tiles();draw();
}
/* Client-side cache: if the centre is down (for example the main site
   hitting its plan limit), the last good copy still renders. */
var KEY='cedwyn-military-timeline';
fetch('data/timeline.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
  try{localStorage.setItem(KEY,JSON.stringify(j))}catch(e){}
  use(j,false);
}).catch(function(){
  try{var c=localStorage.getItem(KEY);if(c){use(JSON.parse(c),true);return}}catch(e){}
  document.getElementById('asof').textContent='The timeline data could not be loaded, and no saved copy exists in this browser yet. Try the mirror linked below.';
});
})();

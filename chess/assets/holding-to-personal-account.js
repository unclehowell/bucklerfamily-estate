const KEY='holding-to-personal-account-register-v1';let data=null,lastFocus=null;
const $=id=>document.getElementById(id);
function records(){return data&&Array.isArray(data.records)?data.records:[]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));$('status').textContent=records().length+' records stored locally.'}catch(e){$('status').textContent='Browser storage unavailable or full.'}}
function render(){const R=records(),named=R.filter(r=>String(r.sender_type||'').startsWith('named')).length,partial=R.filter(r=>String(r.sender_type||'').startsWith('partial')).length,generic=R.length-named-partial;
$('gaugeVal').textContent=R.length?Math.round(named/R.length*100)+'%':'—';
$('bars').innerHTML=R.length?'':'<p>No register imported.</p>';
[['Named',named],['Partial',partial],['Generic/team',generic]].forEach(([label,n])=>{if(!R.length)return;const b=document.createElement('button');b.innerHTML=label+': '+n+'<div class="bar" style="width:'+(R.length?n/R.length*100:0)+'%"></div>';b.onclick=()=>openRecord(R.find(r=>label==='Named'?String(r.sender_type).startsWith('named'):label==='Partial'?String(r.sender_type).startsWith('partial'):!String(r.sender_type).startsWith('named')&&!String(r.sender_type).startsWith('partial')));$('bars').append(b)});
$('records').innerHTML=R.length?'':'<p>Empty shell. Import locally to populate neutral record buttons.</p>';
R.forEach(r=>{const b=document.createElement('button');b.textContent=r.id||'Record';b.onclick=()=>openRecord(r);$('records').append(b)});}
function openRecord(r){if(!r)return;lastFocus=document.activeElement;$('modalTitle').textContent=r.id||'Record';const dl=document.createElement('dl');
Object.entries(r).forEach(([k,v])=>{const dt=document.createElement('dt');dt.textContent=k.replaceAll('_',' ');const dd=document.createElement('dd');dd.textContent=String(v??'');dl.append(dt,dd)});
$('modalBody').replaceChildren(dl);$('backdrop').hidden=false;$('modal').hidden=false;$('close').focus()}
function close(){ $('backdrop').hidden=true;$('modal').hidden=true;if(lastFocus)lastFocus.focus()}
$('close').onclick=close;$('backdrop').onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden)close()});
$('gauge').onclick=()=>openRecord(records()[0]);
$('import').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!parsed||!Array.isArray(parsed.records)||!parsed.records.every(r=>r&&typeof r==='object'&&r.id))throw Error('schema');data=parsed;save();render()}catch(_){$('status').textContent='Invalid register JSON; nothing loaded.'}});
$('export').onclick=()=>{if(!data){$('status').textContent='Nothing to export.';return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Holding_to_Personal_Account_private_register.json';a.click();URL.revokeObjectURL(a.href)};
$('clear').onclick=()=>{if(confirm('Clear locally stored register?')){localStorage.removeItem(KEY);data=null;render();$('status').textContent='Cleared.'}};
try{const saved=localStorage.getItem(KEY);if(saved)data=JSON.parse(saved)}catch(_){}render();if(records().length)$('status').textContent=records().length+' records stored locally.';

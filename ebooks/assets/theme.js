// fcg.bucklerfamily.estate theme script: the nav turns solid on scroll (as on projects.bucklerfamily.estate), and inline colours
// carried over from the source pages are re-toned so no text ends up dark-on-black.
(function(){var n=document.querySelector('.sl-nav');if(n){var f=function(){n.classList.toggle('is-solid',window.scrollY>24)};f();window.addEventListener('scroll',f,{passive:true})}
function rgb(s){var m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;var p=m[1].split(',').map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
function lum(c){function ch(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*ch(c.r)+.7152*ch(c.g)+.0722*ch(c.b)}
function bgOf(el){while(el&&el.nodeType===1){var c=rgb(getComputedStyle(el).backgroundColor);if(c&&c.a>.5)return c;el=el.parentElement}return{r:0,g:0,b:0,a:1}}
var root=document.querySelector('.content');if(!root)return;var els=root.querySelectorAll('[style],font,span,td,th,p,li,a,strong,em,div');var max=6000;
for(var i=0;i<els.length&&i<max;i++){var el=els[i];if(!el.firstChild)continue;var cs=getComputedStyle(el);var fg=rgb(cs.color);if(!fg)continue;var bg=bgOf(el);var lf=lum(fg),lb=lum(bg);var hi=Math.max(lf,lb),lo=Math.min(lf,lb);if((hi+.05)/(lo+.05)<3){el.style.setProperty('color',lb<.4?'#d4d4d4':'#212529','important')}}
})();

/* E-book version standard (owner rule, 26 Dec 2026): the latest released edition is v0.0.1;
 * earlier editions are free and take negative labels in release order (-v0.0.1, -v0.0.2, ...);
 * the next edition shows as v0.0.2 - coming soon; no version is preselected; no bundles. */
(function(){
  function nl(i){return i===0?'v0.0.1':'-v0.0.'+i}
  function fix(){
    [].forEach.call(document.querySelectorAll('.sv-pick'),function(box){
      var sel=box.querySelector('.sv-sel'); if(!sel) return;
      if(sel.querySelector('option[value=""]')) return;
      var opts=[].slice.call(sel.options).filter(function(o){return /^-?v\d/.test(o.value)});
      if(!opts.length) return;
      var map={};
      opts.forEach(function(o,i){
        var old=o.value, nw=nl(i); map[old]=nw;
        var paid=/\u00a34\.99/.test(o.textContent)||/\u00a34\.99/.test(o.getAttribute('data-go')||'');
        var lab=nw+(paid?' \u00b7 \u00a34.99':(i===0?' \u00b7 free \u00b7 latest':' \u00b7 free'));
        o.value=nw; o.textContent=lab;
        if(o.hasAttribute('data-go')){o.setAttribute('data-go',(paid?'Buy ':'Read ')+nw+(paid?' \u00b7 \u00a34.99':' \u00b7 free'));}
        o.selected=false;
      });
      [].forEach.call(box.querySelectorAll('.sv-t'),function(a){
        var k=a.getAttribute('data-k'); if(map[k]){a.setAttribute('data-k',map[k]); a.textContent=map[k];
          var ed=a.getAttribute('data-ed'); if(ed) a.setAttribute('data-ed',ed.replace(/(^|\s)\u2013\s*-?v[\d.]+$/,function(m,p){return p+'\u2013 '+map[k]}));}
      });
      [].forEach.call(box.querySelectorAll('.sv-free'),function(a){
        var ed=a.getAttribute('data-ed')||''; if(ed) a.setAttribute('data-ed',ed.replace(/(^|\s)\u2013\s*(-?v[\d.]+)/,function(m,p,v){return p+'\u2013 '+(map[v]||v)}));
        var tx=a.textContent||''; a.textContent=tx.replace(/v[\d.]+/g,function(v){return map[v]||v});
      });
      var ph=document.createElement('option'); ph.value=''; ph.disabled=true; ph.selected=true; ph.textContent='Select a version';
      var cs=document.createElement('option'); cs.value='v0.0.2'; cs.disabled=true; cs.textContent='v0.0.2 \u2014 coming soon';
      sel.insertBefore(cs,sel.firstChild); sel.insertBefore(ph,sel.firstChild);
      var go=box.querySelector('.sv-go');
      if(go){go.removeAttribute('href'); go.removeAttribute('data-edp-pdf'); go.removeAttribute('data-gb'); go.removeAttribute('data-title'); go.removeAttribute('data-ed'); go.removeAttribute('aria-haspopup'); go.style.opacity='.55'; go.style.pointerEvents='none'; go.textContent='Select a version';}
    });
    /* bundle offers and links removed from view */
    [].forEach.call(document.querySelectorAll('.eb-bundle, a[href="/all-four/"], a[href$="/all-four/"]'),function(el){ el.style.display='none'; });
    /* grievances card uses its own cover */
    var g=document.getElementById('grievances-2025-26');
    if(g){var im=g.querySelector('.eb-cover img'); if(im) im.src='/covers/grievances-2025-26-0.2.0.svg';}
    var vs=document.getElementById('versions');
    if(vs && /oldest|backwards|newest/i.test(vs.textContent||'')){
      vs.innerHTML='<h2>About versions</h2><p>The latest released edition of every book is labelled <b>v0.0.1</b>. Earlier editions keep their release order with negative labels and stay free: the edition before is <b>-v0.0.1</b>, the one before that <b>-v0.0.2</b>, and so on. The next edition is shown as <b>v0.0.2 \u2014 coming soon</b> and is not selectable until it is released.</p><p>Version lists open on \u201cSelect a version\u201d: choose one to read or buy. Paid editions are \u00a34.99; free editions are \u00a30.00. Earlier editions remain available. There are no bundle offers or discounts; each book is bought on its own.</p>';
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fix); else fix();
})();

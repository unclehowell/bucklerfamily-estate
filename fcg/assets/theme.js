// bucklerfamily.estate/fcg/ theme script: the nav turns solid on scroll (as on projects.bucklerfamily.estate), and inline colours
// carried over from the source pages are re-toned so no text ends up dark-on-black.
(function(){var n=document.querySelector('.sl-nav');if(n){var f=function(){n.classList.toggle('is-solid',window.scrollY>24)};f();window.addEventListener('scroll',f,{passive:true})}
function rgb(s){var m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;var p=m[1].split(',').map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
function lum(c){function ch(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*ch(c.r)+.7152*ch(c.g)+.0722*ch(c.b)}
function bgOf(el){while(el&&el.nodeType===1){var c=rgb(getComputedStyle(el).backgroundColor);if(c&&c.a>.5)return c;el=el.parentElement}return{r:0,g:0,b:0,a:1}}
var root=document.querySelector('.content');if(!root)return;var els=root.querySelectorAll('[style],font,span,td,th,p,li,a,strong,em,div');var max=6000;
for(var i=0;i<els.length&&i<max;i++){var el=els[i];if(!el.firstChild)continue;var cs=getComputedStyle(el);var fg=rgb(cs.color);if(!fg)continue;var bg=bgOf(el);var lf=lum(fg),lb=lum(bg);var hi=Math.max(lf,lb),lo=Math.min(lf,lb);if((hi+.05)/(lo+.05)<3){el.style.setProperty('color',lb<.4?'#d4d4d4':'#212529','important')}}
})();

// Clearance board date check (29 Nov 2026, cedwyn-fcg#5 finding 2). The board is built on its scoring date, so a clock
// labelled "within deadline" stays that way after its due date passes. This re-checks each one against today's date in the
// reader's browser and says plainly when the due date has gone by. It changes no score: a reply received since the scoring
// date is only counted when the board is re-scored from the correspondence.
(function(){var M={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
var re=/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/;
var t=new Date();var today=new Date(t.getFullYear(),t.getMonth(),t.getDate());
function daysSince(m){var d=new Date(+m[3],M[m[2]],+m[1]);return Math.round((today-d)/864e5)}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
var lis=document.querySelectorAll('.cl-req li');
for(var i=0;i<lis.length;i++){var li=lis[i];var st=li.querySelector('.st');if(!st||!/within deadline/i.test(st.textContent))continue;
var m=/Due (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/.exec(li.textContent);if(!m)continue;
var d=daysSince(m);if(d<=0)continue;
st.textContent='due date passed';
st.title='The due date passed '+plural(d,'day')+' ago. A reply received since the board was scored is not yet counted.';
st.style.setProperty('background','#8a5a00','important');st.style.setProperty('color','#fff','important');
li.setAttribute('data-days-past',String(d))}
var keys=document.querySelectorAll('.cl-key span');
for(var j=0;j<keys.length;j++){var k=keys[j];if(k.children.length)continue;var s=/^\s*Scored /.test(k.textContent)&&re.exec(k.textContent);if(!s)continue;
var n=daysSince(s);if(n>=7){k.textContent=k.textContent.replace(/\s+$/,'')+' · not rescored for '+plural(n,'day');
k.title='Replies, refusals and deadlines after this date are not yet reflected in the scores.'}}
})();

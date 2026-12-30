#!/usr/bin/env python3
"""Rebuild index.html from the v1.1.3 page and api/bottlenecks.json.
Usage: python3 render.py <copy of the v1.1.3 /records/ HTML>"""
import json,re,sys,html,pathlib
here=pathlib.Path(__file__).resolve().parent
d=json.load(open(here/'api'/'bottlenecks.json',encoding='utf-8'))
L2=d['items']
s=open(sys.argv[1],encoding='utf-8').read();e=html.escape;N=len(L2)
def sub(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
cnt={k:sum(x['status']==k for x in L2) for k in ('blocking','degrading','watch')}
stat=lambda g,n,l:f'<button type="button" class="bn-stat" data-g="{g}"><b>{n}</b><span>{l}</span></button>'
sub('<button type="button" class="bn-stat"','</div><div class="bn-grid">',stat('all',N,'ranked')+stat('status:blocking',cnt['blocking'],'blocking')+stat('signal:open_issues',634,'open issues')+stat('signal:ci_failures_last_100',d['signals']['ci_failures_last_100'],'CI failures / 100 runs'))
bar=lambda x,l,v,w:f'<button type="button" class="bn-bar" data-g="item:{x["id"]}"><span class="bn-bl">{l}</span><span class="bn-bn">{v}</span><span class="bn-bt"><span class="bn-bf" style="width:{w:.1f}%"></span></span></button>'
a='<div class="bn-bars">'
i=s.index(a)+len(a);j=s.index('</div></section>',i)
s=s[:i]+''.join(bar(x,f'{x["rank"]}. {e(x["label"],quote=False)}',x['score'],x['score']) for x in L2)+s[j:]
C=2*3.141592653589793*56;off=0;segs='';leg=''
for k,col in (('blocking','#b23b3b'),('degrading','#c47a1e'),('watch','#2a6db0')):
    ln=C*cnt[k]/N
    segs+=f'<circle class="bn-seg" data-g="status:{k}" cx="70.0" cy="70.0" r="56.0" fill="none" stroke="{col}" stroke-width="18.0" stroke-dasharray="{ln:.2f} {C-ln:.2f}" stroke-dashoffset="-{off:.2f}" transform="rotate(-90 70 70)"><title>{k.title()}: {cnt[k]}</title></circle>';off+=ln
    leg+=f'<button type="button" class="bn-lg" data-g="status:{k}"><span class="bn-sw" style="background:{col}"></span><span class="bn-lgl">{k.title()}</span><span class="bn-lgn">{cnt[k]}</span></button>'
s=s.replace('aria-label="Severity of 11 bottlenecks"',f'aria-label="Severity of {N} bottlenecks"')
sub('<circle class="bn-seg"','<text x="70" y="66"',segs)
s=re.sub(r'(font-size="26" font-weight="700">)11<',rf'\g<1>{N}<',s)
sub('<div class="bn-legend">','</div></div></section>','<div class="bn-legend">'+leg)
k=s.index('id="bn-g3"');i=s.index(a,k)+len(a);j=s.index('</div></section>',i)
md=max(x['days_open'] for x in L2)
s=s[:i]+''.join(bar(x,e(x['label'],quote=False),f"{x['days_open']}d",max(2,x['days_open']/md*100)) for x in sorted(L2,key=lambda x:-x['days_open']))+s[j:]
s=s.replace('<span class="bn-ver">v1.1.3</span>','<span class="bn-ver">v1.2.0</span>')
i=s.index('id="bn-data">')+13;j=s.index('</script>',i)
s=s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+s[j:]
open(here/'index.html','w',encoding='utf-8').write(s)

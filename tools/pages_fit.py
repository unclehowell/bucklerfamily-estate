#!/usr/bin/env python3
"""pages_fit.py - keep the deploy under Cloudflare Pages' 20,000-file limit (8 Nov 2026, P-PAGES-20K-FILES). - Sion's Tab agent
Since 94447fc (7 Nov 20:00Z) the docs library is a full Sphinx build per record: nine files per record instead of three, and
dist went from 19,075 to 25,537 files. Pages refused both deploys after it ("Pages only supports up to 20,000 files"), so the
live site stayed on the 19:05Z build while GitHub showed the build as a success. This step runs after every writer and:
  1. removes each docs record's Sphinx genindex.html, search.html and searchindex.js (empty index / per-record search;
     the last live build never had them);
  2. points every docs page at one shared /docs/_static/documentation_options.js when its own copy is byte-identical;
  3. replaces each single-language picker (latest/html/index.html -> ./en/) with one redirect rule;
  4. only if dist is still over TARGET: removes the per-record releasenotes.html (also absent from the last live build);
  5. (21 Dec 2026, #463) shares byte-identical per-record docs _static/*.js files in one store /docs/_static/<name>;
  6. (21 Dec 2026, #463, owner instruction 07:20) if dist is still over TARGET, SPOOLS the least recently changed files under
     dist/docs/ out of dist into a sibling _pages_spool/ directory (kept, not deleted) until dist is at or under TARGET. This is
     the printer-queue rule: the stagnant tail of the docs library waits off the deploy instead of blocking it. Counted in
     reports/pages_fit.json as spooled_files;
  7. fails the build when dist is still over LIMIT, so the problem shows on GitHub instead of only in the Pages log;
  8. warns, without failing, when dist is still over TARGET after the above.
Writes _cedwyn/reports/pages_fit.json. Usage: python3 tools/pages_fit.py dist"""
import os, re, sys, json, pathlib, filecmp, shutil
DIST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
LIMIT, TARGET = 20000, 19500
SPOOL_TARGET = 19900  # #478: spool only to stay under LIMIT; spooling to TARGET dropped ~500 live Docs pages
SPOOL = DIST.parent / '_pages_spool'
SHARED = DIST / 'docs' / '_static' / 'documentation_options.js'
OPTSRC = re.compile(r"""(src=["'])_static/documentation_options\.js""")
def count():
    return sum(len(f) for _, _, f in os.walk(DIST))
rep = {'before': count(), 'removed': {}, 'shared_options': 0, 'pickers': 0, 'shared_static': 0, 'spooled_files': 0, 'spooled_by_ext': {}}
def rm(p, why):
    p.unlink(); rep['removed'][why] = rep['removed'].get(why, 0) + 1
outs = sorted(p.parent for p in (DIST / 'docs').rglob('searchindex.js')) if (DIST / 'docs').is_dir() else []
canon = None
for d in outs:
    if not (d / 'index.html').is_file(): continue          # not a Sphinx html output folder
    for n in ('genindex.html', 'search.html', 'searchindex.js'):
        if (d / n).is_file(): rm(d / n, n)
    o = d / '_static' / 'documentation_options.js'
    if o.is_file():
        if canon is None:
            canon = o
            if not SHARED.exists():
                SHARED.parent.mkdir(parents=True, exist_ok=True); SHARED.write_bytes(o.read_bytes())
            elif not filecmp.cmp(o, SHARED, shallow=False):
                canon = SHARED
        if filecmp.cmp(o, SHARED, shallow=False):
            for h in d.glob('*.html'):
                s = h.read_text('utf-8', 'ignore'); s2 = OPTSRC.sub(r'\1/docs/_static/documentation_options.js', s)
                if s2 != s: h.write_text(s2, 'utf-8')
            o.unlink(); rep['shared_options'] += 1
            try: o.parent.rmdir()
            except OSError: pass
    pk = d.parent / 'index.html'                          # .../latest/html/index.html: the language picker
    langs = [x for x in d.parent.iterdir() if x.is_dir()]
    if d.name == 'en' and pk.is_file() and len(langs) == 1 and "./en/" in pk.read_text('utf-8', 'ignore'):
        pk.unlink(); rep['pickers'] += 1
if rep['pickers']:
    red = DIST / '_redirects'
    rules = ['/docs/:sec/:id/latest/html/ /docs/:sec/:id/latest/html/en/ 302',
             '/docs/:sec/:id/latest/html /docs/:sec/:id/latest/html/en/ 302']
    old = red.read_text('utf-8') if red.exists() else ''
    add = [r for r in rules if r not in old]
    if add: red.write_text(old.rstrip('\n') + ('\n' if old else '') + '\n'.join(add) + '\n', 'utf-8')
if count() > TARGET:
    for d in outs:
        if (d / 'releasenotes.html').is_file(): rm(d / 'releasenotes.html', 'releasenotes.html')

# 21 Dec 2026, #463: one shared store for byte-identical per-record docs _static/*.js files.
SPOOL_STATIC = DIST / 'docs' / '_static'
for d in outs:
    st = d / '_static'
    if not st.is_dir(): continue
    for f in sorted(st.glob('*.js')):
        if f.name == 'documentation_options.js': continue
        target = SPOOL_STATIC / f.name
        if not target.exists():
            SPOOL_STATIC.mkdir(parents=True, exist_ok=True)
            target.write_bytes(f.read_bytes())
        if not filecmp.cmp(f, target, shallow=False): continue
        pat = re.compile(r'((?:\.\./)*)_static/' + re.escape(f.name))
        for h in d.glob('*.html'):
            s = h.read_text('utf-8', 'ignore')
            s2 = pat.sub('/docs/_static/' + f.name, s)
            if s2 != s: h.write_text(s2, 'utf-8')
        f.unlink(); rep['shared_static'] += 1
    try: st.rmdir()
    except OSError: pass

# 21 Dec 2026, #478 (supersedes #463 spool): fix forward, no rollback. Spool only enough to stay
# under LIMIT (SPOOL_TARGET), media/filetype first (video/pdf/images/audio/fonts -> split repos),
# NEVER spool .html/.json content pages. If still over LIMIT, build fails rather than dropping pages.
MEDIA = {'.mp4','.webm','.mov','.mp3','.wav','.ogg','.pdf','.jpg','.jpeg','.png','.webp','.gif','.svg','.avif','.woff','.woff2','.ttf','.otf'}
n = count()
if n > SPOOL_TARGET:
    cand = []
    for root, _, files in os.walk(DIST):
        for name in files:
            p = pathlib.Path(root) / name
            if p.suffix.lower() in ('.html', '.json'): continue
            pri = 0 if p.suffix.lower() in MEDIA else 1
            try: cand.append((pri, p.stat().st_mtime, str(p), p))
            except OSError: pass
    cand.sort()
    for _, _, _, p in cand:
        if n <= SPOOL_TARGET: break
        dest = SPOOL / p.relative_to(DIST)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(p), str(dest))
        n -= 1; rep['spooled_files'] += 1
        e = p.suffix.lower() or '(none)'; rep['spooled_by_ext'][e] = rep['spooled_by_ext'].get(e, 0) + 1

rep['after'] = count()
(DIST / '_cedwyn' / 'reports').mkdir(parents=True, exist_ok=True)
json.dump(rep, open(DIST / '_cedwyn' / 'reports' / 'pages_fit.json', 'w'), indent=1)
print('pages_fit:', json.dumps(rep))
if rep['after'] > LIMIT:
    print(f"::error::dist has {rep['after']} files; Cloudflare Pages refuses a deploy over {LIMIT} (see P-PAGES-20K-FILES)")
    sys.exit(1)
if rep['after'] > TARGET:
    print(f"::warning::dist has {rep['after']} files, over the {TARGET} target and {LIMIT - rep['after']} below the {LIMIT} Pages limit; nothing left to trim, so the next growth needs a structural fix (#446)")

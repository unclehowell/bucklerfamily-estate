#!/usr/bin/env python3
"""state_strip.py - server-rendered state strip on webapp landings.

Option 3 pilot (20 Dec 2026): JS-only landings are invisible to agents and
carry no as-of date. This injector runs late in the estate build (after nav,
before pages_fit) and stamps one plain-HTML line into configured landings:
count + unit, source commit, built date. No JS, no external refs, no slot
total (59/71 unresolved). Idempotent via data-cw-state-strip marker.
Config: data/state_strip.json {page: {label, count_file, count_key, unit}}.
Count is read from a JSON file already in dist; if absent the strip says
"count not in build" rather than inventing a number. Never fails the build
for a missing page; prints what it stamped.
"""
import datetime, html, json, pathlib, re, sys

DIST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
ROOT = pathlib.Path(__file__).resolve().parent.parent
MARKER = 'data-cw-state-strip'

def dig(obj, key):
    for part in (key or '').split('.'):
        if not part:
            return obj
        if part == 'length' and isinstance(obj, (list, dict)):
            obj = len(obj)
        elif isinstance(obj, dict) and part in obj:
            obj = obj[part]
        else:
            return None
    return obj

def main():
    cfg = json.load(open(ROOT / 'data' / 'state_strip.json'))
    report = {}
    for p in (DIST / '_cedwyn' / 'reports' / '_assemble_report.json',
              DIST / '_assemble_report.json'):
        if p.is_file():
            report = json.load(open(p)).get('_split_source', {})
            break
    built = datetime.datetime.now(datetime.timezone.utc).strftime('%d %b %Y')
    stamped = []
    for page, spec in sorted(cfg.get('pages', {}).items()):
        f = DIST / page.strip('/') / 'index.html'
        if not f.is_file():
            print('state-strip: no built page for', page)
            continue
        count = None
        cf = spec.get('count_file')
        if cf and (DIST / cf).is_file():
            try:
                count = dig(json.load(open(DIST / cf)), spec.get('count_key'))
            except Exception:
                count = None
        stamp = report.get(page.strip('/')) or {}
        commit = (stamp.get('repo_commit') or '')[:7]
        bits = []
        if count is not None:
            bits.append('%s %s' % (count, spec.get('unit', 'records')))
        else:
            bits.append('count not in build')
        if commit:
            bits.append('source %s' % commit)
        bits.append('built %s' % built)
        strip = ('<p %s style="margin:0;padding:.4rem 1rem;font:12px system-ui;'
                 'opacity:.75">%s · %s</p>'
                 % (MARKER, html.escape(spec.get('label', page)),
                    html.escape(' · '.join(bits))))
        s = f.read_text('utf-8', 'ignore')
        s = re.sub(r'<p %s[^>]*>.*?</p>' % MARKER, '', s, flags=re.S)
        if '</body>' in s:
            s = s.replace('</body>', strip + '</body>', 1)
        else:
            s += strip
        f.write_text(s, encoding='utf-8')
        stamped.append(page)
    print('state-strip: stamped', ', '.join(stamped) or 'none')
    return 0

if __name__ == '__main__':
    sys.exit(main())

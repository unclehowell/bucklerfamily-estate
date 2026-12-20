#!/usr/bin/env python3
"""check_merged_not_live.py - is merged actually live? (Option 3, 20 Dec 2026)

Compares the live deploy manifest (site branch, raw - no Cloudflare quota)
with each deploy:repo app's branch HEAD via git ls-remote (no token).
Exit 0 = all stamped apps live; 2 = merged-not-live; 3 = unverifiable
(unstamped apps or overlay version unknown). --json for machines.
Offline tests: --manifest-file + --heads-file (JSON repo->sha).
"""
import argparse, json, subprocess, sys, urllib.request

MANIFEST_URL = ('https://raw.githubusercontent.com/unclehowell/'
                'bucklerfamily-estate/site/_cedwyn/reports/deploy-manifest.json')

def head(repo, branch):
    try:
        out = subprocess.run(['git', 'ls-remote', 'https://github.com/%s.git' % repo,
                              'refs/heads/' + branch],
                             capture_output=True, text=True, timeout=60).stdout.split()
        return out[0] if out and len(out[0]) == 40 else None
    except Exception:
        return None

def check(manifest, heads):
    ahead, unverifiable = [], []
    for a in manifest.get('apps', []):
        h = heads.get(a['repo'])
        if not h:
            unverifiable.append({'page': a['page'], 'repo': a['repo'], 'reason': 'HEAD unreadable'})
        elif a.get('commit') != h:
            ahead.append({'page': a['page'], 'repo': a['repo'],
                          'live_commit': a.get('commit'), 'live_version': a.get('version'),
                          'merged_commit': h})
    for u in manifest.get('unstamped', []):
        unverifiable.append({'page': u['page'], 'repo': u['repo'], 'reason': u.get('reason', 'unstamped')})
    if not (manifest.get('overlay') or {}).get('router_version'):
        unverifiable.append({'page': '(apex overlay)', 'repo': 'bfe-apex-router',
                             'reason': 'live router version not exported to repo'})
    return ahead, unverifiable

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--manifest-file')
    ap.add_argument('--heads-file')
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()
    if args.manifest_file:
        manifest = json.load(open(args.manifest_file))
    else:
        with urllib.request.urlopen(MANIFEST_URL, timeout=30) as r:
            manifest = json.load(r)
    if args.heads_file:
        heads = json.load(open(args.heads_file))
    else:
        heads = {a['repo']: head(a['repo'], a.get('branch') or 'main')
                 for a in manifest.get('apps', [])}
    ahead, unverifiable = check(manifest, heads)
    result = {'ahead': ahead, 'unverifiable': unverifiable,
              'apps_checked': len(manifest.get('apps', []))}
    if args.json:
        print(json.dumps(result, indent=1))
    else:
        print('%d apps checked, %d merged-not-live, %d unverifiable'
              % (result['apps_checked'], len(ahead), len(unverifiable)))
        for x in ahead:
            print('  AHEAD %(page)s %(repo)s live %(live_version)s@%(live_commit).12s merged %(merged_commit).12s' % x)
        for x in unverifiable:
            print('  UNVERIFIABLE %(page)s %(repo)s: %(reason)s' % x)
    return 2 if ahead else (3 if unverifiable else 0)

if __name__ == '__main__':
    sys.exit(main())

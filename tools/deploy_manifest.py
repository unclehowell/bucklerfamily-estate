#!/usr/bin/env python3
"""deploy_manifest.py - one machine-readable publish truth (Option 3, 20 Dec 2026).

Run inside the estate build after assemble + nav:
    python3 tools/deploy_manifest.py dist
Writes dist/_cedwyn/reports/deploy-manifest.json from the assemble report
(_split_source stamps), split-repos.json and themes.json. Every deploy:repo
app is listed with the commit actually assembled; apps the assemble step did
not stamp are listed under "unstamped" with a reason instead of being
silently ignored (that silence is how merged-not-live stayed invisible).
The apex-router overlay version is reported as null until the live router is
exported into the repo - unverifiable is stated, never shown green.
"""
import json, os, pathlib, sys, datetime

DIST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
ROOT = pathlib.Path(__file__).resolve().parent.parent

def load(p, default):
    try:
        return json.load(open(p))
    except Exception:
        return default

def main():
    report = load(DIST / '_cedwyn' / 'reports' / '_assemble_report.json',
                  load(DIST / '_assemble_report.json', {}))
    stamps = report.get('_split_source', {}) if isinstance(report, dict) else {}
    by_repo = {}
    for page, v in stamps.items():
        if isinstance(v, dict) and v.get('repo'):
            by_repo[v['repo']] = dict(v, page=page)
    apps_cfg = load(ROOT / 'split-repos.json', {}).get('apps', [])
    apps, unstamped, seen = [], [], set()
    for a in apps_cfg:
        repo = a.get('repo')
        if a.get('deploy') != 'repo' or not repo or repo in seen:
            continue
        seen.add(repo)
        page = '/' + (a.get('page') or '').strip('/') + '/'
        s = by_repo.get(repo)
        if s:
            apps.append({
                'page': page, 'repo': repo,
                'branch': a.get('branch_in_repo') or 'main',
                'commit': s.get('repo_commit'),
                'version': s.get('version') or a.get('source_version'),
                'files': s.get('files'), 'how': s.get('how'),
            })
        else:
            unstamped.append({'page': page, 'repo': repo,
                              'reason': 'not stamped by assemble (crawl, dedicated Pages, apex keep-path or missing theme)'})
    overlay = load(ROOT / 'data' / 'overlay-paths.json', {})
    manifest = {
        'schema': 1,
        'estate': {
            'commit': os.environ.get('GITHUB_SHA'),
            'built_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        },
        'apps': sorted(apps, key=lambda x: x['page']),
        'unstamped': sorted(unstamped, key=lambda x: x['page']),
        'overlay': {
            'router': 'bfe-apex-router',
            'router_version': overlay.get('router_version'),
            'paths': overlay.get('paths', []),
            'note': 'router_version null = live router not yet exported to repo; overlay paths unverifiable by checker',
        },
    }
    out = DIST / '_cedwyn' / 'reports' / 'deploy-manifest.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    json.dump(manifest, open(out, 'w'), indent=1)
    print('deploy-manifest: %d apps stamped, %d unstamped' % (len(apps), len(unstamped)))
    return 0

if __name__ == '__main__':
    sys.exit(main())

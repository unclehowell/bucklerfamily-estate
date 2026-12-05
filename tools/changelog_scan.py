#!/usr/bin/env python3
"""Read-only inventory of public app PRs and branch refs for Changelog.
Never merges, pushes to app repos, or declares deployment without deployment evidence.
"""
import json, os, sys, urllib.request, urllib.error, time
from datetime import datetime, timezone
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API="https://api.github.com"
TOKEN=os.getenv("GH_READ_TOKEN") or os.getenv("GITHUB_TOKEN","")
def get(url):
    headers={"Accept":"application/vnd.github+json","User-Agent":"BucklerFamily-Changelog/1.0","X-GitHub-Api-Version":"2022-11-28"}
    if TOKEN:
        auth_headers=dict(headers)
        auth_headers["Authorization"]="Bearer "+TOKEN
        try:
            req=urllib.request.Request(url,headers=auth_headers)
            with urllib.request.urlopen(req,timeout=35) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 404: raise
            # The workflow token may be scoped to this repository. Retry unauthenticated
            # so public split repositories remain discoverable without widening access.
    req=urllib.request.Request(url,headers=headers)
    with urllib.request.urlopen(req,timeout=35) as r: return json.load(r)
def pages(url):
    out=[]
    for page in range(1,4):
        sep="&" if "?" in url else "?"
        rows=get(url+sep+"per_page=100&page="+str(page))
        if not rows: break
        out.extend(rows)
        if len(rows)<100: break
    return out
def main():
    manifest=json.load(open(os.path.join(ROOT,"split-repos.json"),encoding="utf-8"))
    repos=sorted(set([os.getenv("GITHUB_REPOSITORY","unclehowell/bucklerfamily-estate")]+[x["repo"] for x in manifest.get("apps",[]) if x.get("repo")]))
    pull_requests=[]; branches=[]; failures=[]
    for repo in repos:
        try:
            meta=get(API+"/repos/"+repo)
            base=meta.get("default_branch") or "main"
            prs=pages(API+"/repos/"+repo+"/pulls?state=all")
            refs=pages(API+"/repos/"+repo+"/branches")
            pr_heads={}
            for p in prs:
                head=p.get("head") or {}; branch=head.get("ref","")
                row={"repo":repo,"number":p["number"],"title":p["title"],"url":p["html_url"],"state":p["state"],"merged":bool(p.get("merged_at")),"merged_at":p.get("merged_at"),"updated_at":p.get("updated_at"),"head_branch":branch,"head_sha":head.get("sha"),"base_branch":(p.get("base") or {}).get("ref"),"status":"merged-deployment-unverified" if p.get("merged_at") else ("unmerged" if p["state"]=="open" else "closed-unmerged")}
                pull_requests.append(row)
                if branch: pr_heads[branch]=row["status"]
            for b in refs:
                name=b["name"]
                if name==base: continue
                sha=(b.get("commit") or {}).get("sha")
                row={"repo":repo,"branch":name,"sha":sha,"url":"https://github.com/"+repo+"/tree/"+name,"commit_url":"https://github.com/"+repo+"/commit/"+(sha or "")}
                if name in pr_heads:
                    row["status"]="linked-to-"+pr_heads[name]
                else:
                    try:
                        cmp=get(API+"/repos/"+repo+"/compare/"+base+"..."+name)
                        row["ahead_commits"]=cmp.get("ahead_by",0)
                        row["behind_commits"]=cmp.get("behind_by",0)
                        row["compare_status"]=cmp.get("status")
                        row["status"]="orphaned-candidate" if row["ahead_commits"]>0 else "branch-only-no-new-commits"
                    except Exception as ce:
                        row["status"]="compare-unavailable"
                        row["compare_error"]=str(ce)[:180]
                branches.append(row)
        except Exception as e:
            failures.append({"repo":repo,"error":str(e)[:250]})
        time.sleep(0.15)
    payload={"schema":"changelog-roadmap/v1","generated_at":datetime.now(timezone.utc).isoformat(),"source":"GitHub REST API","scope":{"repositories_attempted":len(repos),"note":"Merged PRs are not proof of deployment. Branch-only refs require comparison; no branch is labelled abandoned without review."},"metrics":{"repositories_scanned":len(repos)-len(failures),"repositories_failed":len(failures),"split_app_repositories":len(manifest.get("apps",[])),"pull_requests":len(pull_requests),"open_pull_requests":sum(x["state"]=="open" and not x["merged"] for x in pull_requests),"branches":len(branches)},"pull_requests":pull_requests,"branches":branches,"failures":failures,"coming_soon":[{"id":"orphan-diffs","title":"File-level orphan diff explorer","summary":"Compare branch-only refs against the default branch and surface exact changed files.","category":"Discovery","status":"planned"},{"id":"deployment-proof","title":"Deployment verification","summary":"Match merged source commits to actual Pages and Worker deployment evidence.","category":"Verification","status":"planned"},{"id":"triage","title":"Human triage and promotion","summary":"Mark each finding as implement, already live, superseded or intentionally parked.","category":"Workflow","status":"planned"}]}
    path=os.path.join(ROOT,"web","changelog","roadmap.json")
    with open(path,"w",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,indent=2)
    print(json.dumps(payload["metrics"]|{"failures":failures[:10]},indent=2))
    if failures: print("WARNING: partial coverage; see failures in roadmap.json",file=sys.stderr)
if __name__=="__main__": main()

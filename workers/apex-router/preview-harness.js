const SECTIONS = ["online", "argentina", "wales"];
let REG = null, REG_AT = 0;
async function registry(env) {
  if (REG && Date.now() - REG_AT < 300000) return REG;
  try {
    const r = await fetch(env.ORIGIN + "/areas.json", { cf: { cacheTtl: 300 } });
    if (r.ok) {
      const j = await r.json(), map = {};
      for (const a of (j.nav || j.areas || [])) {
        const href = a.href || a.path;
        let slug = a.id;
        if (a.apex) {
          try { slug = new URL(a.apex, "https://bucklerfamily.estate/").pathname.split("/")[1] || slug; } catch (e) {}
        }
        if (slug && href) {
          if (!map.__known) map.__known = new Set();
          map.__known.add(slug);
          if (href !== "/" + slug + "/") map[slug] = href;
        }
      }
      REG = map; REG_AT = Date.now();
    }
  } catch (e) {}
  return REG || {};
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), diagnostic = url.pathname.startsWith("/preview-check/"), path = diagnostic ? "/" + url.pathname.slice(15) : url.pathname, seg = path.split("/")[1] || "";
    const headers = new Headers(req.headers);
    headers.delete("host");
    const upstream = p => fetch(new Request(env.ORIGIN + p + url.search, {
      method: req.method, headers, redirect: "manual"
    }));
    let r = await upstream(path);
    let sectionProbes = 0, registryHit = false, initialStatus = r.status;
    if (seg && !SECTIONS.includes(seg) && (r.status === 404 || (r.status >= 300 && r.status < 400))) {
      let alt = null;
      if (r.status >= 300) {
        try {
          const u = new URL(r.headers.get("location") || "", env.ORIGIN + path);
          const m = u.pathname.match(/^\/(online|argentina|wales)\/([^\/]+)\//);
          if ((u.hostname === "cedwyn.bucklerfamily.estate" || u.hostname === "bucklerfamily.estate") && m && m[2] === seg) alt = u.pathname + u.search;
        } catch (e) {}
      }
      if (!alt && r.status === 404) {
        const reg = await registry(env);
        if (reg[seg]) { registryHit = true; alt = reg[seg].replace(/\/$/, "") + path.slice(seg.length + 1) + url.search; }
      }
      if (alt) {
        sectionProbes++;
        const r2 = await upstream(alt);
        if (r2.status < 300) r = r2;
      }
      if (r.status === 404) {
        // Production candidate change: don't fan unknown flat paths into three origin probes.
        const knownApp = await registry(env);
        if (knownApp.__known && knownApp.__known.has(seg)) {
          registryHit = true;
          for (const s of SECTIONS) {
            sectionProbes++;
            const r3 = await upstream("/" + s + path + url.search);
            if (r3.status === 200) { r = r3; break; }
          }
        }
      }
    }
    if (diagnostic || url.searchParams.get("__diag") === "1") {
      const payload = JSON.stringify({ path, initialStatus, finalStatus: r.status, registryHit, sectionProbes, change: "unknown flat paths are not probed under three section prefixes" }, null, 2);
      const escaped = payload.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return new Response("<!doctype html><html><body><pre>" + escaped + "</pre></body></html>", {
        status: sectionProbes > 0 ? 202 : 200,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-preview-router": "fallback-guard-2027-01-02" }
      });
    }
    const out = new Response(req.method === "HEAD" ? null : r.body, r);
    out.headers.set("x-preview-router", "fallback-guard-2027-01-02");
    out.headers.set("x-preview-initial-status", String(initialStatus));
    out.headers.set("x-preview-registry-hit", String(registryHit));
    out.headers.set("x-preview-section-probes", String(sectionProbes));
    return out;
  }
};

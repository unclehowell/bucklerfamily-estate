export async function loadQa(ctx) {
  async function read(path) {
    const url = new URL(path, ctx.request.url);
    const res = await ctx.env.ASSETS.fetch(new Request(url.toString()));
    if (!res.ok) throw new Error("Could not read " + path + " (" + res.status + ")");
    return res.json();
  }
  const [base, supplement] = await Promise.all([
    read("/qa/data/kb.json"),
    read("/qa/data/qa-addenda.json")
  ]);
  const updates = new Map((supplement.updates || []).map(x => [x.id, x]));
  const merged = (base.items || []).map(x => {
    const patch = updates.get(x.id);
    if (!patch) return x;
    updates.delete(x.id);
    return { ...x, ...patch, sources: [...(x.sources || []), ...(patch.sources || [])] };
  });
  const items = [...merged, ...(supplement.items || [])];
  return {
    items,
    meta: {
      baseGenerated: base.meta && base.meta.generated || "",
      correspondenceGenerated: supplement.generated || "",
      baseCount: (base.items || []).length,
      addendumCount: (supplement.items || []).length,
      updateCount: (supplement.updates || []).length,
      count: items.length,
      note: "Base snapshot plus separately maintained correspondence supplement; not a live Gmail sync."
    }
  };
}
export const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, authorization"
};
export const json = (body, status = 200, cache = "public, max-age=60") => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, ...cors }
});
export function slim(x) {
  return {
    id:x.id, body:x.body, question:x.question, answer:x.answer, status:x.status,
    kind:x.kind || "", reference:x.reference || "", asked:x.asked || "",
    answered:x.answered || "", due:x.due || "", exemption:x.exemption || "",
    sources:x.sources || []
  };
}
export function score(q,x) {
  const terms=String(q||"").toLowerCase().split(/\s+/).filter(t=>t.length>1).slice(0,10);
  const hay=[x.question,x.answer,x.body,x.reference,x.status,x.id].join(" ").toLowerCase();
  return terms.reduce((n,t)=>n+(hay.includes(t)?1:0),0);
}
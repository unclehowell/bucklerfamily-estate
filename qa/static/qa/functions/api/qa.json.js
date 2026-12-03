// Merge the released base Q&A snapshot with the separately curated Gmail addendum.
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' },
});
async function readAsset(path, request, env) {
  const url = new URL(path, request.url);
  const res = env.ASSETS ? await env.ASSETS.fetch(url) : await fetch(url);
  if (!res.ok) throw new Error('Could not read ' + path);
  return res.json();
}
export async function onRequestGet({ request, env }) {
  try {
    const [base, extra] = await Promise.all([
      readAsset('/api/qa.json', request, env),
      readAsset('/api/qa-addenda.json', request, env),
    ]);
    const updates = new Map((extra.updates || []).map(x => [x.id, x]));
    const merged = (base.qa || []).map(x => { const patch = updates.get(x.id); if (!patch) return x; updates.delete(x.id); return { ...x, ...patch, refs: [...(x.refs || []), ...(patch.refs || [])] }; });
    const qa = [...merged, ...(extra.qa || [])];
    return json({ ...base, qa, count: qa.length, generated: extra.generated || base.generated, source: 'base snapshot + curated correspondence addendum' });
  } catch {
    return json({ error: 'qa_dataset_unavailable' }, 503);
  }
}

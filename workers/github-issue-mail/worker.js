// GitHub issue -> Gmail relay (bucklerfamily-estate#462)
// Route: https://bucklerfamily.estate/api/github-issue-mail (POST only)
// Secrets (Worker secrets, never in code): GH_WEBHOOK_SECRET, RESEND_API_KEY

const FROM = "research@bucklerfamily.estate";
const TO = "hywelapbuckler@gmail.com";
const MAX_BODY = 4000;

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}

async function verifySignature(secret, signatureHeader, rawBody) {
  if (!secret || !signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }
  const expectedHex = signatureHeader.slice("sha256=".length).trim();
  if (!/^[0-9a-fA-F]{64}$/.test(expectedHex)) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );
  return crypto.subtle.verify(
    "HMAC",
    key,
    hexToBytes(expectedHex),
    new TextEncoder().encode(rawBody)
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/github-issue-mail") {
      return new Response("not found", { status: 404 });
    }
    if (request.method !== "POST") {
      return new Response("method not allowed", {
        status: 405,
        headers: { Allow: "POST" },
      });
    }
    if (!env.GH_WEBHOOK_SECRET || !env.RESEND_API_KEY) {
      return new Response("relay not configured", { status: 503 });
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-hub-signature-256");
    const valid = await verifySignature(env.GH_WEBHOOK_SECRET, signature, rawBody);
    if (!valid) {
      return new Response("bad signature", { status: 401 });
    }

    const event = request.headers.get("x-github-event") || "";
    if (event === "ping") {
      return Response.json({ ok: true, pong: true });
    }
    if (event !== "issues") {
      return Response.json({ ok: true, ignored: event || "unknown-event" });
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return new Response("bad json", { status: 400 });
    }

    // Ignore pull requests and non-open actions.
    if (payload.pull_request || (payload.issue && payload.issue.pull_request)) {
      return Response.json({ ok: true, ignored: "pull_request" });
    }
    if (payload.action !== "opened" && payload.action !== "reopened") {
      return Response.json({ ok: true, ignored: payload.action || "no-action" });
    }

    const issue = payload.issue || {};
    const repo = (payload.repository && payload.repository.full_name) || "unknown/repo";
    const number = issue.number ?? "?";
    const title = issue.title || "(no title)";
    const author = (issue.user && issue.user.login) || "unknown";
    const labels = (issue.labels || [])
      .map((l) => (typeof l === "string" ? l : l.name))
      .filter(Boolean)
      .join(", ");
    const created = issue.created_at || "";
    const issueUrl = issue.html_url || "";
    const body = (issue.body || "").slice(0, MAX_BODY);

    const subject = `[${repo}] #${number} ${title}`;
    const text = [
      `Repository: ${repo}`,
      `Issue: #${number} ${title}`,
      `URL: ${issueUrl}`,
      `Author: ${author}`,
      `Labels: ${labels || "(none)"}`,
      `Created: ${created}`,
      `Action: ${payload.action}`,
      "",
      body,
      "",
      "— GitHub issue relay (bucklerfamily.estate/api/github-issue-mail)",
    ].join("\n");

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to: [TO], subject, text }),
    });

    if (!resendResponse.ok) {
      const detail = await resendResponse.text();
      console.error("Resend error", resendResponse.status, detail.slice(0, 500));
      return new Response("email send failed", { status: 502 });
    }

    const sent = await resendResponse.json().catch(() => ({}));
    return Response.json({ ok: true, sent: true, id: sent.id || null });
  },
};

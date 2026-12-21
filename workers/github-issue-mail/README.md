# github-issue-mail

GitHub issue → Gmail relay for bucklerfamily-estate#462. GitHub does not email
the account for its own actions (all agents act as `unclehowell`), so new
issues are relayed by webhook.

- **Route:** `https://bucklerfamily.estate/api/github-issue-mail` (POST only, no subdomain)
- **Auth:** verifies `X-Hub-Signature-256` HMAC against Worker secret `GH_WEBHOOK_SECRET`; unsigned/badly signed requests get 401.
- **Events:** `issues` with action `opened` or `reopened`; pull requests and other events/actions are ignored (200). `ping` returns pong.
- **Send:** Resend API (`POST https://api.resend.com/emails`), key in Worker secret `RESEND_API_KEY`.
  - From `research@bucklerfamily.estate`, to `hywelapbuckler@gmail.com`
  - Subject `[owner/repo] #<number> <title>`
  - Text: repository, issue number/title, URL, author, labels, created time, action, body truncated to 4000 chars, relay footer.
- **Prerequisites:** `bucklerfamily.estate` verified in Resend (DKIM + SPF in Cloudflare DNS), `research@bucklerfamily.estate` allowed as sender, both secrets set on the Worker, and an `issues`-event webhook (same URL + secret, JSON content type) on each watched repo: bucklerfamily-estate, cedwyn, cedwyn-hive, cedwyn-catalogue and the other active Cedwyn repos.
- **Test:** open a throwaway issue in a watched repo, confirm the email lands in the Gmail inbox (not spam), then close the issue.
- Nothing paid: Cloudflare Workers free plan + Resend free tier.

# Going live on thenobodyclub.com

The site, the API and the database all run on one free Cloudflare account. Nothing here needs a credit card.

## What you do (only you can)

1. **Cloudflare account.** Sign in, or sign up, at dash.cloudflare.com with `reachthenobodyclub@gmail.com`. You type the password yourself.
2. **Allow Wrangler.** When `npx wrangler login` opens a Cloudflare page, press Allow.
3. **GoDaddy nameservers.** In GoDaddy: My Products → thenobodyclub.com → DNS → Nameservers → Change → "I'll use my own nameservers", and paste the two Cloudflare nameservers that Cloudflare shows you. The switch takes from a few minutes to a few hours.

## What Claude does (from this folder, `site-v4`)

```powershell
npx wrangler login
npx wrangler d1 create nobody-club            # copy the database_id into wrangler.jsonc
npx wrangler d1 execute nobody-club --remote --file worker/schema.sql
npx wrangler secret put TURNSTILE_SECRET      # from the Turnstile widget below
npx wrangler secret put IP_SALT               # any long random string
npx wrangler deploy
```

In the Cloudflare dashboard:

- **Add the domain:** Add a site → `thenobodyclub.com` → Free plan. Cloudflare shows the two nameservers for step 3.
- **Turnstile:** Turnstile → Add widget → domains `thenobodyclub.com`, `www.thenobodyclub.com` → Managed. Put the site key in `wrangler.jsonc` (`TURNSTILE_SITE_KEY`) and the secret in `TURNSTILE_SECRET`.
- **Custom domains:** Workers & Pages → nobody-club → Settings → Domains & Routes → add `www.thenobodyclub.com` and `thenobodyclub.com`. Add a Redirect Rule so `thenobodyclub.com/*` goes to `https://www.thenobodyclub.com/$1` (the canonical address the pages already use).
- **Admin login (Cloudflare Access, free for up to 50 people):** Zero Trust → Access → Applications → Add → Self-hosted. Name "Club admin", domain `www.thenobodyclub.com`, paths `admin` and `api/admin`. Policy: Allow, emails `reachthenobodyclub@gmail.com`. Login method: One-time PIN. Copy the team name (the part before `.cloudflareaccess.com`) into `ACCESS_TEAM` and the application's Audience tag into `ACCESS_AUD` in `wrangler.jsonc`, then `npx wrangler deploy` again.

## Check it

- `https://www.thenobodyclub.com/` loads over HTTPS; `/credits/` lands on Privacy.
- Join with a test email: a number comes back and shows on the card.
- `https://www.thenobodyclub.com/admin/` asks for the one-time code, then shows the members.
- `curl -I https://www.thenobodyclub.com/` shows the Content-Security-Policy and HSTS headers.

## Every day

- See members, approve Directory listings, download CSVs: `/admin/`.
- After editing any inline `<script>` in a page, run `python worker/make-headers.py` before deploying, or the page's script is blocked.
- Deploy a change: `npx wrangler deploy`.

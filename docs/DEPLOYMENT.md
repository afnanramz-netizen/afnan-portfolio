# Deployment checklist: moving the site to afnanramz.com

Nothing in this list has been done for you. Phase 6 prepared the code so that these steps are safe, but **you** make the changes at your domain provider and in Vercel. Do them in order. Each step says how to check it worked.

> The site is live today at https://afnan-portfolio-ten.vercel.app and every push to `main` republishes it. That keeps working while you do the steps below.

## How the site decides its own address

The site needs to know its public address for link previews, the "canonical" link, the sitemap and `robots.txt`. `src/lib/constants.ts` picks it in this order:

1. `NEXT_PUBLIC_SITE_URL` if you set it.
2. On any Vercel deployment, `PRODUCTION_URL` in `src/lib/constants.ts`: **`https://www.afnanramz.com`**. It is written into the code on purpose, so changing the main domain in Vercel can never silently change every canonical link. (Earlier versions read `VERCEL_PROJECT_PRODUCTION_URL`.)
3. `http://localhost:3000` while developing.

**Search engines are only allowed to index the real, published site.** The site adds `noindex` (and a `X-Robots-Tag: noindex` header, and a `robots.txt` that blocks everything) unless Vercel says the build is the **production** one (`VERCEL_ENV=production`). So preview links, branch deployments and your own computer are never indexed. If you ever host somewhere else and want indexing, set `ALLOW_INDEXING=true` there.

## Steps

### 1. Confirm you own the domain
Log in to the company where you bought `afnanramz.com` (the "registrar"). Check that the domain is active and not about to expire.

### 2. Add the domain in Vercel
1. Vercel dashboard, open the project `afnan-portfolio`, then **Settings, Domains**.
2. Add `afnanramz.com`, then add `www.afnanramz.com`.
3. Choose one as the main address and set the other to **redirect** to it. The live site uses **`www.afnanramz.com`** as the main address and redirects `afnanramz.com` to it; the canonical links, sitemap and structured data all say `https://www.afnanramz.com`. Keep it that way, or change `PRODUCTION_URL` in `src/lib/constants.ts` together with the Vercel setting.

### 3. Point the DNS records at Vercel
Vercel shows the exact records to create next to each domain. **Use the values Vercel shows**, they can change over time. Normally:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` (the bare domain) | the IP address Vercel shows (historically `76.76.21.21`) |
| CNAME | `www` | the name Vercel shows (historically `cname.vercel-dns.com`) |

Remove any old A/CNAME records for the same names that point elsewhere. DNS changes can take from a few minutes up to a day.

**Check:** the Domains page shows a green "Valid Configuration" for both names.

### 4. HTTPS
Vercel issues the certificate for you once the DNS is correct. Nothing to buy or install. The site already sends the HSTS header (Vercel adds it), so browsers will only use HTTPS after the first visit.

**Check:** open `https://afnanramz.com` and see the padlock; `http://afnanramz.com` should jump to `https://`.

### 5. Set the address explicitly
In Vercel: **Settings, Environment Variables**, add

| Name | Value | Environments |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.afnanramz.com` | Production |

Then redeploy (Deployments, the latest one, **Redeploy**) because this value is baked in when the site is built.

**Check** (replace nothing, these are public pages):
```bash
curl -s https://www.afnanramz.com/ | grep -o '<link rel="canonical"[^>]*>'
curl -s https://www.afnanramz.com/robots.txt
curl -s https://www.afnanramz.com/sitemap.xml | head
```
The canonical link, the sitemap address and every `<loc>` must start with `https://www.afnanramz.com`, and `robots.txt` must say `Allow: /`.

### 6. Stop the old address competing with the new one
Two addresses serving the same page confuse search engines. The canonical link already points to the new one, but it is cleaner to redirect. This is done in the code (`next.config.ts`, `redirects()`): every page on `afnan-portfolio-ten.vercel.app` is permanently redirected to the same page on `https://www.afnanramz.com`. No Vercel setting is needed.

### 7. Tell search engines
1. Add the site to **Google Search Console** (property type "Domain" is simplest, it asks you to add one DNS TXT record).
2. Submit `https://www.afnanramz.com/sitemap.xml`.
3. Do the same in **Bing Webmaster Tools** if you like (it can import from Search Console).

### 8. Check how links look when shared
Paste `https://www.afnanramz.com` and one case study (for example `/projects/orbit`) into a private chat or a link-preview checker. You should see the dark card with your name, not a blank preview. Platforms keep old previews for a while, so use their "refresh preview" tool if you tested earlier.

### 9. Before you send the link to anyone important
- Open the site on a real phone, on the real address.
- Press every link in the footer and in each case study.
- Run Lighthouse once on the real address (Chrome, DevTools, Lighthouse tab, "Mobile"). Scores of 90 or more are normal; see `DEVELOPMENT_PROGRESS.md` for what this site measured.

## Things that are deliberately not set up yet

| Item | State | What is needed from you |
| --- | --- | --- |
| **Contact form** | There is none. Contact is your email (a `mailto:` link and a copy button) and GitHub. Nothing is faked. | Decide whether you want a form. It needs an email-sending service account (for example Resend or Formspree), its secret key as an environment variable in Vercel, and spam protection. Tell me and it becomes its own small phase. |
| **Resume / CV download** | There is no file. `public/resume/` is empty and the site shows no download button. | Put your PDF at `public/resume/resume.pdf` (or tell me another name). Then I add the button. |
| **LinkedIn and other profiles** | Only email and GitHub are on the site, because only those were approved. | Send me the links you want shown, and say that you approve them. |
| **Analytics** | None. The site loads no third-party scripts and sets no cookies. | If you add analytics later, the Content-Security-Policy in `next.config.ts` must allow it, otherwise the browser blocks it. |
| **`afnan-portfolio.vercel.app`** | Belongs to someone else. Never use or link it. | Nothing. |

## If something goes wrong
- **Site down or broken after a push:** Vercel, Deployments, find the last good one, menu, **Promote to Production** (instant rollback). Then tell me what changed.
- **Domain shows a Vercel 404 or "invalid configuration":** the DNS records do not match what Vercel shows. Re-check step 3.
- **A page you expect to be found is missing from Google:** that takes days to weeks even when everything is right. Use Search Console, URL inspection, "Request indexing".
- **Pictures blocked or a feature silently missing after adding a new service:** look at the browser console for a "Content Security Policy" message, then add that address in `next.config.ts`.

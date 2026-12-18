# Contact form: how messages reach your inbox

The Contact section on the home page has a form (name, email, message). When a visitor presses **Let's Talk**, the site
sends their message to its own route, `/api/contact`, which emails it to you through **Resend** (https://resend.com),
an email-sending service. Nothing is stored anywhere: each message becomes one email and nothing else.

Until Resend is connected, the form still works safely: the visitor is told the message couldn't be sent and is shown
your email address, so nobody's message disappears without them knowing.

## What you set up (once)

1. **Make a Resend account** at https://resend.com (it has a free plan; check their pricing page for its limits).
   Sign up with **the address you want messages to arrive at**. Until you verify a domain of your own with Resend,
   it only lets the site send to the address the account was made with.
2. In Resend, open **API Keys**, choose **Create API key**, give it a name such as `portfolio`, and pick
   **Sending access**. Copy the key (it starts with `re_`). Resend shows it only once.
3. In **Vercel**, open the `afnan-portfolio` project, then **Settings → Environment Variables**, and add:
   - `RESEND_API_KEY` = the key you copied (tick **Production**; tick **Preview** too if you want it there).
   - Only if you signed up to Resend with a different address from the one shown on the site:
     `CONTACT_TO_EMAIL` = the address you signed up with.
4. **Redeploy** (Vercel → Deployments → the latest one → Redeploy). Settings only reach new deployments.
5. Send yourself a test from the live site's form. It arrives with the subject "Portfolio message from <name>";
   pressing Reply in your mail answers the visitor directly.

To try it on this computer too, put the same `RESEND_API_KEY=...` line in `.env.local` (never in `.env.example`, and
never commit it).

## Optional: send from your own domain

With only the steps above, emails come from Resend's test sender (`onboarding@resend.dev`). Once you own a domain
(for example afnanramz.com), add it in Resend → **Domains**, add the DNS records it shows, and when it is verified set
`CONTACT_FROM_EMAIL` in Vercel to something like `Portfolio <hello@afnanramz.com>`. Then the form can also send to
any address.

## What protects the form

- A hidden field that people never see: bots fill it in, and those messages are dropped quietly.
- A form filled in under 2.5 seconds is treated as a bot and dropped quietly.
- At most 5 messages per visitor every 10 minutes (best effort).
- Every field is checked and trimmed to a sensible length on the server, whatever the page sent.

## Files

- `src/components/creator/CreatorContact.tsx`: the section (headline, line, form).
- `src/components/creator/ContactForm.tsx`: the form, the comic burst and the telephone picture.
- `src/app/api/contact/route.ts`: the sending route (checks, bot traps, Resend).
- `public/images/contact/telephone.webp`: the telephone, modelled and rendered in Blender for this site (no licence
  question). Source and script: `~/Documents/AFNAN-3D-ASSET-LAB/02-CONTACT-TELEPHONE`.

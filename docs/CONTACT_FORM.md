# Contact form: how messages reach your inbox

The Contact section on the home page has a form (name, email, message). When a visitor presses **Let's Talk**, the site
sends their message to its own route, `/api/contact`, which emails it from your Hostinger mailbox
**work@afnanramz.com** to itself. Nothing is stored anywhere: each message becomes one email and nothing else.

Until the mailbox password is set, the form still works safely: the visitor is told the message couldn't be sent and is
shown your email address, so nobody's message disappears without them knowing.

## What you set up (once)

1. Know the password of the **work@afnanramz.com** mailbox (the one you use to open it in Hostinger webmail). If you
   forgot it, set a new one in Hostinger's hPanel → **Emails** → the mailbox → change password.
2. In **Vercel**, open the `afnan-portfolio` project, then **Settings → Environment Variables**, and add:
   - **Name:** `SMTP_PASSWORD`
   - **Value:** the mailbox password
   - Tick **Production** (and **Preview** if you want it there). Turn on **Sensitive** if Vercel offers it, so the
     value can't be read back later.
3. **Redeploy** (Vercel → **Deployments** → the latest one → the **⋯** menu → **Redeploy**). Settings only reach new
   deployments.
4. Send yourself a test from the live site's form. It arrives with the subject "Portfolio message from <name>";
   pressing Reply answers the visitor directly.

Keep the password to yourself: don't send it in a chat or put it in any file in the project.

**If no email arrives:** check that the password opens the mailbox in Hostinger webmail, that you redeployed after
adding it, and the spam folder. Vercel → the project → **Logs** shows `contact form: sending failed EAUTH 535` when the
password is wrong.

## Settings, if you ever need them

| Variable | Default | What it is |
|---|---|---|
| `SMTP_PASSWORD` | none (required) | the mailbox password |
| `SMTP_USER` | work@afnanramz.com | the mailbox that sends |
| `CONTACT_TO_EMAIL` | work@afnanramz.com | where messages go |
| `SMTP_HOST` | smtp.hostinger.com | the mail server |
| `SMTP_PORT` | 465 | encrypted |

The address shown on the site (and these defaults) is `contactEmail` in `src/data/social-links.ts`.

## What protects the form

- A hidden field that people never see: bots fill it in, and those messages are dropped quietly.
- A form filled in under 2.5 seconds is treated as a bot and dropped quietly.
- At most 5 messages per visitor every 10 minutes (best effort).
- Every field is checked and trimmed to a sensible length on the server, whatever the page sent.
- The server writes only an error code to its log if sending fails, never the password or the visitor's message.

## Files

- `src/components/creator/CreatorContact.tsx`: the section (headline, line, form).
- `src/components/creator/ContactForm.tsx`: the form, the comic burst and the telephone picture.
- `src/app/api/contact/route.ts`: the sending route (checks, bot traps, sending with the `nodemailer` package).
- `public/images/contact/telephone.webp`: the telephone, modelled and rendered in Blender for this site (no licence
  question). Source and script: `~/Documents/AFNAN-3D-ASSET-LAB/02-CONTACT-TELEPHONE`.

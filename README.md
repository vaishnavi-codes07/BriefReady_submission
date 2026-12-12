# BriefReady

Vague requests. Clear briefs. Built for freelancers (English + Hindi).

## Features
- **Brief analysis**: Confirmed / Unclear / Missing, quote-backed, ranked questions
- **Shareable client link**: mobile-friendly Q&A page; answers sync back into the brief (stored 7 days, then deleted)
- **Plan & limits**: phased milestones plus an explicit "Not included" list
- **Scope check**: compares a new client message to the brief and flags extra work
- Export brief as Markdown

## Structure
```
public/            static frontend (index.html, client.html, css/, js/, img/)
netlify/functions/ backend: ai.js (Anthropic calls), link.js (client links, Netlify Blobs)
netlify.toml       build + headers
```

## Run locally
```bash
npm install
cp .env.example .env     # add ANTHROPIC_API_KEY
npx netlify dev          # http://localhost:8888
```

## Deploy
1. Push to GitHub.
2. Netlify: **Add new site → Import from Git**. Publish dir `public`, functions `netlify/functions` (already in netlify.toml).
3. **Site settings → Environment variables**: add `ANTHROPIC_API_KEY`.
4. Deploy. The API key stays on the server and is never sent to the browser.

## Privacy
Emails and phone numbers are masked before AI analysis (client and server). Briefs are never stored. Only client question links and their answers are stored, for 7 days.

## Before going public
Add rate limiting (e.g. Netlify rate-limit rules) so the AI endpoint can't be abused.

## License
MIT

# ATSReady — ATS-Friendly Resume Builder

A full resume builder: live ATS scoring, AI-generated summaries and skill
suggestions, a job-description keyword matcher, one-click PDF export, and a
placeholder $0.99 paywall ready to be wired up to real payments.

## What's included

- **6 resume sections** — personal info, summary, experience, education, skills, projects
- **Live ATS score (0–100)** with a pass/warn/fail checklist that updates as you type (`src/lib/atsScore.js`, fully local, no API calls)
- **Job Match tab** — paste a job description, see which ATS keywords your resume covers vs. is missing (`src/lib/jdAnalyzer.js`, also fully local)
- **AI features** (backed by the Claude API, with automatic offline fallback if no API key is set):
  - "Generate with AI" — writes a keyword-rich professional summary
  - "Suggest skills" — recommends ATS-relevant skills for a target role
- **One-click PDF download** using `html2canvas` + `jsPDF` — captures the resume preview and exports a clean, single-column, multi-page-safe PDF
- **$0.99 paywall (placeholder)** — the full purchase flow UI exists, but no real payment is processed yet. See "Adding real payments" below before launching publicly.
- **Import an existing resume** — upload a `.pdf`/`.docx`/`.txt` (or paste raw text) and it's parsed into the builder's fields automatically (`api/parse-resume.js`), so users don't have to retype everything from scratch.

## Local setup

Requires Node.js 18+.

```bash
npm install
cp .env.example .env   # optional — leave ANTHROPIC_API_KEY blank to use offline AI fallbacks
```

Run the app (two processes — frontend + AI API):

```bash
npm run dev        # Vite frontend, http://localhost:5173
npm run dev:api    # AI API server, http://localhost:8787 (in a second terminal)
```

Open http://localhost:5173. The app works fully even without `npm run dev:api`
running or an API key set — AI buttons just use the built-in offline templates
in `src/shared/fallbacks.js` instead of calling Claude.

To use real AI generation, get a key at https://console.anthropic.com/ and set
`ANTHROPIC_API_KEY` in `.env`.

## Importing an existing resume

Click "Already have a resume? Import it" on the landing page, or the floating
button in the builder. Upload a PDF/DOCX/TXT or paste text directly.

- Text extraction: `pdf-parse` for PDFs, `mammoth` for `.docx`, plain decode for `.txt`/`.md`. Old binary `.doc` files aren't supported — ask the user to save as `.docx` or paste the text.
- Structuring: with `ANTHROPIC_API_KEY` set, Claude maps the extracted text into the resume schema (accurate, handles messy formatting). Without a key, `buildFallbackResumeParse` in `src/shared/fallbacks.js` does a heuristic, regex-based extraction — good enough to save typing, but rougher (e.g. it splits work history into entries by finding date-range lines like "Jan 2022 - Present").
- Files are parsed in-memory per-request and never written to disk or a database.
- Files up to ~5MB; the dev/prod JSON body limit is set to 10mb in `server/dev-server.js` to leave headroom for base64 encoding overhead — adjust Vercel's function body size limit too if you raise this.

## Deploying

**Vercel (recommended):**
1. Push this folder to a GitHub repo.
2. Import it in Vercel. It auto-detects Vite for the frontend.
3. The files in `/api` are deployed automatically as serverless functions — no extra config needed.
4. In Vercel's project settings, add the environment variable `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`).

**Any other Node host (Render, Railway, Fly.io):** run `npm run build`, serve
the `dist/` folder as static files, and run `server/dev-server.js` (or adapt
it) as the API process, reverse-proxying `/api/*` to it.

## Adding real payments

`src/components/PaywallModal.jsx` currently *simulates* the $0.99 charge —
no money moves. Before charging real users:

1. Have the business owner (the legal entity that will collect revenue) create a Stripe account.
2. Add a new serverless function `api/create-checkout-session.js` that uses the Stripe Node SDK to create a Checkout Session for $0.99, using a **secret** key stored as an env var (never exposed to the browser).
3. In `PaywallModal.jsx`, replace the `handlePay` timeout-based simulation with a call to that endpoint, then `window.location.href = session.url` to redirect to Stripe's hosted checkout.
4. Add a webhook (`api/stripe-webhook.js`) so you only unlock the download after Stripe confirms payment, instead of trusting the client.
5. Decide where the PDF generation happens after a successful payment — it can stay client-side (`src/lib/pdfExport.js`) since the resume content never needs to touch your server.

## Notes on the business side

This was built as a side-income idea: $0.99/resume, ATS optimization, aimed at
job seekers (especially international students/STEM-OPT applicants). Two
things worth keeping in mind, discussed earlier in planning this project:

- **Visa status**: building/running a paid product while on F-1 STEM OPT is
  legally gray — get clarity from a DSO/immigration attorney before taking
  real payments, especially around who legally owns and operates the business.
- **Unit economics at $0.99**: paid ads don't pencil out at this price point
  (CPC for "resume builder" terms runs $2–8, against $0.99 revenue per sale).
  Organic channels (Reddit communities, international-student groups, SEO,
  word of mouth) are the more viable distribution path at this price — or
  raise the price for a keyword-optimization add-on, as Zety/Resume.io/Rezi do.

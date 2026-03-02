# NPI Report Scorer

## What It Is
A Next.js web app where you paste raw home inspection report text and get back AI-powered analysis:
- **Severity heatmap** — visual grid of all defects color-coded critical/major/minor/cosmetic
- **Repair cost estimates** — low/mid/high ranges per defect and totals
- **"Must fix before closing" vs "Nice to have"** — priority split for negotiation
- Uses Claude API (claude-sonnet-4-20250514) for intelligent parsing and cost estimation

## How to Run
```bash
cd npi-report-scorer
cp .env.example .env.local
# Edit .env.local with your ANTHROPIC_API_KEY
npm install
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel
1. Push to GitHub (done)
2. Import repo in Vercel
3. Add `ANTHROPIC_API_KEY` as environment variable
4. Deploy

## What Needs Changing
- Add shareable URLs (store results in KV/database, generate slug)
- Add PDF report export
- Add example/demo report button
- Rate limiting on API route
- Better mobile responsiveness
- Add NPI branding/logo

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Anthropic Claude API
- Vercel-ready

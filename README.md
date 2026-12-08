# Asif Ahmed — Data Science & Biomedical Informatics Portfolio

Personal portfolio for **Asif Ahmed**, Computer Science (Data Science) undergraduate at Albukhary International University (AIU), featuring clinical machine learning research (CompGineer 2026), selected full-stack/IoT/ML builds, experience timeline, and a grounded AI portfolio assistant.

## Stack

- **Framework:** Next.js 16 (App Router + Turbopack) · React 19 · TypeScript
- **Styling & Motion:** Tailwind CSS 4 · Framer Motion · Lucide Icons
- **AI Assistant:** Streaming NDJSON Route Handler supporting free-tier providers (**OpenRouter** primary with automatic fallback to **Groq**)
- **SEO:** Open Graph & Twitter metadata, dynamic `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, and `Person` + `ScholarlyArticle` JSON-LD

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` in the project root (or copy `.env.example`) and add your free API keys:
   ```env
   # Primary (OpenRouter free router): https://openrouter.ai/keys
   OPENROUTER_API_KEY=your_openrouter_key

   # Backup (Groq free tier, no credit card): https://console.groq.com/keys
   GROQ_API_KEY=your_groq_key

   # Optional model overrides:
   # OPENROUTER_MODEL=openrouter/free
   # GROQ_MODEL=llama-3.3-70b-versatile

   # Optional: canonical site URL for SEO & production origin checks
   NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app

   # Optional: distributed IP rate limiting across serverless instances
   UPSTASH_REDIS_REST_URL=
   UPSTASH_REDIS_REST_TOKEN=

   # Optional: max assistant questions per day from all visitors (default 500;
   # counted per server instance unless Upstash is configured)
   # ASSISTANT_DAILY_LIMIT=500
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Editing Content

All site content—profile, research metrics, projects, skills, work experience, education, credentials, and leadership—lives in a single source of truth:

- `src/data/portfolioData.ts`

Editing that file automatically updates both the UI sections and the grounded context serialized into the AI assistant (`src/lib/portfolioContext.ts`).

## Verification & Deployment

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Deploy to **Vercel** by importing the repository and adding `OPENROUTER_API_KEY`, `GROQ_API_KEY`, and `NEXT_PUBLIC_SITE_URL` under **Project Settings → Environment Variables**.

# Review Intelligence

Web application for multimodal customer review intelligence. Reviews given as text, voice notes or product photos are authenticated, scored for sentiment on every product aspect and turned into advertisement content and a prioritized list of complaints with corrective measures.

## Features

- **Authentication:** detects AI-generated text (stylometry and detector score) and fake reviews (near-duplicates, star rating that contradicts the text, promotional spam, cross-modal mismatch, reviewer bursts) combined with a noisy-OR.
- **Aspect-based sentiment:** quality, durability, performance, battery, price, delivery, packaging, customer service, usability, design and safety.
- **Advertisements:** headline, tagline, body, highlights and testimonials built from genuine positive reviews.
- **Complaints:** grouped by product and aspect, scored by frequency, intensity, safety terms and photo or voice verification, with recommended measures.
- **Workbench:** sample dataset, file upload (CSV, JSON, JSONL), pasted reviews or a single review with live voice recording and photo inspection.
- **REST API** and optional run history in Supabase.

```
severity = 0.45 * frequency + 0.25 * intensity + 0.20 * critical_terms + 0.10 * verification
```

Issues are ranked `critical`, `high`, `medium` or `low`. Any safety term raises an issue to at least `high`.

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Project structure

```
src/
├── app/              Pages and API routes (Next.js App Router)
├── components/       Dashboard, workbench and report UI
├── data/             Sample dataset and generator
├── engine/           Analysis pipeline: sentiment, aspects, authenticity, insights
└── lib/              CSV parsing, input normalisation, Supabase client
supabase/schema.sql   Table for saved analysis runs
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Service status |
| GET | `/api/dataset?productId=&format=csv` | Sample dataset as JSON or CSV |
| GET | `/api/analyze?productId=` | Analyze the sample dataset |
| POST | `/api/analyze` | Analyze a batch of reviews |
| GET | `/api/runs` | Saved runs |
| GET | `/api/runs/{id}` | One saved run with its report |

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"reviews": [{"reviewId": "1", "productId": "X1", "text": "Battery overheats while charging", "rating": 1}]}'
```

Review fields: `reviewId`, `productId`, `text`, `rating`, `reviewerId`, `transcript`, `imageDefect`, `imageFinding`. Snake-case column names from CSV files are accepted as well.

## Run history (optional)

Create a Supabase project, run `supabase/schema.sql` in the SQL editor and set:

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=<anon key>
```

Without these variables the application works normally but does not keep a history of runs.

## Deployment

Push the repository to GitHub, import it in Vercel and add the two environment variables if run history is wanted. No other configuration is needed.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

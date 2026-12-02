# NoteWise

NoteWise is an AI-powered study workspace for university students. It turns uploaded lecture PDFs into summaries, multiple-choice quizzes, flashcards, and a lecture-grounded chat assistant.

## Features

- Supabase email/password authentication
- Private PDF upload and server-side text extraction
- Gemini-generated lecture summaries
- Multiple-choice quizzes with saved attempts and scoring
- Interactive flashcards with persisted known/review progress
- Lecture chat with lightweight text retrieval and page citations
- Real lecture, quiz, and flashcard dashboard statistics
- Recent lecture, quiz, and flashcard activity
- Row Level Security for per-user data isolation

## Routes

- `/` — landing page
- `/login` — sign in
- `/signup` — registration
- `/dashboard` — protected study dashboard
- `/lectures/[id]` — lecture details and study tools
- `/lectures/[id]/summary` — generated summary
- `/lectures/[id]/quiz` — interactive quiz
- `/lectures/[id]/flashcards` — interactive flashcards
- `/lectures/[id]/chat` — lecture assistant

## Stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS and Lucide React
- Supabase Auth, PostgreSQL, Storage, SSR, and RLS
- Google Gemini API through `@google/genai`
- `unpdf` for server-side PDF text extraction
- Zod for AI response validation

## Prerequisites

- Node.js 20 or newer
- npm
- A Supabase project
- A Gemini API key

## Local setup

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Supabase setup

1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/001_initial_schema.sql`.
3. The migration creates the application tables, RLS policies, `lectures` storage bucket, and storage policies.
4. Configure authentication:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/**`

## Environment variables

Create `.env.local` using `.env.example`.

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase browser/SSR anonymous key |
| `GEMINI_API_KEY` | For AI | Server-side Gemini API key |
| `GEMINI_MODEL` | No | Gemini model; defaults to `gemini-3.5-flash-lite` |
| `PDF_MAX_SIZE_MB` | No | PDF upload limit; defaults to 15 |

Never expose `GEMINI_API_KEY` or a Supabase service-role key through `NEXT_PUBLIC_*` variables.

## Gemini setup

Create a Gemini API key, set `GEMINI_API_KEY`, and optionally set `GEMINI_MODEL`. The default model is `gemini-3.5-flash-lite`, called through Google's Interactions API. If Gemini is not configured, AI route handlers return a clear setup/error response rather than a fabricated result.

## PDF setup

Text is extracted per page on the server and PDFs are stored in the private `lectures` bucket. Chat answers cite source page numbers when relevant page text is available. Existing uploads are re-extracted from their stored PDFs the first time chat is used after this update. Scanned PDFs are not supported because OCR is not included.

## Validation

```powershell
npm run lint
npm test
npm run build
npm run start
```

## Vercel deployment

1. Import the repository into Vercel.
2. Set the environment variables from `.env.example`.
3. Use `npm run build` as the production build command.
4. Configure the Supabase Auth Site URL and redirect URLs for the deployed domain.
5. Apply the Supabase migration to the production project.

## Known limitations

- No OCR for image-only/scanned PDFs
- Chat uses lightweight keyword chunk retrieval, not embeddings or pgvector
- Page citations depend on selectable text being available in the source PDF
- Live Supabase and Gemini flows require valid project credentials
- Email confirmation behavior depends on Supabase Auth settings

## Future work

- OCR
- Vector/pgvector retrieval
- Study streaks and expanded activity history
- PDF annotations
- Cross-device study preferences

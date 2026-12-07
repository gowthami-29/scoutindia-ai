# ScoutIndia AI — Warm-Grade Cold Outreach Engine for Indian Startups

Built for the **Proofr Founding Full-Stack Tech. Internship** assignment. **ScoutIndia AI** helps candidates discover high-growth Indian startups, rank founders by genuine profile affinity, generate grounded cold emails anchored on verified startup milestones, verify corporate mail domains via live DNS MX lookups, and test-send safely in a sandbox.

## Core Features

1. **Client-Side CV Signal Extraction (Your Background)**
   - Upload a `.PDF`, `.TXT`, or `.MD` resume (parsed locally in the browser using `pdfjs-dist` with zero backend file storage) or paste raw bio text.
   - Automatically extracts education/alma mater, past companies, technical stack, and sector interests, while supporting custom college hooks, weekly chat goals, and company exclusions.
2. **Multi-Signal Founder Ranking (Ranked Founders)**
   - Scores and ranks **55 curated Indian startup founders** across Bengaluru, Hyderabad, Mumbai, Chennai, and Delhi NCR.
   - Combines tokenized skill/interest overlap with explicit affinity boosts for shared alma maters, past companies, and tech stacks—displaying transparent match scores and relevance tags.
   - Includes sector filters, a slide-over **Founder Dossier Drawer**, and multi-select **Batch Queue** mode.
3. **Grounded Drafting & Live DNS MX Verification (Review & Send)**
   - Generates editable, zero-hallucination cold emails anchored on each startup's verified product hook and the candidate's actual resume proof-of-work.
   - Runs live corporate domain **DNS MX record checks** (`dns/promises`) and dispatches safe sandbox test emails via **Ethereal SMTP** (`nodemailer`) with instant preview links—never emailing real founders during evaluation.
4. **Outreach Pipeline Tracker (Outreach Tracker)**
   - Tracks contacted founders across `Test Sent`, `Replied`, `Meeting Scheduled`, and `Passed` states with weekly goal progress and one-click follow-up draft generation.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & TypeScript
- **Styling & UI:** Tailwind CSS v4, Shadcn UI primitives, Lucide Icons, Light/Dark theme toggle
- **Database & Persistence:** Supabase (PostgreSQL) with automatic `data/startups.json` and `localStorage` fallbacks
- **Resume Parsing:** `pdfjs-dist` (100% browser-side PDF parsing)
- **Email & DNS Verification:** Node.js `dns/promises` + `nodemailer` (Ethereal SMTP sandbox)

## Local Setup & Running

1. **Clone & Install Dependencies:**
   Run `git clone <your-repo-url>`, `cd proofr-outreach`, and `npm install`.
2. **Configure Environment Variables (Optional):**
   The app runs out-of-the-box with zero API keys using the bundled `data/startups.json` dataset and automatic Ethereal test accounts. To enable cloud persistence with Supabase, create a `.env.local` file in the root directory with:
   - `NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_or_publishable_key`
3. **Run the Development Server:**
   Run `npm run dev` and open `http://localhost:3000`. Click **Launch Instant Workspace Demo** for a one-click sample walkthrough or create an account with any email.
4. **Seed Startups to Supabase (Optional):**
   With the dev server running, send a `POST` request to `http://localhost:3000/api/seed` with an empty JSON body `{}` to upsert all 55 startups from `data/startups.json` into your Supabase `startups` table.

## Project Structure

- `app/api/seed/route.ts` — Upserts 55 startups into Supabase
- `app/api/startups/route.ts` — Fetches startups from Supabase (JSON fallback)
- `app/api/test-send/route.ts` — Live DNS MX check + Ethereal SMTP sandbox send
- `app/api/verify-mx/route.ts` — Standalone corporate domain MX lookup
- `app/globals.css` — Tailwind v4 tokens + Light/Dark theme overrides
- `app/page.tsx` — Main workspace state & step coordinator
- `components/ComposeStep.tsx` — Email editor, batch queue & Ethereal test-send
- `components/FounderDrawer.tsx` — Slide-over founder background & product hook view
- `components/LandingAuth.tsx` — Landing page + salted SHA-256 auth & demo mode
- `components/MatchesStep.tsx` — Ranked founder list, sector filters & batch select
- `components/ProfileStep.tsx` — Local PDF/TXT resume upload & signal extractor
- `components/Sidebar.tsx` — Pinned navigation & weekly outreach progress
- `components/ThemeToggle.tsx` — Persistent Dark/Light theme switcher
- `components/TrackerStep.tsx` — Outreach pipeline & follow-up generator
- `data/startups.json` — 55 curated Indian startups & founder profiles
- `lib/engine.ts` — CV signal parser, affinity scorer & draft generator
- `lib/supabase.ts` — Supabase client initialization

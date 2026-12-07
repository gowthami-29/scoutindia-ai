# ScoutIndia AI — Warm-Grade Cold Outreach Engine for Indian Startups

Built for the **Proofr Founding Full-Stack Tech. Internship** assignment. **ScoutIndia AI** helps candidates discover high-growth Indian startups, rank founders by genuine profile affinity, generate grounded cold emails anchored on verified startup milestones, verify corporate mail domains via live DNS MX lookups, and test-send safely in a sandbox.

---

## Core Features

1. **Client-Side CV Signal Extraction (`Your Background`)**
   - Upload a `.PDF`, `.TXT`, or `.MD` resume (parsed locally in the browser using `pdfjs-dist` with zero backend file storage) or paste raw bio text.
   - Automatically extracts education/alma mater, past companies, technical stack, and sector interests, while supporting custom college hooks, weekly chat goals, and company exclusions.
2. **Multi-Signal Founder Ranking (`Ranked Founders`)**
   - Scores and ranks **55 curated Indian startup founders** across Bengaluru, Hyderabad, Mumbai, Chennai, and Delhi NCR.
   - Combines tokenized skill/interest overlap with explicit affinity boosts for shared alma maters, past companies, and tech stacks—displaying transparent match scores and relevance tags.
   - Includes sector filters, a slide-over **Founder Dossier Drawer**, and multi-select **Batch Queue** mode.
3. **Grounded Drafting & Live DNS MX Verification (`Review & Send`)**
   - Generates editable, zero-hallucination cold emails anchored on each startup's verified product hook and the candidate's actual resume proof-of-work.
   - Runs live corporate domain **DNS MX record checks** (`dns/promises`) and dispatches safe sandbox test emails via **Ethereal SMTP** (`nodemailer`) with instant preview links—never emailing real founders during evaluation.
4. **Outreach Pipeline Tracker (`Outreach Tracker`)**
   - Tracks contacted founders across `Test Sent`, `Replied`, `Meeting Scheduled`, and `Passed` states with weekly goal progress and one-click follow-up draft generation.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) & TypeScript
- **Styling & UI:** Tailwind CSS v4, Shadcn UI primitives, Lucide Icons, Light/Dark theme toggle
- **Database & Persistence:** Supabase (PostgreSQL) with automatic `data/startups.json` and `localStorage` fallbacks
- **Resume Parsing:** `pdfjs-dist` (100% browser-side PDF parsing)
- **Email & DNS Verification:** Node.js `dns/promises` + `nodemailer` (Ethereal SMTP sandbox)

---

## Local Setup & Installation

### Prerequisites
- **Node.js** 18.18+ or 20+
- **npm** (included with Node.js)

### 1. Clone the Repository & Install Dependencies
```bash
git clone <your-repo-url>
cd proofr-outreach
npm install
```

*(Core packages installed automatically via `package.json`: `next`, `react`, `react-dom`, `@supabase/supabase-js`, `pdfjs-dist`, `nodemailer`, `lucide-react`, and `tailwindcss`.)*

### 2. Configure Environment Variables (Optional)
The app works out-of-the-box with **zero API keys** using the bundled `data/startups.json` dataset and automatic Ethereal test accounts. To enable cloud persistence with Supabase, create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_or_publishable_key
```

*(Never commit `.env.local` or secret keys to Git.)*

### 3. Supabase Database Setup (Optional)
If connecting a fresh Supabase project, run this SQL in your **Supabase SQL Editor**:

```sql
create table if not exists public.startups (
  id text primary key,
  founder_name text not null,
  role text not null,
  company text not null,
  domain text not null,
  website text,
  sector text,
  stage text,
  location text,
  alma_mater text[] default '{}',
  past_companies text[] default '{}',
  tags text[] default '{}',
  bio text,
  hook text,
  email_pattern text
);

create table if not exists public.users (
  email text primary key,
  name text not null,
  password_hash text not null,
  created_at timestamptz default now()
);

create table if not exists public.outreach_tracker (
  id uuid default gen_random_uuid() primary key,
  user_email text not null,
  startup_id text not null,
  founder_name text not null,
  company text not null,
  subject text,
  body text,
  status text default 'Test Sent',
  preview_url text,
  updated_at timestamptz default now()
);
```

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. Click **Launch Instant Workspace Demo** for a one-click sample walkthrough or sign up with any email.

### 5. Seed the 55 Startups into Supabase (Optional)
With the dev server running on port `3000`, run:

**Windows (PowerShell):**
```powershell
Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/seed" -Body "{}" -ContentType "application/json"
```

**macOS / Linux (Bash):**
```bash
curl -X POST http://localhost:3000/api/seed -H "Content-Type: application/json" -d "{}"
```

### 6. Build for Production
```bash
npm run build
npm start
```

---

## Project Structure

```text
├── app/
│   ├── api/
│   │   ├── seed/route.ts         # Upserts 55 startups into Supabase
│   │   ├── startups/route.ts     # Fetches startups from Supabase (JSON fallback)
│   │   ├── test-send/route.ts    # Live DNS MX check + Ethereal SMTP sandbox send
│   │   └── verify-mx/route.ts    # Standalone corporate domain MX lookup
│   ├── globals.css               # Tailwind v4 tokens + Light/Dark theme overrides
│   └── page.tsx                  # Main workspace state & step coordinator
├── components/
│   ├── ComposeStep.tsx           # Email editor, batch queue & Ethereal test-send
│   ├── FounderDrawer.tsx         # Slide-over founder background & product hook view
│   ├── LandingAuth.tsx           # Landing page + salted SHA-256 auth & demo mode
│   ├── MatchesStep.tsx           # Ranked founder list, sector filters & batch select
│   ├── ProfileStep.tsx           # Local PDF/TXT resume upload & signal extractor
│   ├── Sidebar.tsx               # Pinned navigation & weekly outreach progress
│   ├── ThemeToggle.tsx           # Persistent Dark/Light theme switcher
│   └── TrackerStep.tsx           # Outreach pipeline & follow-up generator
├── data/
│   └── startups.json             # 55 curated Indian startups & founder profiles
└── lib/
    ├── engine.ts                 # CV signal parser, affinity scorer & draft generator
    └── supabase.ts               # Supabase client initialization
```

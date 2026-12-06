# ScoutIndia AI — Founder Cold-Outreach Engine

Built for the **Proofr Founding Full-Stack Tech. Internship** assignment, inspired by [mpped.com](https://mpped.com) and tailored specifically for high-growth Indian startups.

## Key Features
1. **Background Signal Extraction:** Parses uploaded `.txt`/`.pdf` resumes or pasted bios to extract education, technical stack, sector interests, and proof-of-work hooks.
2. **Multi-Signal Founder Ranking:** Ranks 35 curated Indian startup founders using hybrid **TF-IDF lexical cosine similarity** combined with deterministic boosts for shared tech stack, sector fit, and alumni networks—surfacing transparent "Why You Match" reasons.
3. **Founder Profile & Email Discovery Drawer:** Displays founder bio, funding stage, shared signals, and canonical corporate email permutations (`first@domain.com`, `first.last@domain.com`, etc.).
4. **Grounded Personalization & Safe Test Delivery:** Generates concise, non-hallucinated 4-sentence cold emails grounded in verified product hooks. Clicking **Send Test Email to Me** runs a live Node `dns.resolveMx()` check on the startup's domain and sends an SMTP test email via **Ethereal Email** (`nodemailer.createTestAccount()`), returning a live preview URL without ever emailing real founders.
5. **Outreach Pipeline Tracker:** Persists `Drafted`, `Test Sent`, and `Replied` states locally with one-click access to sandbox email previews.

## Frugality & Security
- **₹0 / $0 Cost:** Requires **zero paid API keys**, zero external database logins, and runs completely on free open-source packages.
- **No Secrets Committed:** Contains no `.env` secrets or hardcoded credentials.

## Local Setup
```bash
npm install
npm run dev
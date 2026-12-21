# UnFOG — Foggy Request In, Clear Brief Out

> **NO RECEIPT, NO FACT.**  
> A project-brief reviewer that quotes the client verbatim, flags foggy English & Hinglish phrasing, verifies every fact with deterministic code, and keeps every unknown marked **"To be confirmed"**.

Built by **Team BraKet** (`<messy request | clear brief>`) for **The BriefReady Challenge**.

---

## Why UnFOG?

> *"Summaries are easy. Trust is the hard part."*

When an AI tool summarizes a messy WhatsApp message or email and silently fills in the blanks, client and builder end up expecting completely different products. UnFOG enforces three strict rules:

1. **Label Everything** — `CONFIRMED`, `UNCLEAR`, or `MISSING`. Nothing in between.
2. **Quote the Client** — Every Confirmed and Unclear item cites the exact verbatim phrase from the request.
3. **Never Invent** — Gaps stay `"To be confirmed"` from a fixed Decision Checklist. Assumptions are never presented as facts.

---

## Core Product Features

- **In-Browser PII Scanner (Stage 1 — Zero AI):** Automatically masks emails (`[EMAIL_1]`), Indian & international phone numbers (`[PHONE_1]`), and UPI IDs (`[UPI_1]`) locally in the browser *before* any API call leaves the device.
- **Swappable LLM Adapter + Offline Rules Engine (Stage 2):** Uses a stateless Vercel serverless function (`/api/extract`) supporting **Gemini**, **OpenAI**, **Groq**, or **OpenRouter** at `temperature: 0` with strict **Zod** validation — and falls back seamlessly to a fast, deterministic in-browser English + Hinglish Rules Engine whenever offline or when no API key is configured.
- **Deterministic Receipt Verifier (Stage 3):** Plain TypeScript code (never the LLM) checks whether every claimed quote actually exists verbatim in the source request after whitespace/case normalization.
  - Missing quote → **demoted to `MISSING`** (`NO RECEIPT, NO FACT`).
  - Foggy quote (e.g., `"modern"`, `"ASAP"`, `"jaldi"`, `"simple sa"`) → **demoted to `UNCLEAR`**.
  - Includes a live **Receipt Audit Log** and **"Test Hallucination Guard"** button to inject fake AI claims and watch them get demoted in real time.
- **Compiled, Not Written (Stage 4):** The Project Brief and Deliverables Checklist are assembled purely from deterministic templates using verified items only. Every section supports inline editing and one-click copy/export (`.md` and `.json`).
- **Go / Hold Readiness Gate:** Instant top-level readiness signal (`HOLD — N BLOCKING` vs `GO — READY TO BUILD`).
- **Improvement 1 — Reply Loop (`v1 → v2 + Diff`):** Paste the client's WhatsApp/email reply back into UnFOG. Items collapse from `MISSING` / `UNCLEAR` into `CONFIRMED` with the client's reply phrase stored as the verified receipt, generating Brief `v2` + a structured diff and updating the Go/Hold gate live.
- **Improvement 2 — Hinglish Mode:** Recognizes mixed-language Indian freelance phrasing (`jaldi`, `thoda modern`, `simple sa`, `achha sa`, `kam budget`, `wagera`, `sasta`, `fatafat`) and generates optional friendly Hinglish follow-up packs.
- **Improvement 3 — One-Tap Collapse Question Pack:** Prioritised blocking-first client questions with concrete **A / B / C** choices, ready to copy in one click as **WhatsApp Text**, **Email**, or **Markdown**.
- **Local-First Drafts Vault (`/drafts`):** Zero accounts, zero server-side storage. Drafts live privately in browser `localStorage` with JSON backup export and one-click wipe.
- **Live 30-Request Reliability Bench (`/benchmarks`):** Runs the exact 30-request Vitest corpus live in the browser to verify `0` unsupported Confirmed items, Hinglish detection, PII redaction, and adversarial hallucination defense.

---

## Multi-Page Architecture

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page with interactive live terminal preview, problem anatomy, personas, and 7-step workflow |
| `/app` | **Review Studio** — Paste, scan, split-screen highlighted original + Findings, Compiled Brief, Question Pack, Reply Loop (v1→v2), and Receipt Audit |
| `/how-it-works` | 4-stage engine deep dive, **Interactive Receipt Verifier Sandbox**, and searchable EN + Hinglish Lexicon |
| `/benchmarks` | Live in-browser runner for the **30-Request Reliability Test Set** (`BENCHMARK_CORPUS_30`) |
| `/drafts` | Browser-local `localStorage` Drafts Vault (search, filter by GO/HOLD, reopen, export JSON, wipe) |
| `/about` | Team BraKet details, scope honesty (In Scope vs Out of Scope), stack disclosure, and `git log --graph` roadmap |

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, React Router 7
- **Styling & Motion:** Tailwind CSS v4 (Neo-Brutalist design system), Framer Motion (reduced-motion safe), Lucide React
- **Validation & Testing:** Zod 3, Vitest 3 (30-request reliability suite)
- **Backend / Serverless:** Vercel Node Serverless Function (`api/extract.ts`) — stateless, rate-limited, zero persistence

---

## Local Development

### Prerequisites

- **Node.js** `>= 20` (tested on Node 24)
- **npm** `>= 10`

### Installation

```bash
git clone https://github.com/Sanumishra05/unFOG.git
cd unFOG
npm install
```

### Environment Configuration (Optional)

UnFOG works **100% out of the box without any API key** using its deterministic in-browser English + Hinglish Rules Engine.

To enable the optional hosted LLM adapter on `/api/extract`, copy `.env.example` to `.env.local` (for `vercel dev`) or configure the variables in Vercel Project Settings:

```env
LLM_PROVIDER=gemini          # gemini | openai | groq | openrouter
LLM_API_KEY=your_api_key     # Never prefix with VITE_ (server-side only!)
LLM_MODEL=gemini-2.0-flash   # Optional override
LLM_BASE_URL=                # Optional custom OpenAI-compatible base URL
UNFOG_RATE_LIMIT_PER_MIN=20  # Per-IP rate limit on /api/extract
```

> **Security Note:** Never commit `.env` or `.env.local`. All API keys remain strictly server-side inside `api/extract.ts`.

### Running Locally

```bash
# Start Vite dev server (client + deterministic Rules Engine)
npm run dev

# Run the 30-request Vitest reliability suite
npm test

# Lint codebase
npm run lint

# Type-check and create production build
npm run build

# Preview production build locally
npm run preview
```

---

## Deploying to Vercel & Connecting a Custom `.xyz` Domain

UnFOG is pre-configured for zero-config Vercel deployment via [`vercel.json`](./vercel.json) (SPA client-side routing fallback + `/api/extract` serverless function + security headers).

### 1. Deploy from GitHub to Vercel

1. Push this repository to `https://github.com/Sanumishra05/unFOG`.
2. Open [Vercel](https://vercel.com/new) and import `Sanumishra05/unFOG`.
3. Verify detected settings (already locked in `vercel.json`):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. *(Optional)* Add `LLM_PROVIDER`, `LLM_API_KEY`, and `LLM_MODEL` under **Project Settings → Environment Variables**. Leave unset if you want pure deterministic Rules-Only mode.
5. Click **Deploy**.

### 2. Connect Your Custom `.xyz` Domain

1. In your Vercel project, go to **Settings → Domains**.
2. Add your apex domain (e.g., `unfog.xyz`) and optional `www.unfog.xyz`.
3. In your `.xyz` domain registrar's DNS panel, configure the records Vercel displays:
   - **Apex (`@`):** `A` record pointing to `76.76.21.21` (or Vercel's current recommended IP shown in dashboard)
   - **`www` subdomain:** `CNAME` record pointing to `cname.vercel-dns.com`
4. Wait for DNS propagation and automatic HTTPS certificate provisioning in Vercel.

---

## Team BraKet

- **Ishan Narayan Shukla** — AI + Core Engine Lead (CSE — Quantum Technologies, IIIT Manipur) · `ishanshukla08072007@gmail.com`
- **Sanu Mishra** — Product + Frontend Lead (CSE, UCER Prayagraj) · `mishrasanuu@gmail.com`

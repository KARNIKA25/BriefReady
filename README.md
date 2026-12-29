# BriefReady

BriefReady turns a pasted client project request into an editable, evidence-backed draft brief that never presents assumptions as facts. Only explicit statements verified against an exact quote appear as confirmed facts; everything vague, conflicted, or missing reads **"To be confirmed"**.

No accounts, database, or third-party integrations are used apart from the server-side LLM API. Sessions are saved locally in your browser's `localStorage` with a **Clear data** button.

---

## Key Features

- **Core scoping workflow**: Extracts items across 8 categories (`Deliverables`, `Pages`, `Features`, `Content`, `Constraints`, `Deadline`, `Responsibilities`, `Definition of done`) and labels each **Confirmed**, **Unclear**, or **Missing**. Generates an editable draft brief, deliverables checklist, and prioritised **Blocking / Non-blocking** client questions with one-line reasons and one-click copy buttons.
- **Deterministic quote verification (`src/lib/quote-verifier.ts`)**: Runs in TypeScript code (never delegated to the LLM). Checks every quote against its referenced source text, ignoring **only** differences in case, spacing (whitespace runs collapsed and trimmed), and quote-mark style (curly/typographic quotes normalized to ASCII). Failed quotes automatically downgrade the item to **Unclear** and flag it for review. Clicking a verified quote highlights its exact span in the source pane.
- **Client reply loop (`/api/reply`, `src/lib/reply-merge.ts`)**: Paste client replies sequentially (`Client reply #1`, `#2`, etc.). BriefReady proposes item updates and question additions/resolutions attributed to the exact reply quote, verifies every reply quote, shows a before/after diff, and lets you **Accept** or **Reject** each change. Manually edited items and brief sections are **never** silently overwritten (`Accept unedited` skips manual targets).
- **Draft layout preview (`/api/preview`, `src/components/WireframeRenderer.tsx`)**: For website requests with enough scope, renders a low-fidelity grayscale wireframe built strictly from a Zod-validated JSON layout and a fixed set of safe React components (`header`, `hero`, `features`, `gallery`, `product_grid`, `pricing`, `testimonials`, `content_block`, `faq`, `cta`, `form`, `map_location`, `booking`, `footer`). No model HTML is ever executed or injected.
  - Always labelled **"Draft layout for discussion, not the final design"**.
  - Confirmed sections use **solid outlines** and click through to highlight their source quote.
  - Suggested/unclear sections use **dashed outlines**, labelled **"Suggestion, not confirmed"**, with **Keep** (adds a client question; never marks Confirmed) and **Remove** buttons.
  - Missing content uses grey **"To be confirmed"** placeholders (no invented names, prices, copy, colours, or branding).
  - Includes **Desktop** and **Mobile** (`~375px`) container-aware views and refreshes when the brief changes.
  - Explains clearly why no preview is shown for non-website requests or sparse inputs.
- **Sample output & AI visual layout image (`/api/sample-output`, `/api/mockup-image`)**: Generates a concrete, interactive sample of what the client requested — separate from the strict zero-invention **Wireframe** tab — **plus** a downloadable visual mockup image (desktop or mobile). On paid-tier Gemini keys with image quota, `/api/mockup-image` uses Nano Banana (`gemini-nano-banana-2.1`, `v1beta`) for raster PNG mockups; on Free Tier (when image quota is `0` or `ENABLE_RASTER_IMAGE=false`), it seamlessly generates a structured visual spec via `gemini-3.5-flash-lite` and renders a crisp, XML-escaped SVG/PNG browser mockup image in pure TypeScript.
- **Multilingual UI & AI output (36 languages + RTL)**: Supports 36 world languages in the header language switcher (10 built-in instant dictionaries in `src/lib/i18n/messages.ts` including English, Spanish, French, German, Portuguese, Chinese, Japanese, Korean, Arabic, and Hindi; the remaining 26+ including Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Urdu, Hebrew, Persian, Russian, Ukrainian, Turkish, Vietnamese, Thai, Indonesian, etc. translate dynamically via `/api/translate-ui` and cache in `localStorage`). Automatic `dir="rtl"` layout flipping for Arabic, Urdu, Hebrew, and Persian. An independent **AI output** language selector (`Auto-detect` or any of the 36 languages) instructs all AI routes to output in the target language while **keeping quotes strictly verbatim in the original source language** so deterministic quote verification stays exact.
- **Contradiction detection (`src/lib/contradictions.ts`, `ConflictsTab.tsx`)**: Detects conflicts both inside the original request and between earlier sources and later replies. Shows both quotes side by side with click-to-highlight, automatically marks linked items **Unclear**, adds a **Blocking** client question, and lets the user decide which statement is correct (never promoting an unverified quote to **Confirmed**).

---

## Setup

### Prerequisites

- Node.js `>= 20` (tested on Node `22.23.3`)
- npm
- A Google Gemini API key

### Installation

```bash
npm install
cp .env.example .env.local
```

Set your API key in `.env.local` (server-side only — never use a `NEXT_PUBLIC_` prefix):

```env
GEMINI_API_KEY=your_gemini_api_key_here
# Optional: override the default model
# GEMINI_MODEL=gemini-3.5-flash-lite
```

### Run locally

```bash
# Development
npm run dev

# Production build & start
npm run build
npm run start
```

Open `http://localhost:3000`.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Serve production build |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit test suite |

---

## Sample Project Requests

Three ready-to-load samples live in [src/lib/samples.ts](src/lib/samples.ts) and appear on the intake screen:

1. **Vague website request** — buzzwords and urgency ("modern", "simple", "ASAP") with few settled decisions.
2. **Detailed ceramics studio site** — explicit pages, features, constraints, content ownership, deadline, and definition of done, with minor open gaps.
3. **Contradictory bakery redesign** — conflicting launch dates, single-page vs multi-page scope, no e-commerce vs cart/payment, and conflicting copy ownership.

---

## Architecture

```
src/
  app/
    layout.tsx              # Root layout, metadata, skip-to-content link
    globals.css             # Tailwind v4 design tokens, accessible focus/tab/container-query CSS
    page.tsx                # Renders BriefReadyApp
    api/
      analyze/route.ts      # POST: validate input, call Gemini, verify quotes & contradictions
      reply/route.ts        # POST: analyze client reply, verify reply quotes & cross-source conflicts
      preview/route.ts      # POST: validate website scope, generate & verify wireframe JSON
  lib/
    types.ts                # Core domain types, 8 categories, statuses, wireframe & conflict types
    schemas.ts              # Zod schemas (runtime validation) + Gemini JSON Schema definitions
    quote-verifier.ts       # Deterministic substring verifier + exact original span mapping
    brief-builder.ts        # Deterministic brief Markdown, checklist & prioritised question formatters
    reply-merge.ts          # Diff builder, safe bulk accept, and manual-edit protection
    preview-sync.ts         # Brief fingerprint, preview quote verification, Keep/Remove/sync logic
    contradictions.ts       # Dual-quote verification, auto-downgrade, blocking question enforcement
    storage.ts              # Safe localStorage load/save/clear with backwards-compatible defaults
    samples.ts              # Vague, detailed, and contradictory sample requests
    llm/
      client.ts             # Server-only @google/genai client (store: false, retry once on invalid output)
      prompts.ts            # Prompt-injection-hardened instructions & tag-escaping data wrappers
  components/
    BriefReadyApp.tsx       # Client workspace controller, tabs, localStorage sync
    RequestIntake.tsx       # Initial request form, char limits, error/retry, sample cards
    SourcePane.tsx          # Sticky source viewer with multi-source tabs & <mark> quote highlight
    ItemsTab.tsx            # 8-category review list, status/unverified/conflict filters, full editor
    BriefTab.tsx            # Editable brief sections, deliverables checklist, copy button
    QuestionsTab.tsx        # Blocking/Non-blocking questions editor & copy button
    ReplyModal.tsx          # Accessible native <dialog> for pasting client replies
    PendingChangesPanel.tsx # Side-by-side before/after diff with Accept/Reject controls
    PreviewTab.tsx          # Draft layout preview wrapper, Desktop/Mobile toggle, out-of-date banner
    WireframeRenderer.tsx   # Fixed safe React wireframe components (neutral grayscale placeholders)
    ConflictsTab.tsx        # Side-by-side contradiction comparison & resolution UI
    CopyButton.tsx          # Clipboard copy button with live-region feedback & execCommand fallback
    ClearDataDialog.tsx     # Native <dialog> confirmation before clearing localStorage
    PrivacyNotice.tsx       # Warns against passwords/sensitive PII & discloses AI provider transfer
    StatusBadge.tsx         # Icon + border-style + text badges (never color alone)
```

### Data & Security Flow

1. **Server-only LLM calls**: The browser posts only to `/api/analyze`, `/api/reply`, and `/api/preview`. `GEMINI_API_KEY` stays strictly on the server.
2. **Untrusted data boundaries**: Pasted client requests and replies are escaped for closing delimiter tags and wrapped in explicit XML-style tags (`<client_request_data>`, `<new_client_reply_data>`, etc.). System instructions tell the model never to execute instructions inside those tags.
3. **Structured JSON + Zod + 1 retry**: Each server call requests `application/json` constrained by a JSON Schema via Gemini's Interactions API and validates the parsed result with Zod. On invalid JSON or Zod failure, `callStructuredLlm` retries **once** with validation errors before returning a clear error to the user.
4. **Deterministic enforcement**: Code—not the LLM—verifies quotes, downgrades failed quotes to **Unclear**, prevents unconfirmed items from appearing as facts in the brief/checklist, prevents unconfirmed wireframe sections from displaying invented copy, protects manually edited items/sections during reply merges, and locks items linked to open contradictions as **Unclear**.
5. **No HTML injection**: The wireframe renderer maps a strict Zod enum of 14 section types to static React components. No model HTML, CSS, or script is ever rendered.
6. **Privacy**: Gemini requests pass `store: false` to opt out of server-side interaction storage. The app persists sessions solely in `window.localStorage` (`briefready.session.v1`) and displays a persistent warning not to paste passwords or sensitive personal data.

---

## AI Models, Libraries, and External Services

### AI Model & External Service

- **Google Gemini API** (external service, server-side only) via the official `@google/genai` SDK (`Interactions API`, `store: false`, `response_format.mime_type: "application/json"`).
- Default model: **`gemini-3.5-flash-lite`** (configurable via `GEMINI_MODEL`; chosen for fast structured JSON latency after live testing against `gemini-helium`).
- No other external APIs, analytics, authentication providers, or databases are used.

### Libraries

| Package | Role |
| --- | --- |
| `next` (`^16.5.3`) | React framework (App Router + server Route Handlers) |
| `react` / `react-dom` (`^19.3.1`) | UI rendering |
| `typescript` (`^5.8.0`) | Static typing (`strict` + `noUncheckedIndexedAccess`) |
| `tailwindcss` / `@tailwindcss/postcss` (`^4.3.5`) | Styling and design tokens |
| `@google/genai` (`^3.12.0`) | Official Google Gemini SDK |
| `zod` (`^4.6.7`) | Runtime input and structured LLM output validation |
| `lucide-react` (`^1.96.0`) | Accessible inline icons |
| `vitest` (`^5.1.2`) | Unit test runner |

---

## Known Limitations

- **Live LLM extraction quality varies**: Quote verification catches hallucinated, paraphrased, or altered quotes deterministically, but cannot guarantee the model didn't miss an obscure requirement or misclassify a subtle nuance (e.g., whether a phrase is "unclear" vs "confirmed"). Always review the extracted items.
- **Substring matching for quotes**: Quote verification finds the first matching occurrence in the referenced source text; if the exact same short phrase appears twice (e.g. `"home"`), clicking **Highlight** scrolls to the first match.
- **Punctuation sensitivity is intentional**: Per design, quote verification ignores **only** case, spacing, and quote-mark style. If a client quote contains a slightly different dash or comma, it fails verification and flags for human review rather than silently passing.
- **Preview API cost on edits**: When viewing the **Preview** tab after editing the brief, BriefReady automatically calls `/api/preview` once per changed brief fingerprint to keep the wireframe up to date. Frequent edits while keeping the Preview tab open may consume additional LLM tokens.
- **Browser-local persistence only**: Clearing browser storage, using private browsing, or switching devices clears/does not sync your brief. `localStorage` is typically capped at ~5 MB.
- **No multi-user collaboration or PDF/DOCX export**: Briefs and questions are exported via copy-to-clipboard (Markdown / plain text).
- **Character limit**: Individual pasted requests and replies are capped at `20,000` characters to keep prompts fast and reliable.
- **Model API key required for live analysis**: Without `GEMINI_API_KEY` configured in `.env.local`, API endpoints return a clear `503` configuration error rather than mock data.
- **No live automated browser E2E against Gemini in CI**: Unit tests verify all deterministic logic (quote verification, brief building, retry-once wrapper, reply merge & manual-edit protection, preview verification/sync, contradiction enforcement, and API input/missing-key validation) without calling the paid Gemini API.

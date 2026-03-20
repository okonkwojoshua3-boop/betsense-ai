# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server (Turbopack)
npm run build    # production build + type check
npm run lint     # ESLint
npx tsc --noEmit # type check only, no build
```

No test suite exists yet.

## Environment

Requires `.env.local` with:
```
ANTHROPIC_API_KEY=sk-ant-...
```

## Architecture

This is a stateless Next.js 16 App Router app. No database — all analysis happens per-request and results are passed to the results page via a `base64url`-encoded `?data=` query param (JSON of `{ parsedBet, suggestions }`).

### Request flow

1. User pastes text or uploads an image on `app/page.tsx` via `InputSection`
2. `InputSection` POSTs to `/api/analyze/code` or `/api/analyze/upload`
3. The route calls `lib/claude.ts` (despite the name, this now uses Gemini `gemini-2.0-flash`) — two sequential AI calls: parse bet → generate suggestions
4. Route returns `{ parsedBet, suggestions }`, client encodes it as `base64url` and navigates to `/analyze?data=...`
5. `app/analyze/page.tsx` decodes the param, derives all analysis state client-side via `useMemo` — no further API calls

### Key lib files

- **`lib/claude.ts`** — all Claude API calls (Anthropic). Three exports: `parseBetCode`, `parseBetImage`, `generateSuggestions`. Uses `claude-opus-4-6`. All API errors are caught and converted to user-friendly messages via `friendlyError()`. Output is always stripped of code fences then Zod-validated before use.
- **`lib/analysis.ts`** — pure functions, no I/O. `analyzeBet()` is the main entry point called by `useMemo` on every leg toggle. Risk score formula: `(n * 5) + ((avgOdds - 1) * 12) + (stdDev * 15)`, clamped 0–100.
- **`lib/types.ts`** — TypeScript interfaces + Zod schemas. `ParsedBetRaw` / `ParsedBetRawSchema` represent the shape Gemini returns; `ParsedBet` / `BetLeg` are the enriched runtime types (with `id`, `impliedProbability`, `isActive` added server-side).
- **`lib/rateLimit.ts`** — in-memory sliding window, 10 req/min/IP. Resets on process restart.

### Image upload pipeline

`/api/analyze/upload` → `sharp` (auto-rotate EXIF, resize to max 1200px, JPEG 85%) → base64 → `parseBetImage()` → Gemini Vision.

### Tailwind CSS v4

This project uses **Tailwind v4** — there is no `tailwind.config.ts`. All theme tokens (colors, fonts) are defined in `app/globals.css` inside `@theme inline { ... }`. The `.glass-card` utility class is also defined there. Use raw hex values (e.g. `bg-[#1a1a24]`) for one-off colors; the design palette is:

| Token | Value |
|---|---|
| Background | `#0a0a0f` |
| Surface elevated | `#1a1a24` |
| Accent green | `#00ff88` |
| Accent purple | `#7c3aed` |
| Risk red | `#ef4444` |
| Risk amber | `#f59e0b` |

### Results page state pattern

`app/analyze/page.tsx` holds `parsedBet` in state. Toggling a leg calls `toggleLeg()` (immutable update), which triggers `useMemo` to recompute `analysis` and `originalAnalysis` — no API call. `SimulationBar` shows deltas between the current (toggled) analysis and the all-active original.

# AI_HANDOFF — Holte

This file lets any developer or AI assistant (Claude, ChatGPT, Gemini, …) continue the project without earlier chat history. Keep it short and update it with every significant change.

## What it is
Book app: reader (EPUB/PDF/TXT, Project Gutenberg), quiz levels, atlas, reviews, character chat, nearby libraries/bookshops (OpenStreetMap). Turkish, Danish, English. Key-free copy of Bbliotek: AI features use Pollinations.ai (no key, ~1 request per 30 s per device).
Web: https://fenerhotspur.github.io/Holte/ (case-sensitive path) · Android APK via Releases.

## Entry points
- `index.html` → `index.tsx` → `App.tsx`
- `components/`, `services/` (API calls), `utils/`, `translations.ts`, `types.ts`
- `android/` + `capacitor.config.ts` — Capacitor Android wrapper
- `.github/` — Pages/APK workflows

## Build / test
`npm install` · `npm run dev` · `npm run build` · `npm run android`. No automated tests.

## Known limitations
Holte and Bbliotek share most code; fix bugs in both when relevant.

## Rules
- The owner (GitHub: FenerHotspur) makes product decisions. Ask before purchases, publishing, deleting or visibility changes.
- Never commit secrets (keystores, API keys, Plex tokens, `.env`, `local.properties`).
- Work on a branch and open a pull request; never force-push the default branch.
- Keep this project separate from the owner's other projects (RetroVision, Holte Station, KarıncaTube, AntTube One, Teddy Vera).

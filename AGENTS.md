# TrustTrace: agent rules
- Phase 1 only: dashboard, message scanner, URL scanner, rule-based engine. No OCR, Gemini, voice, emergency flows yet.
- `src/engine/*` is pure JS (no React/DOM). All scanners return the result shape from `riskEngine.buildResult`.
- UI renders results only via `components/ResultCard.jsx`. Routes live in `App.jsx` (`ROUTES`).
- Never store, log or transmit scanned content. Never render scanned URLs as clickable links or fetch them.
- Never ask users for OTPs, passwords, PINs or banking details. Never claim a result guarantees safety.
- Small targeted edits; do not rewrite working files. Add no dependencies without asking.
- After engine changes run `npm run test:engine`; after UI changes run `npm run build`. Log notable changes in DEVELOPMENT_LOG.md (keep it short).

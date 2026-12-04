# Development Log

## Phase 1 (rule-based, frontend only)
- Stack: React 18 + Vite 6 + Tailwind v4 (`@tailwindcss/vite`) + lucide-react. No router (hash routing in `App.jsx`).
- Engine (`src/engine/`) has zero UI/DOM imports and runs in Node, so it can be reused by future OCR / Gemini / backend code.
  - `riskEngine.js`: weighted scoring, level thresholds, the single result format (`buildResult`).
  - `detector.js`: message rules + en/hi/kn lexicon, combo rules, sensitive-data detection, link extraction.
  - `urlAnalyzer.js`: URL validation + rules (shortener, IP, HTTP, brand/subdomain tricks, TLD, punycode, APK...).
- Pages: Home, Message Scanner, URL Scanner. Screenshot / Emergency / Report are "coming later" placeholders.
- Privacy: no storage, no network calls, URLs never fetched or rendered as links.

## Tests
- `npm run test:engine` (Node, no deps): 18 checks, all passing (bank OTP, gov reward, payment request, harmless,
  shortened/normal/invalid URL, Hindi, Kannada, Hinglish, short text, unsupported language, sensitive data).
- Not yet verified in a browser build: UI was written without network access (no `npm install`). Run `npm run build` first.

## How to extend
- New scam rule: add an entry to `RULES` in `detector.js` (and a combo in `COMBOS` if needed).
- New language: add terms to the `L(en, hi, kn)` groups, or extend `L` and `LANG_NAME`.
- New scanner (OCR, Gemini): produce signals `{id,label,detail,weight,action?}` and call `buildResult` -> `ResultCard` works unchanged.
- New page: add one entry to `ROUTES` in `App.jsx`.

## Known limits
- Keyword rules only: paraphrased or novel scams can score Low; genuine bank alerts can score Medium.
- No domain reputation / age lookup, no typosquat distance (e.g. `paytrn.com`), no redirect following.

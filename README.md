# CareKesihatan

> Built for **ILMUcode: Jom Bina Hackathon** (1–8 Dec 2026) using **ILMUcode**.

**CareKesihatan** (Care + Kesihatan, Malay for "health") is a mobile-first web app that helps elderly Malaysians and their caregivers decode Klinik Kesihatan medicine packet shorthand — like **BD AC, TDS PC, OM, ON, PRN** — into clear, large-font **Bahasa Melayu + English** instructions, with voice read-aloud, a daily Pagi/Tengah Hari/Malam checklist, a WhatsApp caregiver summary, and a printable "Kad Ubat Klinik" for clinic follow-ups.

## Links
- **Live URL:** https://carekesihatan.vercel.app/
- **Repository:** https://github.com/aydynnaokii/carekesihatan
- **Demo Video (max 2 min):** _[Add link]_

## Who This Is Built For (Real User)
- **Real User:** My grandmother (74), who collects 3–4 medicines per visit to our Klinik Kesihatan and cannot read the Latin shorthand on the packets.
- **Problem:** She cannot read codes like "BD AC" or "TDS PC", so she guesses when to take each medicine — sometimes before food when it should be after — and often forgets the noon dose entirely. Her children (WhatsApp caregiver group) never know what she has taken.
- **How It Fixes It:** Type or pick a label, and the app translates it into simple Malay + English with morning/noon/night and mealtime icons, reads it aloud, builds a daily checklist stored on her own device, and lets her send a one-tap WhatsApp summary to the family. A printable one-page card goes to the clinic for follow-ups.

## Proof of Real-User Testing
- _[Note: Get explicit agreement before sharing any screenshots, short screen recording, or quote. Mask/blur any personal data.]_
- _[Insert screenshot(s), screen recording link, or user quote here]_

## Features & Judge Quick Test (Demo Mode)
1. Open https://carekesihatan.vercel.app/.
2. Tap **"Cuba Demo" → "Mod Demo (4 sampel ubat)"** — one click loads 4 realistic (fictional) Klinik Kesihatan packets: Metformin 500mg BD PC, Amlodipine 5mg OD OM, Simvastatin 20mg ON, Amoxicillin 250mg TDS PC. No login, no OTP, no account needed.
3. On **Jadual**, tap the **"Sudah diambil?"** checkboxes per Pagi / Tengah Hari / Malam slot (with confirmation modal before removing any medicine), then tap **"Hantar ke WhatsApp"** to preview the caregiver summary.
4. On **Semak Ubat**, type any label (e.g. `Warfarin 3mg OD`), tap quick-code chips (`OM`, `ON`, `BD`, `TDS`, `AC`, `PC`), or pick a sample to see plain BM/EN instructions, dose & mealtime icons, and safety warnings. Tap **"Baca Kuat"** for Web Speech API voice playback (BM or EN).
5. On **Kad Ubat**, type a name and tap **"Cetak Kad"** to print the one-page clinic summary.
6. Tap **BM | EN** in the top header at any time to switch the whole interface.

### Supported shorthand codes
| Kod | Maksud (BM) | Meaning (EN) |
| --- | --- | --- |
| BD | 2 kali sehari | twice a day |
| TDS | 3 kali sehari | three times a day |
| QDS / QID | 4 kali sehari | four times a day |
| OD | sekali sehari | once a day |
| OM | setiap pagi | every morning |
| ON / NOCTE / HS | setiap malam | every night / bedtime |
| EOD | setiap hari selang | every other day |
| PRN | bila perlu sahaja | when required |
| STAT | segera, satu dos | immediately, one dose |
| AC | sebelum makan | before food |
| PC | selepas makan | after food |

## Tech Notes
- **No database required.** Schedules and the daily checklist are persisted in browser `localStorage` — the app keeps working even if any backend is down, and it is fully static (`next build` output is all prerendered).
- **Accessibility & design:** 18px base font, large touch targets (min 56–64px), clinical teal palette with high contrast, zoom up to 5×, Lucide icons with `aria` labels throughout. Typography: Plus Jakarta Sans (UI) + JetBrains Mono (dose codes) via `next/font`.
- **Privacy:** no patient data leaves the device. The only external call is the `wa.me` link the user explicitly taps to send their own summary.
- **Disclaimer:** this is an aid, not medical advice — shown on every page.

## Third-Party Tools, Libraries & Services Used
- Built with **ILMUcode** (`ilmu-glm-5.3` / `ilmu-glm-5.3-flash`)
- **[Next.js](https://nextjs.org)** v15 (App Router, static export) — MIT License
- **[React](https://react.dev)** v19 — MIT License
- **[Tailwind CSS](https://tailwindcss.com)** v4 (via `@tailwindcss/postcss`) — MIT License
- **[lucide-react](https://lucide.dev)** — Lucide icon library for React, ISC License
- **[TypeScript](https://www.typescriptlang.org)** — Apache 2.0 License
- Browser **Web Speech API** (`speechSynthesis`) for BM/EN read-aloud — built into the browser, no API key or cost
- **WhatsApp** `wa.me` deep links for the caregiver summary — no account integration needed
- Hosting: **[Vercel](https://vercel.com)**

## Local Development
```bash
# 1. Install dependencies (Node.js 18.18+ required)
npm install

# 2. Run the dev server
npm run dev
# open http://localhost:3000

# 3. Production build & start
npm run build
npm run start
```

## Project Structure
```
src/
  app/
    page.tsx          # Home — Demo Mode entry
    decode/page.tsx   # Label decoder (type / pick sample)
    jadual/page.tsx   # Daily Pagi/Tengah Hari/Malam checklist + WhatsApp
    kad/page.tsx      # Printable "Kad Ubat Klinik"
    layout.tsx        # Shell + bottom nav + language toggle
    globals.css       # Tailwind v4 + big-button design system + print styles
  lib/
    decoder.ts        # Shorthand → schedule engine + medicine safety rules
    samples.ts        # 4 fictional demo medicines
    store.ts          # localStorage persistence (schedule + checklist)
    speech.ts         # Web Speech API wrapper
    phrases.ts        # BM/EN dictionary
    lang-context.tsx  # Language context provider
  components/         # NavBar, ReadAloudButton, SlotIcons, DemoModeButton
```

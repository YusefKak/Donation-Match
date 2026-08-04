# DonationMatch

An AI-matched donation platform built for a Tech for Humanity hackathon. Tell it what
you want to give away, and it ranks the nearby nonprofits most likely to need it —
by category fit and specialty, not just distance.

**This MVP works fully out of the box with zero API keys.** Every external
service (Firestore, Google Maps, Gemini) has a local, deterministic fallback,
so every interaction — search, matching, explanations, maps, the impact
dashboard — works end-to-end on seeded demo data.

## Quick start

```bash
npm install
npm run dev
```

## Matching logic

1. **Category extraction** (`lib/gemini.ts` -> `extractCategories`): turns free
   text like "I have winter jackets, socks, shampoo and backpacks" into
   categories (clothing, hygiene, ...). Uses Gemini if configured, otherwise
   a local keyword lexicon.
2. **Scoring** (`lib/matching.ts` -> `scoreOrganization`): combines category
   overlap (weighted highest), a small focus bonus for specialized orgs, and
   distance (Haversine, `lib/geo.ts`) into a 0-100 match score.
3. **Explanation**: a natural-language reason for the score, from Gemini or a
   local template, always under 80 words.

Results are sorted highest-score-first; the UI shows the top 5 with a
"show all" option, plus search/filter/sort controls.

## Design notes

Palette leans on a blue -> green gradient (the "match" gradient used
throughout — see `MatchRing`, the app's signature element) over a soft paper
background, with Sora for display type, Inter for body text, and IBM Plex
Mono for data/scores. Dark mode, glassmorphism on the nav, loading skeletons,
toasts, and empty states are all implemented — see `src/hooks` and
`src/components`.

## Notes on the demo data

All 10 organizations, their addresses, and their stats are fictional
placeholder data written for this hackathon MVP — nothing is scraped, and no
real organization is represented. Replace `src/data/organizations.ts` (or
seed your own Firestore project) with real data before using this beyond a
demo.

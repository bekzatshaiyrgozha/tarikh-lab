# Тарих зертханасы · Tarikh Lab

**Who could have met whom?** A research workspace for students of Kazakh history. Browse 140 historical figures,
collect them into your own research projects, and the app computes whose lifetimes overlapped, draws a timeline,
lists the pairs that could have met and the ones separated by centuries, and builds a citation list.

React end-term project. **Live:** https://tarikh-lab-three.vercel.app

## Features

- **Catalogue of 140 figures** (primary entity): server-side search, 6 filters, sorting by 4 fields, page size and pagination, all kept in the URL.
- **Figure details** (`/figures/:figureId`), 8 fields + photo and summary from Kazakh Wikipedia + list of contemporaries computed by the API.
- **Research projects** (secondary entity, full CRUD in Firestore): title, type, status, due date, research question; validation, loading, error and success feedback.
- **Contemporaries engine** (custom business operation): adding a figure to a project validates it (no duplicates, max 15, years must be known), recomputes all pairs and saves the analysis with the project. The result is shown as a timeline, "could have met" pairs (click to highlight), "never met" pairs with the gap, centuries covered and a ready citation list.
- **Authentication** with Firebase: signup (name, email check, password 8+ chars with a number and a special character, confirmation), login, logout, persistent session, protected routes, user shown in the header.
- **Personal data**: favorites (guests keep them in the browser; after login they move into the account), activity log, profile page. Firestore rules forbid reading anyone else's data.
- **Dashboard**: 5 calculated statistics, an era donut chart and 3 breakdowns; clicking a slice or a bar opens the matching filtered list.
- **PWA**: installable, hand-written service worker, precached app shell, versioned caches, update prompt, offline page, online/offline indicator, Firestore offline cache.
- **Three languages**: Kazakh (default), Russian, English. Switcher in the header, the choice is remembered. Dates are converted too ("б.з.д. 530" → "530 до н. э." / "530 BC"), names are romanized in English (Abai Kunanbaiuly), and search accepts Latin or Russian spelling ("Shokan", "Шокан" find "Шоқан").
- **3D time spiral** on the home page (three.js, loaded lazily): all 140 lives spiral upward inside a Kazakh yurt frame under a shañyraq; play time from 550 BC to today, see who was alive in any year, tap a life to open the person. Falls back to the 2D river when WebGL is missing.
- **Design**: SapaLine-style floating header, big titles, pill filters, section-style project cards, soft motion; JUZ40 typeface; real portraits from Wikipedia; era colour system.
- Responsive from 320 px, keyboard accessible.

## Setup

```bash
npm install
cp .env.example .env      # then fill in the Firebase values
npm run dev
```

Production build and local check of the PWA: `npm run build && npm run preview`.

Testing without touching the real Firebase project (needs Java): `npx firebase-tools emulators:start --only auth,firestore`,
then build with `VITE_EMULATORS=1 npm run build` and serve `dist`. The emulator also loads `firestore.rules`.

### Environment variables

| Name | Where to find it |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → Your apps → Web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | same |
| `VITE_FIREBASE_PROJECT_ID` | same |
| `VITE_FIREBASE_STORAGE_BUCKET` | same |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | same |
| `VITE_FIREBASE_APP_ID` | same |

The values for the deployed site are in [`.env.production`](.env.production): a Firebase web config is public by design
(it is visible in every browser), the data is protected by the Firestore rules. Hosting variables with the same names override it.

In Firebase enable **Authentication → Email/Password** and create a **Firestore** database, then publish the rules
from [`firestore.rules`](firestore.rules). On Vercel add the same six variables in Project → Settings → Environment Variables.

## API documentation

### 1. Figures — extended course Fake API (`src/api/figuresApi.js`)

Every function returns a Promise, waits 250–750 ms and may fail like a network (2 %, or always with `?fail` in the page URL).

| "Endpoint" | Function | Returns |
|---|---|---|
| `GET /figures?q&era&category&century&aliveIn&dates&minLifespan&sort&order&page&limit` | `getFigures(params)` | `{ data: Figure[], total, page, limit, totalPages }` |
| `GET /figures/:id` | `getFigure(id)` | `Figure`, or `ApiError` with `status: 404` |
| `GET /figures?ids=1,2,3` | `getFiguresByIds(ids)` | `Figure[]` |
| `GET /figures/:id/contemporaries` | `getContemporaries(id, limit)` | `{ figure, years, from, to, approx }[]` |
| `GET /meta` | `getMeta()` | eras, categories, counts per era and category |

Query parameters: `q` text in name or description · `era` · `category` · `century` (e.g. `19`, `-6` for 6th c. BC) ·
`aliveIn` a year · `dates` `exact` / `approx` · `minLifespan` years · `sort` `name` / `birthYear` / `deathYear` / `lifespan` ·
`order` `asc` / `desc` · `page` · `limit` `12` / `24` / `48`.

```ts
Figure {
  id: number; name: string;
  birthYear: number | null;   // negative = BC, null = unknown
  deathYear: number | null;
  era: string; category: string; description: string;
  lifespan: number | null; birthCentury: number | null; datesExact: boolean;
}
```

### 2. Research projects, favorites, activity — Firestore (`src/services`)

```
users/{uid}                    { displayName, email, createdAt }
users/{uid}/projects/{id}      { title, type, status, dueDate, question, figureIds: number[], analysis, createdAt, updatedAt }
users/{uid}/favorites/{figId}  { id, name, era, category, addedAt }
users/{uid}/activity/{id}      { text, link, at }
```

`analysis` = `{ count, pairs: [{a, b, years, from, to, approx}], apart: [{a, b, gap, approx}], from, to, span, centuries, approx }`
(computed by `analyze()` in `src/lib/lifespan.js`). Types: `essay`, `presentation`, `lesson`, `research`. Status: `planning`, `in-progress`, `done`.

### 3. Wikipedia and Wikidata (`src/api/wikiApi.js`)

Photo, 3-sentence summary and link of a figure from `kk.wikipedia.org` (checked against Wikidata: must be a human,
birth year must match). List cards ask for all thumbnails of a page in one request. At most 2 requests run at a time.

## Architecture

```
src/
  api/          figuresApi (fake server), wikiApi (Wikipedia)
  services/     firebase, authService, projectsService, personalService, storage (the only localStorage access)
  lib/          lifespan.js: pure business rules (lifespan, overlap, analyze, canAdd, citation); latin.js: romanization
  i18n/         I18nProvider + useI18n() (t, name, lang), dict.json: ru/en for every Kazakh text
  store/        Redux Toolkit: projectsSlice (CRUD + business thunks + memoized stats), favoritesSlice
  context/      AuthContext (session, signup, login, logout), ToastProvider
  hooks/        useDebounce, useAsync (data fetching with cache and stale-response guard), useFigures,
                useResearchLab (business logic), useFavorites, useOnline
  components/   UI pieces: cards, faces, donut chart, river of time, forms, modal, pagination, timeline, stats, RequireAuth
  pages/        one file per page
  layouts/      AppLayout (header, banners, Suspense)
  pwa/, sw/     service worker registration and source
```

Routes: `/` · `/about` · `/login` · `/signup` · `/figures` · `/figures/:figureId` · protected: `/dashboard`, `/projects`,
`/projects/:projectId`, `/profile` · `*` 404. Lazy loaded: About, Figure details, Dashboard, Projects, Project details, Profile.

## Data note

The 140 figures (name, years, era, category, short description) come from my midterm project. Years of ancient and
medieval figures are approximate; when one year is unknown the app assumes a 60-year life and marks results as
"шамамен" (approximate). Photos and summaries: Wikipedia / Wikimedia Commons (CC BY-SA, authors on Commons).
Fonts: JUZ40 (main typeface, files in public/fonts) with Golos Text (SIL OFL) as a fallback. Design tokens follow the Sapaline style.

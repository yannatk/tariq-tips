# Tariq Tips — Contexte projet

Application PWA de pronostics football, usage personnel, sans authentification.

## Stack

- **Next.js 16.2.6** (App Router, TypeScript, `--src-dir`)
- **React 19.2.4** — composants serveur + `'use client'`
- **Tailwind CSS v4** avec `@tailwindcss/postcss` ; couleurs via `@theme inline` dans `globals.css`
- **Supabase** (`@supabase/supabase-js` 2.x, `@supabase/ssr`) — PostgreSQL
- **date-fns v4** pour la manipulation des dates
- **football-data.org API** (tier gratuit, 10 req/min) — `X-Auth-Token` header
- Déployé sur **Vercel**, repo GitHub `yannatk/tariq-tips`

## Couleurs de marque

| Nom | Valeur |
|-----|--------|
| Fond | `#0a0a0a` (noir) |
| Primaire | `#7c3aed` (violet) |
| Texte | blanc / `gray-*` |

## Variables d'environnement (`.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=https://exyncatifrwjrfbumduq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<voir .env.local>
FOOTBALL_DATA_API_KEY=<voir .env.local>
TRACKED_COMPETITIONS=CL,FL1,PL,BL1,SA,PD
```

## Architecture des fichiers

```
src/
  app/
    page.tsx                  # Page d'accueil : DayPicker + MatchesSection (Suspense key={date})
    layout.tsx                # Layout global + PWA ServiceWorkerRegistration
    globals.css               # Tailwind v4 + @theme inline pour les couleurs brand
    api/
      matches/route.ts        # GET ?date=YYYY-MM-DD → fetch + cache Supabase
      competitions/route.ts   # GET → liste des compétitions
      pronostics/route.ts     # POST → upsert pronostic (match_id unique)
      pronostics/[matchId]/route.ts  # GET → pronostic d'un match
    competition/[code]/page.tsx     # Vue 14 jours par compétition
    match/[id]/page.tsx             # Détail d'un match + PronosticForm
  components/
    Header.tsx                # Header sticky, logo SVG + "Tariq Tips"
    DayPicker.tsx             # Sélecteur de date horizontal (today ±3/+10 j) → router.push
    MatchList.tsx             # Wrapper → délègue à MatchTabs
    MatchTabs.tsx             # Onglets "À venir" / "Résultats", groupés par compétition
    MatchCard.tsx             # Carte match à venir : clic sur carte entière ouvre pronostic inline
    ResultCard.tsx            # Carte match live/terminé : score + pronostic en lecture seule
    PronosticForm.tsx         # Formulaire pronostic (utilisé uniquement page détail)
    ServiceWorkerRegistration.tsx
  lib/
    data.ts                   # Couche données serveur (Supabase + cache 1h)
    football-api.ts           # Wrapper API football-data.org + transformMatch
    types.ts                  # Types TypeScript partagés
    supabase/
      client.ts               # createBrowserClient
      server.ts               # createServerClient (cookies)
```

## Types principaux (`src/lib/types.ts`)

```typescript
type MatchStatus = 'SCHEDULED' | 'TIMED' | 'IN_PLAY' | 'PAUSED' | 'FINISHED' | 'POSTPONED' | 'CANCELLED' | 'SUSPENDED'

interface Match { id, competition_id, competition_name, competition_code, home_team, away_team, home_logo, away_logo, match_date, status, home_score, away_score, cached_at }
interface Pronostic { id, match_id, comment, created_at, updated_at }
interface MatchWithPronostic extends Match { pronostic?: Pronostic | null }
type PronosticsByMatchId = Record<number, Pronostic>
```

## Base de données Supabase

Tables : `competitions`, `matches`, `pronostics`  
`pronostics.match_id` est unique (upsert par `match_id`).  
Cache matches : 1 heure (`CACHE_TTL_MS = 60 * 60 * 1000`), fallback sur cache périmé si API en erreur.

## Comportements clés

- **Pronostic = texte libre uniquement** (pas de score prédit)
- **Édition inline** dans la zone centrale de `MatchCard` (3 colonnes : domicile | prono | extérieur)
- **Carte entière cliquable** pour les matchs à venir (`SCHEDULED`, `TIMED`)
- **Verrouillage** pour les matchs `IN_PLAY`, `PAUSED`, `FINISHED`, `CANCELLED`, `SUSPENDED` → `LOCKED_STATUSES` dans `MatchCard`
- **Onglet auto** : `MatchTabs` choisit "Résultats" s'il y a des matchs live/terminés, sinon "À venir" ; se réinitialise via `useEffect` sur changement de `matches`
- **Navigation** : `DayPicker` fait `router.push('/?date=YYYY-MM-DD')` → Suspense `key={date}` dans `page.tsx` force le re-fetch serveur

## Compétitions suivies

| Code | Nom |
|------|-----|
| CL | Champions League |
| FL1 | Ligue 1 |
| PL | Premier League |
| BL1 | Bundesliga |
| SA | Serie A |
| PD | La Liga |

## PWA

- `public/manifest.json` — theme `#7c3aed`, display `standalone`
- `public/sw.js` — service worker manuel (cache-first statique, network-first API)
- Icons : `public/icons/icon-192.svg`, `icon-512.svg`
- Favicon : `public/favicon.svg`

## Commandes courantes

```bash
npm run dev      # Développement local (port 3000)
npm run build    # Build production
npm run lint     # ESLint
```

## Règles de développement

- Ne pas ajouter d'authentification (usage personnel)
- Ne pas modifier le schéma Supabase sans mettre à jour `supabase/schema.sql`
- Toujours vérifier `AGENTS.md` avant de modifier la config Next.js
- Les composants client (`'use client'`) ne se remontent PAS lors des navigations App Router — utiliser `useEffect` pour synchroniser l'état sur changement de props

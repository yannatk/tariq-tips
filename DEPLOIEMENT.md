# Tariq Tips — Guide de déploiement

## Stack
- **Next.js 16** App Router + TypeScript + Tailwind CSS v4
- **Supabase** — base de données PostgreSQL
- **football-data.org** — données des matchs (free tier)
- **Vercel** — déploiement

---

## 1. Base de données Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Dans l'éditeur SQL, exécuter le contenu de `supabase/schema.sql`
3. Récupérer les clés dans **Settings → API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. API Football (football-data.org)

1. Créer un compte gratuit sur [football-data.org](https://www.football-data.org/client/register)
2. Récupérer le token API dans le tableau de bord
3. Renseigner `FOOTBALL_DATA_API_KEY`

**Compétitions disponibles (free tier) :**
| Code  | Compétition                 |
| ----- | --------------------------- |
| `CL`  | UEFA Champions League       |
| `FL1` | Ligue 1 (France)            |
| `PL`  | Premier League (Angleterre) |
| `BL1` | Bundesliga (Allemagne)      |
| `SA`  | Serie A (Italie)            |
| `PD`  | La Liga (Espagne)           |

---

## 3. Variables d'environnement

### Local — `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
FOOTBALL_DATA_API_KEY=xxxxxxxxxxxxxxxx
TRACKED_COMPETITIONS=CL,FL1,PL,BL1,SA,PD
```

### Sur Vercel
Ajouter ces mêmes variables dans **Project Settings → Environment Variables**.

---

## 4. Déploiement Vercel

```bash
# Option A — via CLI
npm i -g vercel
vercel --prod

# Option B — GitHub
# 1. Push le repo sur GitHub
# 2. Importer le projet sur vercel.com
# 3. Configurer les env vars
# 4. Deploy
```

---

## 5. Dev local

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## Structure du projet

```
src/
  app/
    page.tsx                    # Accueil — matchs du jour
    layout.tsx                  # Layout global + PWA metadata
    competition/[code]/page.tsx # Matchs par compétition
    match/[id]/page.tsx         # Détail match + pronostic
    api/
      matches/route.ts          # GET /api/matches?date=YYYY-MM-DD
      competitions/route.ts     # GET /api/competitions
      pronostics/route.ts       # POST /api/pronostics
      pronostics/[matchId]/route.ts  # GET /api/pronostics/:matchId
  components/
    DayPicker.tsx               # Navigation par date
    MatchCard.tsx               # Carte d'un match
    MatchList.tsx               # Liste groupée par compétition
    PronosticForm.tsx           # Formulaire de pronostic
    Header.tsx                  # En-tête avec logo
  lib/
    types.ts                    # Types TypeScript
    data.ts                     # Couche données (Supabase + API)
    football-api.ts             # Wrapper API football-data.org
    supabase/
      client.ts                 # Client Supabase (navigateur)
      server.ts                 # Client Supabase (serveur)
public/
  manifest.json                 # PWA manifest
  sw.js                         # Service worker
  favicon.svg                   # Favicon
  logo.svg                      # Logo complet
  icons/
    icon-192.svg                # PWA icon 192px
    icon-512.svg                # PWA icon 512px
supabase/
  schema.sql                    # Schéma de la base de données
```

# Origin Of — Web (Node.js + TypeScript)

Next.js + TypeScript web app for **Origin Of** (`Find OG here`), reusing the same Firebase backend as the Flutter app in `../socialapp`.

Mobile stays on Flutter. Web runs here.

## What you need installed

### On your Mac (local development)

| Tool | Why | Install |
|------|-----|---------|
| **Homebrew** | Package manager | https://brew.sh |
| **Node.js 20+** (includes npm) | Run & build the app | `brew install node` |
| **Git** | Version control | Usually preinstalled; or `brew install git` |
| **GitHub CLI (`gh`)** | Create/push repos | `brew install gh` then `gh auth login` |
| **Firebase CLI** (optional) | Deploy to Firebase Hosting | `npm install -g firebase-tools` then `firebase login` |

Already installed for this machine via Homebrew: Node.js and GitHub CLI.

### Firebase Console (same project as Flutter: `socialapp-8884a`)

1. **Authentication** → enable **Email/Password** and **Google**
2. **Google Sign-In** → add your domain under Authorized domains (e.g. `localhost`, your custom domain)
3. **Firestore** indexes (create if console prompts):
   - `templates`: `verified` ASC + `timestamp` DESC
   - `captions`: `templateId` ASC + `timestamp` DESC
   - `comments`: `captionID` ASC + `commentTime` ASC
4. **Storage** rules allow authenticated uploads to `templates/images/*` and `templates/videos/*`
5. Optional: add a **Web** app in Project settings and put its `appId` in `.env.local`

### For your custom domain

Pick one host (recommended: **Vercel** for Next.js):

| Item | Notes |
|------|--------|
| Domain DNS access | You’ll point `A` / `CNAME` records to the host |
| Vercel account | https://vercel.com — connect GitHub repo |
| OR Firebase Hosting | Use Firebase CLI + your existing `socialapp-8884a` project |

## Quick start

```bash
cd ~/Documents/socialapp-web
cp .env.local.example .env.local   # already configured for socialapp-8884a
npm install
npm run dev
```

Open http://localhost:3000

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run lint` | ESLint |

## Routes (mirrors Flutter)

| Path | Screen |
|------|--------|
| `/` | Redirects to Origin |
| `/origin` | Verified templates grid |
| `/home` | Caption / Relate feed |
| `/og/[docId]` | Template detail |
| `/profile` | Auth gate / user profile |
| `/signin` | Email login |
| `/signup` | Email signup |
| `/upload` | Add template (image + optional video) |

## Same Firebase data as Flutter

Collections: `templates`, `users`, `captions`, `comments`, `likes`, `save`  
Storage: `templates/images/`, `templates/videos/`

Uploads create documents with `verified: false`. Set `verified: true` in Firestore Console for them to appear on Origin (same as Flutter).

## Deploy to your domain (Vercel — recommended)

1. Push this repo to GitHub
2. Import project in Vercel → Framework: Next.js
3. Add the same `NEXT_PUBLIC_FIREBASE_*` env vars from `.env.local`
4. Deploy
5. Project Settings → Domains → add your domain
6. Update DNS as Vercel shows
7. Firebase Authentication → Authorized domains → add your domain

### Alternative: Node hosting (VPS / Railway / Render)

```bash
npm run build
npm start
```

Point your domain reverse proxy (Nginx / Caddy) to the Node process (default port 3000). Set env vars on the host.

## Project layout

```
src/
  app/           # Next.js routes
  components/    # UI (Origin, Home, Profile, Upload…)
  contexts/      # Auth
  lib/           # Firebase + types
public/
  fonts/         # Biski
  icons/         # Brand / Google icons
```

## Brand

- Name: **Origin Of**
- Accent: `#D4FF00`
- Background: black
- Font: Biski (bundled)

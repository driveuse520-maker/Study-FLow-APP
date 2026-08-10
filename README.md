# StudyFlow

A student study workspace: stopwatch with flag-stamped laps, an events/to-do
manager, a Pomodoro focus timer, notes & flashcards, and an overview
dashboard — with optional Firebase sign-in so data syncs across devices.

## What's inside

| Section | What it does |
|---|---|
| **Overview** | Streak, weekly focus chart, upcoming events at a glance |
| **Stopwatch** | Start/pause/reset, and a flag button that stamps a timestamped lap, mobile-style |
| **Events** | Schedule classes/assignments/exams, edit them, check them off like a to-do list |
| **Focus Timer** | Pomodoro-style focus/break cycles with a configurable schedule |
| **Notes & Flashcards** | Tagged notes, plus a flashcard deck with a 3D flip study mode |

Works instantly in **guest mode** (data saved to your browser's
localStorage). Sign in with email/password or Google to sync the same data
to Firestore instead — see `FIREBASE_SETUP.md`.

---

## 1. Install VS Code prerequisites

You need **Node.js 18+** installed. Check with:

```bash
node -v
```

If you don't have it, install it from [nodejs.org](https://nodejs.org) (LTS
version), then restart VS Code.

## 2. Open the project in VS Code

```bash
cd studyflow
code .
```

## 3. Install dependencies

Open a terminal in VS Code (`` Ctrl+` `` / `` Cmd+` ``) and run:

```bash
npm install
```

## 4. (Optional) Connect Firebase

The app runs fine without this step, in guest/local mode. To enable real
accounts and cross-device sync, follow `FIREBASE_SETUP.md`, then:

```bash
cp .env.example .env
# paste your Firebase config values into .env
```

## 5. Run it

```bash
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

## 6. Build for production

```bash
npm run build
npm run preview   # sanity-check the production build locally
```

The static output lands in `dist/` — deploy it to Firebase Hosting, Vercel,
Netlify, or any static host.

---

## Project structure

```
studyflow/
├─ src/
│  ├─ components/      Sidebar, Login
│  ├─ context/          AuthContext (Firebase auth)
│  ├─ hooks/            useCollection (Firestore + localStorage data layer)
│  ├─ pages/             Dashboard, Stopwatch, Events, Pomodoro, Notes
│  ├─ styles/            one CSS file per area, tokens in styles/index.css
│  ├─ firebase.js       Firebase SDK init
│  ├─ App.jsx            layout + section switching
│  └─ main.jsx           entry point
├─ .env.example
├─ FIREBASE_SETUP.md     step-by-step auth + Firestore guide (+ Supabase notes)
└─ package.json
```

## Notes on the data layer

`src/hooks/useCollection.js` is a small abstraction: when you're signed in
it reads/writes Firestore at `users/{uid}/{collection}`; when you're in
guest mode it reads/writes `localStorage` with the same shape. Every page
(Events, Notes, Pomodoro) uses this hook, so switching between guest mode
and a real account doesn't require touching page code.

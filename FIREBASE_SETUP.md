# Firebase setup guide

This app uses **Firebase Authentication** (email/password + Google) and
**Firestore** (per-user data). Takes about 5 minutes.

## 1. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it (e.g. `studyflow`) → follow the prompts
   (Google Analytics is optional, you can skip it)

## 2. Register a Web app

1. On the project's home page, click the **`</>`** (web) icon
2. Nickname it (e.g. `studyflow-web`) — you don't need Firebase Hosting yet
3. Firebase shows a `firebaseConfig` object like:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "studyflow-xxxx.firebaseapp.com",
  projectId: "studyflow-xxxx",
  storageBucket: "studyflow-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
}
```

4. Copy each value into your `.env` file (see `.env.example`):

```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=studyflow-xxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=studyflow-xxxx
VITE_FIREBASE_STORAGE_BUCKET=studyflow-xxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

5. Restart `npm run dev` after editing `.env` (Vite only reads it on start).

## 3. Turn on Authentication

1. In the left sidebar: **Build → Authentication → Get started**
2. Under **Sign-in method**, enable:
   - **Email/Password** → toggle on → Save
   - **Google** → toggle on → pick a support email → Save
3. That's it — the app's Login screen already calls both.

## 4. Turn on Firestore

1. **Build → Firestore Database → Create database**
2. Choose a location close to your users, start in **test mode** for now
   (you'll lock it down in step 5)

The app writes documents to `users/{uid}/events`, `users/{uid}/notes`,
`users/{uid}/flashcards`, and `users/{uid}/pomodoroSessions` — created
automatically the first time a signed-in user adds something, no manual
collection setup needed.

## 5. Lock down security rules

Test mode allows anyone to read/write anything — fine for local dev, not
for anything real. Go to **Firestore Database → Rules** and replace the
contents with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

This means: a signed-in user can only read/write documents under their own
`users/{their-uid}/...` path — never anyone else's. Click **Publish**.

## 6. Try it

Run `npm run dev`, click **Create an account**, sign up with an email or
Google. Add an event or a note — check the Firestore console and you
should see it appear under `users/<your-uid>/events` in real time.

---

## Deploying (optional)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # pick your project, public dir = dist, SPA = yes
npm run build
firebase deploy
```

Also add your production domain under **Authentication → Settings →
Authorized domains**, or Google sign-in will fail there.

---

## Using Supabase instead

If you'd rather use Supabase (Postgres + its own auth) instead of Firebase,
the shape of the change is:

1. `npm install @supabase/supabase-js` (and remove `firebase` if you don't
   need it)
2. Create a project at [supabase.com](https://supabase.com) → **Project
   Settings → API** → copy the **Project URL** and **anon public key**
3. Replace `src/firebase.js` with a `src/supabase.js`:

   ```js
   import { createClient } from '@supabase/supabase-js'
   export const supabase = createClient(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY
   )
   ```
4. In `src/context/AuthContext.jsx`, swap the Firebase auth calls for
   Supabase's equivalents:
   - `createUserWithEmailAndPassword` → `supabase.auth.signUp({ email, password })`
   - `signInWithEmailAndPassword` → `supabase.auth.signInWithPassword({ email, password })`
   - `signInWithPopup(googleProvider)` → `supabase.auth.signInWithOAuth({ provider: 'google' })`
   - `onAuthStateChanged` → `supabase.auth.onAuthStateChange((event, session) => ...)`
   - `signOut` → `supabase.auth.signOut()`
5. In `src/hooks/useCollection.js`, swap the Firestore calls (`addDoc`,
   `onSnapshot`, etc.) for Supabase table queries, e.g.
   `supabase.from('events').select('*').eq('user_id', user.id)`, and use
   [Realtime subscriptions](https://supabase.com/docs/guides/realtime) in
   place of `onSnapshot` for live updates.
6. Create matching tables (`events`, `notes`, `flashcards`,
   `pomodoro_sessions`) in the Supabase SQL editor, each with a `user_id`
   column, and enable **Row Level Security** with a policy like:

   ```sql
   create policy "Users manage their own rows"
   on events for all
   using (auth.uid() = user_id);
   ```

Everything else in the app (pages, components, styling) stays the same —
only the auth/data layer changes.

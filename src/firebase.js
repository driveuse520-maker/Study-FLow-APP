// ============================================================
// FIREBASE SETUP
// 1. Go to https://console.firebase.google.com → Create project
// 2. Project settings → General → "Your apps" → Add a Web app
// 3. Copy the config object Firebase gives you and paste the
//    values below (or, better, put them in a .env file — see
//    the .env.example file and FIREBASE_SETUP.md in this repo).
// 4. In the Firebase console, go to Build → Authentication →
//    Sign-in method → enable "Email/Password" and "Google".
// 5. Go to Build → Firestore Database → Create database
//    (start in test mode for local dev, then apply the security
//    rules from FIREBASE_SETUP.md before you ship).
// ============================================================

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_APP_ID',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()

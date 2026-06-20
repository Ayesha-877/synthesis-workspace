// Firebase configuration
// Replace these with your own Firebase project config
// Get it from: Firebase Console → Project Settings → Your apps → Web app
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// ─── Instructions to set up Firebase (5 min) ───────────────────────────────
// 1. Go to https://console.firebase.google.com
// 2. Create a new project → "synthesis-workspace"
// 3. Enable Firestore Database (start in test mode)
// 4. Register a Web App → copy the config above
// 5. Replace the placeholder values with your real config
// 6. npm install firebase  (in synthesis-workspace folder)
//
// Firestore collections used:
//   /users/{uid}/profile         → professional context
//   /users/{uid}/projects/{id}   → projects with sources + drafts
// ────────────────────────────────────────────────────────────────────────────

// Placeholder exports — these become real once Firebase is wired in
// For Week 1 development, the app uses localStorage as a fallback
export const isFirebaseConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

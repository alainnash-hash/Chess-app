// Firebase web app config for Chess Coach (project chess-coach-56bbd).
// These values identify the project and are safe to be public; the Firestore rules protect each player's data.
export const firebaseConfig = {
  apiKey: "AIzaSyApsAkJF5aelVxx90trlGOClOHhTNGw3k4",
  // Sign-in runs through this site's own address (Vercel forwards /__/auth to Firebase),
  // so Google login works inside the Home Screen app and on browsers that block third-party storage.
  authDomain: /\.vercel\.app$/.test(location.hostname) ? location.hostname : "chess-coach-56bbd.firebaseapp.com",
  projectId: "chess-coach-56bbd",
  storageBucket: "chess-coach-56bbd.firebasestorage.app",
  messagingSenderId: "222615879217",
  appId: "1:222615879217:web:5de73ec9dd91124e355f10"
};

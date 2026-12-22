// Saves Chess Coach progress to Firestore: users/{uid}/data/{profile|stats|game}
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, linkWithPopup, signInWithPopup } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const done = p => { window.ccStoreP = p; dispatchEvent(new Event("ccstore")); };
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "PASTE_ME") {
  done(Promise.resolve(null)); // not configured yet: the game still works, saving on this device only
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = initializeFirestore(app, { localCache: persistentLocalCache() });
  const ref = (uid, k) => doc(db, "users", uid, "data", k);
  const announce = u => { window.ccAccount = { guest: u.isAnonymous, signIn }; dispatchEvent(new Event("ccaccount")); };
  async function signIn() {
    const provider = new GoogleAuthProvider();
    try { await linkWithPopup(auth.currentUser, provider); announce(auth.currentUser); }
    catch (e) {
      // This Google account already has progress: switch to it.
      if (e && e.code === "auth/credential-already-in-use") { await signInWithPopup(auth, provider); location.reload(); }
    }
  }
  done(new Promise(resolve => {
    let first = true;
    onAuthStateChanged(auth, async u => {
      if (!u) { try { await signInAnonymously(auth); } catch (e) { resolve(null); } return; }
      announce(u);
      if (!first) return; first = false;
      resolve({
        label: u.isAnonymous ? "Saved as guest. Sign in to keep it on every device." : "Saved to your Google account",
        get: async k => { const s = await getDoc(ref(u.uid, k)); if (!s.exists()) return null; try { return JSON.parse(s.data().j); } catch (e) { return null; } },
        set: (k, j) => setDoc(ref(u.uid, k), { j, at: Date.now() })
      });
    });
  }));
}

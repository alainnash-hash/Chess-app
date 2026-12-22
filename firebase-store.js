// Saves Chess Coach progress to Firestore: users/{uid}/data/{profile|stats|game}
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, linkWithPopup, signInWithPopup, linkWithRedirect, signInWithRedirect, getRedirectResult, signOut, signInWithCredential } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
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
  const announce = u => { window.ccAccount = { guest: u.isAnonymous, name: u.displayName || "", signIn, signOut: () => signOut(auth).then(() => location.reload()) }; dispatchEvent(new Event("ccaccount")); };
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  // Coming back from a redirect sign-in
  getRedirectResult(auth).catch(async e => {
    if (e && e.code === "auth/credential-already-in-use") {
      const cred = GoogleAuthProvider.credentialFromError(e);
      if (cred) { await signInWithCredential(auth, cred); location.reload(); } else { await signInWithRedirect(auth, new GoogleAuthProvider()); }
    }
  });
  async function signIn() {
    const provider = new GoogleAuthProvider();
    const u = auth.currentUser;
    if (standalone) { // home-screen app: popups are unreliable, use a full-page redirect
      if (u && u.isAnonymous) return linkWithRedirect(u, provider);
      return signInWithRedirect(auth, provider);
    }
    try {
      if (u && u.isAnonymous) { await linkWithPopup(u, provider); await u.reload(); announce(auth.currentUser); }
      else { await signInWithPopup(auth, provider); }
    } catch (e) {
      const c = e && e.code;
      if (c === "auth/credential-already-in-use" || c === "auth/email-already-in-use") {
        const cred = GoogleAuthProvider.credentialFromError(e);
        if (cred) await signInWithCredential(auth, cred); else await signInWithPopup(auth, provider);
        location.reload(); return;
      }
      if (c === "auth/popup-blocked" || c === "auth/operation-not-supported-in-this-environment") { return u && u.isAnonymous ? linkWithRedirect(u, provider) : signInWithRedirect(auth, provider); }
      if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return;
      throw e;
    }
  }
  done(new Promise(resolve => {
    let first = true;
    onAuthStateChanged(auth, async u => {
      if (!u) { try { await signInAnonymously(auth); } catch (e) { resolve(null); } return; }
      announce(u);
      if (!first) return; first = false;
      resolve({
        label: u.isAnonymous ? "Not logged in" : "Saved to your Google account" + (u.email ? " (" + u.email + ")" : ""),
        get: async k => { const s = await getDoc(ref(u.uid, k)); if (!s.exists()) return null; try { return JSON.parse(s.data().j); } catch (e) { return null; } },
        set: (k, j) => setDoc(ref(u.uid, k), { j, at: Date.now() })
      });
    });
  }));
}

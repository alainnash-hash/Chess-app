# Chess Coach

A chess trainer: play bots, get coached on every move, climb ranks, and train with puzzles built from your own mistakes.

- Static site, no build step. The engine, coach and puzzles run in the browser.
- Progress saves to Firebase (Anonymous + Google sign-in, Firestore), with a local copy for offline play.
- Hosted on Vercel. Installable as a Home Screen app.

## Setup
1. Paste your Firebase web config into `firebase-config.js`.
2. Firebase console: enable Authentication → Anonymous and Google; create a Firestore database; paste `firestore.rules` into Firestore → Rules.
3. Authentication → Settings → Authorized domains: add your Vercel domain.
4. Import this repo in Vercel (framework: Other, no build command, output: root).

Pieces: "cburnett" set by Colin M. L. Burnett (GPL).

# AIR FORCE GAMING — Firebase + Vercel starter

This starter includes:
- Firebase email/password registration, login, password reset and logout
- Per-user Firestore profile and favourites
- A Vercel serverless contact endpoint using Firebase Admin SDK
- Firestore rules that keep messages server-only and isolate player data

## 1. Create Firebase project
1. Create a project in the Firebase Console.
2. Add a Web App and copy its config into `js/firebase.js`.
3. In Authentication > Sign-in method, enable Email/Password.
4. In Authentication settings, add your Vercel domain to Authorized domains.
5. Create a Cloud Firestore database.
6. Publish `firestore.rules` in Firestore > Rules.

The Firebase web config is public by design. Firestore Rules are the security boundary. Never put service-account credentials in browser code.

## 2. Local setup
Install Node.js 20+ and Vercel CLI, then run:
```bash
npm install
npm install -g vercel
vercel dev
```
Open the local URL printed by Vercel. Add the environment variables below to the local `.env` file (do not commit it).

## 3. Vercel environment variables
In Vercel Project > Settings > Environment Variables, add:
- `FIREBASE_PROJECT_ID` — Firebase project ID
- `FIREBASE_CLIENT_EMAIL` — service-account client email
- `FIREBASE_PRIVATE_KEY` — service-account private key, including BEGIN/END lines; preserve newlines or use `\\n` escapes

Create a service account in Google Cloud IAM for this project and grant only the permissions needed to write Firestore documents and verify Firebase Authentication tokens. Store its private key only in Vercel server environment variables. Never share it in chat, source code, Git, or screenshots. Redeploy after adding variables.

## 4. Deploy to Vercel
1. The `index.html`, `css/` and `js/` files are at the project root for straightforward Vercel static hosting. Push this folder to a private Git repository.
2. Import the repository in Vercel.
3. Add the three server environment variables above.
4. Deploy.
5. Add your deployed Vercel domain to Firebase Authentication > Settings > Authorized domains.
6. Test account creation, sign-in, profile save, favourite save/remove, password reset and contact submission.

## 5. Data model
- `users/{uid}` — displayName, email, bio, createdAt, updatedAt
- `users/{uid}/favorites/{gameId}` — gameId, gameName, savedAt
- `users/{uid}/stats/{statId}` — reserved for server-managed stats
- `messages/{messageId}` — uid, email, message, createdAt, status (server API only)
- `apiRateLimits/{uid}` — lastMessageAt (server API only)
- `games/{gameId}` — optional public catalogue (server/admin managed)

## Important security notes
- The Admin SDK bypasses Firestore Security Rules. Protect the Vercel service-account key and use least-privilege IAM.
- Do not add an admin role based on a value users can edit in their own profile. Assign admin custom claims only from trusted server-side tooling.
- The contact API limits each signed-in account to one message per minute. For a public production launch, also add platform-level abuse protection and monitoring.
- This starter does not include email delivery, public chat, multiplayer game hosting or an admin dashboard.
- Use Firebase Emulator Suite and Firestore Rules tests before production launch.
Deployment test

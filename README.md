# SpaceSV AI News — starter project

A trilingual public news page and a protected author workspace for preparing and publishing **approved, public SpaceSV update announcements**. This project uses its own Firebase project and does not modify the main SpaceSV app.

## Included

- Redesigned public page with a dark AI/technology visual theme and responsive mobile layout.
- Public page has no author/admin link in its navigation.
- Author workspace at `/admin.html`, marked `noindex` and protected by Firebase email/password authentication plus an explicit owner UID check.
- Russian, Armenian, and English public news.
- Private `plans` collection for unpublished notes; public `news` collection for approved announcements.
- Cloudflare Pages API routes for AI text and concept-image generation. Provider keys stay in Cloudflare secrets, not browser code.
- Generated text and images remain drafts until the author explicitly approves publication.
- The main `index.html` includes its theme CSS inline so Android local-file previews can show the design even when the separate stylesheet is not resolved. `styles.css` is also used by the author page.

## 1. Create a separate Firebase project

1. Open https://console.firebase.google.com/ and create a project named `spacesv-ai-news` (or another name).
2. Add a Web App and copy its Firebase configuration into `firebase-config.js`.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Authentication → Users**, create only your author account. Do not enable public sign-up.
5. Copy the author's UID.
6. Paste that UID into `ADMIN_UID` in `firebase-config.js`.
7. Replace `REPLACE_WITH_ADMIN_UID` in both `firestore.rules` and `storage.rules` with the same UID.
8. Create a Cloud Firestore database and publish `firestore.rules` in its Rules tab.
9. Enable Firebase Storage and publish `storage.rules` in its Rules tab.

The Firebase web config is intended to be visible in a browser. Firebase Security Rules and the owner UID check protect the data. Never put service-account JSON, private keys, or AI provider keys into `firebase-config.js`.

## 2. Upload to GitHub and publish with Cloudflare Pages

1. Create a GitHub repository. A private repository is recommended.
2. Extract this ZIP and upload **all contents inside the `SpaceSV_AI_News` folder**, preserving the `functions/api/` folder structure. `index.html` must be at the repository root.
3. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
4. Framework preset: **None**. Build command: leave empty. Build output directory: `/` (or `.` if Cloudflare requests a relative directory).
5. Deploy the site.

Do not treat opening `index.html` with Android's `content://` preview as the deployed website. The public page's styling is embedded, but Firebase data and Cloudflare API routes require the hosted site.

## 3. Add Cloudflare environment variables / secrets

In the Pages project, open **Settings → Variables and Secrets**. Add these for Production:

Firebase admin verification:

- `FIREBASE_API_KEY` — Web API key from the separate Firebase project.
- `FIREBASE_PROJECT_ID` — project ID from that Firebase project.
- `ADMIN_UID` — the author's Firebase Authentication UID.

AI text generation (OpenAI-compatible Chat Completions endpoint):

- `AI_API_BASE_URL` — provider API base URL, without a trailing slash.
- `AI_API_KEY` — store as a **secret**.
- `AI_MODEL` — exact model ID provided by the chosen provider.

AI image generation (OpenAI-compatible Images endpoint):

- `IMAGE_API_BASE_URL` — provider API base URL, without a trailing slash.
- `IMAGE_API_KEY` — store as a **secret**.
- `IMAGE_MODEL` — exact model ID provided by the chosen provider.

The selected provider must support `/chat/completions` and `/images/generations` in the expected compatible format. Free quotas and availability depend on the provider and can change. Redeploy after adding settings.

## 4. Author workflow

1. Open `/admin.html` on the deployed site.
2. Sign in with the author account created in Firebase Authentication.
3. Enter a public-safe plan for a future SpaceSV feature and save it. Do not enter secrets or confidential development details.
4. Ask the AI to prepare the announcement and a concept illustration.
5. Review and edit the Russian copy, translations, and image.
6. Publish only after approval.

The public navigation does not show the author page. The `/admin.html` route is still technically addressable, but it shows only a login form to visitors. The actual data and generation actions are protected by Firebase Security Rules and server-side owner verification. `robots.txt` and `_headers` discourage indexing; they are not security controls by themselves.

## Important safeguards and current limitations

- The AI must use only the plan supplied by the author and must not invent features, release dates, or availability.
- Generated images are concept illustrations, not screenshots or proof that a feature is already implemented.
- The initial release does not automatically post to Telegram or Discord.
- A free AI API is not guaranteed; usage limits and pricing are set by the provider.

# SpaceSV AI News

Trilingual public news site for approved public SpaceSV update announcements, plus a private author workspace.

## Included

- Public site in Russian, Armenian, and English.
- Private author workspace at `/admin.html`; no public admin link.
- Firebase email/password login with an explicit owner UID check.
- Private Firestore `plans` and public `news` collections.
- Worker API routes for AI text and concept-image generation.
- AI output remains a draft until the owner reviews and publishes it.

## Deploy on Cloudflare Workers

This repository is configured for **Workers with Static Assets** and uses the `workers.dev` hostname.

Connect this GitHub repository in Cloudflare Workers Builds (repository root directory: `/`):
- Build command: leave empty.
- Deploy command: `npx wrangler deploy`.
- Preview command: leave empty unless required by the dashboard.

The `wrangler.toml` serves only the `public/` directory as website assets. Backend code and Firebase rules stay outside that public directory.

## Configure Firebase (separate project)

Create a separate Firebase project for SpaceSV AI News. Do not reuse the main SpaceSV app database.

1. Add a Firebase Web App and copy its configuration into `public/firebase-config.js`.
2. Enable Authentication → Email/Password.
3. Create the owner's account in Firebase Authentication. Do not enable public sign-up.
4. Copy the owner's UID into `ADMIN_UID` in `public/firebase-config.js`, `firestore.rules`, and `storage.rules`.
5. Create Firestore and publish `firestore.rules`.
6. Enable Firebase Storage and publish `storage.rules`.

The Firebase web config is intended to be visible in a browser; it is not a password. Never put service-account JSON, private keys, or AI provider keys in `public/firebase-config.js`.

## Configure Cloudflare secrets

In the Worker project open Settings → Variables and Secrets. Add these for Production:

- `FIREBASE_API_KEY`
- `FIREBASE_PROJECT_ID`
- `ADMIN_UID`
- `AI_API_BASE_URL`
- `AI_API_KEY` (store as a Secret)
- `AI_MODEL`
- `IMAGE_API_BASE_URL`
- `IMAGE_API_KEY` (store as a Secret)
- `IMAGE_MODEL`

The AI provider must support OpenAI-compatible `/chat/completions` and `/images/generations` endpoints. Use the exact base URL and model identifiers from the provider. Free quotas and pricing depend on the provider.

After configuring Firebase and the Cloudflare variables, redeploy the Worker.

## Owner workflow

1. Open `https://spacesvai.seryojahm.workers.dev/admin.html`.
2. Sign in with the Firebase owner account.
3. Enter a public-safe description of a planned SpaceSV feature and save it.
4. Ask the AI to prepare the news draft and an illustrative concept image.
5. Review the Russian, Armenian, and English versions.
6. Publish only after approval.

Do not enter passwords, API keys, private account IDs, or confidential development details into news plans. Generated illustrations are concepts, not proof that a feature has already shipped.

## Limitations

- Firebase config and owner UID must be filled in before owner login, saving plans, and publishing work.
- AI provider secrets and model IDs must be configured in Cloudflare before AI generation works.
- Provider availability, quotas, and pricing are determined by the provider.
- Telegram and Discord auto-posting are not included.

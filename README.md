# SpaceSV AI News

Trilingual public news site for SpaceSV announcements, with a private author workspace.

## Included

- Public site in Russian, Armenian, and English.
- Private author workspace at `/admin.html`.
- Firebase email/password login with an explicit owner UID check.
- Public `news` collection in Firestore.
- AI image generation from the author's own headline and news text.
- Nothing is published until the owner presses **Publish**.

## Deploy on Cloudflare Pages

The repository is connected to the Cloudflare Pages project `spacesvai`.
Use repository root `/`, no build command, and output directory `public`. Cloudflare Pages automatically deploys the root `functions/` directory as Pages Functions.

Public site: https://spacesvai.pages.dev/
Owner workspace: https://spacesvai.pages.dev/admin.html

## Deploy on Cloudflare Workers

This repository also supports the existing Worker deployment with Static Assets. Connect the GitHub repository in Cloudflare Workers Builds with repository root `/`, no build command, and deploy command `npx wrangler deploy`. The Worker hostname remains available as a fallback.

## Firebase setup

1. Set the Firebase web configuration in `public/firebase-config.js`.
2. Enable Authentication → Email/Password and create the owner's account.
3. Set the owner UID in `public/firebase-config.js`, `firestore.rules`, and `storage.rules`.
4. Create Firestore and publish `firestore.rules`.
5. Enable Firebase Storage and publish `storage.rules`. The storage rules allow the owner to upload public news images up to 5 MB.

Never put service-account JSON, private keys, or AI provider keys in the public Firebase config.

## Cloudflare variables

In Worker → Settings → Variables and Secrets, add these for Production:

- `FIREBASE_API_KEY`
- `FIREBASE_PROJECT_ID`
- `ADMIN_UID`
- `IMAGE_API_BASE_URL`
- `IMAGE_API_KEY` (mark as Secret)
- `IMAGE_MODEL`

The image provider must support the OpenAI-compatible `/images/generations` endpoint and return either `data[0].b64_json` or `data[0].url`. Use the exact endpoint and model identifier supplied by the provider. Do not add text-generation variables; text generation is not used.

## Owner workflow

1. Open the owner workspace at `/admin.html` on the active site.
2. Sign in with the Firebase owner account.
3. Enter your own headline and news text.
4. Press **Create AI image** and review the preview.
5. Press **Publish** yourself. The news is not published automatically.

Generated images are illustrations based on the submitted news, not proof that a feature has already shipped.

# Dead Capital — Phase 1 prototype

A mobile-first, static research terminal prototype. It runs in a browser and requires no build tools.

## Included
- Overview dashboard (clearly marked as demo / no live market feed)
- Stock research checklist builder
- Connect-the-dots hypothesis journal (saved locally in this browser)
- Forecast journal (saved locally in this browser)
- Long-call / long-put expiry payoff calculator
- Research integrity and differentiation principles

## Run
Open `index.html` in a browser, or deploy this folder as a static website.

## Deploy from a phone
1. Sign in to GitHub and create a new public repository named `dead-capital`.
2. Choose Add file → Upload files.
3. Upload `index.html` and `README.md` from this folder.
4. Commit the files.
5. In Cloudflare, open Workers & Pages → Create → Pages → Connect to Git.
6. Select the `dead-capital` repository. For a plain static site, use no build command and set the output directory to `/` (or the repository root, depending on the UI).
7. Deploy. Cloudflare will provide a `*.pages.dev` address.

## Important
This prototype has no live market data, no AI API integration, no broker connection, and no trading execution. All example market references are illustrative. Do not place API keys in frontend JavaScript. Forecast and hypothesis records are stored only in the current browser's local storage and are not synced or backed up.

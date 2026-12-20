# Fantom Studio — Scraper & Shopify App Catalog

Zero-dependency static portfolio site for **Fantom Studio** (Apify Actors + Shopify B2B Apps), inspired by top Apify creator catalogs.

## How to update
- Add any new Apify Actor or Shopify app to `catalog.json`.
- Once you join the Apify Affiliate Program, set `"apifyReferralCode": "YOUR_CODE"` in `catalog.json` — every Apify Store link automatically appends `?fpr=YOUR_CODE` and shows the affiliate disclosure in the footer.

## Free hosting options (1 minute)
- **GitHub Pages:** Create a public repo (e.g. `fantom-studio-catalog` or `<username>.github.io`), push these 4 files (`index.html`, `styles.css`, `app.js`, `catalog.json`), enable **Settings → Pages → Deploy from branch (`main`)**.
- **Cloudflare Pages:** Drag-and-drop this folder in Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload.

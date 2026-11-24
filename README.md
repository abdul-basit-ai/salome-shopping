# Salome’s Shops

A responsive, buildless storefront for the ONDES SAZ collection. The original Maripeich el Último font, product photography, prices (€20 T-shirt / €15 tote), and €5 European delivery are retained.

## Run locally

From this directory:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open **http://127.0.0.1:8000**. No package installation or build is needed. The repository root can also be served directly by GitHub Pages.

## Shopping experience

- Responsive layouts, product filters, alternate photographs, image enlargement, size and color selection, and quantity controls.
- A shopping bag stored locally in the browser, with variant-aware quantities, removal, and delivery totals.
- Delivery form validation and a prepared email order request, with a copy option for email or Instagram. The customer must send the message; availability, payment, and fulfillment are confirmed personally by Salome. This site does not process payments or submit orders to a server.
- English/French copy, saved light/dark themes, keyboard-accessible native dialogs, reduced-motion support, and an on-demand product video.
- Only product selections and interface preferences are persisted. Customer contact and delivery details remain in the current tab’s memory.

## Edit the shop

- `index.html`: sections, metadata, contact links, and original English page copy.
- `styles.css`: design tokens, original local display font, layouts, and responsive styles.
- `app.js`: product catalog, prices, available options, French translations, cart, and email order flow. Update `SHIPPING`, `EMAIL`, `products`, or the supported country list here as needed.

The loose `shirt-front-only.jpg` and `shirt-back-only.jpg` files contain unrelated designs and are intentionally not shown. Color choices describe requested variants; the site uses the original photography and does not simulate color previews.

## Browser regression checks

With a local server running and Playwright with Chromium available:

```sh
node tests/browser-smoke.cjs
```

An existing browser or externally installed Playwright can be selected with `--browser <executable-path>` and `--playwright <module-path>`. Use `--url <address>` to test a different server. The site itself has no runtime dependencies.

The suite exercises the complete product-to-email-request flow, 10 viewport widths in both languages, cart persistence and validation, keyboard focus, mobile navigation, video playback, and shopping without browser storage. It checks for broken assets and console errors and saves screenshots and a JSON report in the ignored `.qa/` directory. It never sends an email or places an order.

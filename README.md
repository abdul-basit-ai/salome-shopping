<div align="center">

# Salome’s Shops

**ONDES SAZ · A bilingual storefront for Salome’s hand-drawn collection**

</div>

<p align="center">
  <img src="images/shirt-back-worn..jpeg" alt="The illustrated back of the ONDES SAZ T-shirt" width="46%">
  <img src="images/bag-only.jpeg" alt="The illustrated ONDES SAZ canvas tote" width="46%">
</p>

> **Problem.** How can an independent illustrator show a collection, let shoppers choose the right variants, and receive all the details needed to confirm an order personally?
>
> **Answer.** A static English and French storefront takes shoppers from original product photos to an itemized email draft. The browser manages the bag and estimates delivery. The shopper sends the request, then Salome confirms availability, payment, and fulfillment.

<div align="center">

[Follow an order](#from-collection-to-request) · [Run locally](#run-locally) · [Edit the shop](#edit-the-shop) · [Browser checks](#browser-checks)

</div>

## From collection to request

| ONDES SAZ | Price | Options |
| --- | ---: | --- |
| T-shirt | €20 | S, M, L, XL · Cream, white, light blue, light green |
| Tote | €15 | One size · Cream, light blue, light green |
| European delivery | €5 | One flat charge per request |

The product dialogs show alternate photography, enlargements, fit notes, and quantity controls. The original photos stay the same when a shopper selects a color. For a closer look at the fabric and artwork, see the [collection film](videos/shirt-video.mp4).

```mermaid
flowchart LR
    A["Browse and choose a variant"] --> B["Review bag and estimated total"]
    B --> C["Enter delivery details"]
    C --> D["Preview itemized request"]
    D --> E["Open email draft or copy"]
    E --> F["Shopper sends request"]
    F --> G["Salome confirms availability and payment"]
    classDef shop fill:#f9eed8,stroke:#9b7342,color:#302419
    classDef handoff fill:#eaf2d8,stroke:#608043,color:#26351b
    class A,B,C,D shop
    class E,F,G handoff
```

For example, two T-shirts and one tote produce an **estimated total of €60**, including €5 delivery. The request includes the exact sizes, colors and quantities. A shopper can open a `mailto:` draft or copy the text into email or Instagram. The storefront ends at that handoff. Payment and order confirmation happen with Salome.

| Browser data | Lifetime |
| --- | --- |
| Product selections, language and theme | Saved in local browser storage when available |
| Customer contact details and delivery address | Held in the open page and included in the draft the shopper chooses to send |

## Run locally

From the repository root, start a static server and open [the storefront](http://127.0.0.1:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

HTML, CSS, JavaScript and media are served directly. The repository root can also be published through GitHub Pages.

## Edit the shop

| File | What to edit |
| --- | --- |
| [`index.html`](index.html) | Page sections, contact links, English text and the visible catalog cards |
| [`app.js`](app.js) | Product catalog, available variants, French copy, supported countries, `SHIPPING`, and `EMAIL` |
| [`styles.css`](styles.css) | Design tokens, layouts, display font, and responsive styles |
| [`images/`](images/) and [`videos/`](videos/) | Original collection photography and film |

The storefront retains the original Maripeich el Último display font. The gallery uses the photographed ONDES pieces linked in the catalog.

## Browser checks

With the local server running, use Node.js and an installed Playwright with Chromium.

```sh
node tests/browser-smoke.cjs
```

Use `--url <address>` for another local server, `--playwright <module-path>` for a separate installation, or `--browser <executable-path>` for an existing Chromium executable.

All **12 browser checks passed** on the storefront at commit `c76a788` using local Chrome.

The [smoke suite](tests/browser-smoke.cjs) covers both languages across 10 viewport widths, variant selection and bag persistence, the €60 request example, delivery validation and the generated email draft. It also checks keyboard navigation, reduced motion, video playback, blocked storage, and asset loading. The suite inspects the draft without sending it and writes screenshots and a JSON report to the ignored `.qa/` directory.

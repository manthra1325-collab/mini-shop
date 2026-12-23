# Paper & Desk — Mini E-Commerce App

**Live demo:** https://manthra1325-collab.github.io/mini-shop/

A responsive, accessible mini stationery and desk goods storefront built with plain HTML, CSS, and vanilla JavaScript — no frameworks, libraries, or build tools required.

## Files

- `index.html` — Announcement bar, sticky header with live cart badge and subtotal, split editorial hero showcase, category/sort controls, product grid, 2-column cart layout (table + sticky order summary), toast notification, and native `<dialog>` checkout preview.
- `style.css` — Warm boutique palette (`#f6f3ed`, `#ffffff`, `#1b221e`, `#214435`, `#9b2c2c`) responsive across `360px`, `768px`, and `1280px`, with stacked mobile cart rows, tabular currency alignment, `44px+` tap targets, and `prefers-reduced-motion` support.
- `app.js` — Linked with `defer`. Manages the 8-item `products` catalog, `cart` object keyed by product ID, category filtering, sorting, `addToCart(id)`, `changeQuantity(id, delta)`, `removeItem(id)`, `clearCart()`, `totals()` (using `reduce`), `render()`, free-delivery progress bar, toast confirmation, safe `localStorage` persistence, and `<dialog>` preview.
- `images/` — Compressed product images with meaningful `alt` text.
- `README.md` — Project overview and local run instructions.

## Features

- Editorial split hero showcasing curated stationery items.
- 8 made-up stationery and desk products rendered dynamically from the `products` array with live **"X in cart"** badges and **"Add another"** button state.
- Category filter pills (**All**, **Stationery**, **Pens**, **Accessories**, **Desk**) and sorting (**Featured**, **Price: Low to High**, **Price: High to Low**, **Name: A to Z**).
- Cart table with thumbnails, tabular prices, pill quantity stepper (`−` / `+`), line totals, **Remove**, and **Clear cart**.
- Sticky **Order Summary** panel with visual **free-delivery progress bar** (`₹40` delivery if `0 < subtotal < ₹500`, otherwise **Free**).
- Every price formatted with `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
- Native `<dialog>` **Order Summary** preview with item thumbnails, clearly marked **"Demo only, no payment"** — no card or personal details collected.
- Resilient `localStorage` saving/loading wrapped in `try/catch` that ignores corrupted JSON, invalid types, unknown product IDs, and bad quantities.

## Viewing Locally

Open `index.html` directly in your browser, or run a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

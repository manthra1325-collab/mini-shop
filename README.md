# Paper & Desk — Mini E-Commerce App

A responsive, accessible mini stationery and desk goods e-commerce app built with plain HTML, CSS, and vanilla JavaScript — no frameworks, libraries, or build tools required.

## Files

- `index.html` — Semantic page layout with sticky header and cart badge, product grid container, cart `<table>`, totals summary, empty-cart state, and native `<dialog>` checkout preview.
- `style.css` — Warm editorial styling (`#f5f2eb`, `#ffffff`, `#1f2421`, `#2d5a47`, `#9b2c2c`) responsive across `360px`, `768px`, and `1280px`, with stacked mobile cart cards, `44px+` tap targets, and visible `:focus-visible` outlines.
- `app.js` — Linked with `defer`. Manages the 8-item `products` catalog, `cart` object keyed by product ID, `addToCart(id)`, `changeQuantity(id, delta)`, `removeItem(id)`, `totals()` (using `reduce`), `render()`, safe `localStorage` persistence, and `<dialog>` checkout preview.
- `images/` — Compressed product images with meaningful `alt` text.
- `README.md` — Project overview and local run instructions.

## Features

- 8 made-up stationery and desk products rendered dynamically from the `products` array.
- Add to cart, increase (`+`), decrease (`−`), and remove items with live header count and polite screen-reader announcements.
- Cart table showing unit price, quantity controls, line totals, and a friendly empty-cart state.
- Accurate **Subtotal**, **Delivery fee** (`₹40` if `0 < subtotal < ₹500`, otherwise **Free**), and **Grand total**, formatted with `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
- Native `<dialog>` **Order Summary** preview clearly marked **"Demo only, no payment"** — no card or personal details collected.
- Resilient `localStorage` saving/loading wrapped in `try/catch` that ignores corrupted JSON, invalid types, unknown product IDs, and bad quantities.

## Viewing Locally

Open `index.html` directly in your browser, or run a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

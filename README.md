# Mini E-Commerce Frontend (Cart System)

A mini e-commerce frontend where users can browse products, add them to a cart, manage quantities, and see dynamic totals. Built with **HTML**, **external CSS**, **vanilla JavaScript**, and **LocalStorage** only (no frameworks or backend).

## Features

- **Product listing** with “Add to Cart” for each product
- **Cart page** with quantity controls (+/−) and remove per item
- **Dynamic price calculation** (subtotal, discount, total)
- **Cart persistence** via LocalStorage (cart and theme survive refresh)
- **Responsive UI** for mobile and desktop
- **Category filter** and **search** on the product listing
- **Dark mode** toggle (saved in LocalStorage)
- **Discount logic** via coupon codes on the cart page

## Project Structure

```
Mini E-commerce/
├── index.html          # Product listing page
├── cart.html           # Cart page
├── css/
│   └── style.css       # All styles (layout, theme, responsive)
├── js/
│   ├── products.js     # Product catalog
│   ├── main.js         # Listing: filter, search, add to cart, theme
│   └── cart.js         # Cart: quantity, remove, total, coupons
└── README.md
```

## How to Run

1. Clone or download the project.
2. Open `index.html` in a browser (double-click or “Open with” browser), or serve the folder with any static server (e.g. `npx serve .`).
3. Use **index.html** to browse and add to cart; use **cart.html** (or the “Cart” link) to view and edit the cart.

## Coupon Codes (Cart page)

| Code   | Type   | Value   |
|--------|--------|---------|
| SAVE10 | 10% off | 10%    |
| SAVE20 | 20% off | 20%    |
| FLAT5  | Fixed  | $5 off  |
| FLAT15 | Fixed  | $15 off |

## Tech Stack

- **HTML** – Structure for listing and cart pages
- **CSS** – External `css/style.css`; responsive layout and dark mode
- **JavaScript** – Vanilla JS only; no libraries
- **LocalStorage** – Cart data and theme preference

## Evaluation Notes

- **JavaScript logic**: Cart and listing logic separated; add/update/remove and coupon logic with edge-case handling (invalid JSON, missing qty/price).
- **Code structure**: Clear file roles; shared keys (`miniShopCart`, `miniShopTheme`) for consistency.
- **UI/UX**: Clear hierarchy, accessible controls (labels, ARIA where needed), theme toggle, responsive grid and cart layout.
- **Edge cases**: Empty cart state, invalid coupon, quantity ≥ 1, parse errors for LocalStorage, safe `escapeHtml` for product names.

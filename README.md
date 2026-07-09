# ShopEasy — Basic E-Commerce Site

A full-stack e-commerce demo built with **Express.js + SQLite** on the backend and
plain **HTML/CSS/JavaScript** on the frontend (no framework, no build step).

## Features

- **Product listings** — grid view with search and category filter
- **Product details page** — full description, quantity selector, add to cart
- **Shopping cart** — persisted in `localStorage`, quantity update / remove
- **User registration & login** — JWT-based auth, passwords hashed with bcrypt
- **Order processing** — checkout creates an order, reduces stock atomically
  (DB transaction), and users can view their order history
- **Database** — SQLite file (`backend/db/store.db`), auto-created on first run

## Tech Stack

| Layer     | Tech |
|-----------|------|
| Frontend  | HTML5, CSS3, Vanilla JavaScript (fetch API) |
| Backend   | Node.js, Express.js |
| Database  | SQLite (via `better-sqlite3`) |
| Auth      | JWT (`jsonwebtoken`) + `bcryptjs` for password hashing |

## Project Structure

```
ecommerce-site/
├── backend/
│   ├── db/
│   │   ├── database.js     # DB connection + schema (auto-creates tables)
│   │   ├── seed.js         # Populates 8 sample products
│   │   └── store.db        # SQLite file (created automatically)
│   ├── middleware/
│   │   └── auth.js         # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js         # POST /register, /login
│   │   ├── products.js     # GET /products, /products/:id, /products/categories
│   │   └── orders.js       # POST /orders, GET /orders, GET /orders/:id (protected)
│   ├── server.js           # Express app entry point
│   ├── package.json
│   └── .env                # PORT + JWT_SECRET
└── frontend/
    ├── index.html           # Product listing
    ├── product.html         # Product detail page
    ├── cart.html            # Shopping cart + checkout
    ├── login.html / register.html
    ├── orders.html          # Order history
    ├── css/style.css
    └── js/
        ├── api.js           # fetch wrapper, cart helpers (localStorage)
        ├── navbar.js         # shared header, injected on every page
        ├── main.js, product.js, cart.js, auth.js, orders.js
```

## Setup & Run

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Seed the database with sample products**
   ```bash
   npm run seed
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. Open **http://localhost:5000** in your browser. The Express server serves
   both the API (`/api/...`) and the static frontend, so everything runs on
   one port — no CORS setup needed even though `cors` is included for safety.

## API Reference

| Method | Endpoint                 | Auth | Description |
|--------|---------------------------|------|--------------|
| POST   | `/api/auth/register`      | No   | Create account, returns JWT |
| POST   | `/api/auth/login`         | No   | Login, returns JWT |
| GET    | `/api/products`           | No   | List products (`?search=&category=`) |
| GET    | `/api/products/categories`| No   | Distinct category list |
| GET    | `/api/products/:id`       | No   | Single product |
| POST   | `/api/orders`             | Yes  | Place an order (`{ items: [{product_id, quantity}], shipping_address }`) |
| GET    | `/api/orders`             | Yes  | Logged-in user's order history |
| GET    | `/api/orders/:id`         | Yes  | Single order detail |

Send the JWT as `Authorization: Bearer <token>` for protected routes.

## Notes / Things to Improve for Production

- `JWT_SECRET` in `.env` is a placeholder — replace with a strong random
  value and never commit `.env` to git (already in `.gitignore`).
- Stock is decremented inside a DB transaction on checkout, so it won't
  oversell even with concurrent requests — but there's no "reserve stock"
  timeout, so add one if you build a real checkout flow with payment steps.
- No payment gateway is integrated — orders are created directly with
  status `pending`. You'd wire in Razorpay/Stripe before charging real money.
- No pagination on `/api/products` — fine for a demo catalog, add
  `LIMIT`/`OFFSET` if the catalog grows large.
- No image upload — product images are just URLs (Unsplash links in the
  seed data). Add multer + local/S3 storage for real uploads.
# codealpha-task

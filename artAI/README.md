# artAI — Lipan &amp; Mandala Art Store

A full-stack online store for handmade Lipan Art and Mandala Art, with an AI product
description generator and a rule-based recommendation engine. Built with React, Express,
and MySQL (per your PRD, using SQL instead of MongoDB).

## What's in this zip

```
artAI/
├── database/
│   └── schema.sql       → run this in MySQL Workbench first
├── server/              → Express + Sequelize backend API
└── client/              → React (Vite) frontend
```

## 1. Set up the database

1. Open **MySQL Workbench**, connect to your local server.
2. Open `database/schema.sql` (File → Open SQL Script).
3. Click the lightning bolt icon to run it. This creates the `art_store` database,
   every table, and 2 sample products.

## 2. Set up the backend

```
cd server
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `DB_PASSWORD` — your MySQL Workbench password
- `JWT_SECRET` — any long random string (this signs login tokens)
- `OPENAI_API_KEY` — optional, only needed for the AI description generator and
  chatbot. Get one at https://platform.openai.com/api-keys. Everything else works
  fine without it.

Run it:
```
npm run dev
```
You should see "Connected to MySQL successfully" and "Server running on http://localhost:5000".

## 3. Set up the frontend

In a **new terminal window** (keep the backend running):
```
cd client
npm install
cp .env.example .env
npm run dev
```
Open the URL it prints (usually http://localhost:5173).

## 4. Create your admin (artist) account

Every signup creates a **customer** account by default — that's the safe default so
random visitors can't make themselves admin. To make yourself the admin:

1. Sign up normally through the website with your own email.
2. In MySQL Workbench, run:
   ```sql
   UPDATE art_store.users SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
3. Log out and log back in on the site. You'll now see an "Admin" link in the navbar.

## What each part does

| Feature | Where the code lives |
|---|---|
| Signup / login (JWT + bcrypt) | `server/controllers/authController.js` |
| Product catalog, search, filter, sort | `server/controllers/productController.js`, `client/src/pages/Products.jsx` |
| Cart | `server/controllers/cartController.js`, `client/src/context/CartContext.jsx` |
| Wishlist | `server/controllers/wishlistController.js`, `client/src/pages/Wishlist.jsx` |
| Checkout + orders (stock is reduced, cart is cleared) | `server/controllers/orderController.js` |
| Contact form | `server/controllers/contactController.js` |
| User profile + order history | `server/controllers/userController.js`, `client/src/pages/Profile.jsx` |
| Admin dashboard stats | `server/controllers/adminController.js` |
| Admin product management (add/edit/delete) | `client/src/pages/admin/AdminProducts.jsx` |
| Admin order management (update status) | `client/src/pages/admin/AdminOrders.jsx` |
| AI product description generator | `server/controllers/aiController.js` → `generateDescription` |
| AI chatbot | `server/controllers/aiController.js` → `chatbot` (not yet wired into a chat widget on the frontend — the endpoint is ready at `POST /ai/chatbot`) |
| "People also liked" recommendations | `server/controllers/aiController.js` → `getRecommendations` (rule-based: same category) |

## Honest gaps — what's stubbed rather than fully built

- **AWS S3 image upload**: the admin panel takes image URLs as plain text input,
  rather than an actual upload button. To use real S3: upload your photos to an S3
  bucket manually (or build an upload button later), then paste the resulting URLs
  into the "Image URLs" field when adding a product.
- **AI chatbot widget**: the backend endpoint (`POST /ai/chatbot`) works, but there's
  no floating chat bubble on the frontend yet — ask me to build that next if you want it.
  It calls whatever `message` string is sent, so a small floating widget with a text box
  is a very small addition on top of what's here.
- **Payments**: checkout supports Cash on Delivery / UPI / Card as labels only — no real
  payment gateway (like Razorpay/Stripe) is wired up, matching your PRD's "Future Enhancements" list.
- **Room decor AI (upload a photo, get suggestions)**: this was listed as a "Future" feature
  in your own PRD — not built here either.

## Folder structure — should you change it?

No — keep it as-is. It mirrors your PRD's planned structure (`client/`, `server/controllers/`,
`routes/`, `models/`, `middleware/`), with the only real change being SQL-flavored `models/`
files (Sequelize) instead of MongoDB/Mongoose ones, plus a `config/db.js` for the MySQL
connection. Everything else — how routes, controllers, and pages are organized — follows
exactly what you planned.

## Next steps you might want help with

- Wiring the AI chatbot into a visible chat widget
- A real AWS S3 upload button (instead of pasting URLs)
- Deploying the backend to AWS EC2 and the database to RDS or EC2
- Adding product reviews/ratings, coupon codes, or email notifications (all listed
  in your PRD's "Future Enhancements")

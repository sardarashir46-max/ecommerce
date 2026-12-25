# AURELLE - Fashion Ecommerce (MERN)

A fashion ecommerce FYP project with a React storefront, Express API, and MongoDB database.

## Features

- Customer storefront with categories, search, product detail, cart, and wishlist
- Customer registration, login, profile, order history, and delivery tracking
- Checkout with Cash on Delivery
- Admin dashboard for products, categories, customers, orders, and reports
- JWT authentication and role-based customer/admin access

Online payment gateways are not configured. Checkout currently supports COD only.

## Requirements

- Node.js 20.19 or newer
- MongoDB local or MongoDB Atlas

## Local setup

1. Install dependencies:

   ```bash
   npm run install:all
   ```

2. Create `server/.env` from `server/.env.example` and set `MONGO_URI` and a unique `JWT_SECRET`.
3. Create `client/.env` from `client/.env.example`. The local value is already set to `http://localhost:5000/api`.
4. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` (use a strong password of at least 12 characters), then seed demo products and the admin account:

   ```bash
   npm --prefix server run seed
   ```

5. Start the frontend and API:

   ```bash
   npm run dev
   ```

- Storefront: http://localhost:5173
- API health: http://localhost:5000/api/health

Demo admin login after seeding:

- Email: `admin@velora.com`
- Password: `admin1234`

## Deployment configuration

This repository is configured for Vercel Services: the frontend and Express API are deployed together and `/api/*` is routed to the backend. Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the Vercel project Environment Variables for Production (and Preview if needed). Use a MongoDB Atlas database with Network Access configured to allow your deployment. After setting variables, redeploy. The frontend uses the same-origin `/api` path in production.

Run the backend with `npm --prefix server start`. Configure these server environment variables in the hosting provider:

- `PORT`: the port provided by the host
- `MONGO_URI`: the production MongoDB connection string
- `JWT_SECRET`: a long, unique, randomly generated secret
- `CLIENT_URL`: the exact deployed frontend origin, without a path

Do not publish `.env` files or production secrets. The `.env.example` files contain local development values only.

## API notes

- REST endpoints are under `/api`.
- JWT is sent as `Authorization: Bearer <token>`.
- Demo product images are served from Unsplash URLs.
- Enable HTTPS and configure backups and monitoring before a public production launch.

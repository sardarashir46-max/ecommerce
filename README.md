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
4. Seed demo products and the admin account:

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

The frontend API address is read from `VITE_API_URL` at build time. Set it to the deployed API origin plus `/api`, for example `https://api.example.com/api`, then build the frontend with `npm --prefix client run build`. Upload `client/dist` to a static frontend host.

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

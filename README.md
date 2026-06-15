# LocalSeller

A full-stack web app where local shops can register online, list their products and receive orders. Users can search nearby shops, add items to cart and pay via cash on delivery or QR code.

Built using React, Node.js, Express and MongoDB.

## Features

- Buyers can register, search products/shops, find nearby shops using GPS, add to cart, checkout and track orders
- Sellers get a 3-step shop registration with location picker and QR code upload, plus a dashboard to manage products and orders
- Reviews and ratings for shops
- Profile management for both buyers and sellers
- JWT-based authentication with separate flows for buyers and sellers

## Tech used

- Frontend: React 18, Vite, Tailwind CSS, React Router
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Auth: JWT + bcrypt
- File uploads: Multer
- Nearby search: MongoDB 2dsphere index + Browser Geolocation API

## Folder structure

```
local_seller/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Route handlers
│   ├── middlewares/     # Auth, file upload, error handler
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   ├── uploads/         # Uploaded images
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/         # Axios calls
    │   ├── components/  # Navbar, Cards, ReviewSection etc.
    │   ├── context/     # Auth and Cart context
    │   ├── pages/       # All page components
    │   └── hooks/       # useGeoLocation
    └── vite.config.js
```

## Setup

You need Node.js and MongoDB installed.

```bash
# Backend
cd backend
npm install
# create .env file (see .env.example)
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Environment variables

Backend `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/local_seller
JWT_SECRET=your_secret_key
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Frontend `.env`:
```
VITE_API_URL=http://localhost:5000
```

## API routes

**Auth:** POST /api/auth/user/register, POST /api/auth/user/login, POST /api/auth/seller/register, POST /api/auth/seller/login, GET /api/auth/me, PUT /api/auth/me, PUT /api/auth/change-password

**Shops:** GET /api/shops, GET /api/shops/nearby, GET /api/shops/:id, GET /api/shops/my (seller), PUT /api/shops/:id (seller)

**Products:** POST /api/products (seller), GET /api/products/shop/:shopId, PUT /api/products/:id (seller), DELETE /api/products/:id (seller)

**Orders:** POST /api/orders, GET /api/orders/my, GET /api/orders/seller/all (seller), PATCH /api/orders/:id/status (seller)

**Reviews:** POST /api/reviews, GET /api/reviews/shop/:shopId, DELETE /api/reviews/:id

**Search:** GET /api/search/products?q=, GET /api/search/shops?q=

## Deployment

Backend on Render, frontend on Vercel. Set environment variables on each platform. Note that Multer saves files locally so for production you would want to switch to Cloudinary.

# Chuckie EJS Store

A server-rendered e-commerce website built as an earlier version of the Chuckie store. It includes product browsing, product variants, a session-based shopping cart, checkout/order storage, and a protected product-creation page.

## Features

- Server-rendered pages using EJS
- Express routing and middleware
- MongoDB persistence through Mongoose
- Session-based shopping cart
- Product color, size, image, and pricing options
- Order submission and storage
- Password-protected admin product form
- Tailwind CSS styling

## Tech stack

- Node.js
- Express
- EJS
- MongoDB / Mongoose
- express-session
- Tailwind CSS

## Local setup

### 1. Requirements

- Node.js 20 or newer
- A MongoDB database, either local or MongoDB Atlas

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Then replace the placeholder values in `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_long_random_session_secret
ADMIN_PASSWORD=your_admin_password
```

Never commit the `.env` file.

### 4. Run the project

Development mode, including Tailwind watching:

```bash
npm run dev
```

Production-style start:

```bash
npm run build:css
npm start
```

Open `http://localhost:3000`.

## Admin access

Open `http://localhost:3000/admin`. The browser will request HTTP Basic Authentication.

- Username: any value
- Password: the value of `ADMIN_PASSWORD`

The admin route is disabled when `ADMIN_PASSWORD` is not configured.

## Available routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Display all products |
| GET | `/id?hoodieId=...` | Display one product |
| POST | `/addToCart` | Add a configured product to the cart |
| GET | `/shoppingcart` | Display the current cart |
| GET | `/remove_item?id=...` | Remove an item from the cart |
| POST | `/submitOrder` | Save an order |
| GET | `/admin` | Display the protected admin form |
| POST | `/create` | Create a product |
| GET | `/health` | Basic health check |

## Security notes

This is a portfolio/learning project rather than a production-ready commerce platform. Before real-world deployment, improve it with:

- A persistent session store instead of the default in-memory store
- CSRF protection
- Server-side validation with a dedicated validation library
- Rate limiting and secure HTTP headers
- Full user/admin authentication and authorization
- POST/DELETE actions for cart removal instead of state-changing GET requests
- Payment-provider integration rather than storing checkout requests only

## Project history

This repository represents an earlier Express/EJS implementation of Chuckie.lb. It is preserved to demonstrate progress in backend development, server-side rendering, MongoDB data modeling, shopping-cart logic, and e-commerce workflow design.

## License

MIT

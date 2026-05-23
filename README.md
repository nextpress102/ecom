# Limelight Fashion - Full-Stack Ecommerce

A premium Pakistani fashion ecommerce website built with Next.js 15, inspired by Limelight.pk. Full-stack application with MySQL database, optimized for Hostinger shared hosting deployment.

## Tech Stack

- **Framework:** Next.js 15.5 (App Router, SSR)
- **Database:** MySQL with Prisma ORM
- **Authentication:** NextAuth.js (JWT sessions)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Charts:** Recharts (Admin dashboard)

## Features

### Storefront
- Luxury minimalist design (Limelight.pk inspired)
- Hero slider with homepage banners
- Product catalog with filtering, sorting, pagination
- Product detail pages with image gallery, size/color selection
- Shopping cart with drawer animation
- Wishlist functionality
- Checkout with COD payment (Stripe optional)
- User accounts and order history
- Product reviews and ratings
- Coupon code support
- Fully responsive mobile design

### Admin Panel (`/admin`)
- Dashboard with sales analytics and charts
- Product management (CRUD)
- Category management
- Order management with status updates
- User management
- Coupon management
- Homepage banner management
- Inventory management with low stock alerts

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+ 
- MySQL 8.0+

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example env file and update values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="mysql://root:password@localhost:3306/limelight_fashion"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-32-char-secret"
```

Generate a secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Setup Database

Create the MySQL database:

```sql
CREATE DATABASE limelight_fashion CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run Prisma migrations:

```bash
npm run db:push
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Demo Accounts

| Role     | Email                  | Password     |
|----------|------------------------|--------------|
| Admin    | admin@limelight.pk     | admin123     |
| Customer | customer@example.com   | customer123  |

## Hostinger Deployment Guide

### Step 1: Prepare MySQL Database

1. Log in to **Hostinger hPanel**
2. Go to **Databases → MySQL Databases**
3. Create a new database (e.g., `u123456789_limelight`)
4. Create a database user with a strong password
5. Assign the user to the database with **All Privileges**
6. Note the connection details:
   - Host: `localhost` (or the host shown in hPanel)
   - Database name, username, password

### Step 2: Upload Project Files

**Option A: Git Deployment**
1. Push your project to GitHub/GitLab
2. In hPanel → **Git**, connect your repository
3. Set deployment path

**Option B: File Manager / FTP**
1. Upload all project files to your domain folder (e.g., `/domains/yourdomain.com/public_html/app`)
2. Exclude `node_modules` and `.next` — install on server

### Step 3: Configure Environment Variables

In hPanel → **Advanced → Environment Variables** (or create `.env` in project root):

```env
DATABASE_URL="mysql://DB_USER:DB_PASSWORD@localhost:3306/DB_NAME"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-production-secret-key"
NODE_ENV="production"
PORT=3000
```

### Step 4: Setup Node.js Application

1. Go to hPanel → **Advanced → Node.js**
2. Create a new Node.js application:
   - **Node.js version:** 18.x or 20.x
   - **Application mode:** Production
   - **Application root:** `/domains/yourdomain.com/public_html/app`
   - **Application startup file:** `server.js`
3. Click **Create**

### Step 5: Install & Build on Server

Open **Terminal** in hPanel or SSH:

```bash
cd /domains/yourdomain.com/public_html/app

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push database schema
npx prisma db push

# Seed initial data (first time only)
npm run db:seed

# Build for production
npm run build
```

### Step 6: Start the Application

In the Node.js panel:
- Set startup file to `server.js`
- Click **Start** or **Restart**

Or via terminal:
```bash
npm run start:hostinger
```

### Step 7: Configure Domain

1. Point your domain/subdomain to the Node.js app
2. Enable SSL certificate in hPanel → **SSL**
3. Update `NEXTAUTH_URL` to your HTTPS domain

### Production Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Generate Prisma client + build Next.js |
| `npm run start` | Start Next.js production server |
| `npm run start:hostinger` | Start via custom server.js (recommended) |
| `npm run db:migrate:deploy` | Run production migrations |
| `npm run db:seed` | Seed demo data |

## Project Structure

```
/app
  /(storefront)     # Customer-facing pages
  /admin            # Admin dashboard
  /api              # REST API routes
/components
  /admin            # Admin components
  /cart             # Cart drawer
  /home             # Homepage sections
  /layout           # Header, Footer, Search
  /shop             # Product cards
/context            # React context (Cart)
/lib                # Utilities, auth, prisma
/prisma
  schema.prisma     # Database schema
  seed.ts           # Seed data
/public             # Static assets
/styles             # Global CSS
/types              # TypeScript declarations
server.js           # Hostinger Node.js entry point
```

## API Routes

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/auth/[...nextauth]` | GET, POST | NextAuth handlers |
| `/api/auth/register` | POST | User registration |
| `/api/auth/forgot-password` | POST | Password reset request |
| `/api/auth/reset-password` | POST | Password reset |
| `/api/products` | GET, POST | List/create products |
| `/api/products/[id]` | GET, PUT, DELETE | Product CRUD |
| `/api/categories` | GET, POST | Categories |
| `/api/cart` | GET, POST, DELETE | Shopping cart |
| `/api/wishlist` | GET, POST | Wishlist toggle |
| `/api/orders` | GET, POST | Orders |
| `/api/reviews` | GET, POST | Product reviews |
| `/api/coupons` | GET, POST, PUT | Coupons |
| `/api/banners` | GET, POST, PUT, DELETE | Homepage banners |
| `/api/users` | GET | User list (admin) |
| `/api/admin/analytics` | GET | Dashboard stats |

## Database Schema

Models: User, Product, ProductImage, Category, Order, OrderItem, Cart, Wishlist, Review, Coupon, Banner, plus NextAuth models (Account, Session, VerificationToken) and PasswordResetToken.

## Stripe Integration (Optional)

To enable card payments, add to `.env`:

```env
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

## Troubleshooting

**Database connection failed:**
- Verify DATABASE_URL format: `mysql://user:pass@host:3306/dbname`
- Ensure MySQL user has proper privileges
- Check if Hostinger uses a specific host (not always `localhost`)

**Build fails on Hostinger:**
- Ensure Node.js 18+ is selected
- Run `npx prisma generate` before `npm run build`
- Check available memory (shared hosting limits)

**NextAuth session issues:**
- Verify NEXTAUTH_URL matches your domain exactly (with https)
- Ensure NEXTAUTH_SECRET is set and consistent

**Images not loading:**
- External image URLs (Unsplash) require internet access
- For production, upload images to `/public/uploads` or use a CDN

## License

Private project. All rights reserved.

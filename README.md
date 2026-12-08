# Unbox Cravings - by Meenu's Kitchen — Cakes & Bakery Web Application

A bright, colourful, mobile + desktop web application for **Unbox Cravings - by Meenu's Kitchen**, featuring an interactive bakery catalog, customizable cake ordering, instant **WhatsApp order confirmation**, visitor & customer database, and a security-protected **Admin Studio** — built with Next.js App Router, Tailwind CSS, and Prisma ORM (PostgreSQL / Neon / Vercel Postgres).

## Features

- **Colourful Storefront (Mobile + Computer)**: Category filtering, live search, Eggless-only filter, interactive product customizer (500g / 1 kg / 2 kg weights, Eggless / With Egg, flavors, custom cake message), and slide-over "Craving Box" cart.
- **Instant WhatsApp Ordering**: Confirming an order saves the customer and order in the database, generates a unique `UC-...` Order ID, and directs the visitor to WhatsApp with a pre-written message containing every order detail ready to send.
- **Order Tracker & Custom Cake Inquiries**: Customers can check live order status with their Order ID + phone, or submit custom theme cake requests.
- **Visitor & Customer Database**: Stores customer profiles, order history, custom inquiries, and automatic visitor analytics (device type, browser, pages visited, timestamps).
- **Secure Admin Panel (`/admin`)**: Password-protected dashboard to add/edit/remove listings, manage orders & follow up on WhatsApp in 1 click, view customers (with CSV export) & visitor analytics, and update store settings, WhatsApp number, and logo URL.

## Quick Start (Local Development)

Works out-of-the-box locally using the built-in local dev database (`data/local-db.json`) — no database setup needed to preview!

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the Admin Panel.

- **Default Admin Email**: `admin@unboxcraving.com`
- **Default Admin Password**: `UnboxAdmin123!` *(Change this in Admin -> Settings -> Admin Security before going live.)*

## Deploying to Vercel + Neon / Vercel Postgres

1. Push this repository to GitHub / GitLab / Bitbucket and import it in **Vercel**.
2. In your Vercel project, go to **Storage** -> connect **Neon** (or **Vercel Postgres**). This adds `DATABASE_URL` (and `DIRECT_URL`) to your environment variables.
3. Add these environment variables in Vercel Project Settings:
   - `AUTH_SECRET` — any strong random 32+ character string
   - `ADMIN_EMAIL` — your owner admin email
   - `ADMIN_PASSWORD` — your strong initial admin password
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — business WhatsApp number with country code (e.g. `919876543210`)
4. Push the Prisma schema to your PostgreSQL database (once):
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   *(The app also auto-bootstraps default settings, admin user, and starter products on first request if the tables are empty.)*
5. When ready, add your **Custom Domain** under Vercel -> Project Settings -> Domains.

## Replacing the Placeholder Logo Later

- Drop your logo file into `public/logo.png` (or host it anywhere), then open **Admin Panel -> Settings**, set **Custom Logo URL** to `/logo.png`, and click **Save Store Settings**.

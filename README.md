# Ayurvedic E-Commerce Store

Production-ready Next.js (App Router) + TypeScript + Tailwind CSS + Supabase storefront and role-protected `/admin` panel for an Indian Ayurvedic doctor's online store, using direct WhatsApp checkout (`https://wa.me/...`, no online payment gateway).

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS (sage green `#9CAF88` / `#5F7A4F` / `#3F5238`, cream `#FAF6EC` / `#FFFDF7`, olive text `#2F3A2B`, warm amber `#C98A3D`, `Inter` UI + `Lora` serif headings)
- **Backend & Storage:** Supabase (Postgres + RLS, Auth with Email & Google, Storage bucket `store-media`)
- **Checkout:** Server-verified order creation (`Pending - WhatsApp`, `ORD-YYYY-XXXX`) + prefilled WhatsApp `wa.me` redirect
- **Deployment:** Vercel

## Configuration

Store branding defaults live in [`src/config/site.ts`](./src/config/site.ts) and can also be updated dynamically from `/admin/settings` once connected to Supabase:

- **Brand Name:** Update `siteConfig.brandName` or edit in `/admin/settings`.
- **Logo:** Place your logo image at `public/logo.png` and set `siteConfig.logo.useImage = true` (or upload and toggle it from `/admin/settings`).
- **Default WhatsApp Order Number:** Set `NEXT_PUBLIC_DEFAULT_WHATSAPP_NUMBER` in `.env.local` (digits only with country code, e.g. `919876543210`) or update from `/admin/settings`.

## Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Supabase project & run SQL schema + seed:**
   - Open the Supabase SQL Editor and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
   - Then run [`supabase/seed.sql`](./supabase/seed.sql) to populate categories, health concerns, doshas, forms, banners, coupons, static pages, and **12 sample Ayurvedic products**.

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   ```bash
   cp .env.example .env.local
   ```

4. **Grant Doctor/Admin access:**
   - Sign up an account on `/signup` (or in Supabase Auth).
   - In Supabase SQL Editor, promote that user to admin:
     ```sql
     update public.profiles
     set role = 'admin'
     where email = 'doctor@example.com';
     ```
   - Visit `/admin` to manage products, categories, dynamic filters, orders, printable PDF invoices/packing slips, banners, shipping rules, consultations, static pages, and site settings.

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Security Highlights

- Row Level Security (RLS) enabled on all tables.
- Admin API routes (`/api/admin/*`) verify `profiles.role = 'admin'` server-side; `SUPABASE_SERVICE_ROLE_KEY` is never exposed to the client.
- Checkout recalculates product prices, coupons, and shipping rules server-side and includes IP rate-limiting + a honeypot field.
- Inventory stock is deducted only when an admin confirms an order (`Confirmed` / `Payment Received`), never on abandoned `Pending - WhatsApp` carts.

## Deploy on Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add all environment variables from `.env.example` (including `NEXT_PUBLIC_SITE_URL=https://your-domain.com`) in Vercel Project Settings.
3. Deploy.

# Avanish Yadav — Personal Developer Portfolio

A custom-designed, responsive personal portfolio and protected Admin CMS built with **Next.js 15 (App Router)**, **TypeScript**, **CSS Design Tokens / Modules**, and **Supabase** (PostgreSQL, Auth, Row Level Security, and Storage).

---

## Overview

- **Public Portfolio (`/`)**: Hero, About, Skills taxonomy, interactive 3D-flip Project cards, Education ledger, Achievements & Certificate lightbox modal, Hire Me availability CTA, and validated Contact form.
- **Dedicated Project Case Studies (`/projects/[slug]`)**:
  - `/projects/jeevan-plus` — *AI Organ Donation Management Platform* (organ donation coordination, rule-based matching engine).
  - `/projects/time-arena` — *Productivity, Focus & Community Platform* (client-side React 18 + LocalStorage + Web Crypto API).
  - `/projects/jeevan-setu` — *AI-Assisted Patient Case Taking & Clinical Documentation Platform* (SIH 2026 prototype vs. planned stack + clinical disclaimer).
- **Protected Admin Dashboard (`/admin` & `/admin/login`)**: Secured by Supabase Auth and server-controlled `app_metadata.role = "admin"`, managing Profile & Education, Skills CRUD, Projects CRUD & multi-screenshots, Certificates, PDF Resume upload/removal, Social Links, Website Settings, and Contact Inbox.

---

## Technology Stack

- **Framework**: Next.js 15 (App Router, SSR + SSG + Middleware)
- **UI & Language**: React 19, TypeScript 5
- **Styling**: Custom CSS Design Tokens (`tokens.css`, `themes.css`) & CSS Modules (Dark / Light themes with zero-flicker init script)
- **Backend & Storage**: Supabase (PostgreSQL, Auth, Storage, RLS, optional Deno Edge Function)
- **Email Notifications**: Resend REST API (server-side only)

---

## Local Installation & Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create `.env.local`** from `.env.example` and fill in your credentials (never commit `.env.local`):
   ```bash
   cp .env.example .env.local
   ```

3. **Available scripts**:
   ```bash
   npm run dev        # Start local development server on http://localhost:3000
   npm run typecheck  # Run TypeScript compiler checks (tsc --noEmit)
   npm run lint       # Run ESLint across the repository
   npm test           # Run automated Node unit tests (tests/*.test.ts)
   npm run build      # Create optimized Next.js production build (.next)
   npm start          # Serve the production build locally
   ```

---

## Environment Variables

Configure these variables in `.env.local` for local runs and in **Vercel -> Project Settings -> Environment Variables** for production:

| Variable | Scope | Required | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Browser + Server) | Yes (for CMS) | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Browser + Server) | Yes (for CMS) | Your Supabase anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Optional | Never prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | Public | Recommended | Canonical production URL (e.g. `https://avanishyadav.vercel.app`) |
| `RESEND_API_KEY` | **Server-Only** | Optional | Resend API key for contact form email notifications |
| `RESEND_FROM_EMAIL` | **Server-Only** | Optional | Verified sender address in Resend |
| `CONTACT_NOTIFICATION_EMAIL` | **Server-Only** | Optional | Destination email for contact alerts (`avanishydvv@gmail.com`) |
| `SUPABASE_CONTACT_EDGE_FUNCTION_URL` | **Server-Only** | Optional | Deployed `contact-notify` Edge Function URL (if used instead of direct Resend) |

> **Security Note**: Never expose `SUPABASE_SERVICE_ROLE_KEY` or `RESEND_API_KEY` in client components or `NEXT_PUBLIC_*` variables.

---

## Supabase Setup

### 1. Run Database Migrations
In your Supabase project **SQL Editor**, run the migration scripts in order:
1. `supabase/migrations/001_initial_schema.sql` — Creates `profiles`, `skills`, `projects`, `certificates`, `social_links`, `site_settings`, `resumes`, `contact_messages`, indexes, `updated_at` triggers, strict RLS policies, and storage buckets.
2. `supabase/migrations/002_seed_initial_data.sql` — Idempotently seeds your initial Profile, 9 Skills, 3 Projects, 2 Certificates, 7 Social Links, and Website Settings (does not insert a fake resume or fake messages).

### 2. Storage Buckets Configured
Migration `001` creates four 5 MB-limited buckets with public read-only `SELECT` and admin-only `INSERT`/`UPDATE`/`DELETE`:
- `profile-images` (`png`, `jpeg`, `webp`)
- `project-images` (`png`, `jpeg`, `webp`)
- `certificates` (`png`, `jpeg`, `webp`)
- `resumes` (`pdf`)

### 3. Create the First Admin Account (No Public Signup)
1. Go to **Supabase Dashboard -> Authentication -> Users -> Add user**.
2. Create your user with your email and a strong password (enable **Auto Confirm User**).
3. Assign the server-controlled admin role in the **SQL Editor**:
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   WHERE email = 'avanishydvv@gmail.com';
   ```
   > Authorization strictly checks `app_metadata.role === 'admin'` (never `user_metadata`).

### 4. Supabase Auth URL Configuration
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- **Site URL**: `https://your-production-domain.vercel.app` (or your custom domain)
- **Redirect URLs**:
  - `https://your-production-domain.vercel.app/**`
  - `http://localhost:3000/**`

---

## Contact Email Notification Setup (Resend)

1. Create a Resend account and generate an API key.
2. Verify your sending domain in Resend (required to deliver notifications reliably to your inbox outside Resend's sandbox).
3. Choose one delivery path:
   - **Next.js Server Route (Default)**: Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_NOTIFICATION_EMAIL` in `.env.local` and Vercel.
   - **Supabase Edge Function**: Deploy `supabase/functions/contact-notify/index.ts`:
     ```bash
     supabase functions deploy contact-notify
     supabase secrets set RESEND_API_KEY=... CONTACT_NOTIFICATION_EMAIL=... RESEND_FROM_EMAIL=...
     ```
     Then set `SUPABASE_CONTACT_EDGE_FUNCTION_URL` in Vercel.

Message persistence in `contact_messages` succeeds independently even if email delivery is unconfigured or fails.

---

## Vercel Deployment Instructions

1. **Push your repository to GitHub** (`https://github.com/avanishydvv/PORTFOLIO`):
   ```bash
   git add .
   git commit -m "Deploy personal portfolio"
   git push origin main
   ```
2. **Import into Vercel**:
   - **Framework Preset**: `Next.js` (also defined in `vercel.json`)
   - **Root Directory**: `./`
   - **Install Command**: `npm ci`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next` (managed automatically by Vercel's Next.js preset)
3. **Add Environment Variables** in Vercel Project Settings -> Environment Variables (Production + Preview).
4. **Deploy**, then update `NEXT_PUBLIC_SITE_URL` and Supabase Auth **Site URL** / **Redirect URLs** with the assigned `https://*.vercel.app` URL.

### Connecting a Custom Domain Later
1. In **Vercel -> Project Settings -> Domains**, add your custom domain.
2. Configure the exact `A` / `CNAME` DNS records shown by Vercel at your DNS provider.
3. Wait for automatic TLS/HTTPS provisioning, then update `NEXT_PUBLIC_SITE_URL` in Vercel and **Site URL** in Supabase Auth.

---

## Troubleshooting

- **Admin login says "SUPABASE SETUP REQUIRED" or redirects back to `/admin/login`**:
  Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set and your user has `app_metadata.role = "admin"` in `auth.users`.
- **Admin save returns "Supabase tables are not initialized yet"**:
  Run both `001_initial_schema.sql` and `002_seed_initial_data.sql` in the Supabase SQL Editor.
- **"Download Resume" button is not visible on the homepage**:
  By design, the button stays hidden until a valid `.pdf` file is uploaded in `/admin/resume`.
- **Contact form saves to inbox but no email arrives**:
  Verify `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and Resend domain verification; sandbox domains only send to your Resend account email.

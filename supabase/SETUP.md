# Supabase CMS & Admin Console Setup

Follow these steps to connect your portfolio and `/admin` console to Supabase:

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** in the sidebar, paste the full contents of `supabase/schema.sql`, and click **Run**.

## 2. Create Your Admin Account
1. In the Supabase dashboard, open **Authentication → Users**.
2. Click **Add user → Create new user** and enter your email + strong password.
3. *(Recommended)* Go to **Authentication → Sign In / Providers** (or User Signups) and disable **Allow new users to sign up** so only your admin account can log in.

## 3. Configure Environment Variables
1. Open **Project Settings → API** in Supabase.
2. Copy `.env.example` to `.env` in `c:\Personal Project\Portfolio`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

## 4. Install & Launch Locally
```bash
npm install
npm run dev
```

## 5. Seed & Edit Your Data
1. Visit `http://localhost:5173/admin` (or press `⌘ K` / `Ctrl K` and choose **Open Admin Console**).
2. Sign in with your Supabase admin email and password.
3. Click **Seed Default Data** to populate Supabase with your current portfolio details, 7 projects, 4 timeline entries, 3 skill groups, and 7 certifications.
4. From there, you can add, edit, reorder, upload images/PDFs, or delete any item live!

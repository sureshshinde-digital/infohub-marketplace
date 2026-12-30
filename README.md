# INFOHUB setup

## 1. Create a dedicated Supabase project
Create a new Supabase project for INFOHUB. Keep it separate from any other website or project.

## 2. Create database and private PDF storage
Open Supabase **SQL Editor**, paste and run [supabase/schema.sql](supabase/schema.sql). It creates the reports table, row-level security, a maximum of 12 published reports, and a private `report-pdfs` storage bucket. PDFs are not publicly accessible.

## 3. Create the first admin
In Supabase **Authentication → Users**, create an account for the site owner. Then run the following SQL, replacing the email with the exact admin email:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

Sign out and sign in again after assigning the role. Only trusted site administrators should receive this role.

## 4. Add environment variables
Copy `.env.example` to `.env.local` for local development. Find the Project URL and publishable/anon key in Supabase **Project Settings → API**.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Add these same values to the INFOHUB Vercel project under **Settings → Environment Variables**, then redeploy. Never expose the Supabase service-role key in browser code or a `NEXT_PUBLIC_` variable.

## 5. Open the admin dashboard
Visit `/admin/login` and sign in with the admin account. The dashboard loads report records from Supabase, saves report metadata, uploads optional PDF files to private storage, and supports draft, publish and archive actions.

## Not yet implemented
- Payment checkout, payment webhooks, customer entitlements, expiring buyer download links, email delivery and sales analytics.
- The public storefront still uses sample report cards; connecting its catalogue to the live reports table is a separate next step.
- Production contact email, business/legal details and final report content must be configured before launch.

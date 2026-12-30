-- INFOHUB database and private report storage setup
-- Run this file in Supabase SQL Editor for the INFOHUB project only.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,
  description text not null default '',
  price_usd numeric(10,2) not null check (price_usd > 0),
  status text not null default 'draft' check (status in ('published','draft','archived')),
  pdf_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reports_status_updated_idx on public.reports(status, updated_at desc);
alter table public.reports enable row level security;

drop policy if exists "Visitors can read published reports" on public.reports;
create policy "Visitors can read published reports" on public.reports for select using (status = 'published');
drop policy if exists "Admins can manage reports" on public.reports;
create policy "Admins can manage reports" on public.reports for all using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.enforce_infohub_published_limit()
returns trigger language plpgsql as $$
declare live_count integer;
begin
  if new.status = 'published' then
    perform pg_advisory_xact_lock(8142026);
    select count(*) into live_count from public.reports where status = 'published' and id <> new.id;
    if live_count >= 12 then raise exception 'INFOHUB can have no more than 12 published reports at a time.'; end if;
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists infohub_published_limit on public.reports;
create trigger infohub_published_limit before insert or update of status,title,category,description,price_usd,pdf_path on public.reports for each row execute function public.enforce_infohub_published_limit();

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('report-pdfs','report-pdfs',false,52428800,array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

drop policy if exists "INFOHUB admins can upload report PDFs" on storage.objects;
create policy "INFOHUB admins can upload report PDFs" on storage.objects for insert to authenticated with check (bucket_id = 'report-pdfs' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "INFOHUB admins can read report PDFs" on storage.objects;
create policy "INFOHUB admins can read report PDFs" on storage.objects for select to authenticated using (bucket_id = 'report-pdfs' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "INFOHUB admins can update report PDFs" on storage.objects;
create policy "INFOHUB admins can update report PDFs" on storage.objects for update to authenticated using (bucket_id = 'report-pdfs' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check (bucket_id = 'report-pdfs' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "INFOHUB admins can delete report PDFs" on storage.objects;
create policy "INFOHUB admins can delete report PDFs" on storage.objects for delete to authenticated using (bucket_id = 'report-pdfs' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- After creating your admin user in Supabase Auth, assign app_metadata role=admin
-- using the Supabase dashboard (Authentication > Users > select user > app metadata).
-- Never put the Supabase service_role key in NEXT_PUBLIC variables or browser code.

-- KrishVault database schema
-- Run this in the Supabase SQL editor on a fresh project.

create extension if not exists "uuid-ossp";

-- ============ ACCESS CONTROL ============

create table access_codes (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  label text,                          -- e.g. "Rahul - college friend"
  is_active boolean default true,
  is_admin_code boolean default false, -- the one code that grants admin
  created_at timestamptz default now(),
  expires_at timestamptz
);

create table readers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text,
  access_code_id uuid references access_codes(id) on delete set null,
  device_id text not null,             -- generated client-side, stored in localStorage
  is_admin boolean default false,
  created_at timestamptz default now()
);

-- ============ CONTENT HIERARCHY ============

create table categories (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique not null,
  icon text,
  sort_order int default 0,
  published boolean default false,
  created_at timestamptz default now()
);

create table modules (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id) on delete cascade not null,
  title text not null,
  slug text not null,
  description text,
  thumbnail_url text,
  sort_order int default 0,
  published boolean default false,
  created_at timestamptz default now(),
  unique(category_id, slug)
);

create table pdfs (
  id uuid primary key default uuid_generate_v4(),
  module_id uuid references modules(id) on delete cascade not null,
  title text not null,
  storage_path text not null,          -- Supabase Storage object key
  page_count int,
  file_size_bytes bigint,
  thumbnail_url text,
  estimated_read_minutes int,
  sort_order int default 0,
  published boolean default false,
  created_at timestamptz default now()
);

-- ============ READER-GENERATED DATA ============

create table reading_progress (
  id uuid primary key default uuid_generate_v4(),
  reader_id uuid references readers(id) on delete cascade not null,
  pdf_id uuid references pdfs(id) on delete cascade not null,
  current_page int default 1,
  completion_pct numeric default 0,
  last_read_at timestamptz default now(),
  unique(reader_id, pdf_id)
);

create table bookmarks (
  id uuid primary key default uuid_generate_v4(),
  reader_id uuid references readers(id) on delete cascade not null,
  pdf_id uuid references pdfs(id) on delete cascade not null,
  page_number int not null,
  created_at timestamptz default now()
);

create table notes (
  id uuid primary key default uuid_generate_v4(),
  reader_id uuid references readers(id) on delete cascade not null,
  pdf_id uuid references pdfs(id) on delete cascade not null,
  page_number int not null,
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============ INDEXES ============

create index idx_modules_category on modules(category_id);
create index idx_pdfs_module on pdfs(module_id);
create index idx_progress_reader on reading_progress(reader_id);
create index idx_bookmarks_reader on bookmarks(reader_id);
create index idx_notes_reader on notes(reader_id);

-- ============ ROW LEVEL SECURITY ============
-- KrishVault does not use Supabase Auth — access is via device_id issued at
-- unlock time and passed as a request header, checked against `readers`.
-- Simpler alternative for a personal project: disable RLS and enforce all
-- access checks in the Next.js server layer instead. The policies below
-- assume you wire device_id through a custom claim; skip this section and
-- rely on server-side checks if you'd rather keep things simple.

alter table categories enable row level security;
alter table modules enable row level security;
alter table pdfs enable row level security;
alter table reading_progress enable row level security;
alter table bookmarks enable row level security;
alter table notes enable row level security;

create policy "published categories are readable" on categories
  for select using (published = true);

create policy "published modules are readable" on modules
  for select using (published = true);

create policy "published pdfs are readable" on pdfs
  for select using (published = true);

-- Reader-owned rows: enforced at the server layer (service role key),
-- since there is no Supabase Auth session to key `auth.uid()` off of.
-- The Next.js API routes in lib/supabase/server.ts use the service role
-- and manually filter every query by reader_id from the verified cookie.

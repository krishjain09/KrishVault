-- KrishVault migration 002: engagement features for the redesigned dashboard
-- (reading streaks, pinned modules, weekly reading activity).
-- Safe to run after supabase/schema.sql on an existing project.

alter table readers
  add column if not exists current_streak int default 0,
  add column if not exists longest_streak int default 0,
  add column if not exists last_active_date date;

create table if not exists pinned_modules (
  reader_id uuid references readers(id) on delete cascade not null,
  module_id uuid references modules(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (reader_id, module_id)
);

-- One row per (reader, pdf, day) — minutes accumulate as the reader reads,
-- so "Weekly Reading" can chart real activity instead of a fake number.
create table if not exists reading_sessions (
  id uuid primary key default uuid_generate_v4(),
  reader_id uuid references readers(id) on delete cascade not null,
  pdf_id uuid references pdfs(id) on delete cascade not null,
  session_date date default current_date not null,
  minutes numeric default 0,
  updated_at timestamptz default now(),
  unique (reader_id, pdf_id, session_date)
);

create index if not exists idx_pinned_reader on pinned_modules(reader_id);
create index if not exists idx_sessions_reader_date on reading_sessions(reader_id, session_date);

alter table pinned_modules enable row level security;
alter table reading_sessions enable row level security;
-- Both are reader-owned, server-filtered via the service role client — same
-- model as bookmarks/notes/reading_progress in schema.sql.

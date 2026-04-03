-- ============================================
-- Didion — Supabase Database Setup
-- Run this in the Supabase SQL Editor
-- ============================================

-- 1. Create the books table
create table public.books (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  author text not null,
  rating integer not null check (rating >= 1 and rating <= 10),
  notes text default '',
  created_at timestamptz default now() not null
);

-- 2. Create index for fast user lookups
create index idx_books_user_id on public.books(user_id);

-- 3. Enable Row Level Security
alter table public.books enable row level security;

-- 4. RLS Policies: users can only access their own books
create policy "Users can view their own books"
  on public.books for select
  using (auth.uid() = user_id);

create policy "Users can insert their own books"
  on public.books for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own books"
  on public.books for update
  using (auth.uid() = user_id);

create policy "Users can delete their own books"
  on public.books for delete
  using (auth.uid() = user_id);

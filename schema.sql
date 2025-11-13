-- Supabase schema for booking without login
-- Tables: customers, booked_slots, upcoming_appointments
-- Overlap protection via exclusion constraint

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- Customers captured at booking time
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  first_name text,
  last_name text,
  email text not null,
  phone text,
  created_at timestamptz not null default now(),
  unique (email)
);

-- Time slots that are taken (held/confirmed). Delete row to free slot.
create table if not exists public.booked_slots (
  id uuid primary key default gen_random_uuid(),
  start_at timestamptz not null,
  end_at timestamptz not null,
  ori_code text,
  status text not null default 'confirmed', -- 'held' | 'confirmed'
  created_at timestamptz not null default now(),
  constraint start_before_end check (end_at > start_at)
);

-- Prevent overlapping bookings for any active slot
do $$ begin
  alter table public.booked_slots
    add constraint booked_slots_no_overlap
    exclude using gist (
      tstzrange(start_at, end_at, '[)') with &&
    );
exception when duplicate_object then null; end $$;

create index if not exists booked_slots_start_end_idx
  on public.booked_slots (start_at, end_at);

-- Appointments linked to a slot and a customer
create table if not exists public.upcoming_appointments (
  id uuid primary key default gen_random_uuid(),
  booked_slot_id uuid not null references public.booked_slots(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  service_name text,
  ori_code text,
  payment_done boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- Administrative users maintained by the app (not Supabase auth users)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  role text not null default 'staff', -- 'admin' | 'staff'
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists app_users_email_idx on public.app_users (email);
create index if not exists upcoming_appointments_customer_idx on public.upcoming_appointments (customer_id);
create index if not exists upcoming_appointments_slot_idx on public.upcoming_appointments (booked_slot_id);

-- Convenience view for upcoming appointments with customer and slot details
create or replace view public.v_upcoming_appointments as
select
  ua.id as appointment_id,
  ua.created_at as appointment_created_at,
  ua.service_name,
  ua.ori_code,
  ua.payment_done,
  ua.notes,
  bs.id as booked_slot_id,
  bs.start_at,
  bs.end_at,
  bs.status as slot_status,
  c.id as customer_id,
  c.first_name,
  c.last_name,
  c.email,
  c.phone,
  c.created_at as customer_created_at
from public.upcoming_appointments ua
join public.booked_slots bs on bs.id = ua.booked_slot_id
join public.customers c on c.id = ua.customer_id;

-- Enable RLS
alter table public.customers enable row level security;
alter table public.booked_slots enable row level security;
alter table public.upcoming_appointments enable row level security;
alter table public.app_users enable row level security;

-- Allow anonymous clients to read taken slots for availability UI
do $$ begin
  create policy "anon can read booked slots" on public.booked_slots
    for select to anon using (true);
exception when duplicate_object then null; end $$;

-- No anon policies for customers/upcoming_appointments (server uses service role key)
-- No anon policies for app_users either; server will use service role key



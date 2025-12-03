-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users Table (extends Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique,
  role text check (role in ('admin', 'operator', 'viewer')) default 'viewer',
  qr_code text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Meters Table
create table public.meters (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  type text check (type in ('electricity', 'water', 'gas', 'temperature')) not null,
  status text check (status in ('active', 'warning', 'critical', 'offline')) default 'active',
  location text,
  coordinates jsonb, -- { lat: number, lng: number }
  unit text,
  min_threshold numeric,
  max_threshold numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Readings Table (Time-series data)
create table public.readings (
  id uuid default uuid_generate_v4() primary key,
  meter_id uuid references public.meters(id) on delete cascade not null,
  value numeric not null,
  image_url text,
  confidence numeric,
  verified boolean default false,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Alerts Table
create table public.alerts (
  id uuid default uuid_generate_v4() primary key,
  meter_id uuid references public.meters(id) on delete cascade not null,
  severity text check (severity in ('info', 'warning', 'critical')) not null,
  message text not null,
  acknowledged boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.meters enable row level security;
alter table public.readings enable row level security;
alter table public.alerts enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Meters policies
create policy "Meters are viewable by everyone" on public.meters
  for select using (true);

create policy "Only operators and admins can insert meters" on public.meters
  for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'operator')
    )
  );

create policy "Only operators and admins can update meters" on public.meters
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'operator')
    )
  );

create policy "Only admins can delete meters" on public.meters
  for delete using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Readings policies
create policy "Readings are viewable by everyone" on public.readings
  for select using (true);

create policy "Service role can insert readings" on public.readings
  for insert with check (true); -- In production, restrict to service role key

-- Alerts policies
create policy "Alerts are viewable by everyone" on public.alerts
  for select using (true);

create policy "Operators and admins can acknowledge alerts" on public.alerts
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'operator')
    )
  );

-- عيادة سمايل كير — جداول الحجوزات والإدارة على Supabase
-- شغّل الملف ده مرة واحدة من SQL Editor في مشروع Supabase (bnzmqkizjbykkrrhldpz).
-- آمن إنك تشغله أكتر من مرة: كل أمر فيه if not exists أو drop policy before create.
-- مبيلمسش جداول المطعم (menu_items / orders / reservations) خالص.

create extension if not exists pgcrypto;

-- ============ إدارة العيادة ============
-- أي إيميل هنا بيشوف كل الحجوزات ويغيّر حالتها.
create table if not exists public.clinic_admins (
    email    text primary key,
    added_at timestamptz not null default now()
);

-- ============ الحجوزات ============
create table if not exists public.clinic_bookings (
    id           uuid primary key default gen_random_uuid(),
    user_id      uuid not null references auth.users(id) on delete cascade,
    patient_name text not null,
    phone        text not null,
    service_key  text not null,
    service_name text not null,
    price        text,
    day_label    text not null,
    booking_date date,
    slot         text not null,
    note         text,
    status       text not null default 'new' check (status in ('new', 'confirmed', 'done', 'cancelled')),
    created_at   timestamptz not null default now()
);

create index if not exists clinic_bookings_user_idx on public.clinic_bookings (user_id, created_at desc);
create index if not exists clinic_bookings_created_idx on public.clinic_bookings (created_at desc);

alter table public.clinic_bookings enable row level security;
alter table public.clinic_admins   enable row level security;

-- هل الحساب الحالي من إدارة العيادة؟
create or replace function public.clinic_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from public.clinic_admins a
        where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

-- المريض بيكتب حجزه هو بس
drop policy if exists "clinic bookings insert own" on public.clinic_bookings;
create policy "clinic bookings insert own" on public.clinic_bookings
    for insert to authenticated
    with check (user_id = auth.uid());

-- المريض بيقرا حجزه، والإدارة بتقرا الكل
drop policy if exists "clinic bookings read" on public.clinic_bookings;
create policy "clinic bookings read" on public.clinic_bookings
    for select to authenticated
    using (user_id = auth.uid() or public.clinic_is_admin());

-- تغيير الحالة للإدارة بس
drop policy if exists "clinic bookings update admin" on public.clinic_bookings;
create policy "clinic bookings update admin" on public.clinic_bookings
    for update to authenticated
    using (public.clinic_is_admin())
    with check (public.clinic_is_admin());

-- المريض يلغي حجزه، والإدارة تمسح أي حجز
drop policy if exists "clinic bookings delete" on public.clinic_bookings;
create policy "clinic bookings delete" on public.clinic_bookings
    for delete to authenticated
    using (user_id = auth.uid() or public.clinic_is_admin());

-- جدول الإدارة يتقري للإدارة بس (الإضافة بتتم من هنا، من SQL Editor)
drop policy if exists "clinic admins read" on public.clinic_admins;
create policy "clinic admins read" on public.clinic_admins
    for select to authenticated
    using (public.clinic_is_admin());

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.clinic_bookings to authenticated;
grant select on public.clinic_admins to authenticated;

-- إيميلات الإدارة
insert into public.clinic_admins (email) values
    ('22joework@gmail.com'),
    ('youssef@joe.com')
on conflict (email) do nothing;

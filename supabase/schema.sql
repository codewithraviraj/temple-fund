create extension if not exists pgcrypto;

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  amount_rupees numeric(12, 2) not null check (amount_rupees > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  donor_name text not null,
  donor_email text not null,
  donor_phone text,
  public_opt_in boolean not null default false,
  public_display_name text,
  donation_type text not null check (donation_type in ('money', 'materials')),
  item_summary text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded')),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  donor_email_sent boolean not null default false,
  admin_email_sent boolean not null default false,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz,
  eighty_g_requested boolean not null default false,
  eighty_g_address text,
  eighty_g_pan text,
  eighty_g_consent_at timestamptz,
  eighty_g_receipt_status text
    check (eighty_g_receipt_status in ('pending', 'issued', 'cancelled')),
  eighty_g_receipt_number text,
  eighty_g_receipt_pdf_path text,
  eighty_g_receipt_issued_at timestamptz,
  check (
    (public_opt_in and public_display_name is not null)
    or (not public_opt_in and public_display_name is null)
  )
);

create index if not exists donations_paid_at_idx
  on public.donations (paid_at desc)
  where status = 'paid';

create unique index if not exists donations_eighty_g_receipt_number_uidx
  on public.donations (eighty_g_receipt_number)
  where eighty_g_receipt_number is not null;

alter table public.donations enable row level security;
revoke all on public.donations from anon, authenticated;
grant select, insert, update on public.donations to service_role;

create or replace view public.donation_totals
with (security_invoker = true)
as
select
  coalesce(sum(amount_rupees), 0)::numeric(14, 2) as total_amount_rupees,
  count(*)::bigint as donor_count
from public.donations
where status = 'paid';

revoke all on public.donation_totals from anon, authenticated;
grant select on public.donation_totals to service_role;

create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

alter table public.razorpay_webhook_events enable row level security;
revoke all on public.razorpay_webhook_events from anon, authenticated;
grant select, insert, update on public.razorpay_webhook_events to service_role;

create sequence if not exists public.eighty_g_receipt_sequence;

create or replace function public.next_eighty_g_receipt_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'ON/MKBBMPCT/2026-27/' ||
         lpad(nextval('public.eighty_g_receipt_sequence')::text, 6, '0');
$$;

revoke all on function public.next_eighty_g_receipt_number() from anon, authenticated;
grant execute on function public.next_eighty_g_receipt_number() to service_role;

insert into storage.buckets (id, name, public)
values ('80g-receipts', '80g-receipts', false)
on conflict (id) do update set public = false;

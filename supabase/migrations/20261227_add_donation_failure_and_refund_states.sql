begin;

alter table public.donations
  drop constraint if exists donations_status_check;

alter table public.donations
  add constraint donations_status_check
  check (status in ('pending', 'paid', 'failed', 'refunded'));

alter table public.donations
  add column if not exists refunded_at timestamptz;

create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

alter table public.razorpay_webhook_events enable row level security;
revoke all on public.razorpay_webhook_events from anon, authenticated;
grant select, insert, update on public.razorpay_webhook_events to service_role;

commit;

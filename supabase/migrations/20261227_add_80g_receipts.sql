begin;

alter table public.donations
  add column if not exists eighty_g_requested boolean not null default false,
  add column if not exists eighty_g_address text,
  add column if not exists eighty_g_pan text,
  add column if not exists eighty_g_consent_at timestamptz,
  add column if not exists eighty_g_receipt_status text
    check (eighty_g_receipt_status in ('pending', 'issued', 'cancelled')),
  add column if not exists eighty_g_receipt_number text,
  add column if not exists eighty_g_receipt_pdf_path text,
  add column if not exists eighty_g_receipt_issued_at timestamptz;

create unique index if not exists donations_eighty_g_receipt_number_uidx
  on public.donations (eighty_g_receipt_number)
  where eighty_g_receipt_number is not null;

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

commit;

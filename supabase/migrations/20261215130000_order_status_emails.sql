-- ===========================================================================
-- Order status emails: one row per email sent to the customer after the confirmation.
--
-- The primary key is the guarantee that a status is mailed once per order, also when the status is
-- switched back and forth or the webhook is delivered twice. The storefront adds the row before sending
-- and removes it when sending fails (app/api/webhooks/order-status).
-- ===========================================================================

create table public.order_status_emails (
  order_id  uuid not null references public.orders (id) on delete cascade,
  status    public.order_status not null,
  sent_at   timestamptz not null default now(),
  primary key (order_id, status)
);

-- RLS on with no policies: only the service role (server) can touch it.
alter table public.order_status_emails enable row level security;
revoke all on public.order_status_emails from anon, authenticated;
grant select, insert, delete on public.order_status_emails to service_role;

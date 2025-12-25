create table if not exists notification_log (
  id uuid primary key default uuid_generate_v4(),
  shipment_id uuid references shipments(id),
  template_name text,
  status text,
  sent_to text,
  created_at timestamptz default now()
);
alter table notification_log enable row level security;
create policy "Allow all authenticated" on notification_log for all using (auth.role() = 'authenticated');

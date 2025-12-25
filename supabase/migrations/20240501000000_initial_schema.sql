-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ROLES
create type app_role as enum ('admin', 'warehouse', 'support');

-- PROFILES (Users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  role app_role not null default 'warehouse',
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- ORDERS
create table orders (
  id uuid primary key default uuid_generate_v4(),
  external_id text, -- From external OMS
  customer_name text not null,
  phone text not null,
  wilaya text,
  commune text,
  address text,
  product_name text,
  sku text,
  qty int default 1,
  price decimal(10,2),
  cod_amount decimal(10,2), -- Amount to collect
  created_at timestamptz default now()
);
alter table orders enable row level security;

-- SHIPMENTS
-- Normalized statuses for internal logic
create type shipment_status as enum (
  'CREATED', 'PRINTED', 'PICKED', 'PACKED', 
  'HANDED_OVER', -- Dispatch
  'IN_TRANSIT', 'AT_CENTER', 'OUT_FOR_DELIVERY',
  'DELIVERED', 
  'DELIVERY_FAILED', 'STOPDESK', 'WAITING_CUSTOMER',
  'RETURNING', 'RETURNED_TO_SELLER',
  'RETURN_RECEIVED_OK', 'RETURN_RECEIVED_DAMAGED'
);

create table shipments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id),
  carrier text not null default 'YALIDINE',
  tracking_code text unique not null,
  label_url text,
  
  -- Tracking State
  status shipment_status default 'CREATED',
  normalized_status shipment_status default 'CREATED', -- Mirror of status, but can differ if we want granular vs funnel
  
  -- Carrier info
  last_carrier_status text, -- Raw status from Yali
  last_carrier_event_at timestamptz,
  center_name text, -- Last location
  
  -- Flags
  is_stopdesk boolean default false,
  stopdesk_id text,
  
  -- Internal Meta
  pack_batch_id uuid, -- Link to pack batch
  dispatch_batch_id uuid, -- Link to dispatch manifest
  return_batch_id uuid, -- Link to return manifest
  
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table shipments enable row level security;
create index idx_shipments_tracking on shipments(tracking_code);
create index idx_shipments_status on shipments(status);

-- CARRIER EVENT LOG (Append Only)
create table carrier_events_raw (
  id uuid primary key default uuid_generate_v4(),
  tracking_code text not null,
  carrier text not null default 'YALIDINE',
  raw_status text not null,
  reason text,
  date_status timestamptz,
  center text,
  full_payload jsonb,
  dedupe_key text unique, -- tracking + status + date + etc
  created_at timestamptz default now()
);
alter table carrier_events_raw enable row level security;

-- INVENTORY LEDGER
create type movement_type as enum ('STOCK_IN', 'STOCK_OUT', 'RETURN_OK', 'RETURN_DAMAGED', 'ADJUSTMENT');

create table inventory_movements (
  id uuid primary key default uuid_generate_v4(),
  sku text not null,
  qty_change int not null, -- + for in, - for out
  type movement_type not null,
  reference_id uuid, -- shipment_id or order_id
  description text,
  operator_id uuid references profiles(id),
  created_at timestamptz default now()
);
alter table inventory_movements enable row level security;

-- VIEW: Inventory Levels
create view view_inventory_stock as
select sku, sum(qty_change) as on_hand
from inventory_movements
group by sku;

-- BATCHES (Manifests)
create table pack_batches (
  id uuid primary key default uuid_generate_v4(),
  batch_number serial,
  operator_id uuid references profiles(id),
  status text default 'OPEN' check (status in ('OPEN', 'CLOSED')),
  created_at timestamptz default now()
);

create table dispatch_batches (
  id uuid primary key default uuid_generate_v4(),
  manifest_url text,
  operator_id uuid references profiles(id),
  carrier text default 'YALIDINE',
  created_at timestamptz default now()
);

create table return_batches (
  id uuid primary key default uuid_generate_v4(),
  manifest_url text,
  operator_id uuid references profiles(id),
  status text default 'OPEN',
  created_at timestamptz default now()
);

alter table pack_batches enable row level security;
alter table dispatch_batches enable row level security;
alter table return_batches enable row level security;

-- TICKETS (Exceptions)
create type ticket_status as enum ('OPEN', 'CONTACTING', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED_RETURN', 'CANCELLED');
create type ticket_reason as enum ('UNREACHABLE', 'ADDRESS_ISSUE', 'REFUSED', 'NO_CASH', 'POSTPONED', 'DAMAGED', 'OTHER');

create table tickets (
  id uuid primary key default uuid_generate_v4(),
  shipment_id uuid references shipments(id) not null,
  status ticket_status default 'OPEN',
  reason ticket_reason default 'OTHER',
  notes text,
  assigned_to uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table tickets enable row level security;

create table ticket_actions (
  id uuid primary key default uuid_generate_v4(),
  ticket_id uuid references tickets(id) not null,
  action_type text, -- 'CALL', 'WHATSAPP', 'NOTE', 'STATUS_CHANGE'
  details text,
  performed_by uuid references profiles(id),
  created_at timestamptz default now()
);
alter table ticket_actions enable row level security;

-- JOBS (Background reliability)
create table jobs (
  id uuid primary key default uuid_generate_v4(),
  type text not null, -- 'SYNC_TRACKING', 'SEND_NOTIFICATION'
  payload jsonb,
  status text default 'PENDING' check (status in ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED')),
  attempts int default 0,
  max_attempts int default 3,
  last_error text,
  run_at timestamptz default now(),
  idempotency_key text unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table jobs enable row level security;

-- RLS POLICIES (Simple "allow all authenticated" for MVP internal tool)
-- In production, replace with specific role checks.
create policy "Allow all authenticated" on orders for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on shipments for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on carrier_events_raw for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on inventory_movements for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on pack_batches for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on dispatch_batches for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on return_batches for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on tickets for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on ticket_actions for all using (auth.role() = 'authenticated');
create policy "Allow all authenticated" on jobs for all using (auth.role() = 'authenticated');

-- FUNCTIONS
-- Auto-update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

create trigger update_shipments_modtime before update on shipments for each row execute procedure update_updated_at_column();
create trigger update_tickets_modtime before update on tickets for each row execute procedure update_updated_at_column();
create trigger update_jobs_modtime before update on jobs for each row execute procedure update_updated_at_column();

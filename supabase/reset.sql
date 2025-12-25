-- DANGER: THIS SCRIPT DROPS ALL TABLES AND DATA
-- Run this in the Supabase SQL Editor to wipe the database clean before running migrations.

-- 1. Drop Tables (Cascade to remove dependencies)
drop table if exists notification_log cascade;
drop table if exists jobs cascade;
drop table if exists ticket_actions cascade;
drop table if exists tickets cascade;
drop table if exists return_batches cascade;
drop table if exists dispatch_batches cascade;
drop table if exists pack_batches cascade;
drop table if exists inventory_movements cascade;
drop table if exists carrier_events_raw cascade;
drop table if exists shipments cascade;
drop table if exists orders cascade;
drop table if exists profiles cascade;

-- 2. Drop Types
drop type if exists app_role cascade;
drop type if exists shipment_status cascade;
drop type if exists movement_type cascade;
drop type if exists ticket_status cascade;
drop type if exists ticket_reason cascade;

-- 3. Drop Extensions (Optional, usually keep UUID)
-- drop extension if exists "uuid-ossp";

-- 4. Drop Functions
drop function if exists update_updated_at_column cascade;

-- 5. Drop Views
drop view if exists view_inventory_stock cascade;

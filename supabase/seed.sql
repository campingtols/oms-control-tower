-- Dummy Data

-- Profiles (Auth user matching needed, but we can insert if we disable RLS or use service key)
-- Assuming we just insert Orders for demo

insert into orders (customer_name, phone, wilaya, commune, product_name, sku, qty, cod_amount) values
('Ahmed Client', '0555001122', 'Alger', 'Kouba', 'Super Gadget X', 'SKU-001', 1, 5000),
('Fatima Client', '0666001122', 'Oran', 'Es Senia', 'Super Gadget Y', 'SKU-002', 2, 8000),
('Karim Client', '0777001122', 'Setif', 'El Eulma', 'Mega Pack', 'SKU-003', 1, 12000);

-- Shipments
-- 1. Created (Ahmed)
insert into shipments (order_id, tracking_code, status, normalized_status)
select id, 'YAL-001', 'CREATED', 'CREATED' from orders where sku = 'SKU-001';

-- 2. Packed (Fatima) - Ready for dispatch
insert into shipments (order_id, tracking_code, status, normalized_status)
select id, 'YAL-002', 'PACKED', 'PACKED' from orders where sku = 'SKU-002';

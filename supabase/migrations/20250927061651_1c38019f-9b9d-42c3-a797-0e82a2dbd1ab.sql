-- Clean up test business data
-- Delete business members first (foreign key dependency)
DELETE FROM business_members WHERE business_id = '35862875-6eba-4e4f-b109-7d3381054530';

-- Delete provider opening hours
DELETE FROM provider_opening_hours WHERE business_id = '35862875-6eba-4e4f-b109-7d3381054530';

-- Delete service categories
DELETE FROM service_categories WHERE business_id = '35862875-6eba-4e4f-b109-7d3381054530';

-- Delete the business
DELETE FROM businesses WHERE id = '35862875-6eba-4e4f-b109-7d3381054530';

-- Note: The auth user (7aee062c-5a08-458c-8f4e-77b969aec422) will need to be deleted 
-- manually from the Supabase Auth dashboard if needed
-- Delete all related data for the uktest business
DELETE FROM services WHERE business_id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';
DELETE FROM service_categories WHERE business_id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';
DELETE FROM provider_opening_hours WHERE business_id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';
DELETE FROM onboarding_status WHERE business_id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';
DELETE FROM business_members WHERE business_id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';
DELETE FROM businesses WHERE id = '7a88fed7-787d-41db-9129-c5e3fa37f4a8';

-- Delete all related data for harrywills1234567@gmail.com
-- Business ID: cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4
-- User ID: 3b7f219e-52f8-42b4-af24-5f0cfd1dd6e4

DELETE FROM verification_attempts WHERE email = 'harrywills1234567@gmail.com';
DELETE FROM business_stripe WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM business_images WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM provider_opening_hours WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM provider_time_off WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM services WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM service_categories WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM addons WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM pricing_rules WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM shoutouts WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM reviews WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM notifications WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM email_notifications WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM activity_log WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM appointment_addons WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4');
DELETE FROM appointment_changes WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4');
DELETE FROM payments WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM appointments WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM booking_sessions WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM shop_member_permissions WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM shop_members WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM slider_config WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM business_members WHERE business_id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM business_members WHERE user_id = '3b7f219e-52f8-42b4-af24-5f0cfd1dd6e4';
DELETE FROM businesses WHERE id = 'cd3f0c8b-b7c0-40c0-b34b-d278f2988dc4';
DELETE FROM auth.users WHERE id = '3b7f219e-52f8-42b4-af24-5f0cfd1dd6e4';

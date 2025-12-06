
-- Delete all related data for harrywills1234567@gmail.com
-- Business ID: aba2fed4-a887-411b-80ba-19e24ef018f7
-- User ID: abdf98b7-a491-49e5-8183-e9230cf320b9

DELETE FROM verification_attempts WHERE email = 'harrywills1234567@gmail.com';
DELETE FROM business_stripe WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM business_images WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM provider_opening_hours WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM provider_time_off WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM services WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM service_categories WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM addons WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM pricing_rules WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM shoutouts WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM reviews WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM notifications WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM email_notifications WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM activity_log WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM appointment_addons WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7');
DELETE FROM appointment_changes WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7');
DELETE FROM payments WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM appointments WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM booking_sessions WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM shop_member_permissions WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM shop_members WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM slider_config WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM business_members WHERE business_id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM business_members WHERE user_id = 'abdf98b7-a491-49e5-8183-e9230cf320b9';
DELETE FROM businesses WHERE id = 'aba2fed4-a887-411b-80ba-19e24ef018f7';
DELETE FROM auth.users WHERE id = 'abdf98b7-a491-49e5-8183-e9230cf320b9';

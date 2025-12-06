
-- Delete all related data for user harrywills1234567@gmail.com
-- Business ID: ed9e9bdd-5cc3-46db-80af-ee774ecb5a24
-- User ID: 6133b295-5651-4824-b532-204416ca9ef7

-- Delete verification attempts
DELETE FROM verification_attempts WHERE email = 'harrywills1234567@gmail.com';

-- Delete business-related data
DELETE FROM business_stripe WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM business_images WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM provider_opening_hours WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM provider_time_off WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM services WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM service_categories WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM addons WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM pricing_rules WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM shoutouts WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM reviews WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM notifications WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM email_notifications WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM activity_log WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';

-- Delete appointments and related
DELETE FROM appointment_addons WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24');
DELETE FROM appointment_changes WHERE appointment_id IN (SELECT id FROM appointments WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24');
DELETE FROM payments WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM appointments WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM booking_sessions WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';

-- Delete shop-related data if any
DELETE FROM shop_member_permissions WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM shop_members WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM slider_config WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';

-- Delete business members
DELETE FROM business_members WHERE business_id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';
DELETE FROM business_members WHERE user_id = '6133b295-5651-4824-b532-204416ca9ef7';

-- Delete the business
DELETE FROM businesses WHERE id = 'ed9e9bdd-5cc3-46db-80af-ee774ecb5a24';

-- Finally delete the auth user
DELETE FROM auth.users WHERE id = '6133b295-5651-4824-b532-204416ca9ef7';

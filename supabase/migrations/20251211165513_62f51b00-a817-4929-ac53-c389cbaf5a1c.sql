UPDATE businesses 
SET subscription_plan = 'premium_monthly', 
    subscription_status = 'active',
    updated_at = now()
WHERE id = '1f339e35-4445-4363-8cd6-b4e7d15f1b67';
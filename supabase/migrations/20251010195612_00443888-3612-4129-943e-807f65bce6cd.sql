-- Add unique constraint so a business can only be in one shop at a time
-- First, clean up any existing duplicates by keeping only the most recent
DELETE FROM shop_members a
USING shop_members b
WHERE a.business_id = b.business_id
AND a.requested_at < b.requested_at;

-- Add unique constraint on business_id to ensure one shop per business
ALTER TABLE shop_members 
ADD CONSTRAINT shop_members_business_id_unique 
UNIQUE (business_id);
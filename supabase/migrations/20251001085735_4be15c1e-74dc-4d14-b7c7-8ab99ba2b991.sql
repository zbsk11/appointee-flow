-- Change deposit from percentage to fixed amount
ALTER TABLE public.businesses 
DROP COLUMN IF EXISTS deposit_percent;

ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS deposit_amount numeric DEFAULT 10 CHECK (deposit_amount >= 10);

COMMENT ON COLUMN public.businesses.deposit_amount IS 'Fixed deposit amount in GBP (minimum £10)';

-- Update payment_method check constraint
ALTER TABLE public.businesses 
DROP CONSTRAINT IF EXISTS businesses_payment_method_check;

ALTER TABLE public.businesses 
ADD CONSTRAINT businesses_payment_method_check 
CHECK (payment_method IN ('pay_at_venue', 'deposit', 'full_payment'));

-- Remove old deposit percent constraint
ALTER TABLE public.businesses 
DROP CONSTRAINT IF EXISTS businesses_deposit_percent_check;
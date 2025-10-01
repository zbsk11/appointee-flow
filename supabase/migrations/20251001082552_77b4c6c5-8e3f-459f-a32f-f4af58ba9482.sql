-- Add payment method field to businesses table
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'pay_at_venue' CHECK (payment_method IN ('pay_at_venue', 'deposit', 'full_payment'));

COMMENT ON COLUMN public.businesses.payment_method IS 'Payment method: pay_at_venue, deposit (requires Stripe), or full_payment (requires Stripe)';

-- Update deposit_percent to have a minimum of 10 when deposits are enabled
ALTER TABLE public.businesses 
DROP CONSTRAINT IF EXISTS businesses_deposit_percent_check;

ALTER TABLE public.businesses 
ADD CONSTRAINT businesses_deposit_percent_check 
CHECK (
  (deposit_required = false) OR 
  (deposit_required = true AND deposit_percent >= 10 AND deposit_percent <= 100)
);
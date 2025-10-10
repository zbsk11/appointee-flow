-- Allow business members to delete their Stripe connection
CREATE POLICY "members delete stripe info"
ON public.business_stripe
FOR DELETE
USING (is_business_member(business_id));
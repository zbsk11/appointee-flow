-- Create shoutouts table
CREATE TABLE IF NOT EXISTS public.shoutouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  display_duration_seconds INTEGER NOT NULL DEFAULT 10 CHECK (display_duration_seconds >= 5 AND display_duration_seconds <= 15),
  show_replay_button BOOLEAN NOT NULL DEFAULT true,
  auto_open_every_visit BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.shoutouts ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read active shoutouts for any business
CREATE POLICY "Anyone can view shoutouts"
  ON public.shoutouts
  FOR SELECT
  USING (true);

-- Policy: Business members can manage their own shoutouts
CREATE POLICY "Business members can insert their shoutouts"
  ON public.shoutouts
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.business_members
      WHERE business_id = shoutouts.business_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Business members can update their shoutouts"
  ON public.shoutouts
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.business_members
      WHERE business_id = shoutouts.business_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Business members can delete their shoutouts"
  ON public.shoutouts
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.business_members
      WHERE business_id = shoutouts.business_id
      AND user_id = auth.uid()
    )
  );

-- Add trigger for updated_at
CREATE TRIGGER update_shoutouts_updated_at
  BEFORE UPDATE ON public.shoutouts
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_set_updated_at();

-- Create index for faster queries
CREATE INDEX idx_shoutouts_business_enabled ON public.shoutouts(business_id, enabled);
CREATE INDEX idx_shoutouts_active_window ON public.shoutouts(business_id, start_time, end_time) WHERE enabled = true;

-- Function to ensure only one enabled shoutout per business at overlapping times
CREATE OR REPLACE FUNCTION check_shoutout_overlap()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.enabled = true THEN
    IF EXISTS (
      SELECT 1 FROM public.shoutouts
      WHERE business_id = NEW.business_id
        AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
        AND enabled = true
        AND (
          (NEW.start_time, NEW.end_time) OVERLAPS (start_time, end_time)
        )
    ) THEN
      RAISE EXCEPTION 'Cannot enable shoutout: another shoutout is already enabled for this business during this time period';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_shoutout_overlap
  BEFORE INSERT OR UPDATE ON public.shoutouts
  FOR EACH ROW
  EXECUTE FUNCTION check_shoutout_overlap();
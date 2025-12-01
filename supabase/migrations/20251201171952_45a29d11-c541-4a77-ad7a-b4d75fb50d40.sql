CREATE TABLE public.booking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  selected_datetime TIMESTAMPTZ NOT NULL,
  session_token UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '15 minutes'),
  UNIQUE(session_token)
);

CREATE INDEX idx_booking_sessions_business_datetime ON public.booking_sessions(business_id, selected_datetime) WHERE completed_at IS NULL;

CREATE INDEX idx_booking_sessions_expires ON public.booking_sessions(expires_at) WHERE completed_at IS NULL;

ALTER TABLE public.booking_sessions ENABLE ROW LEVEL SECURITY;
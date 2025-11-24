-- Create support tickets table
CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_type text NOT NULL CHECK (user_type IN ('customer', 'professional')),
  contact_reason text NOT NULL,
  specific_reason text NOT NULL,
  email text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_to uuid REFERENCES auth.users(id),
  resolved_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create support ticket attachments table
CREATE TABLE public.support_ticket_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_attachments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for support_tickets
CREATE POLICY "Anyone can create support tickets"
  ON public.support_tickets
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Platform admins view all tickets"
  ON public.support_tickets
  FOR SELECT
  USING (is_platform_admin());

CREATE POLICY "Platform admins update tickets"
  ON public.support_tickets
  FOR UPDATE
  USING (is_platform_admin())
  WITH CHECK (is_platform_admin());

-- RLS Policies for support_ticket_attachments
CREATE POLICY "Anyone can create attachments"
  ON public.support_ticket_attachments
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Platform admins view all attachments"
  ON public.support_ticket_attachments
  FOR SELECT
  USING (is_platform_admin());

-- Create storage bucket for support ticket attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('support-attachments', 'support-attachments', false);

-- Storage policies for support attachments
CREATE POLICY "Anyone can upload support attachments"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'support-attachments');

CREATE POLICY "Platform admins can view support attachments"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'support-attachments' AND is_platform_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_support_tickets_updated_at
  BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_set_updated_at();
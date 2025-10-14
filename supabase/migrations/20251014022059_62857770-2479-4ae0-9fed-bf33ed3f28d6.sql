-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  metadata jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policies for notifications - users can read their own notifications
CREATE POLICY "Users can read own notifications"
  ON public.notifications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = notifications.business_id
        AND bm.user_id = auth.uid()
    )
  );

-- Allow users to update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
  ON public.notifications
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.business_id = notifications.business_id
        AND bm.user_id = auth.uid()
    )
  );

-- Add index for faster queries
CREATE INDEX idx_notifications_business_user ON public.notifications(business_id, user_id, read);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- Add 3 additional shop image columns
ALTER TABLE public.shops
  ADD COLUMN IF NOT EXISTS image_1_path text,
  ADD COLUMN IF NOT EXISTS image_2_path text,
  ADD COLUMN IF NOT EXISTS image_3_path text;

-- Function to create notification
CREATE OR REPLACE FUNCTION public.create_notification(
  p_business_id uuid,
  p_type text,
  p_title text,
  p_message text,
  p_metadata jsonb DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_notification_id uuid;
  v_user_id uuid;
BEGIN
  -- Get all users who are members of this business
  FOR v_user_id IN
    SELECT user_id FROM public.business_members
    WHERE business_id = p_business_id
  LOOP
    INSERT INTO public.notifications (
      user_id,
      business_id,
      type,
      title,
      message,
      metadata
    ) VALUES (
      v_user_id,
      p_business_id,
      p_type,
      p_title,
      p_message,
      p_metadata
    )
    RETURNING id INTO v_notification_id;
  END LOOP;
  
  RETURN v_notification_id;
END;
$$;

-- Trigger to notify shop owner when invite is accepted
CREATE OR REPLACE FUNCTION public.notify_shop_invite_accepted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_name text;
  v_business_name text;
  v_owner_business_id uuid;
BEGIN
  -- Only notify on status change from pending to approved
  IF OLD.status = 'pending' AND NEW.status = 'approved' THEN
    -- Get shop name and owner business id
    SELECT name, owner_business_id INTO v_shop_name, v_owner_business_id
    FROM public.shops
    WHERE id = NEW.shop_id;
    
    -- Get business name
    SELECT name INTO v_business_name
    FROM public.businesses
    WHERE id = NEW.business_id;
    
    -- Create notification for shop owner
    PERFORM public.create_notification(
      v_owner_business_id,
      'shop_invite_accepted',
      'Shop Invite Accepted',
      v_business_name || ' has accepted your invitation to join ' || v_shop_name,
      jsonb_build_object(
        'shop_id', NEW.shop_id,
        'business_id', NEW.business_id,
        'shop_name', v_shop_name,
        'business_name', v_business_name
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_shop_invite_accepted
  AFTER UPDATE ON public.shop_members
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_shop_invite_accepted();

-- Trigger to notify member when permissions change
CREATE OR REPLACE FUNCTION public.notify_permission_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_name text;
BEGIN
  -- Only notify if permissions actually changed
  IF (OLD.can_edit_details IS DISTINCT FROM NEW.can_edit_details) OR
     (OLD.can_edit_images IS DISTINCT FROM NEW.can_edit_images) OR
     (OLD.can_edit_logo IS DISTINCT FROM NEW.can_edit_logo) THEN
    
    -- Get shop name
    SELECT name INTO v_shop_name
    FROM public.shops
    WHERE id = NEW.shop_id;
    
    -- Create notification for the member
    PERFORM public.create_notification(
      NEW.business_id,
      'permission_changed',
      'Shop Permissions Updated',
      'Your permissions for ' || v_shop_name || ' have been updated',
      jsonb_build_object(
        'shop_id', NEW.shop_id,
        'shop_name', v_shop_name,
        'can_edit_details', NEW.can_edit_details,
        'can_edit_images', NEW.can_edit_images,
        'can_edit_logo', NEW.can_edit_logo
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_permission_change
  AFTER UPDATE ON public.shop_member_permissions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_permission_change();
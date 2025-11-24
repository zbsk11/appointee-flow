-- Update the slider_type check constraint to allow 'custom' type
ALTER TABLE public.slider_config DROP CONSTRAINT slider_config_slider_type_check;

ALTER TABLE public.slider_config 
ADD CONSTRAINT slider_config_slider_type_check 
CHECK (slider_type IN ('recommended', 'popular', 'near_you', 'custom'));
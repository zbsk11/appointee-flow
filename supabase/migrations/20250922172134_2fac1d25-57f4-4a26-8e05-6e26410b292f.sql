-- Create service categories for Mr Z Fades business
-- First, let's add categories to the existing business
INSERT INTO public.service_categories (business_id, name) 
SELECT 
  b.id as business_id,
  category_name
FROM public.businesses b
CROSS JOIN (
  VALUES 
    ('Hair'),
    ('Beard'), 
    ('Hair & Beard'),
    ('Colour'),
    ('Hair Removal'),
    ('Style')
) AS categories(category_name)
WHERE b.name ILIKE '%mr z%' OR b.name ILIKE '%fade%';

-- Update existing services to be assigned to appropriate categories
-- Let's add more services for Mr Z Fades to make the categories more populated
INSERT INTO public.services (business_id, name, description, duration_min, price, category_id, active)
SELECT 
  b.id as business_id,
  service_data.name,
  service_data.description,
  service_data.duration_min,
  service_data.price,
  sc.id as category_id,
  true as active
FROM public.businesses b
CROSS JOIN (
  VALUES 
    -- Hair services
    ('Director''s Cut', 'Premium haircut with consultation', 30, 42.00, 'Hair'),
    ('Skin Fade', 'Professional skin fade cut', 35, 45.00, 'Hair'),
    ('Buzz Cut', 'Clean clipper-only cut', 20, 30.00, 'Hair'),
    ('Scissor Cut', 'Traditional scissor cut and style', 40, 48.00, 'Hair'),
    
    -- Beard services  
    ('Face Time', 'Full beard trim and shape', 20, 33.00, 'Beard'),
    ('Beard Shape', 'Professional beard sculpting', 25, 38.00, 'Beard'),
    ('Mustache Trim', 'Precision mustache styling', 15, 25.00, 'Beard'),
    
    -- Hair & Beard combo
    ('Total Comp', 'Complete hair and beard service', 50, 65.00, 'Hair & Beard'),
    ('The Full Treatment', 'Premium cut and beard package', 60, 75.00, 'Hair & Beard'),
    
    -- Colour services
    ('Colour Consultation', 'Hair colour consultation and treatment', 45, 80.00, 'Colour'),
    ('Root Touch Up', 'Quick root colour refresh', 30, 55.00, 'Colour'),
    
    -- Hair Removal
    ('Nose Hair Trim', 'Professional nose hair trimming', 10, 15.00, 'Hair Removal'),
    ('Eyebrow Trim', 'Eyebrow shaping and trimming', 15, 20.00, 'Hair Removal'),
    
    -- Style services
    ('Wash & Style', 'Hair wash and professional styling', 25, 35.00, 'Style'),
    ('Hot Towel Treatment', 'Relaxing hot towel face treatment', 20, 30.00, 'Style')
) AS service_data(name, description, duration_min, price, category_name)
JOIN public.service_categories sc ON sc.name = service_data.category_name AND sc.business_id = b.id
WHERE b.name ILIKE '%mr z%' OR b.name ILIKE '%fade%';

-- Update any existing services without categories to be assigned to appropriate ones
UPDATE public.services 
SET category_id = sc.id
FROM public.service_categories sc
WHERE services.business_id = sc.business_id 
  AND services.category_id IS NULL
  AND services.business_id IN (SELECT id FROM public.businesses WHERE name ILIKE '%mr z%' OR name ILIKE '%fade%')
  AND sc.name = 'Hair'; -- Default to Hair category for existing services
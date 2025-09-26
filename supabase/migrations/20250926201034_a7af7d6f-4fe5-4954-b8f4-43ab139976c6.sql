-- Add sample opening hours for Mr Z Fades (Monday to Saturday, 9 AM to 6 PM)
INSERT INTO provider_opening_hours (business_id, weekday, start_time, end_time) VALUES
('9351a5a0-a709-4ac4-a758-d1d074016797', 1, '09:00', '18:00'), -- Monday
('9351a5a0-a709-4ac4-a758-d1d074016797', 2, '09:00', '18:00'), -- Tuesday
('9351a5a0-a709-4ac4-a758-d1d074016797', 3, '09:00', '18:00'), -- Wednesday
('9351a5a0-a709-4ac4-a758-d1d074016797', 4, '09:00', '18:00'), -- Thursday
('9351a5a0-a709-4ac4-a758-d1d074016797', 5, '09:00', '18:00'), -- Friday
('9351a5a0-a709-4ac4-a758-d1d074016797', 6, '09:00', '17:00'); -- Saturday (shorter hours)
-- Fix appointments with incorrect end_at times
-- If the actual duration is more than double the service duration, recalculate end_at
UPDATE appointments
SET end_at = appointments.start_at + (services.duration_min || ' minutes')::interval
FROM services
WHERE appointments.service_id = services.id
  AND EXTRACT(EPOCH FROM (appointments.end_at - appointments.start_at))/60 > services.duration_min * 2;
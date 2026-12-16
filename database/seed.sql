-- ============================================================================
-- Volunteer Disaster Relief Coordination System - Safe Seed Data
-- Database: volunteer_disaster
-- Non-destructive: inserts sample operational records only if tables are empty.
-- User accounts should be registered via /api/auth/register (BCrypt hashed).
-- ============================================================================

USE volunteer_disaster;

INSERT INTO disasters (name, disaster_type, severity, start_date, location, description, status)
SELECT 'Coastal Monsoon Floods 2026', 'Flood', 'CRITICAL', '2026-11-28', 'Chennai & Cuddalore Belt',
       'Heavy coastal rainfall impacting low-lying urban and delta districts.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM disasters LIMIT 1);

INSERT INTO disasters (name, disaster_type, severity, start_date, location, description, status)
SELECT 'Eastern Cyclone Preparedness', 'Cyclone', 'HIGH', '2026-12-05', 'Nagapattinam Coast',
       'Cyclonic storm surge monitoring and shelter readiness operations.', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM disasters WHERE name = 'Eastern Cyclone Preparedness');

INSERT INTO affected_areas (disaster_id, area_name, location, population_affected, severity_score, urgency_score, priority_score, priority_level, required_support)
SELECT d.id, 'Velachery South Sector', 'Chennai South', 14500, 9, 9, 90.00, 'CRITICAL', 'Medical, Water, Evacuation'
FROM disasters d
WHERE d.name = 'Coastal Monsoon Floods 2026'
  AND NOT EXISTS (SELECT 1 FROM affected_areas WHERE area_name = 'Velachery South Sector');

INSERT INTO affected_areas (disaster_id, area_name, location, population_affected, severity_score, urgency_score, priority_score, priority_level, required_support)
SELECT d.id, 'Cuddalore Harbour Ward', 'Cuddalore', 6200, 7, 8, 69.90, 'HIGH', 'Food, Shelter'
FROM disasters d
WHERE d.name = 'Coastal Monsoon Floods 2026'
  AND NOT EXISTS (SELECT 1 FROM affected_areas WHERE area_name = 'Cuddalore Harbour Ward');

INSERT IGNORE INTO resources (name, category, quantity_available, unit, minimum_threshold, storage_location, status)
VALUES
  ('Clean Drinking Water Packs', 'Water & Sanitation', 500, 'crates', 100, 'Chennai Central Relief Depot', 'AVAILABLE'),
  ('Emergency Medical First Aid Kits', 'Medical', 120, 'kits', 40, 'Chennai Central Relief Depot', 'AVAILABLE'),
  ('Dry Food Ration Kits', 'Food', 350, 'packs', 75, 'Cuddalore District Warehouse', 'AVAILABLE'),
  ('Thermal Relief Blankets', 'Shelter', 45, 'bundles', 50, 'Nagapattinam Shelter Hub', 'LOW_STOCK');

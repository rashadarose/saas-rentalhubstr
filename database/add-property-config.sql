-- Add property_config column to sites table if it doesn't exist
ALTER TABLE sites ADD COLUMN property_config JSON DEFAULT NULL;

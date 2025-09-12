-- Migration to update terminology from wizard to mage
-- This migration is applied to an empty database after user data clearing

-- The schema has been updated to use mage terminology:
-- wizards -> mages
-- wizard_badges -> mage_badges  
-- wizard_social_links -> mage_social_links
-- wizard_id -> mage_id

-- Since all user data was cleared, the tables will be recreated with the new names
-- when the next user signs up through the application

-- This is a documentation migration that captures the schema changes
SELECT 1; -- No-op migration since tables are empty
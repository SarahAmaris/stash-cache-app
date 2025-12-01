/*
  # Add Pattern Category Field

  ## Changes
  - Add `category` column to `patterns` table
    - Type: text with CHECK constraint
    - Allowed values: 'quilt', 'garment', 'bag', 'project'
    - Optional field (nullable)
  
  ## Purpose
  Allows users to categorize patterns by project type for better organization and filtering.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'category'
  ) THEN
    ALTER TABLE patterns 
    ADD COLUMN category text CHECK (category IN ('quilt', 'garment', 'bag', 'project'));
  END IF;
END $$;
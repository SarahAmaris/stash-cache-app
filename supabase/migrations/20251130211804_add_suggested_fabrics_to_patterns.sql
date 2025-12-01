/*
  # Add suggested fabrics field to patterns

  1. Changes
    - Add `suggested_fabrics` column to `patterns` table
      - Type: text (will store structured data as JSON string)
      - Nullable to support existing records and non-garment patterns
  
  2. Notes
    - This field stores suggested fabric types for garment patterns
    - Data structure: JSON array of selected fabrics organized by weight
    - Only used when category is 'garment'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'suggested_fabrics'
  ) THEN
    ALTER TABLE patterns 
    ADD COLUMN suggested_fabrics text;
  END IF;
END $$;
/*
  # Add size and fabric width fields to patterns

  1. Changes
    - Add `garment_size` column to `patterns` table
      - Type: text (stores comma-separated list of selected sizes)
      - Nullable to support existing records and non-garment patterns
    - Add `fabric_width` column to `patterns` table
      - Type: text
      - Nullable to support existing records and non-garment patterns
  
  2. Notes
    - garment_size stores multiple size selections (e.g., "S,M,L")
    - fabric_width stores the selected fabric width (e.g., "42\"/44\"")
    - Only used when category is 'garment'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'garment_size'
  ) THEN
    ALTER TABLE patterns 
    ADD COLUMN garment_size text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'fabric_width'
  ) THEN
    ALTER TABLE patterns 
    ADD COLUMN fabric_width text;
  END IF;
END $$;
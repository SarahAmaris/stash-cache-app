/*
  # Add Garment Type Field

  1. Changes
    - Add `garment_type` column to `patterns` table
      - Type: text (stores the garment category)
      - Nullable: true (only relevant for garment patterns)
  
  2. Purpose
    - Store specific garment category when pattern_type is 'Garment'
    - Options: Pants, Skirt, Dress, Top, Outerwear, Underwear, Swim, Accessories
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'garment_type'
  ) THEN
    ALTER TABLE patterns ADD COLUMN garment_type text;
  END IF;
END $$;

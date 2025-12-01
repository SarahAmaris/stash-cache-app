/*
  # Add Quilt-Specific Fields to Patterns Table

  ## Changes
  - Add `quilt_size` column for quilt dimensions
  - Add `requires_precuts` boolean to indicate if pattern needs precuts
  - Add `precut_type` column for type of precut needed
  - Add `precut_quantity` column for number of precut bundles/packs/rolls
  
  ## Field Details
  - `quilt_size` (text, optional) - Size of finished quilt (e.g., "Twin", "Queen", "60x72")
  - `requires_precuts` (boolean, default false) - Whether pattern requires precut fabrics
  - `precut_type` (text, optional) - Type of precut with CHECK constraint
    - Allowed values: 'fat_eighth_bundle', 'fat_quarter_bundle', 'pack_10_inch', 
      'pack_5_inch', 'pack_2_5_inch', 'strip_roll_2_5_inch', 'strip_roll_1_5_inch'
  - `precut_quantity` (integer, optional) - Number of precut bundles/packs/rolls needed
  
  ## Purpose
  Enables detailed tracking of quilt pattern requirements including size and precut fabric needs.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'quilt_size'
  ) THEN
    ALTER TABLE patterns ADD COLUMN quilt_size text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'requires_precuts'
  ) THEN
    ALTER TABLE patterns ADD COLUMN requires_precuts boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'precut_type'
  ) THEN
    ALTER TABLE patterns ADD COLUMN precut_type text 
      CHECK (precut_type IN (
        'fat_eighth_bundle', 
        'fat_quarter_bundle', 
        'pack_10_inch', 
        'pack_5_inch', 
        'pack_2_5_inch', 
        'strip_roll_2_5_inch', 
        'strip_roll_1_5_inch'
      ));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'precut_quantity'
  ) THEN
    ALTER TABLE patterns ADD COLUMN precut_quantity integer;
  END IF;
END $$;
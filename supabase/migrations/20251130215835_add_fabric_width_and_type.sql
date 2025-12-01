/*
  # Add fabric width and type fields to fabrics

  1. Changes
    - Add `fabric_width` column to `fabrics` table
      - Type: text
      - Stores the selected fabric width (e.g., "42\"/44\"")
      - Nullable to support existing records
    - Add `fabric_weight` column to `fabrics` table
      - Type: text
      - Stores one of: 'Light', 'Medium', 'Heavy'
      - Nullable to support existing records
    - Add `fabric_type` column to `fabrics` table
      - Type: text
      - Stores the specific fabric type (e.g., 'Cotton Lawn', 'Quilting Cotton')
      - Nullable to support existing records
  
  2. Notes
    - fabric_width stores the selected fabric width measurement
    - fabric_weight stores the weight category
    - fabric_type stores the specific type within the weight category
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'fabric_width'
  ) THEN
    ALTER TABLE fabrics 
    ADD COLUMN fabric_width text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'fabric_weight'
  ) THEN
    ALTER TABLE fabrics 
    ADD COLUMN fabric_weight text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'fabric_type'
  ) THEN
    ALTER TABLE fabrics 
    ADD COLUMN fabric_type text;
  END IF;
END $$;
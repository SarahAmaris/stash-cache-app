/*
  # Add Purchase Price Fields

  1. Changes
    - Add `purchase_price` column to `fabrics` table
    - Add `purchase_price` column to `notions` table
    - Both columns store decimal values for tracking item costs
    
  2. Implementation Notes
    - Allows users to track how much they spent on each item
    - Useful for budgeting and project cost calculations
    - Fields are optional (nullable)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'purchase_price'
  ) THEN
    ALTER TABLE fabrics ADD COLUMN purchase_price numeric;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'notions' AND column_name = 'purchase_price'
  ) THEN
    ALTER TABLE notions ADD COLUMN purchase_price numeric;
  END IF;
END $$;

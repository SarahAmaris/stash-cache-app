/*
  # Add Purchase Price Unit to Fabrics

  1. Changes
    - Add `purchase_price_unit` column to `fabrics` table
    - Stores the unit of measure for the purchase price
    - Common values: 'per yard', 'per half yard', 'per meter', 'total'
    
  2. Implementation Notes
    - Allows users to track whether price was per yard, per half yard, etc.
    - Useful for comparing fabric costs and budgeting
    - Field is optional (nullable)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'purchase_price_unit'
  ) THEN
    ALTER TABLE fabrics ADD COLUMN purchase_price_unit text;
  END IF;
END $$;

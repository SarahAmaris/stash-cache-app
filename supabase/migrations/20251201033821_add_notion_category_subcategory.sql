/*
  # Update Notions Schema for Categories and Subcategories

  1. Changes
    - Add `category` column to store the main category (e.g., "Thread", "Pins & Clips")
    - Add `subcategory` column to store more specific details
    - Migrate existing `notion_type` data to `category`
    - Keep `notion_type` for backward compatibility but mark as nullable

  2. Migration Strategy
    - Add new columns safely
    - Copy existing data from notion_type to category
    - No data loss occurs
*/

-- Add category column (main category like "Thread", "Pins & Clips", etc.)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'notions' AND column_name = 'category'
  ) THEN
    ALTER TABLE notions ADD COLUMN category text;
  END IF;
END $$;

-- Add subcategory column (more specific type like "All-Purpose", "Quilting", etc.)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'notions' AND column_name = 'subcategory'
  ) THEN
    ALTER TABLE notions ADD COLUMN subcategory text;
  END IF;
END $$;

-- Migrate existing notion_type data to category
UPDATE notions
SET category = notion_type
WHERE category IS NULL AND notion_type IS NOT NULL;

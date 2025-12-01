/*
  # Add Collection Name to Fabrics

  1. Changes
    - Add `collection_name` column to `fabrics` table
    - Column is optional (text, nullable)
    - Positioned logically after manufacturer/designer information
  
  2. Notes
    - Allows users to organize fabrics by collection (e.g., "Kaffe Fassett Spring 2024")
    - No data migration needed as this is a new optional field
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'collection_name'
  ) THEN
    ALTER TABLE fabrics ADD COLUMN collection_name text;
  END IF;
END $$;
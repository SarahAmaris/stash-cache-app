/*
  # Add Fabric Purpose Field

  1. Changes
    - Add `purpose` column to `fabrics` table
      - Type: text array (allows multiple purposes to be selected)
      - Nullable: true (optional field)
  
  2. Purpose
    - Store fabric purpose tags: Garment, Quilting, Projects, Bag Making
    - Allows multiple purposes per fabric for better categorization
    - Enables searching and filtering fabrics by purpose
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'purpose'
  ) THEN
    ALTER TABLE fabrics ADD COLUMN purpose text[];
  END IF;
END $$;

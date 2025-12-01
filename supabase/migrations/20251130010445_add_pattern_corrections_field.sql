/*
  # Add Pattern Corrections Field

  1. Changes
    - Add pattern_corrections column to patterns table
      - Type: text (allows for URLs or typed corrections)
      - Nullable: true (not all patterns will have corrections)
  
  2. Purpose
    - Store pattern corrections information
    - Can contain either a URL to corrections or typed correction notes
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'pattern_corrections'
  ) THEN
    ALTER TABLE patterns ADD COLUMN pattern_corrections text;
  END IF;
END $$;

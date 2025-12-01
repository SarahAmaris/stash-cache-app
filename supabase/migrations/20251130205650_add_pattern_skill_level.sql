/*
  # Add skill level field to patterns

  1. Changes
    - Add `skill_level` column to `patterns` table
      - Type: text with check constraint
      - Valid values: 'Beginner', 'Novice', 'Intermediate', 'Advanced', 'Master'
      - Nullable to support existing records
  
  2. Notes
    - Existing patterns will have null skill_level until updated
    - Users can select from predefined skill levels when creating/editing patterns
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'patterns' AND column_name = 'skill_level'
  ) THEN
    ALTER TABLE patterns 
    ADD COLUMN skill_level text 
    CHECK (skill_level IN ('Beginner', 'Novice', 'Intermediate', 'Advanced', 'Master'));
  END IF;
END $$;
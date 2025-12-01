/*
  # Add Color Storage to Fabrics

  1. Changes
    - Add `dominant_colors` column to store extracted colors from fabric images
    - Stores colors as an array of hex codes (e.g., ['#FF5733', '#C70039', '#900C3F'])
    - This enables color-based search and filtering

  2. Implementation Notes
    - Colors will be automatically extracted when user uploads fabric image
    - Top 5-10 dominant colors will be stored
    - Colors can be used for finding coordinating fabrics
*/

-- Add dominant_colors column to fabrics table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fabrics' AND column_name = 'dominant_colors'
  ) THEN
    ALTER TABLE fabrics ADD COLUMN dominant_colors text[];
  END IF;
END $$;

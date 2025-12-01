/*
  # Create Patterns Schema

  1. New Tables
    - `patterns`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `image_url` (text, pattern cover photo)
      - `pattern_name` (text, name of the pattern)
      - `designer` (text, pattern designer/brand)
      - `pattern_type` (text, 'paper' or 'pdf')
      - `purchase_location` (text, where pattern was bought)
      - `purchase_price` (decimal, amount paid)
      - `purchase_date` (date, when pattern was purchased)
      - `has_fabric` (boolean, whether fabric is already purchased)
      - `fabric_requirements` (text, fabric needed for pattern)
      - `notions_requirements` (text, notions needed for pattern)
      - `status` (text, 'not_started', 'in_progress', or 'completed')
      - `notes` (text, general notes about the pattern)
      - `tutorial_url` (text, link to video tutorial)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `patterns` table
    - Add policies for authenticated users to manage their own patterns
*/

CREATE TABLE IF NOT EXISTS patterns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url text,
  pattern_name text NOT NULL,
  designer text,
  pattern_type text CHECK (pattern_type IN ('paper', 'pdf')),
  purchase_location text,
  purchase_price decimal(10, 2),
  purchase_date date,
  has_fabric boolean DEFAULT false,
  fabric_requirements text,
  notions_requirements text,
  status text DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  notes text,
  tutorial_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE patterns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own patterns"
  ON patterns FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own patterns"
  ON patterns FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own patterns"
  ON patterns FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own patterns"
  ON patterns FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_patterns_user_id ON patterns(user_id);
CREATE INDEX IF NOT EXISTS idx_patterns_status ON patterns(status);

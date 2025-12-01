/*
  # Notions Management System

  ## Overview
  This migration creates a database schema for managing sewing notions inventory
  (thread, buttons, zippers, elastic, interfacing, etc.).
  
  ## New Tables
  
  ### `notions`
  Main table storing all notions information
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid) - Links to auth.users, owner of the notion
  - `image_url` (text) - URL to the notion photo in storage
  - `notion_type` (text) - Type: thread, button, zipper, elastic, interfacing, etc.
  - `brand` (text, optional) - Brand/manufacturer name
  - `product_name` (text, optional) - Product name/description
  - `color` (text, optional) - Color name or number
  - `size` (text, optional) - Size specification (e.g., "All Purpose", "#5", "1 inch wide")
  - `quantity` (numeric) - Number of items/spools/yards/etc.
  - `quantity_unit` (text) - Unit: spools, pieces, yards, meters, etc.
  - `sku` (text, optional) - Manufacturer SKU/product code
  - `purchase_date` (date, optional) - When acquired
  - `shop_name` (text, optional) - Where purchased
  - `notes` (text, optional) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Enable RLS on table
  - Users can only view and manage their own notions
  - Policies for SELECT, INSERT, UPDATE, and DELETE operations
  - Authenticated users only
  
  ## Indexes
  - Index on user_id for faster queries
  - Index on notion_type for filtering
*/

-- Create notions table
CREATE TABLE IF NOT EXISTS notions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url text,
  notion_type text NOT NULL DEFAULT 'thread',
  brand text,
  product_name text,
  color text,
  size text,
  quantity numeric(10, 2) NOT NULL DEFAULT 1,
  quantity_unit text NOT NULL DEFAULT 'pieces',
  sku text,
  purchase_date date,
  shop_name text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_notions_user_id ON notions(user_id);
CREATE INDEX IF NOT EXISTS idx_notions_type ON notions(notion_type);

-- Enable Row Level Security
ALTER TABLE notions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own notions"
  ON notions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notions"
  ON notions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notions"
  ON notions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own notions"
  ON notions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_notions_updated_at
  BEFORE UPDATE ON notions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

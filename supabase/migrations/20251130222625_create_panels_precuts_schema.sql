/*
  # Panels & Precuts Management System

  ## Overview
  This migration creates a database schema for managing panels and precut fabric pieces
  (fat quarters, charm packs, jelly rolls, layer cakes, etc.).
  
  ## New Tables
  
  ### `panels_precuts`
  Main table storing all panel and precut information
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid) - Links to auth.users, owner of the item
  - `image_url` (text) - URL to the item photo in storage
  - `item_type` (text) - Type: panel, fat quarter, charm pack, jelly roll, layer cake, etc.
  - `manufacturer` (text, optional) - Manufacturer name
  - `designer` (text, optional) - Designer name
  - `collection_name` (text, optional) - Collection name
  - `print_name` (text, optional) - Print/design name
  - `color` (text, optional) - Color name
  - `sku` (text, optional) - Manufacturer SKU
  - `quantity` (numeric) - Number of items
  - `dimensions` (text, optional) - Size/dimensions (e.g., "24 x 44 inches")
  - `piece_count` (integer, optional) - Number of pieces in pack (for precuts)
  - `purchase_date` (date, optional) - When acquired
  - `shop_name` (text, optional) - Where purchased
  - `is_sample` (boolean) - Whether it's a manufacturer sample
  - `notes` (text, optional) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Enable RLS on table
  - Users can only view and manage their own records
  - Policies for SELECT, INSERT, UPDATE, and DELETE operations
  - Authenticated users only
  
  ## Indexes
  - Index on user_id for faster queries
  - Index on item_type for filtering
*/

-- Create panels_precuts table
CREATE TABLE IF NOT EXISTS panels_precuts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url text,
  item_type text NOT NULL DEFAULT 'panel',
  manufacturer text,
  designer text,
  collection_name text,
  print_name text,
  color text,
  sku text,
  quantity numeric(10, 2) NOT NULL DEFAULT 1,
  dimensions text,
  piece_count integer,
  purchase_date date,
  shop_name text,
  is_sample boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_panels_precuts_user_id ON panels_precuts(user_id);
CREATE INDEX IF NOT EXISTS idx_panels_precuts_item_type ON panels_precuts(item_type);

-- Enable Row Level Security
ALTER TABLE panels_precuts ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own panels and precuts"
  ON panels_precuts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own panels and precuts"
  ON panels_precuts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own panels and precuts"
  ON panels_precuts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own panels and precuts"
  ON panels_precuts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_panels_precuts_updated_at
  BEFORE UPDATE ON panels_precuts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

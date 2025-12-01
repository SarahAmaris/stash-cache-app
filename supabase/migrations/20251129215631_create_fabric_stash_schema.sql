/*
  # Fabric Stash Management System

  ## Overview
  This migration creates a comprehensive database schema for managing a fabric stash inventory.
  
  ## New Tables
  
  ### `fabrics`
  Main table storing all fabric information
  - `id` (uuid, primary key) - Unique identifier for each fabric piece
  - `user_id` (uuid) - Links to auth.users, owner of the fabric
  - `image_url` (text) - URL to the fabric photo in storage
  - `manufacturer` (text, optional) - Fabric manufacturer name
  - `designer` (text, optional) - Designer/collection name
  - `sku` (text, optional) - Manufacturer SKU/product code
  - `print_name` (text, optional) - Official name of the print
  - `color` (text, optional) - Official color name
  - `fabric_content` (text, optional) - Material composition (e.g., "100% Cotton")
  - `quantity` (numeric) - Amount of fabric (in yards)
  - `quantity_unit` (text) - Unit of measurement (yards, meters, fat quarters, etc.)
  - `purchase_date` (date, optional) - When fabric was acquired
  - `shop_name` (text, optional) - Where it was purchased
  - `is_sample` (boolean) - Whether it's a manufacturer sample
  - `care_instructions` (text, optional) - Washing/care details
  - `notes` (text, optional) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `purchase_links`
  Stores links to places where more of the fabric can be purchased
  - `id` (uuid, primary key) - Unique identifier
  - `fabric_id` (uuid) - Links to fabrics table
  - `shop_name` (text) - Name of the shop
  - `url` (text) - Purchase link
  - `price` (numeric, optional) - Price per unit
  - `in_stock` (boolean) - Availability status
  - `created_at` (timestamptz) - Record creation timestamp
  
  ## Security
  - Enable RLS on all tables
  - Users can only view and manage their own fabric records
  - Policies for SELECT, INSERT, UPDATE, and DELETE operations
  - Authenticated users only
  
  ## Indexes
  - Index on user_id for faster queries
  - Index on manufacturer and designer for search functionality
*/

-- Create fabrics table
CREATE TABLE IF NOT EXISTS fabrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url text,
  manufacturer text,
  designer text,
  sku text,
  print_name text,
  color text,
  fabric_content text,
  quantity numeric(10, 2) NOT NULL DEFAULT 0,
  quantity_unit text NOT NULL DEFAULT 'yards',
  purchase_date date,
  shop_name text,
  is_sample boolean DEFAULT false,
  care_instructions text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create purchase_links table
CREATE TABLE IF NOT EXISTS purchase_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fabric_id uuid NOT NULL REFERENCES fabrics(id) ON DELETE CASCADE,
  shop_name text NOT NULL,
  url text NOT NULL,
  price numeric(10, 2),
  in_stock boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_fabrics_user_id ON fabrics(user_id);
CREATE INDEX IF NOT EXISTS idx_fabrics_manufacturer ON fabrics(manufacturer);
CREATE INDEX IF NOT EXISTS idx_fabrics_designer ON fabrics(designer);
CREATE INDEX IF NOT EXISTS idx_purchase_links_fabric_id ON purchase_links(fabric_id);

-- Enable Row Level Security
ALTER TABLE fabrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_links ENABLE ROW LEVEL SECURITY;

-- Fabrics policies
CREATE POLICY "Users can view own fabrics"
  ON fabrics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fabrics"
  ON fabrics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own fabrics"
  ON fabrics FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own fabrics"
  ON fabrics FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Purchase links policies
CREATE POLICY "Users can view purchase links for own fabrics"
  ON purchase_links FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM fabrics
      WHERE fabrics.id = purchase_links.fabric_id
      AND fabrics.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert purchase links for own fabrics"
  ON purchase_links FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM fabrics
      WHERE fabrics.id = purchase_links.fabric_id
      AND fabrics.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update purchase links for own fabrics"
  ON purchase_links FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM fabrics
      WHERE fabrics.id = purchase_links.fabric_id
      AND fabrics.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM fabrics
      WHERE fabrics.id = purchase_links.fabric_id
      AND fabrics.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete purchase links for own fabrics"
  ON purchase_links FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM fabrics
      WHERE fabrics.id = purchase_links.fabric_id
      AND fabrics.user_id = auth.uid()
    )
  );

-- Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for fabrics table
CREATE TRIGGER update_fabrics_updated_at
  BEFORE UPDATE ON fabrics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
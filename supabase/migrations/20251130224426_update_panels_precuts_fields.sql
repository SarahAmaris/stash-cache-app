/*
  # Update Panels & Precuts Schema

  ## Overview
  This migration updates the panels_precuts table to support two distinct modes:
  - Panel mode: for individual panels
  - Precut mode: for precut fabric bundles
  
  ## Changes
  
  ### Modified Fields
  - `item_type` - Now distinguishes between 'panel' and 'precut'
  - Added `category` field - For precuts: specifies the type (fat quarter, charm pack, etc.)
  - Added `name` field - For panels: the name of the panel
  - Added `size` field - For panels: dimensions of the panel
  - Added `intended_use` field - For panels: planned quilt, different project, etc.
  - Added `purchase_price` field - For precuts: cost of the pack/bundle
  - Added `packs_quantity` field - For precuts: number of packs/bundles owned
  - Updated `piece_count` - For precuts: number of pieces per pack/bundle
  
  ## Notes
  - Panel-specific fields: name, size, intended_use
  - Precut-specific fields: category, purchase_price, packs_quantity, piece_count
  - Shared fields: collection_name, manufacturer, color, sku, purchase_date, shop_name, image_url, notes
*/

-- Add new fields for panel mode
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'name'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN name text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'size'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN size text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'intended_use'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN intended_use text;
  END IF;
END $$;

-- Add new fields for precut mode
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'category'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN category text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'purchase_price'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN purchase_price numeric(10, 2);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'packs_quantity'
  ) THEN
    ALTER TABLE panels_precuts ADD COLUMN packs_quantity numeric(10, 2) DEFAULT 1;
  END IF;
END $$;

-- Remove the old dimensions field as it's replaced by size for panels
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'panels_precuts' AND column_name = 'dimensions'
  ) THEN
    ALTER TABLE panels_precuts DROP COLUMN dimensions;
  END IF;
END $$;

-- Update item_type to have better defaults
DO $$
BEGIN
  ALTER TABLE panels_precuts ALTER COLUMN item_type SET DEFAULT 'panel';
END $$;

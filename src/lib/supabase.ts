import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Fabric = {
  id: string;
  user_id: string;
  image_url: string | null;
  manufacturer: string | null;
  designer: string | null;
  sku: string | null;
  collection_name: string | null;
  print_name: string | null;
  color: string | null;
  fabric_content: string | null;
  quantity: number;
  quantity_unit: string;
  fabric_width: string | null;
  fabric_weight: string | null;
  fabric_type: string | null;
  purchase_date: string | null;
  purchase_price: number | null;
  purchase_price_unit: string | null;
  shop_name: string | null;
  is_sample: boolean;
  care_instructions: string | null;
  notes: string | null;
  dominant_colors: string[] | null;
  created_at: string;
  updated_at: string;
};

export type PurchaseLink = {
  id: string;
  fabric_id: string;
  shop_name: string;
  url: string;
  price: number | null;
  in_stock: boolean;
  created_at: string;
};

export type Pattern = {
  id: string;
  user_id: string;
  image_url: string | null;
  pattern_name: string;
  designer: string | null;
  category: string | null;
  pattern_type: 'paper' | 'pdf' | null;
  garment_type: string | null;
  garment_size: string | null;
  fabric_width: string | null;
  purchase_location: string | null;
  purchase_price: number | null;
  purchase_date: string | null;
  has_fabric: boolean;
  suggested_fabrics: string | null;
  fabric_requirements: string | null;
  notions_requirements: string | null;
  status: 'not_started' | 'in_progress' | 'completed';
  notes: string | null;
  tutorial_url: string | null;
  pattern_corrections: string | null;
  quilt_size: string | null;
  requires_precuts: boolean;
  precut_type: string | null;
  precut_quantity: number | null;
  skill_level: string | null;
  created_at: string;
  updated_at: string;
};

export type PanelPrecut = {
  id: string;
  user_id: string;
  image_url: string | null;
  item_type: 'panel' | 'precut';
  name: string | null;
  category: string | null;
  manufacturer: string | null;
  designer: string | null;
  collection_name: string | null;
  print_name: string | null;
  color: string | null;
  sku: string | null;
  size: string | null;
  intended_use: string | null;
  quantity: number;
  packs_quantity: number | null;
  piece_count: number | null;
  purchase_price: number | null;
  purchase_date: string | null;
  shop_name: string | null;
  is_sample: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Notion = {
  id: string;
  user_id: string;
  image_url: string | null;
  notion_type: string;
  category: string;
  subcategory: string | null;
  brand: string | null;
  product_name: string | null;
  color: string | null;
  size: string | null;
  quantity: number;
  quantity_unit: string;
  sku: string | null;
  purchase_date: string | null;
  purchase_price: number | null;
  shop_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: 'planning' | 'in_progress' | 'completed' | 'on_hold';
  image_url: string | null;
  pattern_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

/*
  # Projects Management System

  ## Overview
  This migration creates a database schema for managing sewing/quilting projects
  that combine patterns, fabrics, panels, precuts, and notions.
  
  ## New Tables
  
  ### `projects`
  Main table storing project information
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid) - Links to auth.users, owner of the project
  - `name` (text) - Project name
  - `description` (text, optional) - Project description
  - `status` (text) - Status: planning, in_progress, completed, on_hold
  - `image_url` (text, optional) - Project photo
  - `pattern_id` (uuid, optional) - Links to patterns table
  - `notes` (text, optional) - Project notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### `project_fabrics`
  Links fabrics to projects
  - `id` (uuid, primary key) - Unique identifier
  - `project_id` (uuid) - Links to projects table
  - `fabric_id` (uuid) - Links to fabrics table
  - `quantity_needed` (numeric, optional) - Amount needed for project
  - `quantity_unit` (text, optional) - Unit (yards, meters, etc.)
  - `notes` (text, optional) - Notes about this fabric in the project
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `project_panels_precuts`
  Links panels and precuts to projects
  - `id` (uuid, primary key) - Unique identifier
  - `project_id` (uuid) - Links to projects table
  - `panel_precut_id` (uuid) - Links to panels_precuts table
  - `notes` (text, optional) - Notes about this item in the project
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `project_notions`
  Links notions to projects
  - `id` (uuid, primary key) - Unique identifier
  - `project_id` (uuid) - Links to projects table
  - `notion_id` (uuid) - Links to notions table
  - `quantity_needed` (numeric, optional) - Amount needed
  - `notes` (text, optional) - Notes about this notion in the project
  - `created_at` (timestamptz) - Record creation timestamp
  
  ## Security
  - Enable RLS on all tables
  - Users can only view and manage their own projects
  - Policies for SELECT, INSERT, UPDATE, and DELETE operations
  - Authenticated users only
  
  ## Indexes
  - Index on user_id for faster queries
  - Indexes on foreign keys for efficient joins
*/

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'planning',
  image_url text,
  pattern_id uuid REFERENCES patterns(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create project_fabrics junction table
CREATE TABLE IF NOT EXISTS project_fabrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  fabric_id uuid NOT NULL REFERENCES fabrics(id) ON DELETE CASCADE,
  quantity_needed numeric(10, 2),
  quantity_unit text,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, fabric_id)
);

-- Create project_panels_precuts junction table
CREATE TABLE IF NOT EXISTS project_panels_precuts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  panel_precut_id uuid NOT NULL REFERENCES panels_precuts(id) ON DELETE CASCADE,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, panel_precut_id)
);

-- Create project_notions junction table
CREATE TABLE IF NOT EXISTS project_notions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  notion_id uuid NOT NULL REFERENCES notions(id) ON DELETE CASCADE,
  quantity_needed numeric(10, 2),
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, notion_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_pattern_id ON projects(pattern_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_project_fabrics_project_id ON project_fabrics(project_id);
CREATE INDEX IF NOT EXISTS idx_project_fabrics_fabric_id ON project_fabrics(fabric_id);
CREATE INDEX IF NOT EXISTS idx_project_panels_precuts_project_id ON project_panels_precuts(project_id);
CREATE INDEX IF NOT EXISTS idx_project_panels_precuts_panel_precut_id ON project_panels_precuts(panel_precut_id);
CREATE INDEX IF NOT EXISTS idx_project_notions_project_id ON project_notions(project_id);
CREATE INDEX IF NOT EXISTS idx_project_notions_notion_id ON project_notions(notion_id);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_fabrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_panels_precuts ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_notions ENABLE ROW LEVEL SECURITY;

-- Projects policies
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Project fabrics policies
CREATE POLICY "Users can view project fabrics for own projects"
  ON project_fabrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_fabrics.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert project fabrics for own projects"
  ON project_fabrics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_fabrics.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update project fabrics for own projects"
  ON project_fabrics FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_fabrics.project_id
      AND projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_fabrics.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete project fabrics for own projects"
  ON project_fabrics FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_fabrics.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Project panels_precuts policies
CREATE POLICY "Users can view project panels/precuts for own projects"
  ON project_panels_precuts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_panels_precuts.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert project panels/precuts for own projects"
  ON project_panels_precuts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_panels_precuts.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update project panels/precuts for own projects"
  ON project_panels_precuts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_panels_precuts.project_id
      AND projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_panels_precuts.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete project panels/precuts for own projects"
  ON project_panels_precuts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_panels_precuts.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Project notions policies
CREATE POLICY "Users can view project notions for own projects"
  ON project_notions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_notions.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert project notions for own projects"
  ON project_notions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_notions.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update project notions for own projects"
  ON project_notions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_notions.project_id
      AND projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_notions.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete project notions for own projects"
  ON project_notions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_notions.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Create trigger for projects updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

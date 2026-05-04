-- MangaArchive Supabase Schema
-- Run this in your Supabase SQL Editor to initialize the database.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 作品表 (Series)
CREATE TABLE series (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  original_title TEXT,
  author TEXT NOT NULL,
  publisher TEXT NOT NULL,
  version_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '收集中',
  tags TEXT[] DEFAULT '{}',
  total_volumes INT NOT NULL DEFAULT 0,
  acquired_volumes INT NOT NULL DEFAULT 0,
  spine_color TEXT NOT NULL DEFAULT 'from-stone-800 to-stone-900',
  spine_width INT NOT NULL DEFAULT 30,
  cover_color TEXT NOT NULL DEFAULT 'bg-stone-800',
  cover_image_url TEXT,
  total_cost DECIMAL(12,2),
  currency TEXT CHECK (currency IN ('TWD', 'HKD', 'CNY')),
  published_date DATE,
  purchase_date DATE,

  -- Extended state
  purchase_status TEXT CHECK (purchase_status IN ('预订中', '已到货', '寻找中')),
  read_status TEXT CHECK (read_status IN ('未读', '阅读中', '已读完', '计划重温')),
  physical_unsealed BOOLEAN DEFAULT false,
  physical_has_obi BOOLEAN DEFAULT false,
  physical_first_print_bonus TEXT,
  physical_foxing_grade INT DEFAULT 0 CHECK (physical_foxing_grade BETWEEN 0 AND 5),
  location_shelf TEXT,
  location_layer TEXT,
  location_grid TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 物理卷册表 (Volumes)
CREATE TABLE volumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  series_id UUID REFERENCES series(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vol_number INT NOT NULL,
  isbn TEXT,
  location_id TEXT,
  purchase_price DECIMAL(12,2),
  currency TEXT CHECK (currency IN ('TWD', 'HKD', 'CNY')),
  condition_grade INT CHECK (condition_grade BETWEEN 0 AND 5),
  purchase_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) - require auth by default
ALTER TABLE series ENABLE ROW LEVEL SECURITY;
ALTER TABLE volumes ENABLE ROW LEVEL SECURITY;

-- Policies: users can only access their own data, plus public demo data
CREATE POLICY "Demo series are visible to all users" ON series
  FOR SELECT TO authenticated USING (user_id IS NULL);

CREATE POLICY "Users can only modify their own series" ON series
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Demo volumes are visible to all users" ON volumes
  FOR SELECT TO authenticated USING (user_id IS NULL);

CREATE POLICY "Users can only modify their own volumes" ON volumes
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_series_updated_at BEFORE UPDATE ON series
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

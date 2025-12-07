-- Drop existing table if you need to start fresh
-- DROP TABLE IF EXISTS scope_items;

-- Create table with correct schema
CREATE TABLE IF NOT EXISTS scope_items (
  id VARCHAR(255) PRIMARY KEY,
  priority VARCHAR(10),
  title TEXT,
  category VARCHAR(255),
  sow_ref VARCHAR(255),
  sst_status JSONB,
  our_position JSONB,
  decision VARCHAR(50),
  phase VARCHAR(50),
  timeline VARCHAR(100),
  dependencies TEXT,
  activity JSONB,  -- Changed from JSONB[] to JSONB (stores array inside)
  signed_off BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_scope_items_category ON scope_items(category);
CREATE INDEX IF NOT EXISTS idx_scope_items_priority ON scope_items(priority);
CREATE INDEX IF NOT EXISTS idx_scope_items_decision ON scope_items(decision);

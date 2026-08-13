-- 1. Enums & Tables
CREATE TYPE user_role AS ENUM ('Admin', 'Captain', 'Crew');
CREATE TYPE work_order_status AS ENUM ('Open', 'In Progress', 'Done', 'Attested', 'Rejected');

CREATE TABLE vessels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  role user_role NOT NULL,
  vessel_id UUID REFERENCES vessels(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE work_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  issue TEXT NOT NULL,
  solution TEXT,
  rejection_reason TEXT,
  status work_order_status NOT NULL DEFAULT 'Open',
  vessel_id UUID NOT NULL REFERENCES vessels(id) ON DELETE CASCADE,
  assigned_crew_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Row Level Security (RLS)
ALTER TABLE vessels ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for mock multi-tenant testing
CREATE POLICY "Allow public read access" ON vessels FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON vessels FOR ALL USING (true);

CREATE POLICY "Allow public read access" ON profiles FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON profiles FOR ALL USING (true);

CREATE POLICY "Allow public read access" ON work_orders FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON work_orders FOR ALL USING (true);

-- 3. Seed Mock Data
INSERT INTO vessels (id, name, code) VALUES
  ('11111111-1111-1111-1111-111111111111', 'SS Poseidon', 'POS-01'),
  ('22222222-2222-2222-2222-222222222222', 'MV Aegis', 'AEG-02');

INSERT INTO profiles (id, full_name, role, vessel_id) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Fleet Commander (Admin)', 'Admin', NULL),
  ('b2222222-2222-2222-2222-222222222222', 'Capt. Ahab', 'Captain', '11111111-1111-1111-1111-111111111111'),
  ('c3333333-3333-3333-3333-333333333333', 'Deckhand John', 'Crew', '11111111-1111-1111-1111-111111111111'),
  ('d4444444-4444-4444-4444-444444444444', 'Engineer Sarah', 'Crew', '11111111-1111-1111-1111-111111111111');

INSERT INTO work_orders (title, issue, status, vessel_id, assigned_crew_id, created_by_id) VALUES
  ('Engine Overheating', 'Main engine coolant temperature spike', 'Open', '11111111-1111-1111-1111-111111111111', 'd4444444-4444-4444-4444-444444444444', 'b2222222-2222-2222-2222-222222222222');